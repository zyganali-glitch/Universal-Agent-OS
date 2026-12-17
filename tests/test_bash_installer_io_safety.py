"""Bash installer fault injection against real files, not a full rollback claim."""
import os
from pathlib import Path
import shutil
import subprocess

import pytest

ROOT = Path(__file__).resolve().parents[1]
INSTALLER = ROOT / 'init-agent-os.sh'


def bash_path(bash, path):
    if os.name != 'nt':
        return str(Path(path).resolve())
    return subprocess.check_output([bash, '-c', 'cygpath -u -- "$1"', 'uaos', str(path)], text=True).strip()


def observed_mode(path):
    return path.stat().st_mode & 0o777


@pytest.fixture
def workspace(tmp_path):
    bash = shutil.which('bash')
    if not bash:
        pytest.skip('NOT_RUN: Bash unavailable')
    if os.name == 'nt':
        kind = subprocess.check_output([bash, '-c', 'printf %s "$OSTYPE"'], text=True)
        if not kind.startswith(('msys', 'cygwin')):
            pytest.skip('NOT_RUN: native Git Bash/MSYS/Cygwin unavailable')
    # Resolve POSIX tools inside the actual Bash, not Windows System32 find.exe.
    resolved = subprocess.run([bash, '-c', 'PATH=/usr/bin:/bin:$PATH; type -P cp; type -P find; type -P mv'], capture_output=True, text=True)
    paths = resolved.stdout.splitlines()
    if resolved.returncode or len(paths) != 3:
        pytest.skip('NOT_RUN: Bash/core utilities unavailable')
    cp, find, mv = paths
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
    if os.name != 'nt':
        assert observed_mode(target / 'AGENTS.md') == 0o640
    (target / 'README.md').write_bytes(b'user readme')
    (target / 'NEXT_STEPS.md').write_bytes(b'user notes')
    wrappers = {
        'find': f'''#!/usr/bin/env bash
if [[ "$1" == "$FAULT_PATH" && "$*" == *-print0* ]]; then
    if [[ "$FAULT_KIND" == scan-partial ]]; then printf '%s\\0' "$1/first.md"; fi
    printf 'UAOS_TEST_FAULT scan\\n' >&2
    exit 9
fi
exec "$REAL_FIND" "$@"
''',
        'cp': f'''#!/usr/bin/env bash
if [[ "$FAULT_KIND" == copy && "${{@: -2:1}}" == "$FAULT_PATH" ]]; then
    printf 'partial bytes' > "${{@: -1}}"
    printf 'UAOS_TEST_FAULT copy\\n' >&2
    exit 9
fi
exec "$REAL_CP" "$@"
''',
        'mv': f'''#!/usr/bin/env bash
if [[ "$FAULT_KIND" == rename && "${{@: -1}}" == "$FAULT_PATH" ]]; then printf 'UAOS_TEST_FAULT rename\\n' >&2; exit 9; fi
exec "$REAL_MV" "$@"
''',
    }
    for name, body in wrappers.items():
        path = tools / name
        # Preserve POSIX shebang and LF even on a Windows Python host.
        path.write_bytes(body.encode('utf-8'))
        path.chmod(0o755)

    def run(kind='', fault='', locale='tr'):
        env = dict(os.environ, UAOS_TEST_TOOLS=bash_path(bash, tools), TMPDIR=bash_path(bash, scratch),
                   REAL_CP=cp, REAL_FIND=find, REAL_MV=mv, FAULT_KIND=kind,
                   FAULT_PATH=bash_path(bash, fault) if fault else '')
        result = subprocess.run([bash, '-c', 'export PATH="$UAOS_TEST_TOOLS:/usr/bin:/bin:$PATH"; exec bash "$@"',
                                 'uaos', str(source / 'init-agent-os.sh'), str(target), locale],
                                env=env, capture_output=True, timeout=90)
        if kind:
            # Prove the intended injected operation actually ran; unrelated startup failures cannot satisfy a negative test.
            assert b'UAOS_TEST_FAULT ' + kind.split('-')[0].encode() in result.stderr, result.stdout + result.stderr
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
    before_mode = observed_mode(target / 'AGENTS.md')
    result = run(kind, fault)
    assert result.returncode != 0, result.stdout + result.stderr
    assert b'SUCCESS:' not in result.stdout
    assert (target / 'AGENTS.md').read_bytes() == b'user rules\x00\xff'
    # Windows Python does not represent arbitrary POSIX permission bits; compare the actual pre-test mode.
    assert observed_mode(target / 'AGENTS.md') == before_mode
    backup, = (target / '.agentos-backups').iterdir()
    assert (backup / 'AGENTS.md').read_bytes() == b'user rules\x00\xff'
    assert (backup / 'docs/first.md').read_bytes() == b'old first'
    assert (target / 'docs/first.md').read_bytes() == b'new first'
    assert bash_path(shutil.which('bash'), backup).encode() in result.stderr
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
    before_mode = observed_mode(target / 'AGENTS.md')
    result = run(locale=locale)
    assert result.returncode == 0, result.stdout + result.stderr
    assert (target / 'AGENTS.md').read_bytes() == locale.encode() + b' rules'
    assert observed_mode(target / 'AGENTS.md') == before_mode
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
