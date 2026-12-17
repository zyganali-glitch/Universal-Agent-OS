"""Native Bash contract and copy-set regressions; disposable fixture payloads."""
import json
import os
from pathlib import Path
import re
import shutil
import subprocess

import pytest

ROOT = Path(__file__).resolve().parents[1]
INSTALLER = Path(os.environ.get('UAOS_TEST_BASH', ROOT / 'init-agent-os.sh'))
BASH = shutil.which('bash')
NODE = shutil.which('node')
pytestmark = pytest.mark.skipif(not BASH or not NODE or os.name == 'nt', reason='native Bash and Node required')


def entries(locale):
    result = subprocess.run([NODE, '-e', 'console.log(JSON.stringify(require(process.argv[1]).sourceEntries(process.argv[2])))',
                             str(ROOT / 'cli/payload.js'), locale], check=True, capture_output=True, text=True)
    return json.loads(result.stdout)


def put(root, name, content=b'payload'):
    dest = root / name
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(content)
    return dest


def source(root, locale, marker='package.json', other_script=True, complete=True):
    root.mkdir(parents=True)
    shutil.copy2(INSTALLER, root / 'init-agent-os.sh')
    if complete:
        for name, kind in entries(locale):
            if kind == 'directory':
                (root / name).mkdir(parents=True, exist_ok=True)
            else:
                put(root, name, name.encode())
    else:
        put(root, f'{locale}/AGENTS.md', b'constitution')
    if marker == 'package.json':
        put(root, marker, b'{"name":"universal-agent-os"}')
    elif marker in ('cli', '.git'):
        (root / marker).mkdir()
    if other_script:
        put(root, 'init-agent-os.ps1', b'other platform script')
    return root


def snapshot(root):
    return {p.relative_to(root).as_posix(): ('link', os.readlink(p)) if p.is_symlink() else
            ('file', p.read_bytes()) if p.is_file() else ('directory', None) for p in root.rglob('*')}


def run(src, dest, locale, legacy=False, env=None):
    return subprocess.run([BASH, str(src / 'init-agent-os.sh'), str(dest), locale, *(['--legacy'] if legacy else [])],
                          capture_output=True, timeout=30, env=env)


def unchanged_rejection(src, dest, locale, pattern):
    before_src, before_dest = snapshot(src), snapshot(dest)
    result = run(src, dest, locale, True)
    assert result.returncode != 0, result.stdout + result.stderr
    assert pattern in result.stderr, result.stdout + result.stderr
    assert b'SUCCESS:' not in result.stdout
    assert snapshot(src) == before_src
    assert snapshot(dest) == before_dest


@pytest.mark.parametrize('locale,marker,missing', [
    ('en', 'package.json', 'en/AGENT_OS_RULES.md'),
    ('tr', 'cli', 'tr/AGENT_USER_PREFERENCES.md'),
    ('tr', 'package.json', 'tr/.agent/workflows/devam.md'),
    ('en', 'cli', 'en/.codex/AGENTS.md'),
    ('tr', 'cli', 'tr/.agent/skills/global-governance/SKILL.md'),
    ('en', 'package.json', 'examples/phase0-interview/phase0_interview.py'),
    ('tr', 'package.json', 'docs/BROWNFIELD_ADOPTION_PLAYBOOK.md'),
    ('en', 'cli', 'mcp-server/index.js'),
    ('en', 'package.json', 'VERSIONING.md'),
    ('tr', 'cli', 'skills'),
    ('en', '.git', 'en/.agent/workflows/continue.md'),
])
def test_full_source_missing_required_path_fails_before_writes(tmp_path, locale, marker, missing):
    src = source(tmp_path / 'source', locale, marker)
    dest = tmp_path / 'workspace'
    dest.mkdir()
    put(dest, 'AGENTS.md', b'owner rules')
    # A preexisting target entry cannot cure missing source provenance.
    put(dest, 'README.md', b'owner readme')
    path = src / missing
    if path.is_dir():
        shutil.rmtree(path)
    else:
        path.unlink()
    unchanged_rejection(src, dest, locale, missing.encode())


@pytest.mark.parametrize('relative', ['en/.codex/AGENTS.md', 'docs/ARCHITECTURE.md', 'en/AGENT_OS_RULES.md'])
def test_present_wrong_required_type_is_invalid_even_without_marker(tmp_path, relative):
    src = source(tmp_path / 'source', 'en', marker=None)
    dest = tmp_path / 'workspace'
    dest.mkdir()
    path = src / relative
    path.unlink()
    path.mkdir()
    unchanged_rejection(src, dest, 'en', b'INVALID')


@pytest.mark.parametrize('locale', ['en', 'tr'])
def test_reduced_sources_keep_zero_exit_but_do_not_claim_complete_install(tmp_path, locale):
    src = source(tmp_path / 'source', locale, marker=None, complete=False)
    dest = tmp_path / 'workspace'
    dest.mkdir()
    before = snapshot(src)
    result = run(src, dest, locale)
    assert result.returncode == 0, result.stdout + result.stderr
    assert b'Reduced source payload' in result.stderr
    assert b'full installation not verified' in result.stdout
    assert b'Universal Agent OS installed!' not in result.stdout
    assert b'full installation has not been verified' in (dest / 'NEXT_STEPS.md').read_bytes()
    assert (dest / 'AGENTS.md').read_bytes() == b'constitution'
    assert not (dest / 'init-agent-os.sh').exists()
    assert not (dest / 'init-agent-os.ps1').exists()
    assert snapshot(src) == before


@pytest.mark.parametrize('locale,legacy,other_script,marker', [
    ('en', False, True, 'package.json'), ('tr', False, False, 'cli'),
    ('en', True, False, None), ('tr', True, True, 'package.json'),
])
def test_complete_source_structural_verdict_and_bootstrap_copy(tmp_path, locale, legacy, other_script, marker):
    # Exercise the supported local node_modules layout as well as standalone paths.
    dest = tmp_path / 'workspace'
    dest.mkdir()
    src = source(dest / 'node_modules/universal-agent-os' if legacy else tmp_path / 'source', locale, marker, other_script)
    if legacy:
        put(dest, 'README.md', b'owner readme')
        put(dest, 'init-agent-os.sh', b'owner bootstrap')
        if other_script:
            put(dest, 'init-agent-os.ps1', b'owner powershell')
    put(src, 'plans/branch-only.md', b'never install')
    before = snapshot(src)
    result = run(src, dest, locale, legacy)
    assert result.returncode == 0, result.stdout + result.stderr
    assert b'required structure verified' in result.stdout
    assert b'required installation structure has been verified' in (dest / 'NEXT_STEPS.md').read_bytes()
    for relative, kind in entries(locale):
        installed = relative.removeprefix(locale + '/')
        if legacy and installed == 'README.md':
            installed = 'AGENT_OS_README.md'
        if legacy and installed in ('LICENSE', 'LICENSING.md'):
            installed = 'AGENT_OS_' + installed
        if kind == 'directory':
            assert (dest / installed).is_dir()
        else:
            assert (dest / installed).read_bytes() == (src / relative).read_bytes()
    assert (dest / 'init-agent-os.sh').read_bytes() == (src / 'init-agent-os.sh').read_bytes()
    assert (dest / 'init-agent-os.ps1').exists() == other_script
    if other_script:
        assert (dest / 'init-agent-os.ps1').read_bytes() == (src / 'init-agent-os.ps1').read_bytes()
    assert (dest / 'plans/completed').is_dir()
    assert not (dest / 'plans/branch-only.md').exists()
    assert not (dest / 'package.json').exists()
    assert not (dest / 'cli').exists()
    assert not (dest / '.git').exists()
    if legacy:
        assert (dest / 'README.md').read_bytes() == b'owner readme'
        backup, = (dest / '.agentos-backups').iterdir()
        assert (backup / 'init-agent-os.sh').read_bytes() == b'owner bootstrap'
        if other_script:
            assert (backup / 'init-agent-os.ps1').read_bytes() == b'owner powershell'
    assert snapshot(src) == before


@pytest.mark.parametrize('name', ['PLANS', '.GIT', 'Node_Modules', 'Extensions', 'TESTS', '.AGENTOS-BACKUPS',
                                  'next_steps.MD', 'tech_debt_and_security.md', 'agent_os_readme.md'])
def test_case_variant_reserved_locale_name_rejected(tmp_path, name):
    src = source(tmp_path / 'source', 'en', marker=None, complete=False)
    dest = tmp_path / 'workspace'
    dest.mkdir()
    put(src, 'en/' + name + ('/leak' if not name.lower().endswith('.md') else ''))
    unchanged_rejection(src, dest, 'en', b'Reserved locale payload entry')


@pytest.mark.parametrize('kind', ['wrong-type', 'linked'])
def test_full_bootstrap_conflicts_fail_before_writes(tmp_path, kind):
    src = source(tmp_path / 'source', 'en')
    dest = tmp_path / 'workspace'
    dest.mkdir()
    if kind == 'wrong-type':
        (dest / 'init-agent-os.ps1').mkdir()
    else:
        outside = put(tmp_path, 'outside', b'owner bytes')
        (dest / 'init-agent-os.ps1').symlink_to(outside)
    unchanged_rejection(src, dest, 'en', b'Unsafe destination or type conflict')


@pytest.mark.parametrize('missing', ['AGENT_OS_RULES.md', 'docs/ARCHITECTURE.md', 'README.md', 'init-agent-os.ps1'])
def test_successful_copy_command_without_required_output_is_not_install_success(tmp_path, missing):
    src = source(tmp_path / 'source', 'en')
    dest = tmp_path / 'workspace'
    dest.mkdir()
    tools = tmp_path / 'bin'
    tools.mkdir()
    real = shutil.which('mv')
    shim = tools / 'mv'
    shim.write_text('#!/bin/bash\nif [ "${@: -1}" = "$DROP_PATH" ]; then exit 0; fi\nexec "$REAL_MV" "$@"\n')
    shim.chmod(0o755)
    env = {**os.environ, 'PATH': str(tools) + os.pathsep + os.environ['PATH'], 'DROP_PATH': str(dest / missing), 'REAL_MV': real}
    result = run(src, dest, 'en', env=env)
    assert result.returncode != 0, result.stdout + result.stderr
    assert b'Required installed workspace structure is incomplete' in result.stderr
    assert missing.encode() in result.stderr
    assert b'earlier changes may remain' in result.stderr
    assert b'SUCCESS:' not in result.stdout
    assert not (dest / 'NEXT_STEPS.md').exists()


def test_source_contract_inventory_matches_cli_and_expected_bootstrap_names():
    # The Bash arrays mirror the JS contract without a Node runtime dependency.
    text = INSTALLER.read_text()
    def array(name):
        match = re.search(r'^' + name + r'=\(([^)]*)\)', text, re.M)
        assert match, f'Missing Bash contract array: {name}'
        return re.findall(r'"([^"]+)"', match[1])
    for locale in ['en', 'tr']:
        continuation = '.agent/workflows/' + ('devam' if locale == 'tr' else 'continue') + '.md'
        actual = {(locale + '/' + p, 'file') for p in array('REQUIRED_LOCALE_FILES') + [continuation]}
        actual |= {(p, 'file') for p in array('REQUIRED_SHARED_FILES')}
        actual |= {(p, 'directory') for p in array('SHARED_DIRECTORIES')}
        assert actual == {tuple(e) for e in entries(locale)}
    assert set(array('BOOTSTRAP_FILES')) == {'init-agent-os.sh', 'init-agent-os.ps1'}
    assert set(array('SHARED_FILES')) <= set(array('REQUIRED_SHARED_FILES'))
