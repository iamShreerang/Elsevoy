import unittest
from unittest.mock import AsyncMock,patch
from fastapi.testclient import TestClient
from api.main import app,current

class DialogueTest(unittest.TestCase):
    def test_context(self):
        c=TestClient(app,headers={'x-elsevoy':'1'})
        data=dict(topic="Missed call",focus="talk",goal="Space")
        app.dependency_overrides[current]=lambda: None
        try:
            self.assertEqual(c.post('/dialogue',json=data).status_code,401)
            app.dependency_overrides[current]=lambda: ('alice',)
            with patch('api.main.generate',new_callable=AsyncMock,return_value={'text':'What would help?'}) as model:
                self.assertEqual(c.post('/dialogue',json={**data,'partner':'private'}).status_code,422)
                model.assert_not_called()
                self.assertEqual(c.post('/dialogue',json=data).status_code,200)
                import json
                self.assertEqual(json.loads(model.await_args.args[0]),data)
        finally:
            app.dependency_overrides.clear()
