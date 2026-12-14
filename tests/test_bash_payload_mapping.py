"""Native Bash payload mapping tests using disposable source/workspace trees."""
import os
from pathlib import Path
import shutil
import subprocess

import pytest

INSTALLER = Path(os.environ.get('UAOS_TEST_BASH_INSTALLER', Path(__file__).resolve().parents[1] / 'init-agent-os.sh')).resolve()
pytestmark = pytest.mark.skipif(os.name == 'nt' or not shutil.which('bash'), reason='native Bash required')


def put(root, name, data=b'payload'):
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def payload(root):
    root.mkdir(parents=True)
    shutil.copy2(INSTALLER, root / 'init-agent-os.sh')
    for locale in ('en', 'tr'):
        put(root, f'{locale}/AGENTS.md', locale.encode())
        put(root, f'{locale}/README.md', b'agent readme')
    return root


def tree(root):
    return {str(p.relative_to(root)): ('link', os.readlink(p)) if p.is_symlink()
            else ('dir',) if p.is_dir() else ('file', p.read_bytes()) for p in root.rglob('*')}


def run(source, target, locale, legacy):
    return subprocess.run(['bash', str(source / 'init-agent-os.sh'), str(target), locale,
                           *(['--legacy'] if legacy else [])], capture_output=True, timeout=15)


def reject(source, target, locale, legacy, message):
    before_source, before_target = tree(source), tree(target)
    result = run(source, target, locale, legacy)
    assert result.returncode != 0, result.stdout + result.stderr
    assert message in result.stderr, result.stdout + result.stderr
    assert b'SUCCESS:' not in result.stdout
    assert tree(source) == before_source
    assert tree(target) == before_target


@pytest.mark.parametrize('name', ['docs', '.agent', 'skills'])
@pytest.mark.parametrize('locale', ['en', 'tr'])
def test_shared_directory_cannot_be_regular_file(tmp_path, name, locale):
    source = payload(tmp_path / 'source')
    target = tmp_path / 'target'
    target.mkdir()
    put(source, name)
    reject(source, target, locale, False, b'Unexpected payload root type')


@pytest.mark.parametrize('name', ['VERSION', 'agent_memory.json', 'LICENSE'])
@pytest.mark.parametrize('legacy', [False, True])
def test_shared_file_cannot_be_subtree(tmp_path, name, legacy):
    source = payload(tmp_path / 'source')
    target = tmp_path / 'target'
    target.mkdir()
    put(source, f'{name}/unexpected')
    if legacy:
        put(target, 'AGENTS.md', b'owner rules')
    reject(source, target, 'tr', legacy, b'Unexpected payload root type')


@pytest.mark.parametrize('shared_is_dir', [False, True])
@pytest.mark.parametrize('relative', ['docs/conflict', 'docs/nested/conflict', 'VERSION'])
def test_shared_locale_type_conflict_before_writes(tmp_path, shared_is_dir, relative):
    if relative == 'VERSION' and shared_is_dir:
        # A directory at a declared file root is covered by the root-kind test.
        relative = 'docs/other-conflict'
    source = payload(tmp_path / 'source')
    target = tmp_path / 'target'
    target.mkdir()
    put(source, relative + ('/child' if shared_is_dir else ''))
    put(source, 'tr/' + relative + ('' if shared_is_dir else '/child'))
    put(target, 'AGENTS.md', b'owner rules')
    reject(source, target, 'tr', True, b'Shared/locale payload type conflict')


@pytest.mark.parametrize('relative', ['docs/package', 'custom/package', 'nested\n/package'])
def test_source_inside_mapped_destination_is_rejected(tmp_path, relative):
    target = tmp_path / 'target'
    source = payload(target / relative)
    top = relative.split('/')[0]
    put(source, 'docs/new.md' if top == 'docs' else f'en/{top}/new.md')
    reject(source, target, 'en', True, b'Destination overlaps installer source')


@pytest.mark.parametrize('name', ['plans', '.git', 'node_modules', 'extensions', 'tests', '.agentos-backups',
                                  'NEXT_STEPS.md', 'TECH_DEBT_AND_SECURITY.md', 'AGENT_OS_README.md'])
def test_reserved_locale_entries_rejected(tmp_path, name):
    source = payload(tmp_path / 'source')
    target = tmp_path / 'target'
    target.mkdir()
    put(source, 'tr/' + name + ('/unexpected' if not name.endswith('.md') else ''))
    put(target, 'README.md', b'owner readme')
    reject(source, target, 'tr', True, b'Reserved locale payload entry')


@pytest.mark.parametrize('locale', ['en', 'tr'])
@pytest.mark.parametrize('legacy', [False, True])
def test_disjoint_local_package_and_ordinary_overlay_still_work(tmp_path, locale, legacy):
    target = tmp_path / 'target'
    source = payload(target / 'node_modules/universal-agent-os')
    put(source, 'docs/shared.md', b'shared')
    put(source, f'{locale}/docs/shared.md', b'localized')
    put(source, 'docs/other.md', b'other')
    put(source, f'{locale}/docs/local.md', b'local')
    put(source, 'VERSION', b'1.2.2')
    if legacy:
        put(target, 'README.md', b'owner readme')
        put(target, 'docs/shared.md', b'owner bytes')
        put(target, 'NEXT_STEPS.md', b'owner note')
    before = tree(source)
    result = run(source, target, locale, legacy)
    assert result.returncode == 0, result.stdout + result.stderr
    assert tree(source) == before
    assert (target / 'AGENTS.md').read_bytes() == locale.encode()
    assert (target / 'docs/shared.md').read_bytes() == b'localized'
    assert (target / 'docs/other.md').read_bytes() == b'other'
    assert (target / 'docs/local.md').read_bytes() == b'local'
    assert (target / 'VERSION').read_bytes() == b'1.2.2'
    if legacy:
        assert (target / 'README.md').read_bytes() == b'owner readme'
        assert (target / 'AGENT_OS_README.md').read_bytes() == b'agent readme'
        assert (target / 'NEXT_STEPS.md').read_bytes() == b'owner note'
        backup, = (target / '.agentos-backups').iterdir()
        assert (backup / 'docs/shared.md').read_bytes() == b'owner bytes'
    else:
        assert not (target / '.agentos-backups').exists()
