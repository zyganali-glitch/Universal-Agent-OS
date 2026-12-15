#!/usr/bin/env node

const [,, command, ...args] = process.argv;

function help() {
  console.log(`
Universal Agent OS CLI

Usage:
  agent-os init [--en|--tr|--locale en|tr] [--legacy] [--preview | --snapshot <new-sibling> [--snapshot-posix-metadata]]
  agent-os snapshot create <new-sibling> [--posix-metadata]
  agent-os snapshot restore <snapshot-sibling> <sha256> <new-sibling> [--posix-metadata]
  agent-os recover preview <backup-run> <relative-file>
  agent-os recover copy <backup-run> <relative-file> <sha256> <new-relative-file>
  agent-os recover inventory <backup-run>
  agent-os recover export <backup-run> <sha256> <new-relative-directory>
  agent-os verify [--package|--target [dir]]
  agent-os verify [--target [dir]] --plan <relative-file> [--report]
  agent-os plan generate <draft.json>
  agent-os plan preview <inventory-and-draft.json>
  agent-os plan receipt <context.json>
  agent-os plan reconcile <context.json>
  agent-os plan health <input.json>
  agent-os plan handoff <input.json>
  agent-os plan memory <input.json>
  agent-os plan install-preview <input.json>
  agent-os status

Commands:
  init       Install selected locale pack into the current directory (default: en); --preview does not install
  snapshot   Capture ordinary workspace bytes or restore to a new sibling; never overwrite
  recover    Inspect or export collision backups to new paths; never overwrite
  verify     Verify package source or installed target repo governance surfaces
  status     Display the current governance and Master Roadmap status
  plan       Generate or preview an adaptive plan locally (stdout only)
`);
}

const known = ['init', 'verify', 'status', 'plan', 'recover', 'snapshot'].includes(command);
const isHelp = value => value === '--help' || value === '-h';
if (((command === undefined || command === 'help' || isHelp(command)) && args.length === 0) ||
    (known && args.length === 1 && isHelp(args[0]))) {
  help();
} else if (command === 'init') {
  require('./init.js')(args);
} else if (command === 'snapshot') {
  require('./snapshot').command(args);
} else if (command === 'recover') {
  require('./recovery').command(args);
} else if (command === 'verify') {
  if (args.includes('--plan') || args.includes('--report')) require('./adaptive-plan/io').diagnostic(args);
  else require('./verify.js')(args);
} else if (command === 'plan') {
  require('./adaptive-plan/io').generateCommand(args);
} else if (command === 'status' && args.length === 0) {
  require('./status.js')(args);
} else {
  console.error('Unknown command or invalid arguments. Use agent-os --help.');
  process.exitCode = 1;
}
