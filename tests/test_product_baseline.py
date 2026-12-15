"""Native baseline; no publication, network installs or user workspace changes."""
import json
import os
import shutil
import subprocess
import tarfile
import zipfile
import xml.etree.ElementTree as ET

import pytest


def run(args, cwd, expected=0):
    result = subprocess.run([str(arg) for arg in args], cwd=cwd,
                            capture_output=True, text=True, encoding="utf-8",
                            errors="replace", timeout=120)
    assert result.returncode == expected, result.stdout + result.stderr
    return result.stdout


def require_tool(name):
    tool = shutil.which(name)
    if not tool:
        pytest.skip(f"NOT_RUN: {name} unavailable")
    return tool


def development_markers(root):
    """Optional private source inventory; production sources need no such files."""
    private = root / "plans"
    if not private.is_dir() or private.is_symlink():
        return [], []
    names, fingerprints = [], []
    for path in sorted(private.rglob("*")):
        if not path.is_file() or path.is_symlink():
            continue
        names.append(path.name.casefold())
        data = path.read_bytes()
        if path.suffix.lower() == ".md":
            first = data.splitlines()[:1]
            # A specific title catches renamed copies; generic short headings do not.
            if first and first[0].startswith(b"# ") and len(first[0]) >= 24:
                fingerprints.append(first[0])
        elif data:
            fingerprints.append(data)
    return names, fingerprints


def assert_no_development_content(root, entries):
    names, fingerprints = development_markers(root)
    for name, data in entries:
        normalized = name.replace("\\", "/").casefold()
        parts = normalized.split("/")
        if parts[0] in ("package", "extension"):
            parts = parts[1:]
        # Fresh package/fixture targets may create empty planning directories,
        # but must not carry private root plan files. Nested examples are valid.
        assert not (len(parts) > 1 and parts[0] == "plans"), name
        assert not any(marker in normalized for marker in names), name
        assert not any(marker in data for marker in fingerprints), name


def test_distribution_boundary_without_private_sources(tmp_path):
    assert_no_development_content(tmp_path, [
        ("package/docs/guide.md", b"public guide"),
        ("package/examples/demo/plans/ordinary.md", b"example"),
        ("extension/out/extension.js", b"compiled JS"),
    ])
    with pytest.raises(AssertionError):
        assert_no_development_content(tmp_path, [("package/plans/private.md", b"private")])


def test_distribution_boundary_detects_private_sources(tmp_path):
    private = tmp_path / "plans"
    private.mkdir()
    title = b"# Private release candidate planning record"
    (private / "private-record.md").write_bytes(title + b"\nprivate details")
    payload = b'{"privateProjection":"unique fixture bytes"}'
    (private / "private-projection.json").write_bytes(payload)
    for entry in [
        ("extension/docs/PRIVATE-RECORD.md", b"renamed case"),
        ("package/docs/renamed.md", title + b"\nextra"),
        ("docs/renamed.json", payload),
    ]:
        with pytest.raises(AssertionError):
            assert_no_development_content(tmp_path, [entry])
    assert_no_development_content(tmp_path, [("docs/guide.md", b"public guide")])


def workspace_entries(workspace):
    for p in workspace.rglob("*"):
        if p.is_file() and not p.is_symlink():
            yield p.relative_to(workspace).as_posix(), p.read_bytes()


@pytest.mark.parametrize("locale", ["en", "tr"])
@pytest.mark.parametrize("legacy", [False, True])
def test_native_cli_workspace(root_dir, tmp_path, locale, legacy):
    node = require_tool("node")
    require_tool("powershell" if os.name == "nt" else "bash")
    if legacy:
        (tmp_path / "README.md").write_text("original readme", encoding="utf-8")
        (tmp_path / "AGENTS.md").write_text("original rules", encoding="utf-8")
        (tmp_path / "app.txt").write_text("original code", encoding="utf-8")
    cli = [node, root_dir / "cli" / "index.js"]
    run(cli + ["init", "--locale", locale] + (["--legacy"] if legacy else []), tmp_path)
    workflow = "devam.md" if locale == "tr" else "continue.md"
    assert (tmp_path / ".agent" / "workflows" / workflow).is_file()
    assert "Structural presence only" in run(cli + ["verify", "--target", tmp_path], tmp_path)
    assert ("Legacy/Brownfield" if legacy else "Greenfield") in run(cli + ["status"], tmp_path)
    assert_no_development_content(root_dir, workspace_entries(tmp_path))
    if legacy:
        assert (tmp_path / "README.md").read_text(encoding="utf-8") == "original readme"
        assert (tmp_path / "app.txt").read_text(encoding="utf-8") == "original code"
        assert any(p.read_text(encoding="utf-8") == "original rules"
                   for p in (tmp_path / ".agentos-backups").rglob("AGENTS.md"))
    # A present but empty plan is not an IL-15 or Phase-0 acceptance proof.
    (tmp_path / "AGENT_OS_PLAN_TEMPLATE.md").write_text("", encoding="utf-8")
    assert "Structural presence only" in run(cli + ["verify", "--target"], tmp_path)
    (tmp_path / ".agent" / "workflows" / workflow).unlink()
    run(cli + ["verify", "--target"], tmp_path, expected=1)


def test_source_and_extension_lock(root_dir):
    node = require_tool("node")
    run([node, root_dir / "cli" / "index.js", "verify", "--package"], root_dir)
    ext = root_dir / "extensions" / "vscode"
    manifest = json.loads((ext / "package.json").read_text(encoding="utf-8"))
    lock = json.loads((ext / "package-lock.json").read_text(encoding="utf-8"))
    assert manifest["version"] == lock["version"] == lock["packages"][""]["version"]
    for key in ("dependencies", "devDependencies", "engines"):
        assert manifest[key] == lock["packages"][""][key]
    for entry in ("src/extension.ts", manifest["main"], "out/extension.js.map"):
        assert (ext / entry).is_file()
    for entry in ("src/extension.ts", "out/extension.js"):
        content = (ext / entry).read_text(encoding="utf-8")
        assert "execFile" in content and "['clone', '--depth', '1', REPOSITORY_URL, tempDir]" in content
        assert "mkdtempSync" in content
        assert "continue.md" in content and "devam.md" in content


def test_npm_artifact_and_offline_install(root_dir, tmp_path):
    npm = require_tool("npm")
    node = require_tool("node")
    require_tool("powershell" if os.name == "nt" else "bash")
    dry = json.loads(run([npm, "pack", "--dry-run", "--json", "--ignore-scripts",
                          "--offline"], root_dir))
    assert_no_development_content(root_dir, ((f["path"], b"") for f in dry[0]["files"]))
    packed = json.loads(run([npm, "pack", "--json", "--ignore-scripts",
                             "--offline", "--pack-destination", tmp_path], root_dir))
    archive = tmp_path / packed[0]["filename"]
    with tarfile.open(archive, "r:gz") as tar:
        members = [m for m in tar.getmembers() if m.isfile()]
        assert_no_development_content(root_dir, ((m.name, tar.extractfile(m).read()) for m in members))
        assert {m.name.removeprefix("package/") for m in members} == {f["path"] for f in dry[0]["files"]}
        for member in members:
            rel = member.name.removeprefix("package/")
            assert tar.extractfile(member).read() == (root_dir / rel).read_bytes(), rel
    prefix = tmp_path / "installed"
    prefix.mkdir()
    run([npm, "install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund",
         "--prefix", prefix, archive], prefix)
    installed = prefix / "node_modules" / "universal-agent-os"
    for item in dry[0]["files"]:
        rel = item["path"]
        assert (installed / rel).read_bytes() == (root_dir / rel).read_bytes(), rel
    cli = installed / "cli" / "index.js"
    for locale in ("en", "tr"):
        workspace = tmp_path / ("workspace-" + locale)
        workspace.mkdir()
        run([node, cli, "init", "--locale", locale], workspace)
        run([node, cli, "verify", "--target"], workspace)
        assert_no_development_content(root_dir, workspace_entries(workspace))


def test_candidate_vsix(root_dir):
    candidate = os.environ.get("UAOS_TEST_VSIX")
    if not candidate:
        pytest.skip("NOT_RUN: supply an actual locally built candidate VSIX via UAOS_TEST_VSIX")
    ext = root_dir / "extensions" / "vscode"
    manifest = json.loads((ext / "package.json").read_text(encoding="utf-8"))
    with zipfile.ZipFile(candidate) as archive:
        files = [i.filename for i in archive.infolist() if not i.is_dir()]
        assert len(files) == len(set(files)), "duplicate VSIX member"
        assert archive.testzip() is None, "corrupt VSIX member"
        assert_no_development_content(root_dir, ((name, archive.read(name)) for name in files))
        packaged = json.loads(archive.read("extension/package.json"))
        assert packaged["version"] == manifest["version"]
        assert archive.read("extension/out/extension.js") == (ext / "out/extension.js").read_bytes()
        # Source maps may be excluded by packaging policy; never accept a stale included map.
        if "extension/out/extension.js.map" in files:
            assert archive.read("extension/out/extension.js.map") == (ext / "out/extension.js.map").read_bytes()
        identity = ET.fromstring(archive.read("extension.vsixmanifest")).find(".//{*}Identity")
        assert identity is not None, "missing VSIX identity"
        for key, field in (("Id", "name"), ("Publisher", "publisher"), ("Version", "version")):
            assert identity.get(key) == manifest[field], key
        for key in ("name", "publisher", "main", "engines", "contributes", "activationEvents"):
            assert packaged[key] == manifest[key], key
        assert not any(name.endswith(".vsix") for name in files)
