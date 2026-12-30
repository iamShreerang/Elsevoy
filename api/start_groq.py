"""Interactive development server. The key stays in the backend process."""
import asyncio
import getpass
import os
import sys
import uvicorn
from fastapi import HTTPException
from .main import app, generate

if __name__ == "__main__":
    if not sys.stdin.isatty():
        sys.exit("Run this command in an interactive terminal.")
    key = getpass.getpass("Groq API key (hidden): ").strip()
    if not key or not key.isascii() or not key.isprintable():
        sys.exit("Invalid input. Restart and paste the key only.")
    os.environ["GROQ_API_KEY"] = key
    try:
        asyncio.run(generate('{"topic":"Try a weekend project","goal":"Free time","focus":"career"}'))
    except HTTPException as exc:
        sys.exit(exc.detail)
    print("Groq test passed. Starting Elsevoy.")
    uvicorn.run(app, host="127.0.0.1", port=8000)
