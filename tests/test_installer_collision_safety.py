"""Native filesystem fixtures for installer collisions, not live IDE acceptance."""
import os
from pathlib import Path
import shutil
import subprocess

import pytest

ROOT = Path(__file__).resolve().parents[1]
NODE_DRIVER = r"""
const fs = require('node:fs'), vm = require('node:vm');
const [entry, source, target, locale] = process.argv.slice(1);
const fixed = class extends Date { constructor(...args) { super(...(args.length ? args : ['2026-12-12T10:10:10Z'])); } };
const sandbox = { exports: {}, require: id => id === 'vscode' ? {} : require(id), Date: fixed };
vm.runInNewContext(fs.readFileSync(entry, 'utf8') + '\nexports.fixture = { installAgentOSPayload, isLegacyWorkspace, collectWorkspaceSnapshot, createNextSteps };', sandbox, { filename: entry });
const api = sandbox.exports.fixture;
const legacy = api.isLegacyWorkspace(target);
api.installAgentOSPayload(source, target, locale, legacy, api.collectWorkspaceSnapshot(target));
api.createNextSteps(target, locale, legacy);
"""


def write(root, rel, data):
    path = root / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def read(root, rel):
    return (root / rel).read_bytes()


@pytest.fixture(params=['bash', 'powershell', 'vscode-js'])
def install(request, tmp_path):
    surface = request.param
    tool = (shutil.which('pwsh') or shutil.which('powershell')) if surface == 'powershell' else shutil.which('node' if surface == 'vscode-js' else 'bash')
    if not tool:
        pytest.skip(f'NOT_RUN: {surface} runtime unavailable')
    source = tmp_path / 'payload'
    for locale in ('en', 'tr'):
        for name, data in {'AGENTS.md': b'rules', 'README.md': b'readme', '.github/copilot-instructions.md': b'copilot'}.items():
            write(source, f'{locale}/{name}', locale.encode() + b':' + data)
    write(source, '.github/copilot-instructions.md', b'shared instructions')
    write(source, '.github/other.md', b'shared other')
    write(source, 'plans/should-not-install.md', b'development only')
    env = os.environ.copy()
    if surface == 'bash':
        shutil.copy2(ROOT / 'init-agent-os.sh', source / 'init-agent-os.sh')
        # Force every Bash install to use the same timestamp, independent of speed.
        date = tmp_path / 'bin' / 'date'
        write(tmp_path, 'bin/date', b'#!/bin/sh\nprintf "20261212-101010\\n"\n')
        date.chmod(0o755)
        env['PATH'] = str(date.parent) + os.pathsep + env['PATH']
    elif surface == 'powershell':
        shutil.copy2(ROOT / 'init-agent-os.ps1', source / 'init-agent-os.ps1')

    def run(target, locale, expected=True):
        if surface == 'bash':
            args = [tool, source / 'init-agent-os.sh', target, locale]
        elif surface == 'powershell':
            args = [tool, '-NoProfile', '-NonInteractive', *(['-ExecutionPolicy', 'Bypass'] if os.name == 'nt' else []), '-File', source / 'init-agent-os.ps1', '-TargetDir', target, '-Locale', locale]
        else:
            args = [tool, '-e', NODE_DRIVER, ROOT / 'extensions/vscode/out/extension.js', source, target, locale]
        result = subprocess.run([str(a) for a in args], env=env, capture_output=True, timeout=60)
        assert (result.returncode == 0) == expected, result.stdout + result.stderr
    return run


@pytest.mark.parametrize('locale', ['en', 'tr'])
def test_greenfield_reinstall(install, tmp_path, locale):
    target = tmp_path / 'workspace'
    target.mkdir()
    install(target, locale)
    assert read(target, 'AGENTS.md') == locale.encode() + b':rules'
    assert read(target, '.github/copilot-instructions.md') == locale.encode() + b':copilot'
    assert read(target, '.github/other.md') == b'shared other'
    assert not (target / 'TECH_DEBT_AND_SECURITY.md').exists()
    assert not (target / 'plans/should-not-install.md').exists()
    assert not (target / '.agentos-backups').exists()
    assert read(target, 'NEXT_STEPS.md')
    notes = b'user next steps\x00\xff'
    write(target, 'NEXT_STEPS.md', notes)
    install(target, locale)
    assert read(target, 'NEXT_STEPS.md') == notes
    assert (target / 'TECH_DEBT_AND_SECURITY.md').exists()
    assert read(target, 'README.md') == locale.encode() + b':readme'


@pytest.mark.parametrize('locale', ['en', 'tr'])
def test_brownfield_repeated_backup_and_restore(install, tmp_path, locale):
    target = tmp_path / 'workspace'
    originals = {
        'AGENTS.md': b'original rules\x00\xff',
        '.github/copilot-instructions.md': b'original copilot\x00\xff',
        'AGENT_OS_README.md': b'previous helper',
        'README.md': b'user readme',
        'NEXT_STEPS.md': b'user notes\x00\xff',
        'TECH_DEBT_AND_SECURITY.md': b'user quarantine notes',
        'app.bin': b'\x00\xff\x01',
    }
    for name, data in originals.items():
        write(target, name, data)
    install(target, locale)
    parent = target / '.agentos-backups'
    first, = parent.iterdir()
    collisions = ['AGENTS.md', '.github/copilot-instructions.md', 'AGENT_OS_README.md']
    for name in collisions:
        assert read(first, name) == originals[name]
    assert not (first / '.github/other.md').exists(), 'new shared file must not be backed up'
    for name in collisions:
        write(target, name, b'second:' + originals[name])
    install(target, locale)
    second, = set(parent.iterdir()) - {first}
    for name in collisions:
        assert read(first, name) == originals[name]
        assert read(second, name) == b'second:' + originals[name]
    assert read(target, '.github/copilot-instructions.md') == locale.encode() + b':copilot'
    for name in originals.keys() - set(collisions):
        assert read(target, name) == originals[name]
    # Explicit restore of all overwritten pre-install user files from first backup.
    for name in collisions:
        shutil.copy2(first / name, target / name)
    assert {name: read(target, name) for name in originals} == originals
    install(target, locale)
    assert len(list(parent.iterdir())) == 3


def test_missing_overlap_not_backed_up(install, tmp_path):
    target = tmp_path / 'workspace'
    write(target, 'app.bin', b'user data')
    install(target, 'tr')
    backup, = (target / '.agentos-backups').iterdir()
    assert not (backup / '.github/copilot-instructions.md').exists()
    assert read(target, '.github/copilot-instructions.md') == b'tr:copilot'


def test_dangling_helper_link(install, tmp_path):
    target = tmp_path / 'workspace'
    target.mkdir()
    outside = tmp_path / 'outside.md'
    try:
        (target / 'NEXT_STEPS.md').symlink_to(outside)
    except (OSError, NotImplementedError):
        pytest.skip('NOT_RUN: symlink creation unavailable')
    install(target, 'en')
    assert (target / 'NEXT_STEPS.md').is_symlink()
    assert not outside.exists()


def test_backup_parent_link_rejected(install, tmp_path):
    target = tmp_path / 'workspace'
    write(target, 'AGENTS.md', b'user rules')
    outside = tmp_path / 'outside'
    outside.mkdir()
    try:
        (target / '.agentos-backups').symlink_to(outside, target_is_directory=True)
    except (OSError, NotImplementedError):
        pytest.skip('NOT_RUN: symlink creation unavailable')
    install(target, 'en', expected=False)
    assert read(target, 'AGENTS.md') == b'user rules'
    assert not list(outside.iterdir())


def test_native_installer_process_safety():
    node = shutil.which('node')
    if not node:
        pytest.skip('NOT_RUN: node runtime unavailable')
    result = subprocess.run([node, '--test', str(ROOT / 'tests/installer-process-safety.test.cjs')], capture_output=True, timeout=120)
    assert result.returncode == 0, result.stdout + result.stderr


@pytest.mark.parametrize('kind', ['leaf-link', 'dangling-leaf', 'directory-link', 'plans-link', 'file-as-directory', 'directory-as-file'])
def test_conflict_preflight_preserves_workspace(install, tmp_path, kind):
    target = tmp_path / 'workspace'
    outside = tmp_path / 'outside'
    outside.mkdir()
    write(outside, 'sentinel', b'outside original')
    write(target, 'AGENTS.md', b'user original')
    try:
        if kind == 'leaf-link':
            (target / 'AGENTS.md').unlink()
            (target / 'AGENTS.md').symlink_to(outside / 'sentinel')
        elif kind == 'dangling-leaf':
            (target / 'AGENTS.md').unlink()
            (target / 'AGENTS.md').symlink_to(outside / 'missing')
        elif kind == 'directory-link':
            (target / '.github').symlink_to(outside, target_is_directory=True)
        elif kind == 'plans-link':
            (target / 'plans').symlink_to(outside, target_is_directory=True)
        elif kind == 'file-as-directory':
            write(target, '.github', b'user file')
        else:
            (target / 'AGENTS.md').unlink()
            write(target, 'AGENTS.md/sentinel', b'user directory contents')
    except (OSError, NotImplementedError):
        pytest.skip('NOT_RUN: filesystem link creation unavailable')

    def snapshot(root):
        return {p.relative_to(root).as_posix(): ('link', os.readlink(p)) if p.is_symlink()
                else ('dir',) if p.is_dir() else ('file', p.read_bytes())
                for p in root.rglob('*')}

    before, external = snapshot(target), snapshot(outside)
    install(target, 'tr', expected=False)
    assert snapshot(target) == before
    assert snapshot(outside) == external


@pytest.mark.parametrize('kind', ['hardlink', 'redirected-hardlink', 'source-link', 'source-directory-link', 'source-dangling-link'])
def test_link_safety_preserves_workspace(install, tmp_path, kind):
    target = tmp_path / 'workspace'
    outside = tmp_path / 'outside'
    source = tmp_path / 'payload'
    write(outside, 'sentinel', b'outside original')
    write(target, 'AGENTS.md', b'user original')
    try:
        if kind == 'hardlink':
            (target / 'AGENTS.md').unlink()
            os.link(outside / 'sentinel', target / 'AGENTS.md')
        elif kind == 'redirected-hardlink':
            write(target, 'README.md', b'user readme')
            os.link(outside / 'sentinel', target / 'AGENT_OS_README.md')
        elif kind == 'source-link':
            (source / 'tr/secret.md').symlink_to(outside / 'sentinel')
        elif kind == 'source-directory-link':
            (source / 'tr/foreign').symlink_to(outside, target_is_directory=True)
        else:
            (source / 'tr/missing').symlink_to(outside / 'missing')
    except (OSError, NotImplementedError):
        pytest.skip('NOT_RUN: filesystem link creation unavailable')

    def snapshot(root):
        return {p.relative_to(root).as_posix(): ('link', os.readlink(p)) if p.is_symlink()
                else ('dir',) if p.is_dir() else ('file', p.read_bytes(), p.stat().st_nlink)
                for p in root.rglob('*')}

    before, external = snapshot(target), snapshot(outside)
    install(target, 'tr', expected=False)
    assert snapshot(target) == before
    assert snapshot(outside) == external


def test_native_vscode_installer_io_safety():
    node = shutil.which('node')
    if not node:
        pytest.skip('NOT_RUN: node runtime unavailable')
    result = subprocess.run([node, '--test', str(ROOT / 'tests/vscode-installer-io-safety.test.cjs')], capture_output=True, timeout=120)
    assert result.returncode == 0, result.stdout + result.stderr
