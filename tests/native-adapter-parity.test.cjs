'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const repo = path.resolve(__dirname, '..');
const cli = path.join(repo, 'cli', 'index.js');
const { sourceEntries } = require('../cli/payload');

function runCli(args, cwd) {
  const r = spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8', timeout: 30000 });
  return r;
}

function installedLocaleAdapterSurface(locale) {
  return [
    'AGENTS.md',
    'AGENT_OS_RULES.md',
    'AGENT_OS_PLAN_TEMPLATE.md',
    'CLAUDE.md',
    'GEMINI.md',
    'AIDER.md',
    '.aider.conf.yml',
    '.agentrules',
    '.clinerules',
    '.cursorrules',
    '.devinrules',
    '.openhands_instructions',
    '.roorules',
    '.windsurfrules',
    '.codex/AGENTS.md',
    '.cursor/rules/global-governance.mdc',
    '.github/copilot-instructions.md',
    '.github/instructions/global-agent.instructions.md',
    '.agent/rules/global-governance.md',
    '.agent/skills/global-governance/SKILL.md',
    '.agent/workflows/session-bootstrap.md',
    `.agent/workflows/${locale === 'tr' ? 'devam' : 'continue'}.md`
  ];
}

test('EN/TR source and installed adapter entrypoints keep parity, YAML structure, and zero OPRADOX/DOT leakage', t => {
  for (const locale of ['en', 'tr']) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `uaos-adapter-${locale}-`));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const ws = path.join(tmp, 'workspace');
    fs.mkdirSync(ws);

    // Populate workspace from actual sourceEntries contract via native platform installer or file copy parity check.
    const entries = sourceEntries(locale);
    assert.ok(entries.length > 0);
    for (const rel of installedLocaleAdapterSurface(locale)) {
      const src = path.join(repo, locale, rel);
      const st = fs.lstatSync(src);
      assert.equal(st.isFile(), true, `${locale}/${rel} must be regular file`);
      assert.equal(st.isSymbolicLink(), false, `${locale}/${rel} must not be symlink`);
      const text = fs.readFileSync(src, 'utf8');
      assert.doesNotMatch(text, /\b(opradox|DOT-only|DOT policy)\b/i, `${locale}/${rel} leaked donor/DOT policy`);
      if (rel === '.aider.conf.yml') {
        assert.match(text, /message-file:\s*AIDER\.md/);
      }
      if (rel === '.cursor/rules/global-governance.mdc' || rel === '.github/instructions/global-agent.instructions.md' || rel.endsWith('SKILL.md')) {
        assert.match(text, /^---\r?\n[\s\S]*?\r?\n---/, `${locale}/${rel} missing frontmatter`);
      }
      const dest = path.join(ws, rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, text, 'utf8');
    }

    // Verify Fast-Track, Brownfield, and coding-mode continuity rules exist in both locales.
    const agents = fs.readFileSync(path.join(ws, 'AGENTS.md'), 'utf8');
    const rules = fs.readFileSync(path.join(ws, 'AGENT_OS_RULES.md'), 'utf8');
    if (locale === 'en') {
      assert.match(agents, /BROWNFIELD AUTO-DISCOVERY/);
      assert.match(agents, /Fast-Track/);
      assert.match(agents, /CODE-CHANGE/);
      assert.match(rules, /IL-17:.*Snapshot Lock/);
    } else {
      assert.match(agents, /BROWNFIELD AUTO-DISCOVERY/);
      assert.match(agents, /Fast-Track/);
      assert.match(agents, /KOD-DEGISIKLIGI/);
      assert.match(rules, /IL-17:.*Snapshot Lock/);
    }

    // Verify cross-agent handoff & memory recall CLI works cleanly inside installed workspace without mutating adapters.
    const handoffInput = path.join(tmp, 'handoff.json');
    fs.writeFileSync(handoffInput, JSON.stringify({
      mainBaseSha: '6b83b06212101c238ec28076a2ba7ae819f483f2',
      featureHead: '20c7a64faca583da74727d74c60c8c6129033161',
      tree: 'b33aac70710e008f9563652a812ea81dd40c6087',
      taskId: 'P-05.04',
      nextTaskId: 'P-05.05',
      profile: 'LOCAL',
      worktree: 'DIRTY',
      remoteState: 'UNPUBLISHED',
      ownership: 'RELEASED',
      observedAt: '2026-12-15T12:00:00Z',
      tests: [
        { id: 'ADAPTER-PARITY', verdict: 'VERIFIED', origin: 'LOCAL_EXECUTION', sourceSha: '20c7a64faca583da74727d74c60c8c6129033161', reason: 'Adapter surface & CLI handoff verified' },
        { id: 'CODEX-BINARY', verdict: 'NOT_RUN', origin: 'NONE', reason: 'External standalone CLI unavailable in host' }
      ],
      blockers: [],
      repairFingerprints: [],
      navigation: ['AGENTS.md', '.codex/AGENTS.md', '.agent/rules/global-governance.md']
    }));
    const hr = runCli(['plan', 'handoff', 'handoff.json'], tmp);
    assert.equal(hr.status, 0, hr.stdout + hr.stderr);
    const parsed = JSON.parse(hr.stdout);
    assert.equal(parsed.status, 'HANDOFF_PROJECTED');
    assert.equal(parsed.independentQA, 'NOT_VERIFIED');
    assert.equal(parsed.executionAuthorized, false);
    assert.ok(parsed.warnings.includes('WORKTREE_NOT_CONFIRMED_CLEAN'));
    assert.ok(parsed.warnings.includes('OPEN_TESTS'));
  }
});

test('root entrypoints route EN/TR and distinguish passive rules from runtime enforcement', () => {
  for (const file of ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'AIDER.md', '.cursorrules', '.agentrules', '.github/copilot-instructions.md', '.agents/AGENTS.md']) {
    const content = fs.readFileSync(path.join(repo, file), 'utf8');
    if (file !== '.agents/AGENTS.md') {
      assert.match(content, /en\/AGENTS\.md/);
      assert.match(content, /tr\/AGENTS\.md/);
    }
    assert.match(content, /Execution authority boundary/);
  }
});
