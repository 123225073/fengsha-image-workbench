import sqlite3
import tempfile
import unittest
from pathlib import Path
import commercial_projects as projects
import commercial_workspace as commercial
import workspace_server as server


class PosterBatchBackendTests(unittest.TestCase):
    def test_poster_document_context_reads_asset_by_id_and_extracts_text(self):
        db = sqlite3.connect(":memory:")
        db.row_factory = sqlite3.Row
        db.executescript("""
            CREATE TABLE assets (id TEXT PRIMARY KEY, user_id INTEGER, name TEXT, mime TEXT, size INTEGER, created INTEGER);
            CREATE TABLE asset_details (asset_id TEXT PRIMARY KEY, trashed INTEGER DEFAULT 0, kind TEXT DEFAULT 'upload');
            INSERT INTO assets VALUES ('doc123', 1, 'guide.txt', 'text/plain', 30, 1);
        """)
        with tempfile.TemporaryDirectory() as tmp:
            assets_dir = Path(tmp)
            (assets_dir / "doc123").write_text("微信小程序推广规范：使用绿色标准版搜一搜卡片", encoding="utf-8")
            docs = commercial.poster_document_context(db, assets_dir, 1, {"docIds": ["doc123"]})
            self.assertEqual(len(docs), 1)
            self.assertEqual(docs[0]["文件名"], "guide.txt")
            self.assertIn("微信小程序推广规范", docs[0]["内容摘要"])
    def test_detect_image_mime_handles_mismatched_and_svg_gif(self):
        self.assertEqual(server.detect_image_mime(b"\x89PNG\r\n\x1a\nrest"), "image/png")
        self.assertEqual(server.detect_image_mime(b"\xff\xd8\xff\xe0rest"), "image/jpeg")
        self.assertEqual(server.detect_image_mime(b"GIF89arest"), "image/gif")
        self.assertEqual(server.detect_image_mime(b"RIFF1234WEBPrest"), "image/webp")
        self.assertEqual(server.detect_image_mime(b'<svg xmlns="http://www.w3.org/2000/svg"></svg>'), "image/svg+xml")
        self.assertIsNone(server.detect_image_mime(b"not an image"))

    def test_poster_scope_uploads_supports_twelve_references_docs_and_badge(self):
        poster_slots = projects.SCOPE_UPLOADS["poster"]
        self.assertIn("poster-product", poster_slots)
        self.assertIn("poster-reference", poster_slots)
        self.assertIn("poster-badge", poster_slots)
        for i in range(2, 12):
            self.assertIn(f"poster-reference{i}", poster_slots)
        for i in range(1, 7):
            self.assertIn(f"poster-doc{i}", poster_slots)
        self.assertIn("logo", poster_slots)
        self.assertIn("qr", poster_slots)

    def test_poster_batch_plan_result_normalizes_and_clamps(self):
        raw = """```json
        {
          "summary": "识别到草根的篮球小程序 6 张界面截图，建议从场景大片、多屏总览与痛点共鸣切入。",
          "cards": [
            {
              "angle": "场景氛围大片",
              "title": "来佛山组一局！",
              "subtitle": "一人也能约 · 一键发起球局",
              "badge": "微信搜一搜：草根的篮球",
              "styleKey": "detail",
              "formatId": "feed",
              "imageIndexes": [1, 1, 99, 0, 3],
              "prompt": "夜景户外篮球场实拍背景与手机界面悬浮展示，橙黑高对比运动大片"
            },
            {
              "angle": "多屏功能总览",
              "title": "缺人找球友，缺局自己组",
              "subtitle": "约球 · 找队 · 找球场一站搞定",
              "styleKey": "invalid_style",
              "formatId": "invalid_fmt",
              "imageIndexes": [],
              "prompt": "三屏错落悬浮展示小程序核心页面，深色科技运动质感"
            }
          ]
        }
        ```"""
        parsed = commercial.poster_batch_plan_result(raw, count=6, asset_count=6, default_format="story")
        self.assertIn("草根的篮球", parsed["summary"])
        self.assertEqual(len(parsed["cards"]), 2)
        c1, c2 = parsed["cards"]
        self.assertEqual(c1["imageIndexes"], [1, 3])
        self.assertEqual(c1["styleKey"], "detail")
        self.assertEqual(c1["formatId"], "feed")
        self.assertEqual(c2["styleKey"], "campaign")
        self.assertEqual(c2["formatId"], "story")
        self.assertEqual(c2["imageIndexes"], [2])

    def test_poster_batch_plan_result_handles_zero_assets(self):
        raw = '[{"angle":"极简大字","title":"周末去打球","subtitle":"全城球友在线约","prompt":"极简运动大字海报"}]'
        parsed = commercial.poster_batch_plan_result(raw, count=4, asset_count=0, default_format="feed")
        self.assertEqual(len(parsed["cards"]), 1)
        self.assertEqual(parsed["cards"][0]["imageIndexes"], [])

    def test_poster_batch_plan_result_rejects_empty(self):
        with self.assertRaises(commercial.CommercialError):
            commercial.poster_batch_plan_result('{"cards":[]}', count=4, asset_count=2)


if __name__ == "__main__":
    unittest.main()
