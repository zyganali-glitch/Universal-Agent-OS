"""Run deterministic governance source-policy regressions in the existing suite."""
import shutil
import subprocess

import pytest


@pytest.mark.parametrize("script", ["governance-batch-policy.test.cjs", "governance-adapter-policy.test.cjs", "governance-adapter-authority.test.cjs"])
def test_governance_batch_policy(root_dir, script):
    if not shutil.which("node"):
        pytest.skip("Node required for source-policy test")
    subprocess.run(["node", "--test", str(root_dir / "tests" / script)], cwd=root_dir, check=True)
