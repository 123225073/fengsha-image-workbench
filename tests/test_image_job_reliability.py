"""Queue boundaries and legacy PPT delivery, without accounts or upstream requests."""

from contextlib import nullcontext
import copy
import json
import sqlite3
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Event, Thread
from time import monotonic, sleep
from unittest import TestCase
from unittest.mock import MagicMock, patch

import commercial_provider as provider
import commercial_workspace as workspace
import workspace_server as server


class ImageJobReliabilityTests(TestCase):
    def setUp(self):
        self.image = provider._png_sample()[2]
        self.model = {"id": "a" * 32, "name": "fixture", "model": "fixture-model", "price": 0,
                      "maxReferences": 16, "capabilities": ["generate", "reference", "multiReference"]}

    def test_switched_browser_account_cannot_submit_confirmed_image(self):
        handler = object.__new__(server.WorkspaceHandler)
        handler.current_user = lambda db: {"id": 18}
        handler.json_body = lambda *args: {"ownerId": 17}
        for endpoint in ("/api/jobs", "/api/image-tools/generate_image/execute"):
            with self.subTest(endpoint=endpoint), self.assertRaises(server.ApiError) as caught:
                handler.route(None, "POST", endpoint)
            self.assertEqual(caught.exception.status, 409)

    def test_large_reference_batch_is_rejected_before_model_or_queue(self):
        references = [f"{index:032x}" for index in range(9)]
        with patch.object(workspace, "owned_asset", return_value={"size": 8 * 1024 * 1024}), patch.object(provider, "resolve") as resolve:
            with self.assertRaises(workspace.CommercialError) as caught:
                server.image_tools.quote(None, 17, "generate_from_reference", {"referenceIds": references, "prompt": "fixture"})
            self.assertEqual(caught.exception.status, 413)
            resolve.assert_not_called()

    def test_new_submissions_drop_legacy_automatic_review_without_resolving_a_chat_model(self):
        db = MagicMock()
        db.execute.return_value.fetchone.return_value = None
        request = {"requestId": "fixture", "scope": "ppt", "label": "第 1 页", "prompt": "项目进展",
                   "size": "1920x1080", "unitPrice": 0,
                   "context": {"documentId": "fixture-deck", "index": 0, "phase": "final", "reviewModel": "removed-model"}}
        with patch.object(provider, "resolve", return_value=self.model) as resolve, patch.object(
            workspace, "check_image_policy"
        ), patch.object(workspace, "job_detail", return_value={"id": "fixture"}):
            workspace.submit_jobs(db, 17, {"requests": [request]})
        resolve.assert_called_once_with(db, "image", None, "generate")
        inserts = [call for call in db.execute.call_args_list if call.args[0].startswith("INSERT INTO generation_jobs")]
        self.assertEqual(len(inserts), 1)
        payload = json.loads(inserts[0].args[1][9])
        self.assertNotIn("reviewModel", payload["context"])

    def test_existing_queued_ppt_generates_once_preserving_image_and_original_receipt(self):
        for legacy_review in (False, True):
            with self.subTest(legacy_review=legacy_review):
                db = MagicMock()
                payload = {"prompt": "项目进展", "size": "1920x1080", "imageIds": [], "mask": None,
                           "context": {"phase": "final", **({"reviewModel": "legacy-checker"} if legacy_review else {})}}
                before = copy.deepcopy(payload)
                row = {"id": "fixture-job", "owner": 17, "model_id": self.model["id"], "provider_model": self.model["model"]}
                receipt_seen = []

                def generate(*_args, receipt, **_kwargs):
                    receipt.update(requestId="original-upstream-id", responseId="original-response")
                    receipt_seen.append(receipt)
                    return self.image, "1920x1080"

                with patch.object(provider, "resolve", return_value=self.model) as resolve, patch.object(
                    workspace, "check_image_policy", side_effect=lambda _db, prompt: prompt
                ), patch.object(provider, "generate", side_effect=generate) as generation, patch.object(provider, "chat") as chat:
                    data, size, receipt, note = workspace.run_generation(lambda: nullcontext(db), None, row, payload)
                generation.assert_called_once()
                chat.assert_not_called()
                resolve.assert_called_once()
                self.assertIs(data, self.image)
                self.assertEqual(size, "1920x1080")
                self.assertIs(receipt, receipt_seen[0])
                self.assertEqual(receipt, {"requestId": "original-upstream-id", "responseId": "original-response"})
                self.assertEqual(payload, before)
                self.assertEqual(bool(note), legacy_review)
                if note:
                    self.assertIn("手工核对", note)

    def test_duplicate_queue_request_reuses_original_job_without_new_model_or_charge(self):
        db = MagicMock()
        existing = {"id": "existing-job", "status": "queued"}
        db.execute.return_value.fetchone.return_value = existing
        with patch.object(provider, "resolve") as resolve, patch.object(workspace, "change_points") as charge, patch.object(
            workspace, "job_record", side_effect=lambda row: dict(row)
        ):
            result = workspace.submit_jobs(db, 17, {"requests": [{"requestId": "already-submitted"}]})
        self.assertEqual(result, {"jobs": [existing]})
        resolve.assert_not_called()
        charge.assert_not_called()
        self.assertEqual(db.execute.call_count, 1)

    def test_entire_ppt_queues_atomically_and_worker_drains_in_submission_order(self):
        requests = [{"requestId": f"slide-{index}", "scope": "ppt", "label": f"Page {index + 1}",
                     "prompt": "A sample slide", "size": "1920x1080", "unitPrice": 1,
                     "context": {"documentId": "deck", "generationId": "revision", "index": index, "phase": "board"}}
                    for index in range(17)]
        model = {**self.model, "price": 1}
        with TemporaryDirectory() as folder, patch.multiple(server, DATA=Path(folder), DATABASE=Path(folder) / "fixture.sqlite3"), patch.object(
                provider, "resolve", return_value=model):
            server.setup()
            with server.database() as db:
                db.execute("INSERT INTO users(id,email,name,password,points,created) VALUES(1,'fixture@example.invalid','Fixture','unused',100,0)")
                db.execute("UPDATE generation_settings SET concurrency=2")
            with self.assertRaisesRegex(workspace.CommercialError, "尺寸"), server.database() as db:
                workspace.submit_jobs(db, 1, {"requests": [*requests[:-1], {**requests[-1], "size": "1x1"}]})
            with server.database() as db:
                self.assertEqual(db.execute("SELECT count(*) FROM generation_jobs").fetchone()[0], 0)
                self.assertEqual(db.execute("SELECT points FROM users").fetchone()[0], 100)
                first = workspace.submit_jobs(db, 1, {"requests": requests})["jobs"]
                retry = workspace.submit_jobs(db, 1, {"requests": requests})["jobs"]
                self.assertEqual([job["id"] for job in first], [job["id"] for job in retry])
                with self.assertRaisesRegex(workspace.CommercialError, "已.*排队"):
                    workspace.submit_jobs(db, 1, {"requests": [{**requests[0], "requestId": "another-click"}]})
                self.assertEqual(db.execute("SELECT points FROM users").fetchone()[0], 83)

            stop = Event()
            gates = {item["requestId"]: Event() for item in requests}
            def generation(database, _store, row, _on_success):
                if gates[row["request_id"]].wait(6):
                    with database() as db:
                        db.execute("UPDATE generation_jobs SET status='succeeded' WHERE id=?", (row["id"],))

            def wait_for_running(expected):
                deadline = monotonic() + 5
                while monotonic() < deadline:
                    with server.database() as db:
                        running = [row[0] for row in db.execute("SELECT request_id FROM generation_jobs WHERE status='running' ORDER BY rowid")]
                    if running == expected:
                        return
                    sleep(.02)
                self.fail(f"Expected {expected}, found {running}")

            with patch.object(workspace, "run_job", side_effect=generation):
                thread = Thread(target=workspace.worker, args=(server.database, None, stop))
                thread.start()
                try:
                    wait_for_running(["slide-0", "slide-1"])
                    for index in range(16):
                        gates[f"slide-{index}"].set()
                        expected = [f"slide-{i}" for i in range(index + 1, min(index + 3, 17))]
                        wait_for_running(expected)
                    gates["slide-16"].set()
                    wait_for_running([])
                finally:
                    stop.set()
                    for gate in gates.values():
                        gate.set()
                    thread.join(8)
                self.assertFalse(thread.is_alive())
            with server.database() as db:
                self.assertEqual(db.execute("SELECT count(*) FROM generation_jobs WHERE status='succeeded'").fetchone()[0], 17)

    def test_upstream_failure_and_uncertain_result_stay_distinct_without_retry(self):
        for uncertain in (False, True):
            with self.subTest(uncertain=uncertain):
                db = MagicMock()
                row = {"id": "fixture-job", "upstream_id": None, "payload": "{}"}
                error = provider.ProviderError(502, "fixture failure", uncertain, "fixture-upstream")
                with patch.object(workspace, "run_generation", side_effect=error) as generation, patch.object(
                    workspace, "finish_job"
                ) as finish, patch.object(workspace, "archive_image") as archive:
                    workspace.run_job(lambda: nullcontext(db), None, row, None)
                generation.assert_called_once()
                archive.assert_not_called()
                finish.assert_called_once_with(db, row, "unknown" if uncertain else "failed", "fixture failure", "fixture-upstream")

    def test_running_or_finished_jobs_cannot_be_cancelled_and_refunded(self):
        for status in ("running", "succeeded", "failed", "unknown", "cancelled"):
            with self.subTest(status=status):
                db = MagicMock()
                db.execute.return_value.fetchone.return_value = {"id": "fixture", "status": status}
                with patch.object(workspace, "finish_job") as finish, self.assertRaises(workspace.CommercialError) as raised:
                    workspace.cancel_job(db, 17, "fixture")
                self.assertEqual(raised.exception.status, 409)
                finish.assert_not_called()

    def test_asset_read_rejects_another_owner_and_trashed_content(self):
        # Deliberately no users table or account creation: only the ownership boundary under test.
        with sqlite3.connect(":memory:") as db:
            db.row_factory = sqlite3.Row
            db.executescript("""CREATE TABLE assets(id TEXT, user_id INTEGER, name TEXT, mime TEXT);
                CREATE TABLE asset_details(asset_id TEXT, trashed INTEGER, kind TEXT);
                INSERT INTO assets VALUES('fixture',18,'example.png','image/png');""")
            with self.assertRaises(workspace.CommercialError) as raised:
                workspace.owned_asset(db, 17, "fixture", image_only=True)
            self.assertEqual(raised.exception.status, 404)
            db.execute("INSERT INTO asset_details VALUES('fixture',1,'upload')")
            with self.assertRaises(workspace.CommercialError):
                workspace.owned_asset(db, 18, "fixture", image_only=True)
            self.assertEqual(workspace.owned_asset(db, 18, "fixture", image_only=True, include_trash=True)["id"], "fixture")
