"""Tests for P0/P1 PPT commercial logic fixes: billing protection, outline tolerance,
dynamic attachment budgets, native PPTX word-wrap/components, and OCR fallback export."""

from io import BytesIO
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from PIL import Image
from pptx import Presentation

import commercial_documents as documents
import commercial_context as context
import commercial_ppt as native
import commercial_provider as provider
import commercial_workspace as workspace
import workspace_server as server


MODEL_128K = {
    "id": "chat-128k",
    "name": "Test128K",
    "model": "chat-128k",
    "capabilities": ["text"],
    "tokenRates": {"input": 1_000_000, "output": 2_000_000},
    "contextWindowTokens": 131_072,
}


def sample_png():
    buf = BytesIO()
    Image.new("RGB", (640, 360), "white").save(buf, "PNG")
    return buf.getvalue()


class OutlineToleranceAndBillingTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        root = Path(self.temp.name)
        for name, value in [("DATA", root), ("DATABASE", root / "fixture.sqlite3")]:
            p = patch.object(server, name, value)
            p.start()
            self.addCleanup(p.stop)
        server.setup()
        with server.database() as db:
            db.execute(
                "INSERT INTO users(id,email,name,password,role,points,created) VALUES(1,'u@e.com','U','h','user',1000000000,1)"
            )
        p = patch.object(provider, "resolve", return_value=MODEL_128K)
        p.start()
        self.addCleanup(p.stop)

    def test_parse_failure_422_releases_all_reserved_points_even_when_model_reported_usage(self):
        def fake_chat(model, messages, **kwargs):
            receipt = kwargs.get("receipt")
            if receipt is not None:
                receipt["usage"] = {"prompt_tokens": 1200, "completion_tokens": 800}
                receipt["requestId"] = "req-422-test"
            return "很抱歉，我无法按要求输出大纲。"

        with patch.object(provider, "chat", side_effect=fake_chat):
            with self.assertRaises(workspace.CommercialError) as raised:
                workspace.chat_task(
                    server.database,
                    1,
                    {"modelId": "chat-128k", "requestId": "req-refund-1", "tokenRates": MODEL_128K["tokenRates"]},
                    "生成大纲",
                    "输出 JSON",
                    "PPT 大纲",
                    parse=workspace.outline_result,
                )
        self.assertEqual(raised.exception.status, 422)
        self.assertEqual(raised.exception.billing["status"], "failed")
        self.assertEqual(raised.exception.billing["charged"], 0)
        with server.database() as db:
            points = db.execute("SELECT points FROM users WHERE id=1").fetchone()[0]
            turn = db.execute("SELECT status, price FROM chat_turns WHERE request_id='req-refund-1'").fetchone()
        self.assertEqual(points, 1_000_000_000, "User must not lose any points on a 422 parse failure")
        self.assertEqual(turn["status"], "failed")
        self.assertEqual(turn["price"], 0)

    def test_outline_extracts_json_from_prose_wrapper_and_trailing_comma(self):
        prose_reply = (
            "好的，这是为您整理的商业汇报大纲：\n"
            "```json\n"
            '[{"title":"项目复盘","detail":"核心目标与结果","layout":"cover",},'
            '{"title":"关键数据","detail":"同比增长 38%","layout":"points",}]\n'
            "```\n希望这份方案符合您的预期！"
        )
        rows = workspace.outline_result(prose_reply)
        self.assertEqual(len(rows), 2)
        self.assertEqual(rows[0][0], "项目复盘")
        self.assertEqual(rows[1][1], "同比增长 38%")

        wrapped = json.dumps({"slides": [{"title": "封面", "detail": "副标题", "layout": "cover"}]})
        self.assertEqual(workspace.outline_result(wrapped), [["封面", "副标题", "cover"]])

        multi_block = (
            "说明：\n```json\n{\"meta\": \"ignored\"}\n```\n大纲如下：\n"
            "```json\n[{\"title\":\"首页\",\"detail\":\"内容\",\"layout\":\"cover\"}]\n```"
        )
        self.assertEqual(workspace.outline_result(multi_block), [["首页", "内容", "cover"]])

        with self.assertRaises(workspace.CommercialError) as empty_deck:
            workspace.planned_outline_result(
                json.dumps([{"title": "只有空章节", "detail": "", "layout": "section"}]),
                {"agenda": True, "sections": False},
                include_citations=False,
            )
        self.assertEqual(empty_deck.exception.status, 422)

    def test_planned_outline_normalizes_extra_or_missing_sections_cover_closing_and_24_page_agenda(self):
        with_unselected_section = [
            {"title": "封面", "detail": "", "layout": "cover"},
            {"title": "空章节页", "detail": "", "layout": "section"},
            {"title": "带正文误标章节", "detail": "实际有详细业务分析", "layout": "section"},
            {"title": "谢谢", "detail": "", "layout": "closing"},
        ]
        res1 = workspace.planned_outline_result(
            json.dumps(with_unselected_section), {"agenda": False, "sections": False}, include_citations=False
        )
        self.assertEqual([r[2] for r in res1], ["cover", "points", "closing"])
        self.assertEqual(res1[1][0], "带正文误标章节")

        missing_bookends = [
            {"title": "业务现状", "detail": "当前转化率 12%", "layout": "points", "chapter": "现状分析"},
            {"title": "增长方案", "detail": "三步落地", "layout": "process"},
        ]
        res2 = workspace.planned_outline_result(
            json.dumps(missing_bookends), {"agenda": True, "sections": True}, include_citations=False
        )
        self.assertEqual(res2[0][2], "cover")
        self.assertEqual(res2[1][2], "agenda")
        self.assertEqual(res2[2][2], "section")
        self.assertEqual(res2[-1][2], "closing")

        full_24 = [
            {"title": "封面", "detail": "", "layout": "cover"},
            *({"title": f"正文 {i}", "detail": "内容", "layout": "points"} for i in range(1, 23)),
            {"title": "感谢聆听", "detail": "", "layout": "closing"},
        ]
        res3 = workspace.planned_outline_result(
            json.dumps(full_24), {"agenda": True, "sections": False}, include_citations=False
        )
        self.assertEqual(len(res3), 24)
        self.assertEqual(res3[0][2], "cover")
        self.assertEqual(res3[1][2], "agenda")
        self.assertEqual(res3[-1][2], "closing")


class DynamicBudgetAndExportUpgradeTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        root = Path(self.temp.name)
        for name, value in [("DATA", root), ("DATABASE", root / "fixture.sqlite3")]:
            p = patch.object(server, name, value)
            p.start()
            self.addCleanup(p.stop)
        server.setup()
        with server.database() as db:
            db.execute(
                "INSERT INTO users(id,email,name,password,role,points,created) VALUES(1,'u@e.com','U','h','user',1000000000,1)"
            )
            db.execute(
                "INSERT INTO assets(id,user_id,name,mime,size,created) VALUES('a1',1,'short.txt','text/plain',100,1)"
            )
            db.execute(
                "INSERT INTO assets(id,user_id,name,mime,size,created) VALUES('a2',1,'long.txt','text/plain',24000,1)"
            )
        p = patch.object(provider, "resolve", return_value=MODEL_128K)
        p.start()
        self.addCleanup(p.stop)

    def test_slide_prompt_revision_accepts_full_visual_plan_and_bounds_suggestion(self):
        handler = object.__new__(server.WorkspaceHandler)
        handler.current_user = Mock(return_value={"id": 1, "role": "user"})
        handler.headers = {"Accept": "application/json"}
        plan = "关系节点→下一步\n" * 650 + "末尾已确认关系"
        handler.json_body = Mock(return_value={"title": "设备诊断", "change": "强调关键信号",
            "prompt": plan, "modelId": MODEL_128K["id"], "tokenRates": MODEL_128K["tokenRates"],
            "requestId": "revise-long-plan", "webSearch": False})

        def answer(model, messages, **kwargs):
            self.assertIn("末尾已确认关系", messages[-1]["content"])
            kwargs["receipt"]["usage"] = {"prompt_tokens": 8000, "completion_tokens": 900}
            return "优化" * 2400

        with patch.object(provider, "chat", side_effect=answer), server.database() as db:
            result = handler.route(db, "POST", "/api/ppt/revise-slide")
        self.assertEqual(result["prompt"], ("优化" * 2400)[:4500])

    def test_dynamic_material_budget_exceeds_legacy_11k_and_succeeds_end_to_end_through_start_chat_and_memory_plan(self):
        short_doc = "短文档内容。" * 20
        long_doc = "长篇业务分析数据" * 2800  # 22,400 CJK chars (~67KB UTF-8, > 11k legacy cap & > 12k raw chat limit)

        handler = object.__new__(server.WorkspaceHandler)
        handler.current_user = Mock(return_value={"id": 1, "role": "user"})
        handler.server = Mock()
        handler.server.assets = Mock()
        handler.server.assets.read.side_effect = lambda aid: (short_doc if aid == "a1" else long_doc).encode("utf-8")
        handler.headers = {"Accept": "application/json"}
        handler.json_body = Mock(return_value={
            "modelId": "chat-128k",
            "tokenRates": MODEL_128K["tokenRates"],
            "requestId": "req-e2e-large-doc-1",
            "brief": "做一份分析汇报",
            "assetIds": ["a1", "a2"],
            "webSearch": False,
        })

        seen_messages = []

        def fake_chat(model, messages, **kwargs):
            seen_messages.extend(messages)
            receipt = kwargs.get("receipt")
            if receipt is not None:
                receipt["usage"] = {"prompt_tokens": 5000, "completion_tokens": 200}
            return "已完整阅读两份资料并整理核心建议。"

        with patch.object(provider, "chat", side_effect=fake_chat):
            with server.database() as db:
                result = handler.route(db, "POST", "/api/ppt/discuss")

        self.assertEqual(result["reply"], "已完整阅读两份资料并整理核心建议。")
        user_payload = seen_messages[-1]["content"]
        self.assertIn(short_doc, user_payload)
        self.assertIn(long_doc, user_payload)
        warnings = result.get("warnings", [])
        self.assertTrue(any("已完整读取 2 份资料" in w for w in warnings), f"Expected summary warning, got: {warnings}")

    def test_materials_share_token_and_character_limits_without_changing_document_order(self):
        docs = [("长中文", "原始业务材料。" * 4000), ("短文", "准确数值 15.8"), ("ASCII", "source " * 3400)]
        for limit, chars in [(2200, 70_000), (80_000, 2200), (4, 500), (400, 2)]:
            with self.subTest(tokens=limit, characters=chars):
                warnings = []
                material = server.ppt_materials(docs, limit, chars, warnings)
                self.assertLessEqual(context.estimate_tokens(material), limit)
                self.assertLessEqual(len(material), chars)
                self.assertTrue(warnings)
                if min(limit, chars) > 4:
                    self.assertIn("准确数值 15.8", material)
                    self.assertLess(material.index("长中文"), material.index("短文"))
                    self.assertLess(material.index("短文"), material.index("ASCII"))

    def test_focused_outline_uses_full_neighbors_and_discloses_distant_excerpts_only_under_pressure(self):
        pages = [{"title": f"第{i}页标题", "detail": f"要点{i}。"+ "项目背景" * 330 + f"细节末尾{i}。",
                  "layout": "points", "chapter": "现场分析"} for i in range(1, 21)]
        handler = object.__new__(server.WorkspaceHandler)
        handler.current_user = Mock(return_value={"id": 1, "role": "user"})
        handler.language_task = Mock()
        handler.json_body = Mock()
        request = {"brief": "调研汇报", "webSearch": False, "message": "仅修改第十页结论。",
                   "currentOutline": pages, "focusedOutline": {"page": 10, "slide": pages[9], "nearby": "旧客户端相邻页标题"}}
        for endpoint, size in [("refine-page", 32768), ("discuss", 32768), ("refine-page", 131072)]:
            with self.subTest(endpoint=endpoint, window=size), server.database() as db:
                handler.json_body.return_value = {**request, **({"targetPage": 10} if endpoint == "discuss" else {})}
                with patch.object(provider, "resolve", return_value={**MODEL_128K, "contextWindowTokens": size}):
                    handler.route(db, "POST", "/api/ppt/" + endpoint)
                args, kwargs = handler.language_task.call_args
                prompt, system = args[3], args[4]
                self.assertIn(request["message"], prompt)
                for i in (9, 10, 11):
                    self.assertIn(pages[i-1]["detail"], prompt)
                self.assertIn(pages[0]["title"], prompt)
                self.assertIn("要点1。", prompt)
                self.assertLessEqual(server.ppt_prompt_cost(system, prompt), int(size * .8) - kwargs.get("max_output", 4096))
                if size == 32768:
                    self.assertNotIn(pages[0]["detail"], prompt)
                    self.assertTrue(any("17 页" in note for note in kwargs["warnings"]))
                else:
                    self.assertIn(pages[0]["detail"], prompt)
                    self.assertEqual(kwargs["warnings"], [])
        with server.database() as db:
            handler.json_body.return_value = {k: v for k, v in request.items() if k != "currentOutline"}
            handler.route(db, "POST", "/api/ppt/refine-page")
            self.assertIn("旧客户端相邻页标题", handler.language_task.call_args.args[3])
        self.assertTrue(pages[0]["detail"].endswith("细节末尾1。"))

    def test_outline_routes_pass_named_visual_context_and_preserve_plans_on_text_only_edits(self):
        page = {"title": "输入和规则决定输出", "detail": "核对条件后执行规则。", "layout": "mechanism",
                "keyTakeaway": "条件要能核对。", "visualPlan": {"nodes": ["输入 → 核对条件 → 输出"]}}
        updated = {"title": "缩短后的标题", "detail": page["detail"], "layout": page["layout"]}
        handler = object.__new__(server.WorkspaceHandler)
        handler.current_user = Mock(return_value={"id": 1, "role": "user"})
        handler.language_task = Mock()
        handler.json_body = Mock()
        request = {"brief": "机制分享", "message": "只缩短标题。", "webSearch": False, "currentOutline": [page]}
        with server.database() as db:
            for route in ("outline", "refine-page"):
                with self.subTest(route=route):
                    handler.json_body.return_value = {**request, "focusedOutline": {"page": 1, "slide": page}}
                    handler.route(db, "POST", "/api/ppt/" + route)
                    args = handler.language_task.call_args.args
                    self.assertIn('"visualPlan":{"nodes":["输入 → 核对条件 → 输出"]}', args[3])
                    self.assertIn('"keyTakeaway":"条件要能核对。"', args[3])
                    if route == "outline":
                        changes = args[7](json.dumps([{"op": "update", "page": 1, "slide": updated}]))
                    else:
                        changes = args[7](json.dumps({"reply": "已缩短", "slide": updated}))["changes"]
                    self.assertEqual(changes[0]["slide"][4],
                                     {"keyTakeaway": page["keyTakeaway"], "visualPlan": page["visualPlan"]})

    def test_small_window_protects_nearby_visual_plans_and_limits_distant_takeaways(self):
        meta = lambda i: {"keyTakeaway": f"结论{i} " + "依据" * 100, "visualPlan": {"diagramType": f"机制{i}"}}
        pages = [[f"标题{i}", "完整正文。" * 40, "mechanism", "章节", meta(i)] for i in range(15)]
        warnings = []
        full = server.ppt_outline_context(pages, 8, 4500, 12_000, warnings, pressure_budget=0)
        minimum = server.ppt_outline_context(pages, 8, context.estimate_tokens(full) - 300, 12_000,
                                             warnings, pressure_budget=0)
        self.assertLess(context.estimate_tokens(minimum), context.estimate_tokens(full))
        self.assertLessEqual(context.estimate_tokens(minimum), context.estimate_tokens(full) - 300)
        self.assertIn("结论0", minimum)
        self.assertNotIn("机制0", minimum)
        for index in (6, 7, 8):
            self.assertIn(json.dumps(meta(index)["visualPlan"], ensure_ascii=False, separators=(",", ":")), minimum)
            self.assertIn(meta(index)["keyTakeaway"], minimum)
        with self.assertRaisesRegex(server.ApiError, "目标页及相邻页"):
            server.ppt_outline_context(pages, 8, 8, 12_000, [], pressure_budget=0)

    def test_native_pptx_enables_word_wrap_removes_vertical_tabs_and_adds_layout_components(self):
        slides = [
            {"title": "年度商业计划", "detail": "面向核心管理层", "layout": "cover"},
            {"title": "核心要点", "detail": "第一项指标实现大幅增长，且在多个区域同步落地验证。\n第二项推进计划明确。", "layout": "points"},
            {"title": "方案对照", "detail": "方案 A 成本更低\n方案 B 吞吐更高", "layout": "comparison"},
            {"title": "实施流程", "detail": "调研立项\n试点验证\n全面推广", "layout": "process"},
            {"title": "感谢聆听", "detail": "欢迎提问", "layout": "closing"},
        ]
        raw = native.export_native(slides, {"name": "基础·商务蓝"})
        deck = Presentation(BytesIO(raw))
        self.assertEqual(len(deck.slides), 5)
        for slide in deck.slides:
            for shape in slide.shapes:
                if shape.has_text_frame and shape.name.startswith("可编辑"):
                    self.assertTrue(shape.text_frame.word_wrap, f"{shape.name} must have word_wrap=True")
                    self.assertNotIn("\v", shape.text, f"{shape.name} must not contain hard \\v breaks")
        process_names = {s.name for s in deck.slides[3].shapes}
        self.assertIn("步骤徽章 1", process_names)
        self.assertIn("步骤序号 1", process_names)
        points_names = {s.name for s in deck.slides[1].shapes}
        self.assertIn("正文背景卡", points_names)
        self.assertIn("主题顶带", points_names)

    def test_editable_export_graceful_fallback_to_image_when_ocr_unavailable(self):
        image_only = []
        with patch.object(documents, "_run_ocr", side_effect=documents.DocumentError("OCR 不可用")):
            content = documents.export_presentation(
                [{"image": sample_png(), "title": "封面"}],
                auto=True,
                image_only_pages=image_only,
                fallback_to_image=True,
            )
        deck = Presentation(BytesIO(content))
        self.assertEqual(len(deck.slides), 1)
        self.assertEqual(image_only, [1])

    def test_all_index_html_frontend_assets_are_registered_in_server_allowlist(self):
        import re
        html = (server.ROOT / "frontend" / "index.html").read_text(encoding="utf-8")
        refs = re.findall(r'(?:href|src)="(/frontend/[^"]+)"', html)
        dynamic_routes = {"/frontend/ppt-reference-catalog.js"}
        self.assertIn("/frontend/studio-3d.css", refs)
        self.assertIn("/frontend/studio-3d.js", refs)
        for ref in refs:
            if ref in dynamic_routes:
                continue
            self.assertIn(ref, server.FRONTEND, f"{ref} referenced by index.html is missing from server.FRONTEND")
            asset_path, _ = server.FRONTEND[ref]
            self.assertTrue(asset_path.exists(), f"{asset_path} does not exist on disk")


if __name__ == "__main__":
    unittest.main()
