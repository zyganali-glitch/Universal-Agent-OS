"""Run the development-only Node source-boundary regression in the existing suite."""
import shutil
import subprocess

import pytest


def test_development_plan_isolation(root_dir):
    if not shutil.which("node") or not shutil.which("git"):
        pytest.skip("Node and Git required for source-boundary test")
    subprocess.run(["node", "--test", str(root_dir / "tests" / "development-plan-isolation.test.cjs")], cwd=root_dir, check=True)

def test_private_source_marker_inventory(root_dir):
    """Development-only assertion: exact private filenames and plan title exist."""
    from tests.test_product_baseline import development_markers, assert_no_development_content

    plan = root_dir / "plans" / "PLAN_20261011_UAOS_ADAPTIVE_GOVERNANCE_EVOLUTION.md"
    status = root_dir / "plans" / "UAOS_EVOLUTION_STATUS.md"
    assert plan.is_file() and status.is_file()
    names, fingerprints = development_markers(root_dir)
    assert plan.name.casefold() in names
    assert status.name.casefold() in names
    assert plan.read_bytes().splitlines()[0] in fingerprints
    with pytest.raises(AssertionError):
        assert_no_development_content(root_dir, [("extension/docs/renamed.md", plan.read_bytes())])
