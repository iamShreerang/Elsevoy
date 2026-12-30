import os, unittest, httpx
from unittest.mock import patch, AsyncMock
from fastapi import HTTPException
from api.main import generate

@patch.dict(os.environ, {"GROQ_API_KEY":"fake", "OPENAI_API_KEY":"unused"},clear=True)
class GroqTests(unittest.IsolatedAsyncioTestCase):
    async def test_reply(self):
        response = httpx.Response(200, request=httpx.Request("POST","https://example.org"),
            json={"choices":[{"message":{"content":"Try it","reasoning":"hidden"}}]})
        with patch("httpx.AsyncClient.post",new_callable=AsyncMock,return_value=response) as post:
            self.assertEqual(await generate("sample"),{"text":"Try it"})
            self.assertEqual(post.await_args.args[0],"https://api.groq.com/openai/v1/chat/completions")
            self.assertEqual(post.await_args.kwargs["json"]["model"],"openai/gpt-oss-120b")
    async def test_limit(self):
        with patch("httpx.AsyncClient.post",new_callable=AsyncMock,return_value=httpx.Response(429)) as post:
            with self.assertRaises(HTTPException) as error:
                await generate("sample")
            self.assertEqual(error.exception.status_code,429)
            post.assert_awaited_once()
