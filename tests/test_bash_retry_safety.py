"""Native Bash bootstrap with a minimal payload and injected link failures."""
import os
from pathlib import Path
import shutil
import subprocess

import pytest

INSTALLER = Path(__file__).resolve().parents[1] / 'init-agent-os.sh'


@pytest.fixture
def workspace(tmp_path):
    bash, ln = (shutil.which(name) for name in ('bash', 'ln'))
    if not bash or not ln or os.name == 'nt':
        pytest.skip('native Bash and ln required')
    source, target, tools = (tmp_path / name for name in ('payload', 'workspace with spaces', 'bin'))
    for folder in (source / 'en', source / 'tr', target, tools):
        folder.mkdir(parents=True)
    shutil.copy2(INSTALLER, source / 'init-agent-os.sh')
    for locale in ('en', 'tr'):
        (source / locale / 'AGENTS.md').write_bytes(locale.encode() + b' rules')
        (source / locale / 'README.md').write_bytes(locale.encode() + b' readme')
    wrapper = tools / 'ln'
    wrapper.write_text(f'''#!{bash}
if [[ "$FAULT" == unsupported ]]; then exit 74; fi
if [[ "$FAULT" == next && "${{@: -2:1}}" == */NEXT_STEPS.md ]]; then exit 75; fi
exec "$REAL_LN" "$@"
''')
    wrapper.chmod(0o755)

    def run(locale, fault=''):
        result = subprocess.run([bash, str(source / 'init-agent-os.sh'), str(target), locale],
                                env=dict(os.environ, PATH=str(tools) + os.pathsep + os.environ['PATH'],
                                         REAL_LN=ln, FAULT=fault), capture_output=True, timeout=60)
        assert not list(target.rglob('.agentos-stage-*'))
        return result

    return target, run


@pytest.mark.parametrize('locale', ['en', 'tr'])
@pytest.mark.parametrize('legacy', [False, True])
def test_unsupported_link_fails_before_payload(workspace, locale, legacy):
    target, run = workspace
    if legacy:
        (target / 'AGENTS.md').write_bytes(b'original rules\x00\xff')
        (target / 'README.md').write_bytes(b'user readme')
    before = {p.name: p.read_bytes() for p in target.iterdir()}
    result = run(locale, 'unsupported')
    assert result.returncode != 0
    assert b'SUCCESS:' not in result.stdout
    assert {p.name: p.read_bytes() for p in target.iterdir() if p.is_file()} == before
    assert {p.name for p in target.iterdir()} == set(before)
    assert b'hard-link' in result.stderr
    assert run(locale).returncode == 0
    assert (target / 'NEXT_STEPS.md').is_file()
    assert (target / 'TECH_DEBT_AND_SECURITY.md').exists() == legacy


@pytest.mark.parametrize('locale', ['en', 'tr'])
def test_existing_notes_do_not_require_link_support(workspace, locale):
    target, run = workspace
    for name in ('NEXT_STEPS.md', 'TECH_DEBT_AND_SECURITY.md'):
        (target / name).write_bytes(b'user notes')
    result = run(locale, 'unsupported')
    assert result.returncode == 0, result.stdout + result.stderr
    assert (target / 'AGENTS.md').read_bytes() == locale.encode() + b' rules'
    for name in ('NEXT_STEPS.md', 'TECH_DEBT_AND_SECURITY.md'):
        assert (target / name).read_bytes() == b'user notes'


@pytest.mark.parametrize('locale', ['en', 'tr'])
def test_late_greenfield_failure_retry_reclassifies_conservatively(workspace, locale):
    target, run = workspace
    result = run(locale, 'next')
    assert result.returncode != 0
    assert b'SUCCESS:' not in result.stdout
    assert not (target / 'NEXT_STEPS.md').exists()
    assert not (target / 'TECH_DEBT_AND_SECURITY.md').exists()
    assert not (target / '.agentos-backups').exists()
    assert (target / 'README.md').read_bytes() == locale.encode() + b' readme'
    assert b'retry' in result.stderr.lower()
    assert b'classification' in result.stderr.lower()
    # The installer cannot know that all existing files belong to the first run.
    (target / 'AGENTS.md').write_bytes(b'owner edits between attempts')
    (target / 'README.md').write_bytes(b'owner readme between attempts')
    result = run(locale)
    assert result.returncode == 0, result.stdout + result.stderr
    backup, = (target / '.agentos-backups').iterdir()
    assert (backup / 'AGENTS.md').read_bytes() == b'owner edits between attempts'
    assert (target / 'README.md').read_bytes() == b'owner readme between attempts'
    assert (target / 'AGENT_OS_README.md').read_bytes() == locale.encode() + b' readme'
    assert b'Legacy/Brownfield' in (target / 'NEXT_STEPS.md').read_bytes()
    assert (target / 'TECH_DEBT_AND_SECURITY.md').is_file()
    original_note = (target / 'NEXT_STEPS.md').read_bytes()
    assert run(locale).returncode == 0
    assert (target / 'NEXT_STEPS.md').read_bytes() == original_note
    assert (backup / 'AGENTS.md').read_bytes() == b'owner edits between attempts'
