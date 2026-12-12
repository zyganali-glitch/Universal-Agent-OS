"""Bash installer fault injection against real files, not a full rollback claim."""
import os
from pathlib import Path
import shutil
import subprocess

import pytest

ROOT = Path(__file__).resolve().parents[1]
INSTALLER = ROOT / 'init-agent-os.sh'


@pytest.fixture
def workspace(tmp_path):
    bash, cp, find, mv = (shutil.which(name) for name in ('bash', 'cp', 'find', 'mv'))
    if not all((bash, cp, find, mv)):
        pytest.skip('NOT_RUN: Bash/core utilities unavailable')
    source, target, tools, scratch = (tmp_path / name for name in ('payload', 'workspace', 'bin', 'scratch'))
    for folder in (source, target, tools, scratch, source / 'en', source / 'tr', source / 'docs', target / 'docs'):
        folder.mkdir()
    shutil.copy2(INSTALLER, source / 'init-agent-os.sh')
    for locale in ('en', 'tr'):
        (source / locale / 'AGENTS.md').write_bytes(locale.encode() + b' rules')
        (source / locale / 'README.md').write_bytes(locale.encode() + b' readme')
    (source / 'docs/first.md').write_bytes(b'new first')
    (target / 'docs/first.md').write_bytes(b'old first')
    (target / 'AGENTS.md').write_bytes(b'user rules\x00\xff')
    (target / 'AGENTS.md').chmod(0o640)
    (target / 'README.md').write_bytes(b'user readme')
    (target / 'NEXT_STEPS.md').write_bytes(b'user notes')
    wrappers = {
        'find': f'''#!{bash}
if [[ "$1" == "$FAULT_PATH" && "$*" == *-print0* ]]; then
    if [[ "$FAULT_KIND" == scan-partial ]]; then printf '%s\\0' "$1/first.md"; fi
    exit 9
fi
exec "$REAL_FIND" "$@"
''',
        'cp': f'''#!{bash}
if [[ "$FAULT_KIND" == copy && "${{@: -2:1}}" == "$FAULT_PATH" ]]; then
    printf 'partial bytes' > "${{@: -1}}"
    exit 9
fi
exec "$REAL_CP" "$@"
''',
        'mv': f'''#!{bash}
if [[ "$FAULT_KIND" == rename && "${{@: -1}}" == "$FAULT_PATH" ]]; then exit 9; fi
exec "$REAL_MV" "$@"
''',
    }
    for name, body in wrappers.items():
        path = tools / name
        path.write_text(body)
        path.chmod(0o755)

    def run(kind='', fault='', locale='tr'):
        env = dict(os.environ, PATH=str(tools) + os.pathsep + os.environ['PATH'], TMPDIR=str(scratch),
                   REAL_CP=cp, REAL_FIND=find, REAL_MV=mv, FAULT_KIND=kind, FAULT_PATH=str(fault))
        result = subprocess.run([bash, str(source / 'init-agent-os.sh'), str(target), locale],
                                env=env, capture_output=True, timeout=60)
        assert not list(scratch.iterdir()), 'temporary scan file leaked'
        assert not list(target.rglob('.agentos-stage-*')), 'temporary copy directory leaked'
        return result

    return source, target, run


def snapshot(root):
    return {p.relative_to(root).as_posix(): ('dir',) if p.is_dir() else ('file', p.read_bytes(), p.stat().st_mode & 0o777)
            for p in root.rglob('*')}


@pytest.mark.parametrize('kind,where', [('scan', 'workspace'), ('scan-partial', 'docs')])
def test_scan_failure_before_mutation(workspace, kind, where):
    source, target, run = workspace
    before = snapshot(target)
    result = run(kind, target if where == 'workspace' else source / 'docs')
    assert result.returncode != 0, result.stdout + result.stderr
    assert b'SUCCESS:' not in result.stdout
    assert snapshot(target) == before


@pytest.mark.parametrize('kind', ['copy', 'rename'])
def test_failed_payload_keeps_original_and_recoverable_backups(workspace, kind):
    source, target, run = workspace
    fault = source / 'tr/AGENTS.md' if kind == 'copy' else target / 'AGENTS.md'
    result = run(kind, fault)
    assert result.returncode != 0, result.stdout + result.stderr
    assert b'SUCCESS:' not in result.stdout
    assert (target / 'AGENTS.md').read_bytes() == b'user rules\x00\xff'
    assert (target / 'AGENTS.md').stat().st_mode & 0o777 == 0o640
    backup, = (target / '.agentos-backups').iterdir()
    assert (backup / 'AGENTS.md').read_bytes() == b'user rules\x00\xff'
    assert (backup / 'docs/first.md').read_bytes() == b'old first'
    assert (target / 'docs/first.md').read_bytes() == b'new first'
    assert str(backup).encode() in result.stderr
    assert b'earlier changes may remain' in result.stderr
    assert (target / 'NEXT_STEPS.md').read_bytes() == b'user notes'
    shutil.copy2(backup / 'docs/first.md', target / 'docs/first.md')
    assert (target / 'docs/first.md').read_bytes() == b'old first'


def test_failed_backup_not_published(workspace):
    _, target, run = workspace
    result = run('copy', target / 'AGENTS.md')
    assert result.returncode != 0
    assert (target / 'AGENTS.md').read_bytes() == b'user rules\x00\xff'
    backup, = (target / '.agentos-backups').iterdir()
    assert not (backup / 'AGENTS.md').exists()
    assert (backup / 'docs/first.md').read_bytes() == b'old first'


def test_failed_new_file_remains_absent(workspace):
    source, target, run = workspace
    (target / 'AGENTS.md').unlink()
    result = run('copy', source / 'tr/AGENTS.md')
    assert result.returncode != 0
    assert not (target / 'AGENTS.md').exists()


@pytest.mark.parametrize('locale', ['en', 'tr'])
def test_success_preserves_existing_mode_and_notes(workspace, locale):
    _, target, run = workspace
    result = run(locale=locale)
    assert result.returncode == 0, result.stdout + result.stderr
    assert (target / 'AGENTS.md').read_bytes() == locale.encode() + b' rules'
    assert (target / 'AGENTS.md').stat().st_mode & 0o777 == 0o640
    assert (target / 'README.md').read_bytes() == b'user readme'
    assert (target / 'AGENT_OS_README.md').read_bytes() == locale.encode() + b' readme'
    assert (target / 'NEXT_STEPS.md').read_bytes() == b'user notes'
    backup, = (target / '.agentos-backups').iterdir()
    assert (backup / 'AGENTS.md').read_bytes() == b'user rules\x00\xff'


def test_workspace_tmpdir_does_not_trigger_legacy(tmp_path):
    bash = shutil.which('bash')
    if not bash:
        pytest.skip('NOT_RUN: Bash unavailable')
    source, target = tmp_path / 'payload', tmp_path / 'workspace'
    (source / 'en').mkdir(parents=True)
    target.mkdir()
    (source / 'en/AGENTS.md').write_bytes(b'rules')
    shutil.copy2(INSTALLER, source / 'init-agent-os.sh')
    result = subprocess.run([bash, str(source / 'init-agent-os.sh'), str(target), 'en'],
                            env=dict(os.environ, TMPDIR=str(target)), capture_output=True, timeout=60)
    assert result.returncode == 0, result.stdout + result.stderr
    assert not (target / '.agentos-backups').exists()
    assert not (target / 'TECH_DEBT_AND_SECURITY.md').exists()
    assert {p.name for p in target.iterdir()} == {'AGENTS.md', 'NEXT_STEPS.md', 'plans'}
