"""Run the development-only Node source-boundary regression in the existing suite."""
import shutil
import subprocess

import pytest


def test_development_plan_isolation(root_dir):
    if not shutil.which("node") or not shutil.which("git"):
        pytest.skip("Node and Git required for source-boundary test")
    subprocess.run(["node", "--test", str(root_dir / "tests" / "development-plan-isolation.test.cjs")], cwd=root_dir, check=True)
