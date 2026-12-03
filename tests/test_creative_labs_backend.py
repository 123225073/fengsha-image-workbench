import gzip
import io
import json
import tempfile
import threading
import time
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch
from concurrent.futures import ThreadPoolExecutor

from PIL import Image

import commercial_provider as provider
import commercial_workspace as commercial
import workspace_server as server


class PlanTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        root = Path(folder.name)
        for name, value in (("DATA", root), ("DATABASE", root / "fixture.sqlite3")):
            mock = patch.object(server, name, value)
            mock.start()
            self.addCleanup(mock.stop)
        store = server.setup()
        self.handler = server.WorkspaceHandler.__new__(server.WorkspaceHandler)
        self.handler.server = SimpleNamespace(assets=store)
        self.handler.headers = {}
        self.handler.current_user = lambda db: {"id": 1}
        self.initial_balance = 1_000_000
        with server.database() as db:
            db.execute("INSERT INTO users(id,email,name,password,role,points,created) "
                       "VALUES(1,'fixture@example.invalid','fixture','unused','admin',?,0)", (self.initial_balance,))
        self.model = {"id": "fixture", "name": "fixture", "model": "fixture", "capabilities": ["text", "vision"],
                      "tokenRates": {"input": 1_000_000, "output": 1_000_000}}
        resolver = patch.object(provider, "resolve", return_value=self.model)
        self.resolve = resolver.start()
        self.addCleanup(resolver.stop)
        # Any unexpected model call or network search must fail the test offline.
        chat = patch.object(provider, "chat", side_effect=self.reply)
        self.chat = chat.start()
        self.addCleanup(chat.stop)
        search = patch.object(server.web_search, "lookup", return_value={"sources": []})
        self.search = search.start()
        self.addCleanup(search.stop)
        self.response = '{"prompt":"整理后的提示词"}'

    def reply(self, model, messages, *, receipt, **kwargs):
        receipt["usage"] = {"prompt_tokens": 10, "completion_tokens": 4}
        return self.response

    def plan(self, **fields):
        body = {"mode": "prompt-polish", "message": "测试", "ownerId": "1", "requestId": "repeatable", **fields}
        return self.submit(body)

    def submit(self, body):
        handler = server.WorkspaceHandler.__new__(server.WorkspaceHandler)
        handler.server = self.handler.server
        handler.headers = {}
        handler.current_user = self.handler.current_user
        handler.json_body = lambda limit: body
        with server.database() as db:
            return handler.route(db, "POST", "/api/labs/plan")

    def asset(self, key, data):
        self.handler.server.assets.put(key, data)
        with server.database() as db:
            db.execute("INSERT INTO assets VALUES(?,1,'image.png','image/png',?,0)", (key, len(data)))

    def test_two_images_and_replay_after_attachment_is_removed(self):
        keys = ["a" * 32, "b" * 32]
        for key, color in zip(keys, ("red", "blue")):
            buf = io.BytesIO()
            Image.new("RGB", (8, 8), color).save(buf, "PNG")
            self.asset(key, buf.getvalue())
        first = self.plan(imageIds=keys)
        content = self.chat.call_args.args[1][-1]["content"]
        images = [part["image_url"]["url"] for part in content if part["type"] == "image_url"]
        self.assertEqual(len(set(images)), 2)
        self.assertEqual([part["text"] for part in content[1:] if part["type"] == "text"], ["参考素材 1", "参考素材 2"])
        self.resolve.side_effect = AssertionError("replay should not resolve the model")
        with server.database() as db:
            db.execute("DELETE FROM assets")
        self.assertEqual(self.plan(imageIds=keys), first)
        self.chat.assert_called_once()
        with server.database() as db:
            self.assertEqual(db.execute("SELECT count(*) FROM chat_turns").fetchone()[0], 1)
            self.assertEqual(db.execute("SELECT count(*) FROM ledger WHERE label LIKE '预留%'").fetchone()[0], 1)

    def test_in_flight_duplicate_cannot_charge_or_start_another_turn(self):
        started, resume = threading.Event(), threading.Event()
        def blocked_reply(*args, **kwargs):
            started.set()
            if not resume.wait(5):
                raise AssertionError("fixture wait timed out")
            return self.reply(*args, **kwargs)
        self.chat.side_effect = blocked_reply
        with ThreadPoolExecutor(max_workers=1) as pool:
            pending = pool.submit(self.plan)
            try:
                self.assertTrue(started.wait(5))
                with self.assertRaises(commercial.CommercialError) as error:
                    self.plan()
                self.assertEqual(error.exception.status, 409)
            finally:
                resume.set()
            first = pending.result(5)
        self.assertEqual(self.plan()["plan"], first["plan"])
        self.chat.assert_called_once()

    def test_invalid_responses_release_reserved_points_and_can_start_new_request(self):
        for mode, raw in (("prompt-polish", ""), ("era-morph", "模型未输出 JSON"), ("explode", '{"parts":{}}'),
                          ("storyboard", '{"frames":[]}'), ("infographic", "{}"), ("diorama-research", "{}")):
            with self.subTest(mode=mode):
                self.response = raw
                params = {"mode": mode, "requestId": mode, "webSearch": False}
                with self.assertRaises(commercial.CommercialError) as error:
                    self.plan(**params)
                self.assertEqual(error.exception.status, 422)
                calls = self.chat.call_count
                with self.assertRaises(commercial.CommercialError) as retry:
                    self.plan(**params)
                self.assertEqual(retry.exception.status, 422)
                self.assertEqual(self.chat.call_count, calls)
        with server.database() as db:
            rows = db.execute("SELECT status,price FROM chat_turns").fetchall()
            self.assertTrue(rows and all(tuple(row) == ("failed", 0) for row in rows))
            self.assertEqual(db.execute("SELECT points FROM users WHERE id=1").fetchone()[0], self.initial_balance)
        self.response = '{"prompt":"新方案"}'
        self.assertEqual(self.plan(requestId="new-action")["plan"]["prompt"], "新方案")

    def test_unreadable_reference_rejected_before_call_and_points_restored(self):
        key = "c" * 32
        self.asset(key, b"")
        with self.assertRaises(commercial.CommercialError) as error:
            self.plan(imageId=key)
        self.assertEqual(error.exception.status, 422)
        self.chat.assert_not_called()
        with server.database() as db:
            self.assertEqual(db.execute("SELECT points FROM users WHERE id=1").fetchone()[0], self.initial_balance)

    def test_timelapse_accepts_two_to_ten_frames_and_era_mode_keeps_original_range(self):
        for count in (2, 4, 10):
            frames = [{"year": str(i), "label": f"阶段 {i}", "visualDetails": "光线渐变", "filmStyle": "自然光"}
                      for i in range(count)]
            self.response = json.dumps({"eras": frames}, ensure_ascii=False)
            result = self.plan(mode="era-morph", timelineKind="timelapse", count=count, requestId=f"tl-{count}")
            self.assertEqual(result["plan"]["eras"], frames)
            self.assertIn("延时摄影", self.chat.call_args.args[1][0]["content"])
        calls = self.chat.call_count
        for count in (2, 10):
            with self.assertRaises(server.ApiError):
                self.plan(mode="era-morph", count=count)
        with self.assertRaises(server.ApiError):
            self.plan(mode="era-morph", timelineKind="timelapse", count=11)
        self.assertEqual(self.chat.call_count, calls)

    def test_eighteen_item_ip_kit_is_atomic_and_replay_preserves_jobs_and_points(self):
        self.resolve.return_value = {**self.model, "price": 2, "maxReferences": 3, "capabilities": ["generate"]}
        context = {"documentId": "creative-labs", "tool": "ip_kit", "operation": "generate"}
        jobs = [{"scope": "image", "requestId": f"ip-{i}", "label": f"物料{i}", "size": "1024x1024",
                 "unitPrice": 2, "prompt": "商品摄影", "context": context} for i in range(18)]
        invalid_batches = [
            [*jobs[:-1], {**jobs[-1], "size": "1x1"}],
            [*jobs, {**jobs[-1], "requestId": "19"}],
            [*jobs[:-1], {**jobs[-1], "context": {**context, "tool": "image"}}],
        ]
        for batch in invalid_batches:
            with self.assertRaises(commercial.CommercialError), server.database() as db:
                commercial.submit_jobs(db, 1, {"requests": batch})
            with server.database() as db:
                self.assertEqual(db.execute("SELECT count(*) FROM generation_jobs").fetchone()[0], 0)
                self.assertEqual(db.execute("SELECT count(*) FROM ledger").fetchone()[0], 0)
        with server.database() as db:
            first = commercial.submit_jobs(db, 1, {"requests": jobs})["jobs"]
        with server.database() as db:
            retry = commercial.submit_jobs(db, 1, {"requests": jobs})["jobs"]
            self.assertEqual([row["id"] for row in first], [row["id"] for row in retry])
            self.assertEqual(db.execute("SELECT count(*) FROM generation_jobs").fetchone()[0], 18)
            self.assertEqual(db.execute("SELECT points FROM users WHERE id=1").fetchone()[0], self.initial_balance - 36)

    def test_owner_invalid_attachment_and_bad_count_rejected_before_billing(self):
        for params, status in (({"ownerId": ""}, 409), ({"ownerId": "2"}, 409),
                               ({"imageId": "c" * 32}, 404), ({"imageIds": 1}, 400),
                               ({"mode": "era-morph", "count": "invalid"}, 400),
                               ({"mode": "infographic", "cardCount": True}, 400),
                               ({"mode": "storyboard", "count": 6}, 400)):
            with self.subTest(params=params), self.assertRaises((commercial.CommercialError, server.ApiError)) as error:
                self.plan(**params)
            self.assertEqual(error.exception.status, status)
        self.handler.headers = {"X-Workspace-Owner": ""}
        with self.assertRaises(server.ApiError) as error:
            self.handler.upload_asset(None, 1)
        self.assertEqual(error.exception.status, 409)
        self.chat.assert_not_called()
        with server.database() as db:
            self.assertEqual(db.execute("SELECT count(*) FROM ledger").fetchone()[0], 0)


class TransportTests(unittest.TestCase):
    def test_compression_etag_and_variants(self):
        data = b"static-asset" * 110
        handler = server.WorkspaceHandler.__new__(server.WorkspaceHandler)
        handler.send_response = Mock()
        handler.end_headers = Mock()
        for accepted, compressed in (("gzip;q=0, *;q=1", False), ("notgzip", False), ("gzip", True), ("*", True)):
            headers = {}
            handler.headers = {"Accept-Encoding": accepted}
            handler.send_header = headers.__setitem__
            handler.wfile = io.BytesIO()
            handler.send_public_asset(data, "text/javascript")
            self.assertEqual("Content-Encoding" in headers, compressed)
            self.assertEqual(gzip.decompress(handler.wfile.getvalue()) if compressed else handler.wfile.getvalue(), data)
            self.assertEqual(headers["Vary"], "Accept-Encoding")
            etag = headers["ETag"]
            self.assertTrue(etag.startswith("W/"))
        handler.headers = {"If-None-Match": etag}
        handler.send_public_asset(data, "text/javascript")
        handler.send_response.assert_called_with(304)
        self.assertEqual(headers["Vary"], "Accept-Encoding")

    def test_weather_is_available_to_guests_and_caps_upstream_data(self):
        handler = server.WorkspaceHandler.__new__(server.WorkspaceHandler)
        handler.path = "/api/labs/weather?city=Tokyo"
        handler.current_user = Mock(side_effect=AssertionError("weather must work without a logged-in user"))
        with patch.object(server, "weather_json", side_effect=[
            {"results": [{"name": "Tokyo", "latitude": 35, "longitude": 139}]},
            {"current": {"weather_code": 0, "temperature_2m": 14}}]):
            result = handler.route(None, "GET", "/api/labs/weather")
        self.assertTrue(result["live"])
        with patch.object(server, "url_open", return_value=io.BytesIO(b"x" * (server.MAX_WEATHER_BYTES + 1))):
            with self.assertRaises(ValueError):
                server.weather_json("https://example.invalid", time.monotonic() + 1)
        with patch.object(server, "url_open") as outbound, self.assertRaises(TimeoutError):
            server.weather_json("https://example.invalid", time.monotonic() - 1)
        outbound.assert_not_called()
