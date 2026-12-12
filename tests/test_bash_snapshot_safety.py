"""Native Bash onboarding snapshots; minimal payload, real filesystem and fault injection."""
import os
from pathlib import Path
import shutil
import subprocess

import pytest

INSTALLER = Path(__file__).resolve().parents[1] / 'init-agent-os.sh'


@pytest.fixture
def workspace(tmp_path):
    bash, find = (shutil.which(name) for name in ('bash', 'find'))
    if not bash or not find or os.name == 'nt':
        pytest.skip('native Bash and find required')
    source, target, tools = (tmp_path / name for name in ('payload', 'workspace [x]', 'bin'))
    for folder in (source / 'en', source / 'tr', target, tools):
        folder.mkdir(parents=True)
    shutil.copy2(INSTALLER, source / 'init-agent-os.sh')
    for locale in ('en', 'tr'):
        (source / locale / 'AGENTS.md').write_bytes(locale.encode() + b' rules')
        (source / locale / 'README.md').write_bytes(locale.encode() + b' readme')
    wrapper = tools / 'find'
    wrapper.write_text(f'''#!{bash}
for arg in "$@"; do
    if [[ "$FAULT" == portable && "$arg" == -printf ]]; then exit 71; fi
    if [[ "$FAULT" == snapshot && "$arg" == -printf ]]; then exit 72; fi
done
if [[ "$FAULT" == snapshot && "$1" == "$TARGET/src" ]]; then
    printf '%s\\0' "$TARGET/src/partial"
    exit 72
fi
exec "$REAL_FIND" "$@"
''')
    wrapper.chmod(0o755)

    def run(locale, fault='', forced=False):
        args = [bash, str(source / 'init-agent-os.sh'), str(target), locale]
        if forced:
            args.append('--legacy')
        return subprocess.run(args, env=dict(os.environ, PATH=str(tools) + os.pathsep + os.environ['PATH'],
                              TMPDIR=str(target), TARGET=str(target), REAL_FIND=find, FAULT=fault),
                              capture_output=True, timeout=60)

    return target, run


@pytest.mark.parametrize('locale', ['en', 'tr'])
def test_portable_counts_and_escaped_names(workspace, locale):
    target, run = workspace
    (target / 'src').mkdir()
    (target / 'src' / 'code').write_bytes(b'code')
    (target / 'ThumbsXdb').write_bytes(b'not ignored')
    (target / 'line\nbreak').write_bytes(b'one file')
    (target / '.git').mkdir()
    (target / '.git' / 'ignored').write_bytes(b'git')
    (target / 'src' / 'node_modules').mkdir()
    (target / 'src' / 'node_modules' / 'ignored').write_bytes(b'package')
    (target / 'link').symlink_to(target / 'src', target_is_directory=True)
    result = run(locale, 'portable')
    assert result.returncode == 0, result.stdout + result.stderr
    note = (target / 'TECH_DEBT_AND_SECURITY.md').read_text()
    assert 'Existing top-level entries: 4' in note
    assert 'Estimated files scanned: 3' in note
    assert 'Estimated directories scanned: 1' in note
    assert 'ThumbsXdb' in note and 'line\\nbreak' in note
    assert '\n- break\n' not in note
    assert 'node_modules' not in note
    assert 'Other entries scanned: 1' in note


@pytest.mark.parametrize('locale', ['en', 'tr'])
def test_partial_scan_failure_before_any_payload(workspace, locale):
    target, run = workspace
    (target / 'src').mkdir()
    (target / 'src' / 'code').write_bytes(b'user code')
    (target / 'AGENTS.md').write_bytes(b'user rules')
    result = run(locale, 'snapshot')
    assert result.returncode != 0
    assert b'Workspace snapshot failed' in result.stderr
    assert b'no payload or collision backup was written' in result.stderr
    assert b'SUCCESS:' not in result.stdout
    assert sorted(p.name for p in target.iterdir()) == ['AGENTS.md', 'src']
    assert (target / 'AGENTS.md').read_bytes() == b'user rules'
    assert (target / 'src' / 'code').read_bytes() == b'user code'


@pytest.mark.parametrize('locale', ['en', 'tr'])
def test_exact_ignore_classification(workspace, locale):
    target, run = workspace
    name = '.git .vscode'
    (target / name).write_bytes(b'user file')
    result = run(locale)
    assert result.returncode == 0, result.stdout + result.stderr
    assert (target / 'TECH_DEBT_AND_SECURITY.md').is_file()
    assert (target / name).read_bytes() == b'user file'


def test_limit_report_and_existing_quarantine_retry(workspace):
    target, run = workspace
    (target / 'src').mkdir()
    for i in range(2001):
        (target / 'src' / str(i)).touch()
    result = run('en')
    assert result.returncode == 0, result.stdout + result.stderr
    note = target / 'TECH_DEBT_AND_SECURITY.md'
    original = note.read_bytes()
    assert b'entry limit' in original
    assert b'Estimated files scanned: 1999' in original
    # A preserved quarantine note needs no new snapshot.
    result = run('en', 'snapshot')
    assert result.returncode == 0, result.stdout + result.stderr
    assert note.read_bytes() == original


def test_forced_legacy_does_not_claim_detected_files(workspace):
    target, run = workspace
    result = run('en', forced=True)
    assert result.returncode == 0, result.stdout + result.stderr
    assert b'Existing files were detected' not in (target / 'NEXT_STEPS.md').read_bytes()
    note = (target / 'TECH_DEBT_AND_SECURITY.md').read_bytes()
    assert b'Existing files were detected' not in note
    assert b'Existing top-level entries: 0' in note
