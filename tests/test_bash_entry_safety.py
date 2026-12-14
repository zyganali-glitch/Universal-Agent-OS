"""Native Bash entry/path regressions with disposable source and workspace trees."""
import os
from pathlib import Path
import shutil
import subprocess

import pytest

INSTALLER = Path(os.environ.get('UAOS_TEST_BASH_INSTALLER', Path(__file__).resolve().parents[1] / 'init-agent-os.sh')).resolve()
pytestmark = pytest.mark.skipif(os.name == 'nt' or not shutil.which('bash'), reason='native Bash required')


def put(root, name, data):
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def payload(root):
    root.mkdir(parents=True)
    shutil.copy2(INSTALLER, root / 'init-agent-os.sh')
    for locale in ('en', 'tr'):
        put(root, f'{locale}/AGENTS.md', locale.encode() + b' rules')
        put(root, f'{locale}/README.md', locale.encode() + b' readme')
    return root


def tree(root):
    return {str(p.relative_to(root)): ('link', os.readlink(p)) if p.is_symlink()
            else ('dir',) if p.is_dir() else ('file', p.read_bytes()) for p in root.rglob('*')}


def run(script, args, cwd, **env):
    result = subprocess.run(['bash', str(script), *map(str, args)], cwd=cwd,
                            env=dict(os.environ, CDPATH='', **env) if 'CDPATH' not in env else dict(os.environ, **env),
                            capture_output=True, timeout=15)
    return result


def reject(result, message):
    assert result.returncode != 0, result.stdout + result.stderr
    assert message in result.stderr, result.stdout + result.stderr
    assert b'SUCCESS:' not in result.stdout


@pytest.mark.parametrize('extra', [('en', '--legcay'), ('tr', '--legacy', 'extra'), ('tr', '--legacy', '--legacy')])
def test_invalid_direct_arguments_do_not_mutate(tmp_path, extra):
    source = payload(tmp_path / 'payload')
    target = tmp_path / 'workspace'
    target.mkdir()
    put(target, 'AGENTS.md', b'owner rules')
    before = tree(target)
    result = run(source / 'init-agent-os.sh', [target, *extra], tmp_path)
    reject(result, b'Invalid installer arguments')
    assert tree(target) == before


@pytest.mark.parametrize('args,locale,legacy', [((), 'en', False), (('tr',), 'tr', False),
                         (('en', '--legacy'), 'en', True), (('tr', '--legacy'), 'tr', True),
                         (('',), 'en', False), (('en', ''), 'en', False)])
def test_valid_positional_contract(tmp_path, args, locale, legacy):
    source = payload(tmp_path / 'payload')
    target = tmp_path / 'workspace'
    target.mkdir()
    result = run(source / 'init-agent-os.sh', [target, *args], tmp_path)
    assert result.returncode == 0, result.stdout + result.stderr
    assert (target / 'AGENTS.md').read_bytes() == locale.encode() + b' rules'
    assert (target / 'TECH_DEBT_AND_SECURITY.md').exists() == legacy


@pytest.mark.parametrize('kind', ['missing', 'directory', 'link'])
@pytest.mark.parametrize('locale', ['en', 'tr'])
def test_source_constitution_required_before_mutation(tmp_path, kind, locale):
    source = payload(tmp_path / 'payload')
    target = tmp_path / 'workspace'
    target.mkdir()
    put(target, 'AGENTS.md', b'owner rules')
    required = source / locale / 'AGENTS.md'
    required.unlink()
    if kind == 'directory':
        required.mkdir()
    elif kind == 'link':
        required.symlink_to(source / ('tr' if locale == 'en' else 'en') / 'AGENTS.md')
    before = tree(target)
    result = run(source / 'init-agent-os.sh', [target, locale], tmp_path)
    # The prior source traversal already rejected links; retain that regression.
    if kind == 'link':
        assert result.returncode != 0, result.stdout + result.stderr
        assert b'SUCCESS:' not in result.stdout
    else:
        reject(result, b'Source locale requires an ordinary AGENTS.md')
    assert tree(target) == before


@pytest.mark.parametrize('which', ['source', 'target'])
def test_cdpath_does_not_redirect_relative_paths(tmp_path, which):
    source = payload(tmp_path / 'payload')
    target = tmp_path / 'workspace'
    target.mkdir()
    shadow = tmp_path / 'shadow'
    payload(shadow / 'payload')
    (shadow / 'workspace').mkdir()
    put(shadow / 'workspace', 'AGENTS.md', b'decoy rules')
    before = tree(shadow)
    script = 'payload/init-agent-os.sh' if which == 'source' else source / 'init-agent-os.sh'
    arg = 'workspace' if which == 'target' else target
    result = run(script, [arg, 'tr'], tmp_path, CDPATH=str(shadow))
    assert result.returncode == 0, result.stdout + result.stderr
    assert (target / 'AGENTS.md').read_bytes() == b'tr rules'
    assert tree(shadow) == before


def test_literal_hyphen_target_not_previous_directory(tmp_path):
    source = payload(tmp_path / 'payload')
    target, previous = tmp_path / '-', tmp_path / 'previous'
    target.mkdir()
    previous.mkdir()
    put(previous, 'AGENTS.md', b'decoy rules')
    before = tree(previous)
    result = run(source / 'init-agent-os.sh', ['-', 'en'], tmp_path, OLDPWD=str(previous))
    assert result.returncode == 0, result.stdout + result.stderr
    assert (target / 'AGENTS.md').read_bytes() == b'en rules'
    assert tree(previous) == before


@pytest.mark.parametrize('relative', ['.', 'en', 'tr', 'docs/workspace'])
def test_target_in_source_payload_rejected_without_changes(tmp_path, relative):
    source = payload(tmp_path / 'payload')
    target = source / relative
    target.mkdir(parents=True, exist_ok=True)
    before = tree(source)
    result = run(source / 'init-agent-os.sh', [target, 'en'], tmp_path)
    reject(result, b'Target overlaps installer')
    assert tree(source) == before


def test_symlink_alias_of_source_rejected(tmp_path):
    source = payload(tmp_path / 'payload')
    alias = tmp_path / 'alias'
    alias.symlink_to(source, target_is_directory=True)
    before = tree(source)
    result = run(source / 'init-agent-os.sh', [alias, 'en'], tmp_path)
    reject(result, b'Target overlaps installer')
    assert tree(source) == before


def test_local_npm_payload_under_workspace_still_supported(tmp_path):
    target = tmp_path / 'workspace'
    source = payload(target / 'node_modules/universal-agent-os')
    before = tree(source)
    result = run(source / 'init-agent-os.sh', [target, 'tr'], tmp_path)
    assert result.returncode == 0, result.stdout + result.stderr
    assert (target / 'AGENTS.md').read_bytes() == b'tr rules'
    assert tree(source) == before


@pytest.mark.parametrize('which', ['source', 'target', 'filename', 'nested'])
def test_literal_trailing_newlines_preserve_paths_and_collision_bytes(tmp_path, which):
    source = payload(tmp_path / ('payload\n' if which == 'source' else 'payload'))
    target = tmp_path / ('workspace\n' if which == 'target' else 'workspace')
    target.mkdir()
    decoy = tmp_path / 'workspace'
    if which == 'target':
        decoy.mkdir()
        put(decoy, 'AGENTS.md', b'decoy rules')
    name = 'extra\n' if which == 'filename' else 'nested\n/extra' if which == 'nested' else 'extra'
    put(source / 'tr', name, b'new payload')
    put(target, name, b'original payload')
    if which in ('filename', 'nested'):
        put(target, name.replace('\n', ''), b'neighbor bytes')
    result = run(source / 'init-agent-os.sh', [target, 'tr', '--legacy'], tmp_path)
    assert result.returncode == 0, result.stdout + result.stderr
    assert (target / name).read_bytes() == b'new payload'
    backup, = (target / '.agentos-backups').iterdir()
    assert (backup / name).read_bytes() == b'original payload'
    if which in ('filename', 'nested'):
        assert (target / name.replace('\n', '')).read_bytes() == b'neighbor bytes'
    if which == 'target':
        assert (decoy / 'AGENTS.md').read_bytes() == b'decoy rules'
    assert not list(target.rglob('.agentos-stage-*'))
