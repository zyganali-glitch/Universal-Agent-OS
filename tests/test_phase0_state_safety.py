"""Real filesystem and CLI regression tests for Phase-0 persistence."""
import importlib.util
from contextlib import redirect_stdout, redirect_stderr
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

SCRIPT = Path(__file__).resolve().parents[1] / "examples/phase0-interview/phase0_interview.py"
SPEC = importlib.util.spec_from_file_location("phase0_interview", SCRIPT)
phase0 = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(phase0)


class Phase0StateSafety(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.workspace = self.root / "workspace"
        self.workspace.mkdir()
        self.artifacts = self.workspace / "run_artifacts"
        self.state = self.artifacts / "phase0_contract.json"
        self.outside = self.root / "outside"
        self.outside.mkdir()

    def cli(self, *args, success=True):
        stdout, stderr = io.StringIO(), io.StringIO()
        with self.with_state_path(), patch.object(sys, "argv", [str(SCRIPT), *args]), redirect_stdout(stdout), redirect_stderr(stderr):
            if success:
                phase0.main()
            else:
                with self.assertRaises(SystemExit) as exc:
                    phase0.main()
                self.assertEqual(exc.exception.code, 1)
        self.assertFalse(stderr.getvalue())
        value = json.loads(stdout.getvalue())
        if not success:
            self.assertIs(value["success"], False)
        return value

    def reject_all(self):
        for command in [("start",), ("answer", "--value", "x"), ("status",)]:
            with self.subTest(command=command):
                self.cli(*command, success=False)

    def initialize(self):
        self.cli("start")
        return self.state.read_bytes()

    def with_state_path(self):
        return patch.multiple(phase0, ARTIFACT_DIR=self.artifacts, PHASE0_STATE_PATH=self.state)

    def test_subprocess_cli(self):
        result = subprocess.run([sys.executable, str(SCRIPT), "start"], cwd=self.workspace,
                                capture_output=True, text=True, encoding="utf-8", timeout=5)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(json.loads(result.stdout)["question_number"], 1)
        self.assertEqual(self.cli("status")["current_question_index"], 0)

    def test_full_interview_and_resume(self):
        self.assertEqual(self.cli("status"), {"phase0_status": "NOT_STARTED"})
        self.assertFalse(self.artifacts.exists())
        self.cli("answer", "--value", "x", success=False)
        for index, question in enumerate(phase0.QUESTIONS):
            value = self.cli("start")
            self.assertEqual(value["question_number"], index + 1)
            self.assertEqual(value["question_en"], question["question_en"])
            self.assertEqual(value["question_tr"], question["question_tr"])
            before = self.state.read_bytes()
            self.cli("status")
            self.assertEqual(self.state.read_bytes(), before)
            self.cli("answer", "--value", "  Türkçe & English  ")
        state = self.cli("status")
        self.assertEqual(state["status"], "PHASE0_COMPLETE")
        self.assertEqual(state["current_question_index"], len(phase0.QUESTIONS))
        self.assertEqual(set(state), {"status", "started_at", "current_question_index", "answers", "completed_at"})
        self.assertEqual(state["answers"], {q["id"]: "Türkçe & English" for q in phase0.QUESTIONS})
        before = self.state.read_bytes()
        self.assertEqual(self.cli("start")["phase0_status"], "PHASE0_COMPLETE")
        self.cli("answer", "--value", "x", success=False)
        self.assertEqual(self.state.read_bytes(), before)
        self.assertEqual(list(self.artifacts.iterdir()), [self.state])

    def _symlink(self, link_path, target, target_is_directory=False):
        try:
            link_path.symlink_to(target, target_is_directory=target_is_directory)
        except OSError as exc:
            self.skipTest(f"NOT_RUN: symlink unavailable ({exc})")

    def test_linked_artifact_dir(self):
        self._symlink(self.artifacts, self.outside, target_is_directory=True)
        self.reject_all()
        self.assertEqual(list(self.outside.iterdir()), [])

    def test_dangling_artifact_dir(self):
        self._symlink(self.artifacts, self.outside / "missing", target_is_directory=True)
        self.reject_all()
        self.assertTrue(self.artifacts.is_symlink())

    def test_artifact_is_file(self):
        self.artifacts.write_bytes(b"keep")
        self.reject_all()
        self.assertEqual(self.artifacts.read_bytes(), b"keep")

    def test_linked_existing_state(self):
        original = self.initialize()
        target = self.outside / "state.json"
        self.state.rename(target)
        self._symlink(self.state, target)
        self.reject_all()
        self.assertEqual(target.read_bytes(), original)
        self.assertTrue(self.state.is_symlink())

    def test_dangling_state(self):
        self.artifacts.mkdir()
        target = self.outside / "missing"
        self._symlink(self.state, target)
        self.reject_all()
        self.assertFalse(target.exists())
        self.assertTrue(self.state.is_symlink())

    def test_hardlinked_state(self):
        original = self.initialize()
        target = self.outside / "state.json"
        os.link(self.state, target)
        self.reject_all()
        self.assertEqual(target.read_bytes(), original)
        self.assertEqual(self.state.read_bytes(), original)
        self.assertTrue(os.path.samefile(self.state, target))

    def test_state_is_directory(self):
        self.state.mkdir(parents=True)
        self.reject_all()
        self.assertTrue(self.state.is_dir())

    @unittest.skipUnless(hasattr(os, "mkfifo"), "FIFO unavailable")
    def test_fifo_rejected_without_read(self):
        self.artifacts.mkdir()
        os.mkfifo(self.state)
        self.reject_all()

    def test_invalid_json_and_schema_are_not_rewritten(self):
        self.artifacts.mkdir()
        for data in [b"{", b"[]", b'null', b'{"status":"IN_PROGRESS","current_question_index":true,"answers":{},"started_at":"x"}',
                     b'{"status":"IN_PROGRESS","current_question_index":1,"answers":{},"started_at":"x"}']:
            with self.subTest(data=data):
                self.state.write_bytes(data)
                self.reject_all()
                self.assertEqual(self.state.read_bytes(), data)

    def test_empty_answer_preserves_state(self):
        original = self.initialize()
        self.cli("answer", "--value", "  ", success=False)
        self.assertEqual(self.state.read_bytes(), original)

    def test_failed_sync_before_initial_publication(self):
        with self.with_state_path(), patch.object(os, "fsync", side_effect=OSError("sync failed")):
            with self.assertRaises(OSError):
                phase0.start()
        self.assertFalse(self.state.exists())
        self.assertEqual(list(self.artifacts.iterdir()), [])
        self.cli("start")

    def test_failed_sync_before_update(self):
        original = self.initialize()
        with self.with_state_path(), patch.object(os, "fsync", side_effect=OSError("sync failed")):
            with self.assertRaises(OSError):
                phase0.answer("x")
        self.assertEqual(self.state.read_bytes(), original)
        self.assertEqual(list(self.artifacts.iterdir()), [self.state])
        self.cli("answer", "--value", "x")

    def test_partial_write_preserves_original(self):
        original = self.initialize()
        real_open = Path.open

        def partial(path, mode="r", *args, **kwargs):
            if mode == "xb":
                with real_open(path, mode, *args, **kwargs) as stream:
                    stream.write(b"partial bytes")
                raise OSError("write failed after partial data")
            return real_open(path, mode, *args, **kwargs)

        with self.with_state_path(), patch.object(Path, "open", partial):
            with self.assertRaises(OSError):
                phase0.answer("x")
        self.assertEqual(self.state.read_bytes(), original)
        self.assertEqual(list(self.artifacts.iterdir()), [self.state])

    def test_failed_initial_link(self):
        with self.with_state_path(), patch.object(os, "link", side_effect=OSError("link failed")):
            with self.assertRaises(OSError):
                phase0.start()
        self.assertFalse(self.state.exists())
        self.assertEqual(list(self.artifacts.iterdir()), [])

    def test_failed_replace(self):
        original = self.initialize()
        with self.with_state_path(), patch.object(os, "replace", side_effect=OSError("replace failed")):
            with self.assertRaises(OSError):
                phase0.answer("x")
        self.assertEqual(self.state.read_bytes(), original)
        self.assertEqual(list(self.artifacts.iterdir()), [self.state])

    def test_initial_publication_does_not_clobber_late_entry(self):
        real_link = os.link

        def collision(source, destination):
            Path(destination).write_bytes(b"other writer")
            return real_link(source, destination)

        with self.with_state_path(), patch.object(os, "link", side_effect=collision):
            with self.assertRaises(FileExistsError):
                phase0.start()
        self.assertEqual(self.state.read_bytes(), b"other writer")
        self.assertEqual(list(self.artifacts.iterdir()), [self.state])


if __name__ == "__main__":
    unittest.main()
