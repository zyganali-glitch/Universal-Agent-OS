const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const cli = process.env.UAOS_TEST_CLI || path.join(__dirname, '..', 'cli');
const required = ['AGENTS.md', 'AGENT_OS_RULES.md', 'AGENT_OS_PLAN_TEMPLATE.md',
  'AGENT_MEMORY_AND_LESSONS.md', 'AGENT_ARCHITECTURE_AND_PATTERNS.md',
  'AGENT_ENVIRONMENT_AND_API.md', 'AGENT_USER_PREFERENCES.md', '.agent/workflows/session-bootstrap.md'];

function fixture(t, locale = 'en') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-structural-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (relative, content = '') => {
    const dest = path.join(root, relative);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content);
  };
  for (const file of required) write(file);
  write(`.agent/workflows/${locale === 'tr' ? 'devam' : 'continue'}.md`);
  fs.mkdirSync(path.join(root, 'plans/completed'), { recursive: true });
  return { root, write };
}

function run(root, command, args = [], injection = '') {
  const script = injection + '\nconst command = require(process.argv[1]); process.chdir(process.argv[3]); command(JSON.parse(process.argv[2]));';
  const r = spawnSync(process.execPath, ['-e', script, path.resolve(cli, `${command}.js`), JSON.stringify(args), root],
    { cwd: path.resolve(cli), encoding: 'utf8', timeout: 5000 });
  assert.ifError(r.error);
  return { code: r.status, text: r.stdout + r.stderr };
}

for (const locale of ['en', 'tr']) {
  test(`${locale}: valid structural target and status`, t => {
    const { root } = fixture(t, locale);
    const v = run(root, 'verify', ['--target', root]);
    assert.equal(v.code, 0, v.text);
    assert.match(v.text, /11 passed, 0 failed/);
    assert.match(v.text, /Structural presence only/);
    assert.match(run(root, 'status').text, /All 11 required surfaces/);
  });
}

for (const relative of ['AGENTS.md', '.agent/workflows/continue.md', 'plans/completed']) {
  test(`reject wrong type at ${relative} consistently`, t => {
    const { root } = fixture(t);
    const dest = path.join(root, relative);
    fs.rmSync(dest, { recursive: true });
    if (relative === 'plans/completed') fs.writeFileSync(dest, 'user data');
    else fs.mkdirSync(dest);
    const v = run(root, 'verify', ['--target']);
    assert.equal(v.code, 1, v.text);
    assert.match(v.text, /INVALID/);
    const s = run(root, 'status');
    assert.equal(s.code, 0, s.text);
    assert.match(s.text, /INVALID/);
    assert.match(s.text, /10 present, 1 missing or invalid/);
  });
}

test('valid Turkish fallback is accepted even if English workflow is a directory', t => {
  const { root } = fixture(t, 'tr');
  fs.mkdirSync(path.join(root, '.agent/workflows/continue.md'));
  assert.equal(run(root, 'verify', ['--target']).code, 0);
  assert.match(run(root, 'status').text, /All 11 required surfaces/);
});

test('reject symbolic link at required file and nested ancestor', { skip: process.platform === 'win32' }, t => {
  const { root, write } = fixture(t);
  write('external.md', 'owner');
  fs.unlinkSync(path.join(root, 'AGENTS.md'));
  fs.symlinkSync('external.md', path.join(root, 'AGENTS.md'));
  fs.renameSync(path.join(root, '.agent'), path.join(root, 'other-agent'));
  fs.symlinkSync('other-agent', path.join(root, '.agent'), 'dir');
  const v = run(root, 'verify', ['--target']);
  assert.equal(v.code, 1, v.text);
  assert.match(v.text, /INVALID.*AGENTS.md/);
  assert.match(v.text, /INVALID.*\.agent/);
  assert.match(run(root, 'status').text, /8 present, 3 missing or invalid/);
  assert.equal(fs.readFileSync(path.join(root, 'external.md'), 'utf8'), 'owner');
});

test('count regular immediate plans, not directories or nested Markdown', t => {
  const { root, write } = fixture(t);
  write('plans/real.md');
  write('plans/fake.md/nested.md');
  write('plans/completed/real.md');
  fs.mkdirSync(path.join(root, 'plans/completed/fake.md'));
  const s = run(root, 'status');
  assert.match(s.text, /Active Plans  : 1\b/);
  assert.match(s.text, /Completed     : 1\b/);
});

test('unavailable plan scan is not zero', t => {
  const { root } = fixture(t);
  const injection = `const fs = require('fs'); const real = fs.readdirSync; fs.readdirSync = (p, ...a) => { if (String(p).endsWith('plans')) throw Object.assign(new Error('fault'), {code:'EACCES'}); return real(p, ...a); };`;
  const s = run(root, 'status', [], injection);
  assert.match(s.text, /Active Plans  : UNKNOWN \(EACCES\)/);
});

test('missing archive and malformed quarantine are explicit', t => {
  const { root } = fixture(t);
  fs.rmdirSync(path.join(root, 'plans/completed'));
  fs.mkdirSync(path.join(root, 'TECH_DEBT_AND_SECURITY.md'));
  const s = run(root, 'status');
  assert.match(s.text, /Completed     : UNKNOWN \(MISSING\)/);
  assert.match(s.text, /Mode          : Unknown \(INVALID/);
});

test('package verification handles malformed JSON as a controlled failed gate', t => {
  const { root, write } = fixture(t);
  write('VERSION', '1.2.2');
  write('package.json', '{broken');
  const v = run(root, 'verify', ['--package']);
  assert.equal(v.code, 1, v.text);
  assert.match(v.text, /INVALID JSON: package.json/);
  assert.match(v.text, /GATE CHECK FAILED/);
  assert.doesNotMatch(v.text, /SyntaxError:/);
});

test('package verification rejects file in place of tests directory and handles unreadable content', t => {
  const { root, write } = fixture(t);
  write('tests');
  write('README.md', 'What is new in the Core Package');
  const injection = `const fs = require('fs'); const real = fs.readFileSync; fs.readFileSync = (p, ...a) => { if (String(p).endsWith('README.md')) throw Object.assign(new Error('fault'), {code:'EACCES'}); return real(p, ...a); };`;
  const v = run(root, 'verify', ['--package'], injection);
  assert.equal(v.code, 1, v.text);
  assert.match(v.text, /tests\/.*INVALID/);
  assert.match(v.text, /UNAVAILABLE \(EACCES\): README.md/);
  assert.match(v.text, /GATE CHECK FAILED/);
});

test('auto-detection does not read linked package manifest', { skip: process.platform === 'win32' }, t => {
  const { root, write } = fixture(t);
  write('external.json', '{"name":"universal-agent-os"}');
  fs.symlinkSync('external.json', path.join(root, 'package.json'));
  const v = run(root, 'verify');
  assert.equal(v.code, 0, v.text);
  assert.match(v.text, /TARGET mode/);
});

test('complete source-shaped fixture still passes package mode', t => {
  const { root, write } = fixture(t);
  const { sourceEntries } = require(path.resolve(cli, 'payload.js'));
  for (const locale of ['en', 'tr']) {
    for (const [relative, kind] of sourceEntries(locale)) {
      if (kind === 'directory') fs.mkdirSync(path.join(root, relative), { recursive: true });
      else write(relative);
    }
  }
  write('cli/payload.js');
  for (const file of ['LICENSE', 'LICENSING.md', 'CHANGELOG.md', 'init-agent-os.sh',
    'init-agent-os.ps1', 'cli/index.js', 'cli/init.js', 'cli/verify.js', 'cli/status.js', 'cli/surfaces.js',
    '.github/workflows/agent-os-enforcer.yml', '.github/workflows/agent-compliance-check.yml',
    'requirements-dev.txt', 'skills/agent-os-memory/SKILL.md', '.gitlab-ci.yml', 'walkthrough.md']) write(file);
  for (const locale of ['en', 'tr']) {
    for (const file of required.filter(name => !name.includes('/'))) write(`${locale}/${file}`);
  }
  fs.mkdirSync(path.join(root, 'tests'));
  write('VERSION', '1.2.2');
  write('package.json', '{"name":"universal-agent-os","version":"1.2.2","license":"MIT","main":"cli/index.js","bin":{"agent-os":"cli/index.js"}}');
  write('README.md', 'What is new in the Core Package');
  write('docs/EVIDENCE_MANIFEST_TEMPLATE.md', 'Tech-Debt Delta');
  write('docs/INSTALLATION_MANIFEST.md', 'VS Code Extension And Bootstrap Installs');
  write('docs/REAL_WORLD_SCENARIOS.md', 'Scenario Matrix');
  write('extensions/vscode/src/extension.ts', 'NEXT_STEPS.md');
  write('extensions/vscode/out/extension.js');
  write('extensions/vscode/out/extension.js.map');
  write('extensions/vscode/package.json', JSON.stringify({ main: './out/extension.js', contributes: { commands:
    ['agent-os.fastTrack', 'agent-os.showStatus', 'agent-os.closureCheck', 'agent-os.initWorkspace', 'agent-os.startPhase0', 'agent-os.verifyGovernance'].map(command => ({ command, title: command })) } }));
  const v = run(root, 'verify', ['--package']);
  assert.equal(v.code, 0, v.text);
  assert.match(v.text, /GATE CHECK PASSED/);
});
