// MCP shared-root presence does not authorize recursive copying; installers enumerate its runtime files.
const fs = require('fs');
const path = require('path');
const { inspectSurface } = require('./surfaces');

// Fixed runtime source contract. This is structural, not a content signature.
const localeFiles = [
  'AGENTS.md', 'AGENT_OS_RULES.md', 'AGENT_OS_PLAN_TEMPLATE.md',
  'AGENT_MEMORY_AND_LESSONS.md', 'AGENT_ARCHITECTURE_AND_PATTERNS.md',
  'AGENT_ENVIRONMENT_AND_API.md', 'AGENT_USER_PREFERENCES.md', 'README.md',
  'CLAUDE.md', 'GEMINI.md', 'AIDER.md', '.agentrules', '.aider.conf.yml',
  '.clinerules', '.cursorrules', '.devinrules', '.openhands_instructions',
  '.roorules', '.windsurfrules', '.codex/AGENTS.md',
  '.cursor/rules/global-governance.mdc', '.github/copilot-instructions.md',
  '.github/instructions/global-agent.instructions.md',
  '.agent/rules/global-governance.md', '.agent/skills/global-governance/SKILL.md',
  '.agent/workflows/session-bootstrap.md'
];
const sharedDirectories = ['.agent', '.github', '.gitlab', 'agents', 'docs', 'examples', 'mcp-server', 'skills'];
const sharedFiles = [
  'CHANGELOG.md', 'LICENSE', 'LICENSING.md', 'VERSION', 'VERSIONING.md',
  'agent_memory.json', 'requirements-dev.txt', 'sweep.yaml', 'walkthrough.md',
  'docs/ARCHITECTURE.md', 'docs/INSTALLATION_MANIFEST.md',
  'docs/REAL_WORLD_SCENARIOS.md', 'docs/GOVERNANCE_PROFILES.md',
  'docs/BROWNFIELD_ADOPTION_PLAYBOOK.md', 'docs/EVIDENCE_MANIFEST_TEMPLATE.md',
  'examples/phase0-interview/phase0_interview.py',
  'skills/agent-os-memory/SKILL.md', 'mcp-server/index.js', 'mcp-server/package.json',
  '.github/workflows/agent-os-enforcer.yml', '.github/workflows/agent-compliance-check.yml',
  '.gitlab/duo/agent-os-flow.yaml', 'agents/universal-agent-os.yml'
];

function localeEntries(locale) {
  if (locale !== 'en' && locale !== 'tr') throw new Error('Unsupported payload locale');
  return [...localeFiles, `.agent/workflows/${locale === 'tr' ? 'devam' : 'continue'}.md`];
}

function sourceEntries(locale) {
  return [
    ...localeEntries(locale).map(file => [`${locale}/${file}`, 'file']),
    ...sharedDirectories.map(dir => [dir, 'directory']),
    ...sharedFiles.map(file => [file, 'file'])
  ];
}

function installedEntries(locale) {
  return [
    // README may be preserved or renamed by the brownfield installer.
    ...localeEntries(locale).filter(file => file !== 'README.md').map(file => [file, 'file']),
    ...sharedDirectories.map(dir => [dir, 'directory']),
    ...sharedFiles.filter(file => file !== 'LICENSE' && file !== 'LICENSING.md').map(file => [file, 'file']),
    ['plans', 'directory'], ['plans/completed', 'directory']
  ];
}

function payloadProblems(root, entries) {
  return entries.flatMap(([relative, kind]) => {
    const problem = inspectSurface(root, relative, kind);
    return problem ? [`${relative}: ${problem}`] : [];
  });
}

// Verify the actual product notice, not just an unrelated owner license path.
function licenseNoticeProblems(root, source) {
  return [['LICENSE', 'AGENT_OS_LICENSE'], ['LICENSING.md', 'AGENT_OS_LICENSING.md']].flatMap(([name, alternate]) => {
    try {
      if (inspectSurface(source, name)) return [name + ': SOURCE_NOTICE_UNAVAILABLE'];
      const bytes = fs.readFileSync(path.join(source, name));
      const found = [name, alternate].some(candidate => !inspectSurface(root, candidate) &&
        bytes.equals(fs.readFileSync(path.join(root, candidate))));
      return found ? [] : [name + ': PRODUCT_NOTICE_MISSING_OR_DIFFERENT'];
    } catch (error) {
      return [name + ': NOTICE_UNAVAILABLE (' + (error.code || 'I/O error') + ')'];
    }
  });
}

module.exports = { sourceEntries, installedEntries, payloadProblems, licenseNoticeProblems };
