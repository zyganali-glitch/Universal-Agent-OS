const fs = require('fs');
const path = require('path');
const { inspectSurface, inspectContinue } = require('./surfaces');
const { sourceEntries, licenseNoticeProblems } = require('./payload');

module.exports = function(args) {
  console.log('\n🔍 Universal Agent OS — Governance Gate Verification\n');

  let mode = null;
  let targetDir = process.cwd();

  if (args.length === 1 && args[0] === '--package') {
    mode = 'package';
  } else if (args[0] === '--target' && (args.length === 1 ||
      (args.length === 2 && args[1] && !args[1].startsWith('-')))) {
    mode = 'target';
    if (args.length === 2) targetDir = path.resolve(process.cwd(), args[1]);
  } else if (args.length) {
    console.error('Invalid verify arguments. Use agent-os verify --help.');
    process.exit(1);
  } else {
    // Auto-detect
    const pkgPath = path.join(process.cwd(), 'package.json');
    if (!inspectSurface(process.cwd(), 'package.json')) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
        if (pkg.name === 'universal-agent-os') {
          mode = 'package';
        } else {
          mode = 'target';
        }
      } catch (e) {
        mode = 'target';
      }
    } else {
      mode = 'target';
    }
  }

  console.log(`🚀 Running in ${mode.toUpperCase()} mode...`);
  if (mode === 'target') {
    console.log(`📂 Target directory: ${targetDir}`);
  }
  console.log('');

  let passed = 0;
  let failed = 0;
  const checkedPaths = new Set();

  const root = mode === 'package' ? process.cwd() : targetDir;

  function fail(label, detail) {
    console.error(`  ❌ ${label} — ${detail}`);
    failed++;
  }

  function check(filePath, label, kind = 'file') {
    checkedPaths.add(filePath);
    const problem = inspectSurface(root, filePath, kind);
    if (problem) {
      fail(label, `${problem}: ${filePath}`);
    } else {
      console.log(`  ✅ ${label}`);
      passed++;
    }
  }

  function readChecked(filePath, label) {
    const problem = inspectSurface(root, filePath);
    if (problem) {
      fail(label, `${problem}: ${filePath}`);
      return null;
    }
    try {
      return fs.readFileSync(path.join(root, filePath), 'utf8');
    } catch (error) {
      fail(label, `UNAVAILABLE (${error.code || 'I/O error'}): ${filePath}`);
      return null;
    }
  }

  function checkContains(filePath, needle, label) {
    const content = readChecked(filePath, label);
    if (content === null) return;
    if (content.includes(needle)) {
      console.log(`  ✅ ${label} (contains '${needle}')`);
      passed++;
    } else {
      fail(label, `MISSING CONTENT: '${needle}' in ${filePath}`);
    }
  }

  function checkNotContains(filePath, forbidden, label) {
    const content = readChecked(filePath, label);
    if (content === null) return;
    if (!content.toLowerCase().includes(forbidden.toLowerCase())) {
      console.log(`  ✅ ${label} (clean of '${forbidden}')`);
      passed++;
    } else {
      fail(label, `FORBIDDEN CONTENT: '${forbidden}' found in ${filePath}`);
    }
  }

  function readManifest(filePath) {
    const label = `${filePath} JSON object`;
    const content = readChecked(filePath, label);
    if (content === null) return null;
    let manifest;
    try {
      manifest = JSON.parse(content);
    } catch (error) {
      fail(label, `INVALID JSON: ${filePath}`);
      return null;
    }
    if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
      fail(label, `INVALID JSON OBJECT: ${filePath}`);
      return null;
    }
    return manifest;
  }

  function checkVersionSync(pkg) {
    const label = 'VERSION matches package.json';
    const version = readChecked('VERSION', label);
    if (version === null || pkg === null) return;
    if (typeof pkg.version === 'string' && version.trim() === pkg.version) {
      console.log(`  ✅ ${label} (${version.trim()})`);
      passed++;
    } else {
      fail(label, 'VERSION mismatch or invalid package version');
    }
  }

  function checkLicense(pkg) {
    const label = 'package.json MIT License';
    if (pkg === null) return;
    if (pkg.license === 'MIT') {
      console.log(`  ✅ ${label}`);
      passed++;
    } else {
      fail(label, 'Expected top-level license string MIT');
    }
  }

  // Check fixed public entry points without resolving or executing manifest paths.
  function checkField(label, valid, detail) {
    if (valid) {
      console.log(`  ✅ ${label}`);
      passed++;
    } else {
      fail(label, detail);
    }
  }

  function matchesEntry(value, expected) {
    return value === expected || value === `./${expected}`;
  }

  function checkCoreEntryPoints(pkg) {
    if (pkg === null) return;
    checkField('Core package name', pkg.name === 'universal-agent-os', 'Expected universal-agent-os');
    checkField('Core package main', matchesEntry(pkg.main, 'cli/index.js'), 'Expected cli/index.js');
    const bin = pkg.bin;
    checkField('Core package agent-os executable', bin && typeof bin === 'object' && !Array.isArray(bin) &&
      matchesEntry(bin['agent-os'], 'cli/index.js'), 'Expected bin.agent-os to point to cli/index.js');
  }

  function checkExtensionCommands(manifest) {
    if (manifest === null) return;
    checkField('VS Code main entry', matchesEntry(manifest.main, 'out/extension.js'), 'Expected out/extension.js');
    const commands = manifest.contributes?.commands;
    const required = [
      ['agent-os.initWorkspace', 'VS Code Init Workspace command'],
      ['agent-os.startPhase0', 'VS Code Start Phase-0 command'],
      ['agent-os.verifyGovernance', 'VS Code Verify Governance command'],
      ['agent-os.fastTrack', 'VS Code Fast-Track command'],
      ['agent-os.showStatus', 'VS Code Status command'],
      ['agent-os.closureCheck', 'VS Code Closure Check command']
    ];
    for (const [id, label] of required) {
      const matches = Array.isArray(commands) ? commands.filter(entry =>
        entry && typeof entry === 'object' && !Array.isArray(entry) && entry.command === id) : [];
      if (matches.length === 1 && typeof matches[0].title === 'string' && matches[0].title.trim()) {
        console.log(`  ✅ ${label}`);
        passed++;
      } else {
        fail(label, `Expected exactly one contributes.commands declaration for ${id} with a nonempty string title`);
      }
    }
  }

  if (mode === 'package') {
    console.log('📦 Verifying Source Package:');
    check('README.md', 'README.md');
    check('LICENSE', 'LICENSE');
    check('LICENSING.md', 'LICENSING.md');
    check('VERSION', 'VERSION');
    check('CHANGELOG.md', 'CHANGELOG.md');
    check('package.json', 'package.json');
    check('init-agent-os.sh', 'init-agent-os.sh');
    check('init-agent-os.ps1', 'init-agent-os.ps1');
    check('cli/index.js', 'cli/index.js');
    check('cli/init.js', 'cli/init.js');
    check('cli/verify.js', 'cli/verify.js');
    check('cli/surfaces.js', 'cli/surfaces.js');
    check('cli/payload.js', 'cli/payload.js');
    check('cli/status.js', 'cli/status.js');
    check('en/AGENTS.md', 'en/AGENTS.md');
    check('tr/AGENTS.md', 'tr/AGENTS.md');
    check('en/AGENT_OS_RULES.md', 'en/AGENT_OS_RULES.md');
    check('tr/AGENT_OS_RULES.md', 'tr/AGENT_OS_RULES.md');
    check('en/AGENT_OS_PLAN_TEMPLATE.md', 'en/AGENT_OS_PLAN_TEMPLATE.md');
    check('tr/AGENT_OS_PLAN_TEMPLATE.md', 'tr/AGENT_OS_PLAN_TEMPLATE.md');
    check('en/AGENT_MEMORY_AND_LESSONS.md', 'en/AGENT_MEMORY_AND_LESSONS.md');
    check('tr/AGENT_MEMORY_AND_LESSONS.md', 'tr/AGENT_MEMORY_AND_LESSONS.md');
    check('en/AGENT_ARCHITECTURE_AND_PATTERNS.md', 'en/AGENT_ARCHITECTURE_AND_PATTERNS.md');
    check('tr/AGENT_ARCHITECTURE_AND_PATTERNS.md', 'tr/AGENT_ARCHITECTURE_AND_PATTERNS.md');
    check('en/AGENT_ENVIRONMENT_AND_API.md', 'en/AGENT_ENVIRONMENT_AND_API.md');
    check('tr/AGENT_ENVIRONMENT_AND_API.md', 'tr/AGENT_ENVIRONMENT_AND_API.md');
    check('en/AGENT_USER_PREFERENCES.md', 'en/AGENT_USER_PREFERENCES.md');
    check('tr/AGENT_USER_PREFERENCES.md', 'tr/AGENT_USER_PREFERENCES.md');
    check('tests', 'tests/', 'directory');
    check('.github/workflows/agent-os-enforcer.yml', '.github/workflows/agent-os-enforcer.yml');
    check('extensions/vscode/package.json', 'extensions/vscode/package.json');
    check('extensions/vscode/src/extension.ts', 'extensions/vscode/src/extension.ts');
    check('extensions/vscode/out/extension.js', 'extensions/vscode/out/extension.js');
    check('extensions/vscode/out/extension.js.map', 'extensions/vscode/out/extension.js.map');
    check('requirements-dev.txt', 'requirements-dev.txt');
    check('skills/agent-os-memory/SKILL.md', 'skills/agent-os-memory/SKILL.md');
    check('.github/workflows/agent-compliance-check.yml', '.github/workflows/agent-compliance-check.yml');
    check('.gitlab-ci.yml', '.gitlab-ci.yml');
    check('walkthrough.md', 'walkthrough.md');
    check('docs/INSTALLATION_MANIFEST.md', 'docs/INSTALLATION_MANIFEST.md');
    check('docs/REAL_WORLD_SCENARIOS.md', 'docs/REAL_WORLD_SCENARIOS.md');
    for (const [relative, kind] of new Map([...sourceEntries('en'), ...sourceEntries('tr')])) {
      if (!checkedPaths.has(relative)) check(relative, relative, kind);
    }
    const pkg = readManifest('package.json');
    checkVersionSync(pkg);
    checkLicense(pkg);
    checkCoreEntryPoints(pkg);
    checkNotContains('LICENSING.md', 'no redistribution', 'LICENSING.md clean restriction');
    checkNotContains('LICENSING.md', 'commercial license required', 'LICENSING.md clean restriction');
    checkContains('README.md', 'What is new in the Core Package', 'README.md Core Package status section exists');
    checkContains('docs/EVIDENCE_MANIFEST_TEMPLATE.md', 'Tech-Debt Delta', 'EVIDENCE_MANIFEST_TEMPLATE.md Tech-Debt Delta');
    checkContains('docs/INSTALLATION_MANIFEST.md', 'VS Code Extension And Bootstrap Installs', 'INSTALLATION_MANIFEST.md install contract');
    checkContains('docs/REAL_WORLD_SCENARIOS.md', 'Scenario Matrix', 'REAL_WORLD_SCENARIOS.md scenario matrix');
    checkContains('extensions/vscode/src/extension.ts', 'NEXT_STEPS.md', 'VS Code NEXT_STEPS.md generation');
    checkExtensionCommands(readManifest('extensions/vscode/package.json'));
  } else {
    console.log('📋 Verifying Target Repository:');
    console.log('  Structural presence only (expected file/directory types; no nested links); does not establish Phase-0 agreement, IL-15 plan completeness, or independent QA.');
    check('AGENTS.md', 'Supreme Constitution (AGENTS.md)');
    check('AGENT_OS_RULES.md', 'Governance Rules');
    check('AGENT_OS_PLAN_TEMPLATE.md', 'Global Plan Template');
    check('AGENT_MEMORY_AND_LESSONS.md', 'Lessons & Known Issues');
    check('AGENT_ARCHITECTURE_AND_PATTERNS.md', 'Architecture & Patterns');
    check('AGENT_ENVIRONMENT_AND_API.md', 'Environment & API');
    check('AGENT_USER_PREFERENCES.md', 'User Preferences');
    check('.agent/workflows/session-bootstrap.md', 'Session Bootstrap Workflow');
    const workflowProblem = inspectContinue(targetDir);
    if (!workflowProblem) {
      console.log('  ✅ Continue Workflow');
      passed++;
    } else {
      fail('Continue Workflow', workflowProblem);
    }
    check('plans', 'Plans directory', 'directory');
    check('plans/completed', 'Plans completed directory', 'directory');
    // Preserve the historical 11-surface gate for reduced/older workspaces.
    // For a recognizable same-version full installation, verify current product notice bytes.
    const source = path.join(__dirname, '..');
    if (['VERSION', 'agent_memory.json', 'docs/INSTALLATION_MANIFEST.md'].every(name => !inspectSurface(root, name))) {
      try {
        if (!inspectSurface(source, 'VERSION') &&
            fs.readFileSync(path.join(root, 'VERSION')).equals(fs.readFileSync(path.join(source, 'VERSION')))) {
          const problems = licenseNoticeProblems(root, source);
          if (problems.length) problems.forEach(problem => fail('Installed UAOS license notice', problem));
          else { console.log('  ✅ Installed UAOS license notices match source bytes'); passed++; }
        } else console.log('  NOTICE_NOT_VERIFIED: target and verifier versions differ or source is unavailable.');
      } catch (error) { fail('Installed UAOS license notice', 'UNAVAILABLE: ' + (error.code || 'I/O error')); }
    } else console.log('  NOTICE_NOT_VERIFIED: reduced or older structural target.');
  }

  console.log('\n' + '='.repeat(60));
  console.log(`  Required: ${passed} passed, ${failed} failed`);
  console.log('='.repeat(60));

  if (failed > 0) {
    console.error(`\n❌ GATE CHECK FAILED — ${failed} required check(s) failed.\n`);
    process.exit(1);
  } else {
    console.log(`\n✅ GATE CHECK PASSED — All required structural checks passed.\n`);
    process.exit(0);
  }
};
