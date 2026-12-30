import os,tempfile,unittest
from fastapi.testclient import TestClient
from api.main import app
from unittest.mock import patch
class Account(unittest.TestCase):
 def test_flow(self):
  with tempfile.TemporaryDirectory() as td,patch.dict(os.environ,{'ELSEVOY_DB':td+'/test.db','OPENAI_API_KEY':'','GROQ_API_KEY':''}):
   c=TestClient(app,headers={'x-elsevoy':'1'})
   p=dict(decision='Move?',priority='money',focus='move',income=70000,expenses=40000,savings=100000,hours=12,pay=140000,cost=80000,upfront=150000,free=8,gap=0)
   def auth(u,act='register'):
    assert c.post('/account/auth/'+act,json=dict(username=u,password='test-password-1234')).status_code==200
   assert c.put('/account/profile',json=p).status_code==401
   auth('alice')
   assert c.put('/account/profile',json=p).json()['profile']==p
   assert c.put('/account/profile',json=dict(p,hours=200)).status_code==422
   assert c.post('/coach',json=p).status_code==503
   c.post('/account/logout')
   auth('bob')
   assert c.get('/account').json()['profile'] is None
   auth('alice','login')
   assert c.get('/account').json()['profile']==p
   assert c.delete('/account/profile').json()['profile'] is None
