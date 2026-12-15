"""Native local recovery and installer preview regressions."""
import shutil
import subprocess

import pytest


@pytest.mark.parametrize("script", ["installer-recovery.test.cjs", "installer-recovery-set.test.cjs", "installer-preview.test.cjs", "installer-snapshot.test.cjs", "installer-snapshot-metadata.test.cjs", "installer-snapshot-chain.test.cjs"])
def test_installer_preview_recovery(root_dir, script):
    if not shutil.which("node"):
        pytest.skip("Node required")
    subprocess.run(["node", "--test", str(root_dir / "tests" / script)], cwd=root_dir, check=True)
