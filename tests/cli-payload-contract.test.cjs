const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const cli = process.env.UAOS_TEST_CLI || path.join(__dirname, '..', 'cli');
const bashAvailable = process.platform !== 'win32' && spawnSync('bash', ['--version']).status === 0;

// Independent fixture inventory: it deliberately does not import the checker.
const localeFiles = ['AGENTS.md', 'AGENT_OS_RULES.md', 'AGENT_OS_PLAN_TEMPLATE.md',
  'AGENT_MEMORY_AND_LESSONS.md', 'AGENT_ARCHITECTURE_AND_PATTERNS.md', 'AGENT_ENVIRONMENT_AND_API.md',
  'AGENT_USER_PREFERENCES.md', 'README.md', 'CLAUDE.md', 'GEMINI.md', 'AIDER.md', '.agentrules',
  '.aider.conf.yml', '.clinerules', '.cursorrules', '.devinrules', '.openhands_instructions', '.roorules',
  '.windsurfrules', '.codex/AGENTS.md', '.cursor/rules/global-governance.mdc', '.github/copilot-instructions.md',
  '.github/instructions/global-agent.instructions.md', '.agent/rules/global-governance.md',
  '.agent/skills/global-governance/SKILL.md', '.agent/workflows/session-bootstrap.md'];
const dirs = ['.agent', '.github', '.gitlab', 'agents', 'docs', 'examples', 'mcp-server', 'skills'];
const files = ['CHANGELOG.md', 'LICENSE', 'LICENSING.md', 'VERSION', 'VERSIONING.md', 'agent_memory.json',
  'requirements-dev.txt', 'sweep.yaml', 'walkthrough.md', 'docs/ARCHITECTURE.md', 'docs/INSTALLATION_MANIFEST.md',
  'docs/REAL_WORLD_SCENARIOS.md', 'docs/GOVERNANCE_PROFILES.md', 'docs/BROWNFIELD_ADOPTION_PLAYBOOK.md',
  'docs/EVIDENCE_MANIFEST_TEMPLATE.md', 'examples/phase0-interview/phase0_interview.py',
  'skills/agent-os-memory/SKILL.md', 'mcp-server/index.js', 'mcp-server/package.json',
  '.github/workflows/agent-os-enforcer.yml', '.github/workflows/agent-compliance-check.yml',
  '.gitlab/duo/agent-os-flow.yaml', 'agents/universal-agent-os.yml'];
const workflow = locale => `.agent/workflows/${locale === 'tr' ? 'devam' : 'continue'}.md`;
function put(root, relative, content = 'fixture') {
  const file = path.join(root, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}
function fixture(t, locale = 'en') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-payload-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const source = path.join(root, 'source $(literal)');
  const target = path.join(root, 'target');
  fs.mkdirSync(target);
  fs.cpSync(cli, path.join(source, 'cli'), { recursive: true });
  for (const dir of dirs) fs.mkdirSync(path.join(source, dir), { recursive: true });
  for (const file of files) put(source, file);
  for (const lang of ['en', 'tr']) {
    for (const file of [...localeFiles, workflow(lang)]) put(source, `${lang}/${file}`);
  }
  put(source, 'init-agent-os.sh', 'printf invoked > invocation.txt\n');
  put(target, 'owner.bin', 'owner bytes');
  const installFixture = () => {
    for (const dir of dirs) fs.mkdirSync(path.join(target, dir), { recursive: true });
    for (const file of [...files, ...localeFiles, workflow(locale)]) put(target, file);
    fs.mkdirSync(path.join(target, 'plans/completed'), { recursive: true });
  };
  const run = () => {
    const r = spawnSync(process.execPath, ['-e', 'require(process.argv[1])(["--locale",process.argv[2]])', path.join(source, 'cli/init.js'), locale],
      { cwd: target, encoding: 'utf8', timeout: 5000 });
    assert.ifError(r.error);
    assert.equal(fs.readFileSync(path.join(target, 'owner.bin'), 'utf8'), 'owner bytes');
    return { code: r.status, text: r.stdout + r.stderr };
  };
  return { source, target, run, installFixture };
}
for (const [locale, relative] of [['en', 'en/AGENT_OS_RULES.md'], ['tr', 'tr/AGENT_USER_PREFERENCES.md'],
  ['tr', 'tr/.agent/workflows/devam.md'], ['en', 'en/.codex/AGENTS.md'], ['en', 'en/.agent/skills/global-governance/SKILL.md'],
  ['en', 'examples/phase0-interview/phase0_interview.py'], ['tr', 'docs/BROWNFIELD_ADOPTION_PLAYBOOK.md'],
  ['en', 'mcp-server/index.js'], ['en', 'VERSIONING.md']]) {
  test(`reject missing source before launch: ${relative}`, { skip: !bashAvailable }, t => {
    const f = fixture(t, locale);
    fs.unlinkSync(path.join(f.source, relative));
    const r = f.run();
    assert.equal(r.code, 1, r.text);
    assert.match(r.text, /Incomplete source payload/);
    assert.ok(r.text.includes(relative));
    assert.equal(fs.existsSync(path.join(f.target, 'invocation.txt')), false);
    assert.deepEqual(fs.readdirSync(f.target), ['owner.bin']);
  });
}
for (const relative of ['en/.codex/AGENTS.md', 'docs/ARCHITECTURE.md', 'skills']) {
  test(`reject wrong source type: ${relative}`, { skip: !bashAvailable }, t => {
    const f = fixture(t);
    const dest = path.join(f.source, relative);
    fs.rmSync(dest, { recursive: true });
    if (relative === 'skills') fs.writeFileSync(dest, 'not a directory');
    else fs.mkdirSync(dest);
    const r = f.run();
    assert.equal(r.code, 1, r.text);
    assert.match(r.text, /INVALID/);
    assert.equal(fs.existsSync(path.join(f.target, 'invocation.txt')), false);
  });
}
test('reject linked selected source ancestor', { skip: !bashAvailable }, t => {
  const f = fixture(t);
  fs.renameSync(path.join(f.source, 'en/.codex'), path.join(f.source, 'other'));
  fs.symlinkSync('../other', path.join(f.source, 'en/.codex'), 'dir');
  const r = f.run();
  assert.equal(r.code, 1, r.text);
  assert.match(r.text, /INVALID/);
  assert.equal(fs.existsSync(path.join(f.target, 'invocation.txt')), false);
});
for (const locale of ['en', 'tr']) {
  test(`zero exit alone is not successful initialization: ${locale}`, { skip: !bashAvailable }, t => {
    const f = fixture(t, locale);
    const r = f.run();
    assert.equal(r.code, 1, r.text);
    assert.match(r.text, /required workspace surfaces are incomplete/);
    assert.doesNotMatch(r.text, /Initialization complete!/);
    assert.equal(fs.readFileSync(path.join(f.target, 'invocation.txt'), 'utf8'), 'invoked');
  });
  test(`accept complete structural workspace: ${locale}`, { skip: !bashAvailable }, t => {
    const f = fixture(t, locale);
    f.installFixture();
    fs.unlinkSync(path.join(f.target, 'README.md'));
    put(f.target, 'AGENT_OS_README.md', 'governance readme');
    const r = f.run();
    assert.equal(r.code, 0, r.text);
    assert.match(r.text, /Initialization complete!/);
  });
}
for (const relative of ['plans/completed', '.agent/workflows/continue.md', 'docs/ARCHITECTURE.md']) {
  test(`reject missing installed surface: ${relative}`, { skip: !bashAvailable }, t => {
    const f = fixture(t);
    f.installFixture();
    fs.rmSync(path.join(f.target, relative), { recursive: true });
    const r = f.run();
    assert.equal(r.code, 1, r.text);
    assert.ok(r.text.includes(relative));
    assert.doesNotMatch(r.text, /Initialization complete!/);
  });
}
test('selected locale source is independent of unused locale', { skip: !bashAvailable }, t => {
  const f = fixture(t, 'tr');
  fs.rmSync(path.join(f.source, 'en'), { recursive: true });
  f.installFixture();
  assert.equal(f.run().code, 0);
});

function packageFixture(t) {
  const f = fixture(t);
  for (const file of ['init-agent-os.ps1', 'cli/index.js', 'cli/status.js', '.gitlab-ci.yml']) put(f.source, file);
  put(f.source, 'cli/payload.js');
  put(f.source, 'README.md', 'What is new in the Core Package');
  put(f.source, 'VERSION', '1.2.2');
  put(f.source, 'package.json', '{"name":"universal-agent-os","version":"1.2.2","license":"MIT","main":"cli/index.js","bin":{"agent-os":"cli/index.js"}}');
  put(f.source, 'docs/EVIDENCE_MANIFEST_TEMPLATE.md', 'Tech-Debt Delta');
  put(f.source, 'docs/INSTALLATION_MANIFEST.md', 'VS Code Extension And Bootstrap Installs');
  put(f.source, 'docs/REAL_WORLD_SCENARIOS.md', 'Scenario Matrix');
  put(f.source, 'extensions/vscode/src/extension.ts', 'NEXT_STEPS.md');
  put(f.source, 'extensions/vscode/out/extension.js');
  put(f.source, 'extensions/vscode/out/extension.js.map');
  put(f.source, 'extensions/vscode/package.json', JSON.stringify({ main: './out/extension.js', contributes: { commands:
    ['agent-os.fastTrack', 'agent-os.showStatus', 'agent-os.closureCheck', 'agent-os.initWorkspace', 'agent-os.startPhase0', 'agent-os.verifyGovernance'].map(command => ({ command, title: command })) } }));
  fs.mkdirSync(path.join(f.source, 'tests'));
  const verify = () => {
    const script = 'const verify = require(process.argv[1]); process.chdir(process.argv[2]); verify(["--package"]);';
    const r = spawnSync(process.execPath, ['-e', script, path.resolve(cli, 'verify.js'), f.source],
      { cwd: path.resolve(cli), encoding: 'utf8', timeout: 5000 });
    assert.ifError(r.error);
    return { code: r.status, text: r.stdout + r.stderr };
  };
  return { ...f, verify };
}
test('complete EN/TR package-shaped fixture passes', t => {
  const f = packageFixture(t);
  const r = f.verify();
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /GATE CHECK PASSED/);
});
for (const relative of ['en/.agent/workflows/continue.md', 'tr/.agent/workflows/devam.md',
  'tr/.github/instructions/global-agent.instructions.md', 'examples/phase0-interview/phase0_interview.py',
  'docs/GOVERNANCE_PROFILES.md', 'cli/payload.js']) {
  test(`package rejects missing ${relative}`, t => {
    const f = packageFixture(t);
    fs.unlinkSync(path.join(f.source, relative));
    const r = f.verify();
    assert.equal(r.code, 1, r.text);
    assert.ok(r.text.includes(relative));
    assert.match(r.text, /GATE CHECK FAILED/);
  });
}

for (const locale of ['en', 'tr']) {
  test(`actual Bash bootstrap through CLI preserves brownfield bytes: ${locale}`, { skip: !bashAvailable }, t => {
    const f = fixture(t, locale);
    fs.copyFileSync(path.join(__dirname, '..', 'init-agent-os.sh'), path.join(f.source, 'init-agent-os.sh'));
    put(f.target, 'AGENTS.md', 'original constitution');
    put(f.target, 'README.md', 'original readme');
    const r = f.run();
    assert.equal(r.code, 0, r.text);
    assert.match(r.text, /Initialization complete!/);
    assert.equal(fs.readFileSync(path.join(f.target, 'AGENTS.md'), 'utf8'), 'fixture');
    assert.equal(fs.readFileSync(path.join(f.target, 'README.md'), 'utf8'), 'original readme');
    assert.equal(fs.readFileSync(path.join(f.target, 'AGENT_OS_README.md'), 'utf8'), 'fixture');
    const backups = path.join(f.target, '.agentos-backups');
    const [run] = fs.readdirSync(backups);
    assert.equal(fs.readFileSync(path.join(backups, run, 'AGENTS.md'), 'utf8'), 'original constitution');
    assert.equal(fs.readFileSync(path.join(f.target, workflow(locale)), 'utf8'), 'fixture');
  });
}
