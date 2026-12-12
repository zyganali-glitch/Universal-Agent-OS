const fs = require('fs');
const path = require('path');
const { inspectSurface, inspectContinue } = require('./surfaces');

module.exports = function(args) {
  const targetDir = process.cwd();

  console.log(`\n========================================`);
  console.log(`   Universal Agent OS - Status Report`);
  console.log(`========================================`);
  console.log(`  Workspace: ${targetDir}\n`);

  const requiredFiles = [
    { path: 'AGENTS.md',                         label: 'Supreme Constitution' },
    { path: 'AGENT_OS_RULES.md',                 label: 'Governance Rules' },
    { path: 'AGENT_OS_PLAN_TEMPLATE.md',         label: 'Global Plan Template' },
    { path: 'AGENT_MEMORY_AND_LESSONS.md',       label: 'Lessons & Known Issues' },
    { path: 'AGENT_ARCHITECTURE_AND_PATTERNS.md', label: 'Architecture & Patterns' },
    { path: 'AGENT_ENVIRONMENT_AND_API.md',      label: 'Environment & API' },
    { path: 'AGENT_USER_PREFERENCES.md',         label: 'User Preferences' },
    { path: '.agent/workflows/session-bootstrap.md', label: 'Session Bootstrap Workflow' },
    { path: 'plans',                             label: 'Plans Directory' },
    { path: 'plans/completed',                   label: 'Completed Plans Archive' }
  ];

  const optionalFiles = [
    { path: 'TECH_DEBT_AND_SECURITY.md',         label: 'Legacy Quarantine' },
    { path: 'NEXT_STEPS.md',                     label: 'Next Steps Guide' },
    { path: 'BUSINESS_MODEL.md',                 label: 'Business Model' }
  ];

  let presentCount = 0;
  let missingCount = 0;

  console.log('  Required Surfaces (structural only):');
  for (const file of requiredFiles) {
    const problem = inspectSurface(targetDir, file.path, file.path === 'plans' || file.path === 'plans/completed' ? 'directory' : 'file');
    if (!problem) {
      console.log(`    [√] ${file.label}`);
      presentCount++;
    } else {
      console.log(`    [✗] ${file.label} — ${problem}: ${file.path}`);
      missingCount++;
    }
  }

  // Check for locale workflow (continue.md OR devam.md)
  const workflowProblem = inspectContinue(targetDir);
  if (!workflowProblem) {
    console.log(`    [√] Continue Workflow`);
    presentCount++;
  } else {
    console.log(`    [✗] Continue Workflow — ${workflowProblem}`);
    missingCount++;
  }

  console.log('\n  Optional Surfaces:');
  for (const file of optionalFiles) {
    const problem = inspectSurface(targetDir, file.path);
    if (!problem) {
      console.log(`    [√] ${file.label}`);
    } else {
      console.log(`    [ ] ${file.label} (${problem})`);
    }
  }

  // Only immediate regular Markdown files count. An unavailable directory is
  // not evidence of an empty plan portfolio.
  function countPlans(relative) {
    const problem = inspectSurface(targetDir, relative, 'directory');
    if (problem) return `UNKNOWN (${problem})`;
    try {
      return fs.readdirSync(path.join(targetDir, relative), { withFileTypes: true })
        .filter(entry => entry.isFile() && entry.name.endsWith('.md')).length;
    } catch (error) {
      return `UNKNOWN (${error.code || 'I/O error'})`;
    }
  }
  const activePlans = countPlans('plans');
  const completedPlans = countPlans('plans/completed');

  const quarantine = inspectSurface(targetDir, 'TECH_DEBT_AND_SECURITY.md');
  const mode = !quarantine ? 'Legacy/Brownfield' : quarantine === 'MISSING'
    ? 'Greenfield (no quarantine note found; original mode unknown)' : `Unknown (${quarantine})`;

  console.log('\n  Workspace Summary:');
  console.log(`    Mode          : ${mode}`);
  console.log(`    Active Plans  : ${activePlans}`);
  console.log(`    Completed     : ${completedPlans}`);

  console.log('\n========================================');
  if (missingCount === 0) {
    console.log(`  RESULT: All ${presentCount} required surfaces structurally present.`);
  } else {
    console.log(`  RESULT: ${presentCount} present, ${missingCount} missing or invalid.`);
  }
  console.log('========================================\n');
};
