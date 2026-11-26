import json
import unittest
from unittest.mock import patch

import commercial_projects as projects
import commercial_provider as provider
import commercial_workspace as commercial
import workspace_server as server
import test_context_and_billing as fixtures


class PosterHistoryTests(unittest.TestCase):
    setUp = fixtures.BillingAndHistoryTests.setUp

    def test_workspace_save_can_retry_a_committed_payload_without_replacing_newer_work(self):
        with server.database() as db:
            profile = lambda: db.execute("SELECT * FROM users WHERE id=1").fetchone()
            initial = profile()["revision"]
            body = {"revision": initial, "workspace": {"poster": {"title": "保留本地稿"}}}
            with self.assertRaises(server.ApiError) as switched:
                server.update_workspace(db, profile(), {**body, "ownerId": 2})
            self.assertEqual(switched.exception.status, 409)
            self.assertEqual(profile()["revision"], initial)
            self.assertEqual(server.update_workspace(db, profile(), body), initial + 1)
            self.assertEqual(server.update_workspace(db, profile(), body), initial + 1)
            self.assertEqual(server.update_workspace(db, profile(), {**body, "revision": initial + 1}), initial + 1)
            self.assertEqual(profile()["revision"], initial + 1)
            server.update_workspace(db, profile(), {"revision": initial + 1, "workspace": {"poster": {"title": "新稿件"}}})
            with self.assertRaises(server.ApiError) as stale:
                server.update_workspace(db, profile(), body)
            self.assertEqual(stale.exception.status, 409)
            self.assertEqual(json.loads(profile()["workspace"])["poster"]["title"], "新稿件")

    def submit(self, db, request='one', copy=None):
        model = {'id': 'fixture', 'name': 'fixture', 'model': 'fixture', 'price': 0,
                 'maxReferences': 0, 'capabilities': ['generate']}
        with patch.object(provider, 'resolve', return_value=model):
            return commercial.submit_jobs(db, 1, {'requests': [{
                'requestId': request, 'scope': 'poster', 'prompt': 'A landscape illustration',
                'label': 'poster fixture', 'size': '100x100', 'unitPrice': 0,
                'context': {'documentId': 'project-a', 'formatId': 'main', 'posterCopy': copy or {
                    'title': '第一版', 'subtitle': '', 'date': '', 'logoId': '', 'qrId': ''}}}]})['jobs'][0]

    def test_generated_manual_poster_keeps_its_original_copy(self):
        with server.database() as db:
            first = self.submit(db)
            db.execute("UPDATE generation_jobs SET status='succeeded' WHERE id=?", (first['id'],))
            second = self.submit(db, 'two', {'title': '第二版', 'subtitle': '', 'date': '', 'logoId': '', 'qrId': ''})
            self.assertEqual(first['context']['posterCopy']['title'], '第一版')
            self.assertEqual(second['context']['posterCopy']['title'], '第二版')

    def test_copy_cannot_reference_another_users_asset(self):
        with server.database() as db:
            with self.assertRaises(commercial.CommercialError):
                self.submit(db, copy={'logoId': 'f' * 32})
            self.assertEqual(db.execute('SELECT count(*) FROM generation_jobs').fetchone()[0], 0)

    def test_project_roundtrip_preserves_all_dialogues_and_document_identity(self):
        poster = {'documentId': 'a' * 32, 'discussion': [{'question': '当前', 'reply': '回答'}],
                  'advisorSessionId': 'current', 'visuals': {'main': 'b' * 32},
                  'advisorHistory': [{'sessionId': str(i), 'discussion': [{'question': str(i), 'reply': '已保存'}],
                                      'proposal': {'prompt': str(i)}} for i in range(11)]}
        with server.database() as db:
            closed = projects.switch_poster(db, 1, {'poster': poster, 'uploads': {}}, '')
            saved = projects.poster_history(db, 1)[0]['id']
            reopened = projects.switch_poster(db, 1, closed, saved)['poster']
        self.assertEqual(reopened['documentId'], poster['documentId'])
        self.assertEqual(reopened['advisorHistory'], poster['advisorHistory'])
        self.assertEqual(reopened['visuals'], poster['visuals'])

    def test_current_project_results_survive_global_job_list_limit(self):
        with server.database() as db:
            first = self.submit(db)
            db.execute("UPDATE generation_jobs SET status='succeeded' WHERE id=?", (first['id'],))
            db.execute('UPDATE users SET workspace=? WHERE id=1', (json.dumps({'poster': {'documentId': 'project-a'}}),))
            row = db.execute('SELECT * FROM generation_jobs WHERE id=?', (first['id'],)).fetchone()
            columns = list(row.keys())
            for i in range(205):
                data = dict(row)
                payload = json.loads(row['payload'])
                payload['context']['documentId'] = 'other-project'
                data.update(id=f'{i:032x}', request_id=str(i), payload=json.dumps(payload))
                db.execute(f"INSERT INTO generation_jobs({','.join(columns)}) VALUES({','.join('?' for _ in columns)})", tuple(data[k] for k in columns))
            handler = object.__new__(server.WorkspaceHandler)
            self.assertIn(first['id'], [job['id'] for job in handler.jobs_snapshot(db, 1, True)])
            self.assertEqual(handler.jobs_snapshot(db, 2, True), [])

    def test_poster_supports_concurrent_variant_slots_and_validates_source_asset(self):
        model = {'id': 'fixture', 'name': 'fixture', 'model': 'fixture', 'price': 0,
                 'maxReferences': 0, 'capabilities': ['generate']}
        with server.database() as db, patch.object(provider, 'resolve', return_value=model):
            submitted = commercial.submit_jobs(db, 1, {'requests': [
                {'requestId': 'var-1', 'scope': 'poster', 'prompt': 'Poster A', 'label': '海报方案1', 'size': '100x100',
                 'unitPrice': 0, 'context': {'documentId': 'project-a', 'formatId': 'feed', 'variantSlot': 'm1_1', 'posterPromptOnly': True}},
                {'requestId': 'var-2', 'scope': 'poster', 'prompt': 'Poster B', 'label': '海报方案2', 'size': '100x100',
                 'unitPrice': 0, 'context': {'documentId': 'project-a', 'formatId': 'feed', 'variantSlot': 'm1_2', 'posterPromptOnly': True}},
            ]})
            self.assertEqual(len(submitted['jobs']), 2)
            with self.assertRaises(commercial.CommercialError) as dup:
                commercial.submit_jobs(db, 1, {'requests': [
                    {'requestId': 'var-dup', 'scope': 'poster', 'prompt': 'Poster A dup', 'label': '海报方案1', 'size': '100x100',
                     'unitPrice': 0, 'context': {'documentId': 'project-a', 'formatId': 'feed', 'variantSlot': 'm1_1', 'posterPromptOnly': True}},
                ]})
            self.assertEqual(dup.exception.status, 409)
            with self.assertRaises(commercial.CommercialError) as bad_source:
                commercial.submit_jobs(db, 1, {'requests': [
                    {'requestId': 'bad-src', 'scope': 'poster', 'prompt': 'Refine', 'label': '微调', 'size': '100x100',
                     'unitPrice': 0, 'context': {'documentId': 'project-a', 'formatId': 'feed', 'variantSlot': 'r1', 'sourceAssetId': 'e' * 32}},
                ]})
            self.assertEqual(bad_source.exception.status, 400)


if __name__ == '__main__':
    unittest.main()
