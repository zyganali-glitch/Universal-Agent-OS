const path = require('path');
const { execFileSync } = require('child_process');
const { sourceEntries, installedEntries, payloadProblems, licenseNoticeProblems } = require('./payload');

function parseOptions(args) {
  let locale;
  let legacy = false;
  let preview = false;
  let snapshotName;
  let snapshotMetadata = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--snapshot-posix-metadata') {
      if (snapshotMetadata) throw new Error('Duplicate snapshot metadata option');
      snapshotMetadata = true;
      continue;
    }
    if (arg === '--snapshot') {
      if (snapshotName !== undefined || !args[i + 1] || args[i + 1].startsWith('-')) throw new Error('Invalid snapshot destination');
      snapshotName = args[++i];
      continue;
    }
    if (arg === '--preview') {
      preview = true;
      continue;
    }
    if (arg === '--legacy') {
      legacy = true;
      continue;
    }
    let value;
    if (arg === '--en' || arg === '--tr') value = arg.slice(2);
    else if (arg === '--locale') value = args[++i];
    else throw new Error('Unknown init argument. Use agent-os init --help.');
    if (value !== 'en' && value !== 'tr') throw new Error("Invalid locale. Use 'en' or 'tr'.");
    if (locale && locale !== value) throw new Error('Conflicting locale selections.');
    locale = value;
  }
  if (preview && snapshotName !== undefined) throw new Error('--preview and --snapshot cannot be combined');
  if (snapshotMetadata && snapshotName === undefined) throw new Error('--snapshot-posix-metadata requires --snapshot');
  if (snapshotMetadata && process.platform === 'win32') throw new Error('SNAPSHOT_POSIX_METADATA_UNSUPPORTED');
  return { locale: locale || 'en', legacy, preview, snapshotName, snapshotMetadata };
}

module.exports = function(args) {
  try {
    const { locale, legacy, preview, snapshotName, snapshotMetadata } = parseOptions(args);
    const source = path.join(__dirname, '..');
    const script = process.platform === 'win32' ? 'init-agent-os.ps1' : 'init-agent-os.sh';
    const missing = payloadProblems(source, [...sourceEntries(locale), [script, 'file']]);
    if (missing.length) throw new Error(`Incomplete source payload; installer not invoked:\n${missing.join('\n')}`);
    console.log(preview ? "Previewing Universal Agent OS installation (no payload writes)..." : "Initializing Universal Agent OS governance framework...");
    const scriptPath = path.join(__dirname, '..', 'init-agent-os.ps1');
    if (snapshotName !== undefined) {
      if (process.platform === 'win32') execFileSync('powershell', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', scriptPath, '-TargetDir', '.', '-Locale', locale, ...(legacy ? ['-Legacy'] : []), '-Preview'], { stdio: 'inherit' });
      else execFileSync('bash', [path.join(source, script), '.', locale, ...(legacy ? ['--legacy'] : []), '--preview'], { stdio: 'inherit' });
      const receipt = require('./snapshot').snapshot(process.cwd(), ['create', snapshotName, ...(snapshotMetadata ? ['--posix-metadata'] : [])]);
      console.log(JSON.stringify(receipt, null, 2));
    }
    if (process.platform === 'win32') {
      execFileSync('powershell', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', scriptPath, '-TargetDir', '.', '-Locale', locale, ...(legacy ? ['-Legacy'] : []), ...(preview ? ['-Preview'] : [])], { stdio: 'inherit' });
    } else {
      execFileSync('bash', [path.join(__dirname, '..', 'init-agent-os.sh'), '.', locale, ...(legacy ? ['--legacy'] : []), ...(preview ? ['--preview'] : [])], { stdio: 'inherit' });
    }
    if (preview) return; // A preflight result is not an installed-workspace result.
    const remaining = [...payloadProblems(process.cwd(), installedEntries(locale)),
      ...licenseNoticeProblems(process.cwd(), source)];
    if (remaining.length) throw new Error(`Installer exited successfully but required workspace surfaces are incomplete; earlier changes may remain:\n${remaining.join('\n')}`);
    console.log("Initialization complete!");
  } catch (err) {
    console.error("Initialization failed:", err.message);
    process.exit(1);
  }
};
