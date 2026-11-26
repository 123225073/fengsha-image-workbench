import json
import unittest

import commercial_ppt as ppt
import commercial_ppt_brief as brief
import commercial_workspace as workspace


class OutlinePlanningTests(unittest.TestCase):
    def setUp(self):
        self.page = {
            "title": "规则引擎执行已定义的判断", "detail": "核对输入条件\n满足规则后输出结论",
            "layout": "mechanism", "chapter": "推理机制", "keyTakeaway": "决策依赖规则和输入事实。",
            "visualPlan": {"diagramType": "推理流程", "composition": "由左到右", "emphasis": "规则命中",
                           "nodes": ["输入事实 → 核对规则", "命中规则 → 输出结论"]},
        }
        self.rows = workspace.outline_result(json.dumps([self.page]))

    def test_planned_rows_keep_page_text_separate_and_roundtrip_new_and_legacy_shapes(self):
        old = [["封面", "", "cover"], ["旧正文", "数值 12"], ["旧主题", "", "points", "章节"],
               ["空章节", "", "points", ""], ["旧分隔", "", "section", "", "03"]]
        self.assertEqual(workspace.outline_result(json.dumps(old)), old)
        row = self.rows[0]
        self.assertEqual(row[:4], [self.page[key] for key in ("title", "detail", "layout", "chapter")])
        self.assertEqual(row[4], {key: self.page[key] for key in ("keyTakeaway", "visualPlan")})
        self.assertEqual(workspace.outline_page_object(row), self.page)
        numbered = [*row, "03"]
        self.assertEqual(workspace.outline_result(json.dumps([numbered])), [numbered])
        self.assertEqual(workspace.outline_page_object(numbered), self.page)

        options = {"agenda": True, "sections": True}
        planned = workspace.planned_outline_result(json.dumps([
            {"title": "主题", "detail": "", "layout": "cover"}, self.page,
            {"title": "结束", "detail": "", "layout": "closing"}]), options, include_citations=False)
        self.assertEqual([r[2] for r in planned], ["cover", "agenda", "section", "mechanism", "closing"])
        self.assertEqual(planned[2][0], self.page["chapter"])
        self.assertEqual(planned[3], row)

    def test_focused_and_full_edits_inherit_omitted_fields_without_modifying_the_original(self):
        patch = {"title": "精简标题", "detail": "原文事实", "layout": "mechanism",
                 "visualPlan": {"composition": "由上到下"}}
        focus = workspace.focused_outline_result(json.dumps({"reply": "已调整", "slide": patch}), 1,
                                                 previous_slide=self.rows[0])
        inserted = {"title": "确认判断", "detail": "证据", "layout": "comparison", "keyTakeaway": "结论"}
        changes = workspace.outline_changes(json.dumps([
            {"op": "update", "page": 1, "slide": patch}, {"op": "insert", "after": 1, "slide": inserted},
            {"op": "move", "page": 2, "after": 0}, {"op": "delete", "page": 3}]), 3,
            previous_rows=[*self.rows, ["原页二", ""], ["原页三", ""]])
        self.assertEqual(focus["changes"], changes[:1])
        expected = {**self.page, **patch, "visualPlan": {**self.page["visualPlan"], **patch["visualPlan"]}}
        self.assertEqual(workspace.outline_page_object(changes[0]["slide"]), expected)
        self.assertEqual(changes[1]["slide"], ["确认判断", "证据", "comparison", "", {"keyTakeaway": "结论"}])
        self.assertEqual(changes[2:], [{"op": "move", "page": 2, "after": 0}, {"op": "delete", "page": 3}])
        self.assertEqual(workspace.outline_page_object(self.rows[0]), self.page)
        clear = {**patch, "keyTakeaway": None, "visualPlan": None}
        refined = workspace.focused_outline_result(json.dumps({"reply": "清除图示", "slide": clear}), 1,
                                                    previous_slide=self.rows[0])["changes"][0]["slide"]
        self.assertEqual(refined, ["精简标题", "原文事实", "mechanism", "推理机制"])

    def test_all_layouts_parse_with_optional_metadata_and_invalid_values_do_not_overwrite(self):
        pages = [{**self.page, "layout": layout, "chapter": "", "visualPlan": None} for layout in sorted(ppt.LAYOUTS)]
        self.assertEqual(len(pages), 13)
        self.assertEqual([r[2] for r in workspace.outline_result(json.dumps(pages))], sorted(ppt.LAYOUTS))
        partial = {**self.page, "chapter": "", "keyTakeaway": None, "visualPlan": {"nodes": ["已知关系"]}}
        self.assertEqual(workspace.outline_result(json.dumps([partial]))[0][4], {"visualPlan": {"nodes": ["已知关系"]}})
        for fields in ({"keyTakeaway": {"bad": 1}}, {"keyTakeaway": "长" * 301}, {"visualPlan": "坏数据"},
                       {"visualPlan": {"nodes": "应为数组"}}, {"visualPlan": {"nodes": [1]}},
                       {"visualPlan": {"nodes": ["关系"] * 13}}, {"visualPlan": {"composition": "长" * 601}}):
            with self.subTest(fields=str(fields)[:40]):
                for call in (
                    lambda: workspace.outline_result(json.dumps([{**self.page, **fields}])),
                    lambda: workspace.outline_changes(json.dumps([{"op": "update", "page": 1,
                        "slide": {**self.page, **fields}}]), 1, previous_rows=self.rows),
                    lambda: workspace.focused_outline_result(json.dumps({"reply": "更新",
                        "slide": {**self.page, **fields}}), 1, previous_slide=self.rows[0]),
                ):
                    with self.assertRaises(workspace.CommercialError) as error:
                        call()
                    self.assertEqual(error.exception.status, 422)
        self.assertEqual(workspace.outline_page_object(self.rows[0]), self.page)

    def test_stage_prompts_keep_user_rules_and_describe_matching_layout_and_visual_schema(self):
        custom = "为现有课程保留每章的问题作为标题。"
        for stage in (brief.OUTLINE_PROMPT, brief.REFINE_OUTLINE_PROMPT, brief.REFINE_PAGE_PROMPT):
            system = brief.editorial_system(stage, custom)
            self.assertIn(custom, system)
            self.assertNotIn(brief.DEFAULT_EDITORIAL_PROMPT, system)
            self.assertIn(brief.OUTLINE_PAGE_FORMAT, system)
        schema = json.loads(brief.OUTLINE_PAGE_FORMAT)
        self.assertEqual(set(schema["layout"].split(" ")[0].split("|")), ppt.LAYOUTS)
        self.assertEqual(set(schema["visualPlan"]), {"diagramType", "composition", "nodes", "emphasis"})
        self.assertIn("20%", brief.OUTLINE_PROMPT)
        self.assertIn("65%", brief.OUTLINE_PROMPT)
