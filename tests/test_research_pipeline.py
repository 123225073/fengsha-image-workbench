import json
import unittest
from unittest.mock import patch

import commercial_provider as provider
import commercial_research as research
import commercial_web_search as web
from test_research_context import BRIEF, LINKS, FOLLOWUP

CODEX_BRIEF = '我想了解Codex这种Agent工具的所有技术，包括工具调用，Skills、MCP、记忆功能，务必让那些想自己开发Agent的人知道怎么开发。'
CODEX_FOLLOWUP = '因为Codex这个Agent工具是挺不错的，所以我必须要你讲解这个Codex Agent的原理和逻辑，而不是要通用的，我记得Codex也已经开源了的，你先联网搜索确认一下。'


class PipelineTests(unittest.TestCase):
    def plan(self):
        return research.build_plan(BRIEF, FOLLOWUP, [LINKS])

    def test_initial_acronym_comparison_splits_targets(self):
        plan = research.build_plan('介绍 RAG 和 SAG2 的区别以及 SAG Wiki 知识库')
        self.assertEqual([item['name'] for item in plan['targets']], ['RAG', 'SAG2', 'SAG Wiki'])

    def test_audience_followup_does_not_replace_the_brief(self):
        plan = research.build_plan('小米 SU7 Ultra 官方参数', '主要给老板讲，技术细节可以少一点')
        self.assertIn('SU7', plan['query'])
        self.assertNotIn('老板', plan['query'])

    def test_codex_replay_uses_current_intent_and_discards_old_sources(self):
        plan = research.build_plan(CODEX_BRIEF, CODEX_FOLLOWUP, ['技术细节要讲清楚'])
        self.assertIn('Codex', plan['query'])
        self.assertIn('开源', plan['query'])
        self.assertNotIn('技术细节要讲清楚', plan['query'])
        self.assertEqual(plan['urls'], list(research.CODEX_IMPLEMENTATION_SOURCES))
        refined = research._parse_plan('{"search":true,"queries":["OpenAI Codex CLI agent loop"]}', plan)
        self.assertIn('OpenAI Codex CLI agent loop', refined['queries'])
        official = {'title': 'Unrolling the Codex agent loop', 'url': 'https://openai.com/index/unrolling-the-codex-agent-loop/', 'snippet': 'Codex CLI execution architecture'}
        wrong = [{'title': '【技术分析】技术细节揭秘', 'url': 'https://www.55188.com/stock', 'snippet': '技术细节'},
                 {'title': 'Codex Alimentarius food safety', 'url': 'https://example.com/food', 'snippet': 'Food standards'}]
        with patch.object(web, '_search_results', return_value=[*wrong, official]), \
             patch.object(research, 'read_source', side_effect=lambda source, query: [{**source, 'pageExcerpt': 'Codex CLI agent loop', 'readStatus': 'read'}]):
            result = research.execute(refined)
        self.assertEqual([source['url'] for source in result['sources']], list(research.CODEX_IMPLEMENTATION_SOURCES))

    def test_followup_asks_about_new_fact_without_repeating_product(self):
        plan = research.build_plan(CODEX_BRIEF, '这次讲讲它怎么调用工具', [CODEX_FOLLOWUP])
        self.assertIn('Codex', plan['query'])
        self.assertIn('调用工具', plan['query'])

    def test_model_can_skip_or_choose_research_for_an_ambiguous_request(self):
        for raw, searches in [('{"search":false}', False), ('not json', False),
                              ('{"search":true,"queries":["stock news"]}', False),
                              ('{"search":true,"queries":["Codex CLI architecture"]}', True)]:
            with self.subTest(raw=raw), patch.object(provider, 'chat', return_value=raw), \
                 patch.object(research, 'execute', return_value={'status': 'ok'}) as execute:
                task = research.Research(CODEX_BRIEF, '具体展开这一点', automatic=True)
                task.prepare({}, {})
                task()
                self.assertEqual(execute.called, searches)

    def test_model_planner_cannot_drop_subject_or_change_version(self):
        plan = self.plan()
        planned = research._parse_plan(json.dumps({'queries': ['WeKnora features', 'SAG-Wiki v9.0.0']}), plan)
        self.assertIn('SAG-Wiki v0.2.7', planned['queries'])
        self.assertFalse(any('9.0.0' in q for q in planned['queries']))

    def test_malformed_planner_uses_deterministic_fallback(self):
        plan = self.plan()
        for output in ('not json', '[]', '{"queries":["主要的意思"]}', '{"queries":[null]}'):
            self.assertEqual(research._parse_plan(output, plan), plan)

    def test_specified_links_read_even_when_search_is_down(self):
        def read(source, query):
            return [{**source, 'pageExcerpt': '官方原文 ' * 30, 'readStatus': 'read'}]
        with patch.object(research, 'read_source', side_effect=read), patch.object(web, '_search_results', return_value=None):
            result = research.execute(self.plan())
        self.assertEqual(result['status'], 'ok')
        self.assertEqual(result['missingTargets'], [])
        self.assertEqual(len(result['sources']), 2)

    def test_second_engine_only_for_uncovered_subject(self):
        def search(query, *, market=''):
            if market == 'zh-fallback':
                return [{'title': 'SAG-Wiki v0.2.7 官方文档', 'url': 'https://sag.example/docs/v0.2.7', 'snippet': 'SAG-Wiki v0.2.7 使用方法'}]
            return [{'title': 'WeKnora 官方文档', 'url': 'https://weknora.example/docs', 'snippet': 'WeKnora 使用方法'},
                    {'title': '主要是什么意思', 'url': 'https://www.iciba.com/word', 'snippet': '主要的意思'}]
        with patch.object(web, '_search_results', side_effect=search) as lookup, patch.object(research, 'read_source', side_effect=lambda s,q: [{**s, 'readStatus': 'unread'}]):
            result = research.execute(self.plan())
        fallback = [call for call in lookup.call_args_list if call.kwargs.get('market') == 'zh-fallback']
        self.assertEqual(len(fallback), 1)
        self.assertIn('SAG-Wiki', fallback[0].args[0])
        self.assertFalse(any('iciba' in source['url'] for source in result['sources']))
        self.assertEqual(result['missingTargets'], [])

    def test_total_failure_is_not_success(self):
        with patch.object(web, '_search_results', return_value=None), patch.object(research, 'read_source', side_effect=lambda s,q: [{**s, 'readStatus': 'unread'}]):
            result = research.execute(self.plan())
        self.assertEqual(result['status'], 'unavailable')
        self.assertEqual(result['missingTargets'], ['WeKnora', 'SAG-Wiki'])

    def test_source_budget_keeps_both_comparison_objects(self):
        sources = [{'title': name, 'url': f'https://example.com/{name}', 'pageExcerpt': '正文' * 15000} for name in ('first', 'second')]
        result = web.bounded_evidence({'query': 'comparison', 'status': 'ok', 'sources': sources})
        self.assertEqual(len(result['sources']), 2)
        self.assertLess(len(json.dumps(result, ensure_ascii=False).encode()), web.MAX_CONTEXT_BYTES)

    def test_private_or_credential_links_never_become_fetch_targets(self):
        self.assertEqual(research.links_in('https://127.0.0.1/ https://10.1.1.1/ https://user:pass@example.com/'), [])
        with self.assertRaises(ValueError):
            research._fetch('https://127.0.0.1/private')

    def test_page_parser_prioritizes_article_not_navigation(self):
        page = web.PageText()
        page.feed('<header>Noise</header><main><article>Original project evidence<script>evil()</script></article></main>')
        self.assertEqual(page.main_lines, ['Original project evidence'])


if __name__ == '__main__':
    unittest.main()
