const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const cli = process.env.UAOS_TEST_CLI || path.join(__dirname, '..', 'cli');
const ids = ['agent-os.fastTrack', 'agent-os.showStatus', 'agent-os.closureCheck',
  'agent-os.initWorkspace', 'agent-os.startPhase0', 'agent-os.verifyGovernance'];
const commands = () => ids.map(command => ({ command, title: `Title ${command}` }));
const core = { name: 'universal-agent-os', version: '1.2.2', license: 'MIT', main: 'cli/index.js', bin: { 'agent-os': 'cli/index.js' } };
const extension = () => ({ main: './out/extension.js', contributes: { commands: commands() } });

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-package-manifest-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (relative, content = '') => {
    const dest = path.join(root, relative);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content);
  };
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
    for (const file of ['AGENTS.md', 'AGENT_OS_RULES.md', 'AGENT_OS_PLAN_TEMPLATE.md',
      'AGENT_MEMORY_AND_LESSONS.md', 'AGENT_ARCHITECTURE_AND_PATTERNS.md',
      'AGENT_ENVIRONMENT_AND_API.md', 'AGENT_USER_PREFERENCES.md']) write(`${locale}/${file}`);
  }
  fs.mkdirSync(path.join(root, 'tests'));
  write('VERSION', '1.2.2');
  write('package.json', JSON.stringify(core, null, 2));
  write('README.md', 'What is new in the Core Package');
  write('docs/EVIDENCE_MANIFEST_TEMPLATE.md', 'Tech-Debt Delta');
  write('docs/INSTALLATION_MANIFEST.md', 'VS Code Extension And Bootstrap Installs');
  write('docs/REAL_WORLD_SCENARIOS.md', 'Scenario Matrix');
  write('extensions/vscode/src/extension.ts', 'NEXT_STEPS.md');
  write('extensions/vscode/out/extension.js');
  write('extensions/vscode/out/extension.js.map');
  write('extensions/vscode/package.json', JSON.stringify(extension()));
  return { root, write };
}

function verify(root, injection = '') {
  const script = injection + '\nconst verify = require(process.argv[1]); process.chdir(process.argv[2]); verify(["--package"]);';
  const r = spawnSync(process.execPath, ['-e', script, path.resolve(cli, 'verify.js'), root],
    { cwd: path.resolve(cli), encoding: 'utf8', timeout: 5000 });
  assert.ifError(r.error);
  return { code: r.status, text: r.stdout + r.stderr };
}

function expect(root, code, pattern, injection) {
  const result = verify(root, injection);
  assert.equal(result.code, code, result.text);
  assert.match(result.text, pattern);
  assert.doesNotMatch(result.text, /SyntaxError:|TypeError:/);
}

for (const [name, value] of [
  ['pretty', JSON.stringify(core, null, 2)],
  ['compact', JSON.stringify(core)],
  ['escaped key/value', '{"name":"universal-agent-os","version":"1.2.2","lic\\u0065nse":"M\\u0049T","main":"cli/index.js","bin":{"agent-os":"cli/index.js"}}']
]) {
  test(`accept valid core JSON: ${name}`, t => {
    const { root, write } = fixture(t);
    write('package.json', value);
    expect(root, 0, /GATE CHECK PASSED/);
  });
}

for (const [name, value] of [
  ['nested license only', { ...core, license: undefined, metadata: { license: 'MIT' } }],
  ['wrong top-level license with nested MIT', { ...core, license: 'ISC', metadata: { license: 'MIT' } }],
  ['wrong license type', { ...core, license: { license: 'MIT' } }],
  ['wrong case', { ...core, license: 'mit' }],
  ['absent', { ...core, license: undefined }]
]) {
  test(`reject core license: ${name}`, t => {
    const { root, write } = fixture(t);
    write('package.json', JSON.stringify(value, null, 2));
    expect(root, 1, /package.json MIT License/);
  });
}

test('reject duplicate license whose parsed value is non-MIT', t => {
  const { root, write } = fixture(t);
  write('package.json', '{"version":"1.2.2","license": "MIT","license":"ISC"}');
  expect(root, 1, /package.json MIT License/);
});

for (const [name, value] of [['malformed', '{broken'], ['null', 'null'], ['array', '[]']]) {
  test(`reject core JSON: ${name}`, t => {
    const { root, write } = fixture(t);
    write('package.json', value);
    expect(root, 1, /GATE CHECK FAILED/);
  });
}

for (const [name, value] of [
  ['plain text', ids.join(' ')],
  ['broken JSON', '{"commands":"' + ids.join(' ') + '"'],
  ['root array', JSON.stringify(commands())],
  ['root null', 'null'],
  ['wrong nesting', JSON.stringify({ main: './out/extension.js', commands: commands() })],
  ['wrong commands type', JSON.stringify({ main: './out/extension.js', contributes: { commands: Object.fromEntries(commands().map(c => [c.command, c])) } })],
  ['string entries', JSON.stringify({ main: './out/extension.js', contributes: { commands: ids } })],
  ['description only', JSON.stringify({ main: './out/extension.js', description: ids.join(' ') })],
  ['prefix collision', JSON.stringify({ main: './out/extension.js', contributes: { commands: commands().map(c => ({ ...c, command: c.command + '.extra' })) } })],
  ['missing title', JSON.stringify({ main: './out/extension.js', contributes: { commands: commands().map(({ command }) => ({ command })) } })],
  ['wrong title type', JSON.stringify({ main: './out/extension.js', contributes: { commands: commands().map(c => ({ ...c, title: 12 })) } })],
  ['blank title', JSON.stringify({ main: './out/extension.js', contributes: { commands: commands().map(c => ({ ...c, title: '  ' })) } })],
  ['duplicate required command', JSON.stringify({ main: './out/extension.js', contributes: { commands: [...commands(), commands()[0]] } })]
]) {
  test(`reject extension manifest: ${name}`, t => {
    const { root, write } = fixture(t);
    write('extensions/vscode/package.json', value);
    expect(root, 1, /GATE CHECK FAILED/);
  });
}

for (const id of ids) {
  test(`reject absent declaration despite activation text: ${id}`, t => {
    const { root, write } = fixture(t);
    write('extensions/vscode/package.json', JSON.stringify({ main: './out/extension.js', activationEvents: [`onCommand:${id}`],
      contributes: { commands: commands().filter(c => c.command !== id) } }));
    expect(root, 1, /GATE CHECK FAILED/);
  });
}

test('accept reordered commands, extra valid command and localization token', t => {
  const { root, write } = fixture(t);
  write('extensions/vscode/package.json', JSON.stringify({ main: './out/extension.js', contributes: { commands: [
    { command: 'agent-os.other', title: 'Other' }, ...commands().reverse().map(c => ({ ...c, title: '%command.title%' }))] } }));
  expect(root, 0, /GATE CHECK PASSED/);
});

test('reject VERSION mismatch despite valid license and commands', t => {
  const { root, write } = fixture(t);
  write('VERSION', '9.9.9');
  expect(root, 1, /VERSION mismatch/);
});

test('reject unavailable extension manifest with controlled diagnostic', t => {
  const { root } = fixture(t);
  const injection = `const fs = require('fs'); const real = fs.readFileSync; fs.readFileSync = (p, ...a) => { if (String(p).replace(/\\\\/g, '/').endsWith('extensions/vscode/package.json')) throw Object.assign(new Error('fault'), {code:'EACCES'}); return real(p, ...a); };`;
  expect(root, 1, /UNAVAILABLE \(EACCES\): extensions\/vscode\/package.json/, injection);
});

for (const [field, value, pattern] of [
  ['name', 'other-package', /Core package name/], ['name', undefined, /Core package name/],
  ['main', '../outside.js', /Core package main/], ['main', undefined, /Core package main/],
  ['main', ['cli/index.js'], /Core package main/],
  ['bin', undefined, /Core package agent-os executable/], ['bin', 'cli/index.js', /Core package agent-os executable/],
  ['bin', { other: 'cli/index.js' }, /Core package agent-os executable/],
  ['bin', { 'agent-os': '../outside.js' }, /Core package agent-os executable/],
  ['bin', { 'agent-os': ['cli/index.js'] }, /Core package agent-os executable/]
]) {
  test(`reject core entry contract ${field}: ${JSON.stringify(value)}`, t => {
    const { root, write } = fixture(t);
    write('package.json', JSON.stringify({ ...core, [field]: value }));
    expect(root, 1, pattern);
  });
}
for (const main of [undefined, '../outside.js', './src/extension.ts', ['out/extension.js']]) {
  test(`reject extension entry ${JSON.stringify(main)}`, t => {
    const { root, write } = fixture(t);
    write('extensions/vscode/package.json', JSON.stringify({ ...extension(), main }));
    expect(root, 1, /VS Code main entry/);
  });
}
for (const id of ids.slice(3)) {
  test(`reject duplicate operational command ${id}`, t => {
    const { root, write } = fixture(t);
    write('extensions/vscode/package.json', JSON.stringify({ ...extension(), contributes: { commands: [...commands(), { command: id, title: 'Duplicate' }] } }));
    expect(root, 1, /GATE CHECK FAILED/);
  });
  test(`reject blank operational command title ${id}`, t => {
    const { root, write } = fixture(t);
    write('extensions/vscode/package.json', JSON.stringify({ ...extension(), contributes: { commands: commands().map(c => c.command === id ? { ...c, title: ' ' } : c) } }));
    expect(root, 1, /GATE CHECK FAILED/);
  });
}
for (const relative of ['extensions/vscode/out/extension.js', 'extensions/vscode/out/extension.js.map']) {
  for (const kind of ['missing', 'directory', 'link']) {
    test(`reject compiled surface ${kind}: ${relative}`, { skip: kind === 'link' && process.platform === 'win32' }, t => {
      const { root, write } = fixture(t);
      const dest = path.join(root, relative);
      fs.unlinkSync(dest);
      if (kind === 'directory') fs.mkdirSync(dest);
      if (kind === 'link') { write('other.txt', 'owner bytes'); fs.symlinkSync(path.join(root, 'other.txt'), dest); }
      expect(root, 1, /extensions\/vscode\/out\/extension\.js/);
      if (kind === 'link') assert.equal(fs.readFileSync(path.join(root, 'other.txt'), 'utf8'), 'owner bytes');
    });
  }
}
test('accept equivalent explicit relative paths and additional executable', t => {
  const { root, write } = fixture(t);
  write('package.json', JSON.stringify({ ...core, main: './cli/index.js', bin: { 'agent-os': './cli/index.js', other: 'other.js' } }));
  write('extensions/vscode/package.json', JSON.stringify({ ...extension(), main: 'out/extension.js' }));
  expect(root, 0, /GATE CHECK PASSED/);
});
