import os
import json
import unittest
from unittest.mock import patch, AsyncMock
from fastapi.testclient import TestClient
import httpx
import server


class StudioTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(server.app, base_url="https://studio.example")
        env = patch.dict(os.environ, {"VERCEL":"1","GOOGLE_API_KEY":"server-only"}, clear=True)
        env.start()
        self.addCleanup(env.stop)
        self.brief = {"action":"build","prompt":"Bakery","model":"Gemini"}

    def test_auth(self):
        self.assertEqual(self.client.post("/api/studio",json=self.brief).status_code,401)

    def test_empty(self):
        self.assertEqual(self.client.post("/api/studio",json={}).status_code,422)

    def test_personal_key(self):
        reply = httpx.Response(200,request=httpx.Request("POST","https://example.org"),json={"choices":[{"message":{"content":json.dumps({"headline":"Bread","items":[None,{"title":"Loaf"}]})}}]})
        with patch.object(httpx.AsyncClient,"post",new_callable=AsyncMock,return_value=reply) as send:
            response=self.client.post("/api/studio",json={**self.brief,"guided":True},headers={"X-Gemini-Key":"personal-only"})
            self.assertEqual(send.await_count,2)
            for call in send.call_args_list:
                self.assertEqual(call.kwargs["headers"]["Authorization"],"Bearer personal-only")
            self.assertNotIn("personal-only",response.text)
            data=json.loads(response.text.splitlines()[-1])["data"]
            self.assertEqual(data["seo"],"Bread")
            self.assertEqual(len(data["items"]),1)

    def test_no_cross_provider(self):
        self.assertEqual(self.client.post("/api/studio",json={**self.brief,"model":"Groq"},headers={"X-Gemini-Key":"personal"}).status_code,400)

    def test_publish(self):
        for service,host,key in [("Netlify","netlify.app","ssl_url"),("Vercel","vercel.app","url")]:
            url="demo."+host
            payload={"html":"<html>canvas-site</html>"*4,"service":service,"token":"demo"}
            reply=httpx.Response(200,request=httpx.Request("POST","https://example.org"),json={key:("https://" if key=="ssl_url" else "")+url})
            with patch.object(httpx.AsyncClient,"post",new_callable=AsyncMock,return_value=reply),patch.object(httpx.AsyncClient,"get",new_callable=AsyncMock,return_value=httpx.Response(200,text=payload["html"])),patch.object(server.asyncio,"sleep",new_callable=AsyncMock):
                self.assertEqual(self.client.post("/api/publish",json=payload).json(),{"url":"https://"+url,"verified":True})

    def test_missing_token(self):
        self.assertEqual(self.client.post("/api/publish",json={"html":"x"*55,"service":"Vercel"}).status_code,400)
