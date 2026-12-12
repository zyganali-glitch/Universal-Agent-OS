"""Run the actual Bash generated-helper region with real filesystem faults."""
import os
from pathlib import Path
import shutil
import subprocess

import pytest

SOURCE = Path(__file__).resolve().parents[1] / "init-agent-os.sh"
pytestmark = pytest.mark.skipif(not shutil.which("bash") or os.name == "nt", reason="native Bash required")


@pytest.fixture
def workspace(tmp_path):
    target = tmp_path / "workspace with spaces"
    target.mkdir()
    (target / "user.txt").write_bytes(b"original user data")
    return target


def run_helpers(target, legacy, fault=""):
    source = SOURCE.read_text(encoding="utf-8")
    start = source.index("write_next_steps()")
    if "create_generated_file()" in source:
        start = source.index("create_generated_file()")
    end = source.index('\nif [ "$LEGACY_FLAG"', start)
    tail = source.index('if [ "$LEGACY_MODE" -eq 1 ]; then\n    echo "Applying Legacy')
    finish = source.index('\necho "=========================================================="\necho "SUCCESS:', tail)
    # Inject faults into native commands, not the implementation under test.
    injection = r'''
cat() {
    if [ "$FAULT" = write ]; then printf 'partial bytes'; return 73; fi
    if [ "$FAULT" = next-write ]; then
        local data
        data="$(command cat)"
        if [[ "$data" == '# Agent OS Next Steps'* ]]; then printf 'partial bytes'; return 73; fi
        printf '%s\n' "$data"
        return
    fi
    command cat "$@"
}
ln() {
    if [ "$FAULT" = publish ]; then return 74; fi
    if [ "$FAULT" = collision ]; then
        printf 'concurrent user note' > "$3${2##*/}"
    fi
    command ln "$@"
}
'''
    script = 'set -e\nTARGET_DIR="$1"\nLEGACY_MODE="$2"\nFAULT="$3"\nWORKSPACE_SNAPSHOT="original snapshot"\n' + injection + source[start:end] + '\n' + source[tail:finish]
    return subprocess.run(["bash", "-c", script, "helper-test", str(target), str(legacy), fault], capture_output=True, text=True)


@pytest.mark.parametrize("legacy,name", [(0, "NEXT_STEPS.md"), (1, "TECH_DEBT_AND_SECURITY.md")])
@pytest.mark.parametrize("fault", ["write", "publish"])
def test_failure_does_not_publish_and_retry_recovers(workspace, legacy, name, fault):
    result = run_helpers(workspace, legacy, fault)
    assert result.returncode != 0
    assert not (workspace / name).exists()
    assert not list(workspace.glob(".agentos-stage-*"))
    assert (workspace / "user.txt").read_bytes() == b"original user data"
    result = run_helpers(workspace, legacy)
    assert result.returncode == 0, result.stderr
    assert (workspace / "NEXT_STEPS.md").read_text().endswith("when the extension is installed.\n")
    if legacy:
        assert "original snapshot" in (workspace / name).read_text()
    assert not list(workspace.glob(".agentos-stage-*"))


@pytest.mark.parametrize("legacy,name", [(0, "NEXT_STEPS.md"), (1, "TECH_DEBT_AND_SECURITY.md")])
def test_publish_collision_does_not_overwrite(workspace, legacy, name):
    result = run_helpers(workspace, legacy, "collision")
    assert result.returncode != 0
    assert (workspace / name).read_bytes() == b"concurrent user note"
    assert not list(workspace.glob(".agentos-stage-*"))
    assert run_helpers(workspace, legacy).returncode == 0
    assert (workspace / name).read_bytes() == b"concurrent user note"


@pytest.mark.parametrize("kind", ["file", "dangling-link", "directory"])
def test_existing_helpers_preserved(workspace, kind):
    for name in ("NEXT_STEPS.md", "TECH_DEBT_AND_SECURITY.md"):
        entry = workspace / name
        if kind == "file":
            entry.write_bytes(b"user notes")
        elif kind == "dangling-link":
            entry.symlink_to(workspace / "missing")
        else:
            entry.mkdir()
    assert run_helpers(workspace, 1).returncode == 0
    for name in ("NEXT_STEPS.md", "TECH_DEBT_AND_SECURITY.md"):
        entry = workspace / name
        if kind == "file":
            assert entry.read_bytes() == b"user notes"
        elif kind == "dangling-link":
            assert entry.is_symlink() and not entry.exists()
        else:
            assert entry.is_dir() and not list(entry.iterdir())
    assert not (workspace / "missing").exists()
    assert not list(workspace.glob(".agentos-stage-*"))


def test_retry_after_quarantine_succeeded(workspace):
    result = run_helpers(workspace, 1, "next-write")
    assert result.returncode != 0
    quarantine = workspace / "TECH_DEBT_AND_SECURITY.md"
    original = quarantine.read_bytes()
    assert b"original snapshot" in original
    assert not (workspace / "NEXT_STEPS.md").exists()
    assert not list(workspace.glob(".agentos-stage-*"))
    assert run_helpers(workspace, 1).returncode == 0
    assert quarantine.read_bytes() == original
    assert (workspace / "NEXT_STEPS.md").read_text().endswith("when the extension is installed.\n")
    assert not list(workspace.glob(".agentos-stage-*"))
