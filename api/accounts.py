"""Local account backend for a single FastAPI process."""
import hashlib, hmac, os, secrets, sqlite3, time
from contextlib import closing
from threading import BoundedSemaphore
from typing import Literal
from fastapi import APIRouter, HTTPException, Request, Response, Depends
from pydantic import BaseModel, Field, model_validator, SecretStr, ConfigDict

def browser(request: Request, response: Response):
    response.headers["Cache-Control"] = "no-store"
    if request.method != "GET" and request.headers.get("x-elsevoy") != "1":
        raise HTTPException(403, "Use the Elsevoy app.")

router = APIRouter(prefix="/account", dependencies=[Depends(browser)])
ttl = 7 * 86400
slots = BoundedSemaphore(2)

def database():
    with closing(sqlite3.connect(os.getenv("ELSEVOY_DB", "stage10.sqlite3"))) as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY, salt BLOB, verifier BLOB, profile TEXT);
        CREATE TABLE IF NOT EXISTS sessions(token BLOB PRIMARY KEY, name TEXT, expires INTEGER);
        CREATE TABLE IF NOT EXISTS attempts(name TEXT, at INTEGER);
        """)
        yield db

class Login(BaseModel):
    username: str = Field(pattern=r"^[a-zA-Z0-9_]{3,32}$")
    password: SecretStr = Field(min_length=12, max_length=128)

class Profile(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    decision: str = Field(max_length=240)
    priority: Literal["money","time","together"]
    focus: Literal["career","move","business","couple"]
    income: int = Field(ge=0,le=10**9)
    expenses: int = Field(ge=0,le=10**9)
    savings: int = Field(ge=0,le=10**9)
    hours: int = Field(ge=0,le=168)
    pay: int = Field(ge=0,le=10**9)
    cost: int = Field(ge=0,le=10**9)
    upfront: int = Field(ge=0,le=10**9)
    free: int = Field(ge=0,le=168)
    gap: int = Field(ge=0,le=12)

def digest(raw):
    return hashlib.sha256(raw.encode()).digest()

def current(request: Request, db=Depends(database)):
    key = digest(request.cookies.get("ev_session",""))
    return db.execute("SELECT name FROM sessions WHERE token=? AND expires>?",(key,time.time())).fetchone()

def account(db,name):
    saved = db.execute("SELECT profile FROM users WHERE name=?", (name,)).fetchone()[0]
    return dict(username=name,profile=Profile.model_validate_json(saved) if saved else None)

@router.get("")
def read(user=Depends(current),db=Depends(database)):
    return account(db,user[0]) if user else dict(username=None,profile=None)

@router.post("/auth/{action}")
def auth(action: Literal["register","login"], data: Login, response: Response, request: Request, db=Depends(database)):
    name = data.username.lower()
    now = int(time.time())
    with db:
        db.execute("DELETE FROM attempts WHERE at<?",(now-60,))
        db.execute("DELETE FROM sessions WHERE expires<=?",(now,))
        if db.execute("SELECT count(*) FROM attempts WHERE name=?",(name,)).fetchone()[0]>=8:
            raise HTTPException(429,"Try again in one minute.")
        db.execute("INSERT INTO attempts VALUES (?,?)",(name,now))
    found = db.execute("SELECT salt,verifier FROM users WHERE name=?",(name,)).fetchone()
    salt = found[0] if found else secrets.token_bytes(16)
    with slots:
        verifier = hashlib.scrypt(data.password.get_secret_value().encode(),salt=salt,n=2**17,r=8,p=1,maxmem=256*1024**2)
    token = secrets.token_urlsafe(32)
    with db:
        if action=="register":
            try:
                db.execute("INSERT INTO users VALUES (?,?,?,NULL)",(name,salt,verifier))
            except sqlite3.IntegrityError:
                raise HTTPException(409,"Choose a different username.")
        elif not found or not hmac.compare_digest(found[1],verifier):
            raise HTTPException(401,"Check your username and password.")
        db.execute("DELETE FROM sessions WHERE token=?",(digest(request.cookies.get("ev_session","")),))
        db.execute("INSERT INTO sessions VALUES (?,?,?)",(digest(token),name,now+ttl))
    response.set_cookie("ev_session",token,max_age=ttl,httponly=True,samesite="lax",secure=os.getenv("ELSEVOY_HTTPS")=="1")
    return account(db,name)

@router.post("/logout")
def logout(request: Request,response: Response,db=Depends(database)):
    with db:
        db.execute("DELETE FROM sessions WHERE token=?",(digest(request.cookies.get("ev_session","")),))
    response.delete_cookie("ev_session")
    return {"ok":True}

def store(db,user,profile):
    if not user:
        raise HTTPException(401,"Sign in again to save changes.")
    with db:
        db.execute("UPDATE users SET profile=? WHERE name=?",(profile,user[0]))
    return account(db,user[0])

@router.put("/profile")
def save(data:Profile,user=Depends(current),db=Depends(database)):
    return store(db,user,data.model_dump_json())

@router.delete("/profile")
def clear(user=Depends(current),db=Depends(database)):
    return store(db,user,None)
