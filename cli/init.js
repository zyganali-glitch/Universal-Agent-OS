const path = require('path');
const { execFileSync } = require('child_process');

function parseOptions(args) {
  let locale;
  let legacy = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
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
  return { locale: locale || 'en', legacy };
}

module.exports = function(args) {
  try {
    const { locale, legacy } = parseOptions(args);
    console.log("Initializing Universal Agent OS governance framework...");
    const scriptPath = path.join(__dirname, '..', 'init-agent-os.ps1');
    if (process.platform === 'win32') {
      execFileSync('powershell', ['-ExecutionPolicy', 'Bypass', '-File', scriptPath, '-TargetDir', '.', '-Locale', locale, ...(legacy ? ['-Legacy'] : [])], { stdio: 'inherit' });
    } else {
      execFileSync('bash', [path.join(__dirname, '..', 'init-agent-os.sh'), '.', locale, ...(legacy ? ['--legacy'] : [])], { stdio: 'inherit' });
    }
    console.log("Initialization complete!");
  } catch (err) {
    console.error("Initialization failed:", err.message);
    process.exit(1);
  }
};
