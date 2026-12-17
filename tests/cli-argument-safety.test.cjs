// Real CLI subprocesses; the installer payload is a disposable sentinel script.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const cli = process.env.UAOS_TEST_CLI || path.join(__dirname, '..', 'cli');
const bashAvailable = process.platform !== 'win32' && spawnSync('bash', ['--version']).status === 0;
const required = ['AGENTS.md', 'AGENT_OS_RULES.md', 'AGENT_OS_PLAN_TEMPLATE.md',
  'AGENT_MEMORY_AND_LESSONS.md', 'AGENT_ARCHITECTURE_AND_PATTERNS.md',
  'AGENT_ENVIRONMENT_AND_API.md', 'AGENT_USER_PREFERENCES.md', '.agent/workflows/session-bootstrap.md'];
function fixture(t, locale = 'en') {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uaos-args-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const source = path.join(root, 'source');
  const target = path.join(root, 'target with spaces');
  const write = (relative, content = '') => {
    const dest = path.join(target, relative);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content);
  };
  for (const file of required) write(file, 'owner bytes');
  write(`.agent/workflows/${locale === 'tr' ? 'devam' : 'continue'}.md`);
  fs.mkdirSync(path.join(target, 'plans/completed'), { recursive: true });
  fs.cpSync(cli, path.join(source, 'cli'), { recursive: true });
  const { sourceEntries, installedEntries } = require(path.resolve(cli, 'payload.js'));
  for (const lang of ['en', 'tr']) {
    for (const [base, entries] of [[source, sourceEntries(lang)], [target, installedEntries(lang)]]) {
      for (const [relative, kind] of entries) {
        const dest = path.join(base, relative);
        if (kind === 'directory') fs.mkdirSync(dest, { recursive: true });
        else if (!fs.existsSync(dest)) {
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.writeFileSync(dest, 'fixture');
        }
      }
    }
  }
  // The sentinel represents a completed installation, including the exact product notices.
  for (const name of ['LICENSE', 'LICENSING.md']) write(name, fs.readFileSync(path.join(source, name)));
  fs.writeFileSync(path.join(source, 'init-agent-os.sh'), 'printf "%s\\n" "$@" > invocation.txt\n');
  fs.writeFileSync(path.join(source, 'init-agent-os.ps1'), "Set-Content -Path invocation.txt -Value invoked\n");
  function run(args, cwd = target) {
    const r = spawnSync(process.execPath, [path.join(source, 'cli/index.js'), ...args], { cwd, encoding: 'utf8', timeout: 5000 });
    assert.ifError(r.error);
    return { code: r.status, text: r.stdout + r.stderr };
  }
  function noInstall() {
    assert.equal(fs.existsSync(path.join(target, 'invocation.txt')), false);
    assert.equal(fs.readFileSync(path.join(target, 'AGENTS.md'), 'utf8'), 'owner bytes');
  }
  return { root, target, write, run, noInstall };
}
for (const args of [[], ['--help'], ['-h'], ['help'], ['init', '--help'], ['verify', '-h'], ['status', '--help']]) {
  test(`read-only help ${JSON.stringify(args)}`, t => {
    const f = fixture(t);
    const r = f.run(args);
    assert.equal(r.code, 0, r.text);
    assert.match(r.text, /Usage:/);
    f.noInstall();
  });
}
for (const args of [['verfiy'], [''], ['--bogus'], ['help', 'extra'], ['status', '--target'], ['status', 'extra']]) {
  test(`invalid dispatch ${JSON.stringify(args)}`, t => {
    const f = fixture(t);
    const r = f.run(args);
    assert.equal(r.code, 1, r.text);
    assert.match(r.text, /Unknown command or invalid arguments/);
    f.noInstall();
  });
}
for (const args of [['--tr', '--en'], ['--en', '--locale', 'tr'], ['--tr', '--locale'], ['--en', '--locale', 'xx'], ['--locale', 'tr', '--locale', 'en'], ['--legcay'], ['--locale'], ['--locale', '--legacy'], ['--help', '--legacy'], ['extra']]) {
  test(`init rejects before invoking installer ${JSON.stringify(args)}`, { skip: !bashAvailable }, t => {
    const f = fixture(t);
    const r = f.run(['init', ...args]);
    assert.equal(r.code, 1, r.text);
    f.noInstall();
  });
}
for (const [args, expected] of [[[], ['.', 'en']], [['--en'], ['.', 'en']], [['--tr'], ['.', 'tr']], [['--locale', 'tr', '--legacy'], ['.', 'tr', '--legacy']], [['--legacy', '--en', '--locale', 'en'], ['.', 'en', '--legacy']]]) {
  test(`valid init arguments ${JSON.stringify(args)}`, { skip: !bashAvailable }, t => {
    const f = fixture(t);
    const r = f.run(['init', ...args]);
    assert.equal(r.code, 0, r.text);
    assert.deepEqual(fs.readFileSync(path.join(f.target, 'invocation.txt'), 'utf8').trim().split('\n'), expected);
    assert.equal(fs.readFileSync(path.join(f.target, 'AGENTS.md'), 'utf8'), 'owner bytes');
  });
}
for (const args of [['--targte'], ['--target', '--package'], ['--package', '--target'], ['--target', '--bogus'], ['--target', '-x'], ['--target', ''], ['--target', '.', 'extra'], ['--target', '--target'], ['--package', 'extra'], ['--help', '--target']]) {
  test(`verify rejects ambiguous scope ${JSON.stringify(args)}`, t => {
    const f = fixture(t);
    const r = f.run(['verify', ...args]);
    assert.equal(r.code, 1, r.text);
    assert.match(r.text, /Invalid verify arguments/);
    assert.doesNotMatch(r.text, /Running in|GATE CHECK PASSED/);
    f.noInstall();
  });
}
for (const locale of ['en', 'tr']) {
  test(`valid verify and status ${locale}`, t => {
    const f = fixture(t, locale);
    for (const args of [['verify'], ['verify', '--target'], ['verify', '--target', f.target]]) {
      const r = f.run(args);
      assert.equal(r.code, 0, r.text);
      assert.match(r.text, /12 passed, 0 failed/);
    }
    const r = f.run(['verify', '--target', f.target], f.root);
    assert.equal(r.code, 0, r.text);
    assert.match(r.text, /12 passed, 0 failed/);
    assert.match(f.run(['status']).text, /All 11 required surfaces/);
    const p = f.run(['verify', '--package']);
    assert.equal(p.code, 1, p.text);
    assert.match(p.text, /PACKAGE mode/);
    assert.match(p.text, /GATE CHECK FAILED/);
    f.noInstall();
  });
}
