import * as vscode from 'vscode';
import { execFile } from 'child_process';
import * as os from 'os';
import * as fs from 'fs';
import * as path from 'path';

const REPOSITORY_URL = 'https://github.com/zyganali-glitch/Universal-Agent-OS.git';

const SHARED_DIRECTORIES = [
    '.agent',
    '.github',
    '.gitlab',
    'agents',
    'docs',
    'examples',
    'mcp-server',
    'skills'
];

const SHARED_FILES = [
    'CHANGELOG.md',
    'LICENSE',
    'LICENSING.md',
    'VERSION',
    'VERSIONING.md',
    'agent_memory.json',
    'init-agent-os.ps1',
    'init-agent-os.sh',
    'requirements-dev.txt',
    'sweep.yaml',
    'walkthrough.md'
];

const TARGET_REQUIRED_FILES = [
    'AGENTS.md',
    'AGENT_OS_RULES.md',
    'AGENT_OS_PLAN_TEMPLATE.md',
    'AGENT_MEMORY_AND_LESSONS.md',
    'AGENT_ARCHITECTURE_AND_PATTERNS.md',
    'AGENT_ENVIRONMENT_AND_API.md',
    'AGENT_USER_PREFERENCES.md',
    '.agent/workflows/session-bootstrap.md',
    'plans',
    'plans/completed'
];

const CHAT_COMMANDS = {
    fastTrack: `/fast-track

Use Fast-Track Mode for this small, well-scoped change. Confirm the exact scope, list affected files, run the smallest relevant gate, report evidence, and do not start a full Phase-0 unless the scope expands.`,
    closureCheck: `/closure-check

Before calling this done, report: changed files, evidence, commands run, gate status, Tech-Debt Delta, docs updated, remaining risks, and any NOT_RUN checks.`
};

const CLEAN_FOLDER_IGNORES = new Set([
    '.git',
    '.vscode',
    '.idea',
    '.DS_Store',
    'Thumbs.db',
    'node_modules',
    '.agentos-temp',
    '.agentos-backups'
]);

function safeTimestamp() {
    return new Date().toISOString().replace(/[:.]/g, '-');
}

function collectWorkspaceSnapshot(rootPath: string) {
    const readEntries = (dirPath: string) => fs.readdirSync(dirPath, { withFileTypes: true })
        .filter(entry => !CLEAN_FOLDER_IGNORES.has(entry.name));
    const rootEntries = readEntries(rootPath);
    const topLevelEntries = rootEntries.map(entry => entry.name).sort();
    const directoryMarkers = new Set(['src', 'app', 'pages', 'public']);
    const fileMarkers = new Set(['package.json', 'pyproject.toml', 'requirements.txt', 'Cargo.toml',
        'go.mod', 'pom.xml', 'build.gradle', 'composer.json', 'Gemfile', 'README.md']);
    const markers = rootEntries.filter(entry =>
        (entry.isDirectory() && directoryMarkers.has(entry.name)) ||
        (entry.isFile() && fileMarkers.has(entry.name))).map(entry => entry.name).sort();

    let fileCount = 0;
    let directoryCount = 0;
    let otherCount = 0;
    let truncated = false;
    const visitLimit = 2000;
    const pending: string[] = [];
    let entries = rootEntries;
    let dirPath = rootPath;
    // Iterative traversal avoids recursion depth limits; only regular directories are visited.
    scan: while (true) {
        for (const entry of entries) {
            if (fileCount + directoryCount + otherCount === visitLimit) {
                truncated = true;
                break scan;
            }
            if (entry.isDirectory()) {
                directoryCount++;
                pending.push(path.join(dirPath, entry.name));
            } else if (entry.isFile()) {
                fileCount++;
            } else {
                otherCount++;
            }
        }
        const next = pending.pop();
        if (next === undefined) break;
        dirPath = next;
        entries = readEntries(dirPath); // Propagate scan failures; do not publish partial inventory.
    }
    return { topLevelEntries, markers, fileCount, directoryCount, otherCount, truncated };
}

function formatWorkspaceSnapshot(snapshot: ReturnType<typeof collectWorkspaceSnapshot>) {
    // Escape controls and Markdown punctuation so a filename cannot become a new report line or link.
    const displayName = (name: string) => JSON.stringify(name)
        .replace(/[\u007f-\u009f\u2028-\u202e\u2066-\u2069]/g, ch => `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`)
        .replace(/[\\`*_{}\[\]()<>!#|]/g, '\\$&');
    const topLevel = snapshot.topLevelEntries.length > 0
        ? snapshot.topLevelEntries.slice(0, 30).map(entry => `- ${displayName(entry)}`).join('\n')
        : '- No existing project files detected.';
    const markers = snapshot.markers.length > 0
        ? snapshot.markers.map(entry => `- ${entry}`).join('\n')
        : '- No common project markers detected.';
    const truncatedNote = snapshot.truncated
        ? '\n- Scan note: inventory capped at 2,000 entries; counts are partial.'
        : '';
    const displayNote = snapshot.topLevelEntries.length > 30 ? '\n- Display note: showing the first 30 top-level names.' : '';
    return `## Existing Project Snapshot
- Inventory only; not a recoverable workspace backup.
- Existing top-level entries: ${snapshot.topLevelEntries.length}
- Regular files scanned: ${snapshot.fileCount}
- Directories scanned: ${snapshot.directoryCount}
- Other entries scanned (including symbolic links): ${snapshot.otherCount}${truncatedNote}${displayNote}

### Top-Level Entries
${topLevel}

### Detected Project Markers
${markers}
`;
}

function isLegacyWorkspace(rootPath: string) {
    // An unreadable workspace must not be classified as greenfield.
    return fs.readdirSync(rootPath).some((entry) => !CLEAN_FOLDER_IGNORES.has(entry));
}

function writeGeneratedFileIfMissing(filePath: string, content: string) {
    if (fs.lstatSync(filePath, { throwIfNoEntry: false })) return;
    const stage = fs.mkdtempSync(path.join(path.dirname(filePath), '.agentos-stage-'));
    const stagedFile = path.join(stage, 'payload');
    try {
        fs.writeFileSync(stagedFile, content, { encoding: 'utf8', flag: 'wx' });
        // Publish completed bytes without replacing an entry created in the meantime.
        try {
            fs.linkSync(stagedFile, filePath);
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
        }
    } finally {
        fs.rmSync(stage, { recursive: true, force: true });
    }
}

function createNextSteps(rootPath: string, locale: string, isLegacy: boolean, fullPayload = false) {
    const nextStepsPath = path.join(rootPath, 'NEXT_STEPS.md');
    if (fs.existsSync(nextStepsPath)) {
        return nextStepsPath;
    }

    const isTurkish = locale === 'tr';
    const content = isTurkish ? `# Agent OS Next Steps

${fullPayload ? 'Universal Agent OS zorunlu kurulum yapisi bu klasorde dogrulandi.' : 'Azaltilmis Agent OS payload kopyalandi; tam kurulum dogrulanmadi.'}

## 1. Ajanla basla

AI asistanina sunu yaz:

\`\`\`text
Bir fikrim var. Bunu bir projeye donusturmeme yardim et.
\`\`\`

## 2. Kurulum tipini bil

${isLegacy ? '- Bu klasorde mevcut dosyalar bulundugu icin Legacy/Brownfield mod aktif.' : '- Bu klasor temiz kurulum olarak algilandi.'}
- Ajan once Phase-0 gorusmesi yapmali.
- Kod yazmadan once plan ve kanit disiplinini kurmali.

## 3. Hizli komutlar

- Fast-Track: kucuk ve net islerde daha hafif surec
- Status: Agent OS dosyalarinin kurulu olup olmadigini kontrol
- Closure Check: "bitti" demeden once kanit ve gate kontrolu

VS Code komut paletinde \`Agent OS:\` yazarak bu komutlara ulasabilirsin.
` : `# Agent OS Next Steps

${fullPayload ? 'Universal Agent OS required installation structure has been verified in this workspace.' : 'Reduced Agent OS payload copied; full installation has not been verified.'}

## 1. Start with your agent

Send this to your AI assistant:

\`\`\`text
I have an idea. Help me turn it into a project.
\`\`\`

## 2. Know the install mode

${isLegacy ? '- Existing files were detected, so Legacy/Brownfield mode is active.' : '- This folder was treated as a clean greenfield install.'}
- The agent should run Phase-0 first.
- The agent should create or update plans before implementation.
- Completion claims should include evidence and gate status.

## 3. Helpful commands

- Fast-Track: lighter process for tiny, well-scoped changes
- Status: check whether Agent OS files are present
- Closure Check: evidence checklist before calling work done

Open the VS Code Command Palette and type \`Agent OS:\` to use these commands.
`;

    writeGeneratedFileIfMissing(nextStepsPath, content);
    return nextStepsPath;
}

async function openMarkdownFile(filePath: string) {
    const document = await vscode.workspace.openTextDocument(vscode.Uri.file(filePath));
    await vscode.window.showTextDocument(document, { preview: false });
}

function ensureDirectoryForFile(filePath: string) {
    const dirPath = path.dirname(filePath);
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
}

// Stage each file beside its destination; a failed copy never publishes partial bytes.
function copyFileSafely(rootPath: string, src: string, dest: string, backup = false, noReplace = false) {
    assertDestination(rootPath, dest, false);
    const previous = fs.lstatSync(dest, { throwIfNoEntry: false });
    if (previous) {
        if (backup) throw new Error(`Backup already exists: ${dest}`);
        if (noReplace) throw new Error('Product license destination already exists: ' + dest);
        fs.accessSync(dest, fs.constants.W_OK);
    }
    const stage = fs.mkdtempSync(path.join(path.dirname(dest), '.agentos-stage-'));
    const stagedFile = path.join(stage, 'payload');
    try {
        fs.copyFileSync(src, stagedFile, fs.constants.COPYFILE_EXCL);
        if (previous) fs.chmodSync(stagedFile, previous.mode & 0o777);
        assertDestination(rootPath, dest, false);
        if (backup && fs.lstatSync(dest, { throwIfNoEntry: false })) {
            throw new Error(`Backup already exists: ${dest}`);
        }
        if (noReplace) fs.linkSync(stagedFile, dest);
        else fs.renameSync(stagedFile, dest);
    } finally {
        fs.rmSync(stage, { recursive: true, force: true });
    }
}

function backupExistingFile(rootPath: string, dest: string, backupRoot: string | undefined) {
    if (!backupRoot || !fs.existsSync(dest) || !fs.statSync(dest).isFile()) {
        return;
    }

    const relativePath = path.relative(rootPath, dest);
    const backupPath = path.join(backupRoot, relativePath);
    ensureDirectoryForFile(backupPath);
    // Preserve the first pre-install bytes, never an intermediate payload.
    if (!fs.existsSync(backupPath)) {
        copyFileSafely(rootPath, dest, backupPath, true);
    }
}

function resolveCollisionDestination(rootPath: string, dest: string, isLegacy: boolean) {
    if (!isLegacy || !fs.existsSync(dest)) {
        return dest;
    }

    const relativePath = path.relative(rootPath, dest).replace(/\\/g, '/');
    if (relativePath === 'README.md') {
        return path.join(rootPath, 'AGENT_OS_README.md');
    }

    return dest;
}

// Owner license documents are never replacement targets. Reuse exact notices only.
function licenseAlternate(name: string) {
    return name === 'LICENSE' ? 'AGENT_OS_LICENSE' : 'AGENT_OS_LICENSING.md';
}

function licenseNoticeDestination(rootPath: string, src: string, dest: string, isLegacy: boolean) {
    assertDestination(rootPath, dest, false);
    const present = fs.lstatSync(dest, { throwIfNoEntry: false });
    const bytes = fs.readFileSync(src);
    if (present && bytes.equals(fs.readFileSync(dest))) return dest;
    if (present || isLegacy) dest = path.join(rootPath, licenseAlternate(path.basename(dest)));
    assertDestination(rootPath, dest, false);
    if (fs.lstatSync(dest, { throwIfNoEntry: false }) && !bytes.equals(fs.readFileSync(dest))) {
        throw new Error('Product license destination contains different bytes: ' + dest);
    }
    return dest;
}

function licenseNoticeProblems(source: string, target: string) {
    return ['LICENSE', 'LICENSING.md'].flatMap(name => {
        const bytes = fs.readFileSync(path.join(source, name));
        const found = [name, licenseAlternate(name)].some(candidate =>
            !inspectSurface(target, candidate) && bytes.equals(fs.readFileSync(path.join(target, candidate))));
        return found ? [] : ['Installed product license notice missing or different: ' + name];
    });
}

// Reject links and file/directory conflicts on every write path, including ancestors.
function assertDestination(rootPath: string, dest: string, directory: boolean) {
    const relative = path.relative(rootPath, dest);
    if (path.isAbsolute(relative) || relative === '..' || relative.startsWith(`..${path.sep}`)) {
        throw new Error(`Destination escapes workspace: ${dest}`);
    }
    let probe = dest;
    while (path.relative(rootPath, probe) !== '') {
        const stats = fs.lstatSync(probe, { throwIfNoEntry: false });
        if (stats && (stats.isSymbolicLink() || (directory ? !stats.isDirectory() : !stats.isFile() || stats.nlink > 1))) {
            throw new Error(`Unsafe destination or type conflict: ${probe}`);
        }
        probe = path.dirname(probe);
        directory = true;
    }
}

function copyRecursiveSync(src: string, dest: string, rootPath: string, isLegacy: boolean, backupRoot?: string, preferredLocaleDir?: string, preflight = false) {
    const stats = fs.lstatSync(src, { throwIfNoEntry: false });
    if (!stats) {
        return;
    }
    if (stats.isSymbolicLink() || (!stats.isFile() && !stats.isDirectory())) {
        throw new Error(`Unsafe payload entry: ${src}`);
    }

    if (stats.isDirectory()) {
        assertDestination(rootPath, dest, true);
        if (!preflight && !fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true });
        }

        const mcpRoot = path.relative(rootPath, dest) === 'mcp-server';
        const names = mcpRoot ? ['index.js', 'package.json'] : fs.readdirSync(src);
        names.forEach((childItemName: string) => {
            if (mcpRoot) {
                const child = fs.lstatSync(path.join(src, childItemName), { throwIfNoEntry: false });
                if (!child) return;
                if (!child.isFile() || child.isSymbolicLink()) throw new Error('Unsafe MCP runtime file: ' + childItemName);
            }
            copyRecursiveSync(
                path.join(src, childItemName),
                path.join(dest, childItemName),
                rootPath,
                isLegacy,
                backupRoot,
                preferredLocaleDir,
                preflight
            );
        });
        return;
    }

    const relative = path.relative(rootPath, dest);
    if (relative === 'LICENSE' || relative === 'LICENSING.md') {
        const notice = licenseNoticeDestination(rootPath, src, dest, isLegacy);
        if (!preflight && !fs.lstatSync(notice, { throwIfNoEntry: false })) {
            copyFileSafely(rootPath, src, notice, false, true);
        }
        return;
    }

    // A localized file wins over its shared counterpart without a second write.
    const preferred = preferredLocaleDir && path.join(preferredLocaleDir, path.relative(rootPath, dest));
    if (preferred && fs.existsSync(preferred) && fs.statSync(preferred).isFile()) {
        return;
    }
    const finalDest = resolveCollisionDestination(rootPath, dest, isLegacy);
    assertDestination(rootPath, finalDest, false);
    if (preflight) return;
    ensureDirectoryForFile(finalDest);
    backupExistingFile(rootPath, finalDest, backupRoot);
    copyFileSafely(rootPath, src, finalDest);
}

function createLegacyQuarantine(rootPath: string, onboardedBy: string, snapshot: ReturnType<typeof collectWorkspaceSnapshot> | undefined) {
    const techDebtFile = path.join(rootPath, 'TECH_DEBT_AND_SECURITY.md');
    if (fs.lstatSync(techDebtFile, { throwIfNoEntry: false })) return;
    if (!snapshot) throw new Error('Quarantine entry disappeared after preflight; retry with a fresh inventory.');

    const legacyContent = `# Legacy Quarantine & Tech Debt

> [!WARNING]
> This project was onboarded as a Brownfield project via Phase-X.
> The existing codebase is quarantined. Do not refactor existing code unless explicitly requested.
> ALL NEW code must adhere strictly to Universal Agent OS rules.

${formatWorkspaceSnapshot(snapshot)}

## Onboarding Notes
- Onboarded by ${onboardedBy}.
- Existing files were detected before Agent OS installation.
- Any overwritten governance/adapter file collisions were backed up under \`.agentos-backups/\`.

## Known Legacy Systems
(Agent: Run a full project scan to populate this section with existing architectural patterns and debt.)
`;
    writeGeneratedFileIfMissing(techDebtFile, legacyContent);
}

// Check the combined source/destination mapping before any workspace write.
// Optional shared roots may be absent, but present entries must have the declared kind.
function validatePayloadMapping(tempDir: string, rootPath: string, locale: string) {
    if (locale !== 'en' && locale !== 'tr') throw new Error('Unsupported installer locale.');
    const source = fs.realpathSync(tempDir);
    const target = fs.realpathSync(rootPath);
    if (!fs.statSync(source).isDirectory() || !fs.statSync(target).isDirectory()) {
        throw new Error('Installer source and workspace must be directories.');
    }
    const within = (parent: string, child: string) => {
        const relative = path.relative(parent, child);
        return relative === '' || (!path.isAbsolute(relative) && relative !== '..' && !relative.startsWith(`..${path.sep}`));
    };
    if (target === path.parse(target).root || within(source, target)) {
        throw new Error('Target overlaps installer source or filesystem root.');
    }
    const localeDir = path.join(source, locale);
    const kind = (entry: string): 'directory' | 'file' | undefined => {
        const stat = fs.lstatSync(entry, { throwIfNoEntry: false });
        if (!stat) return undefined;
        if (stat.isSymbolicLink() || (!stat.isFile() && !stat.isDirectory())) {
            throw new Error(`Unsafe payload entry: ${entry}`);
        }
        return stat.isDirectory() ? 'directory' : 'file';
    };
    if (kind(localeDir) !== 'directory' || kind(path.join(localeDir, 'AGENTS.md')) !== 'file') {
        throw new Error('Source locale requires an ordinary AGENTS.md.');
    }
    const reserved = new Set(['plans', '.git', 'node_modules', 'extensions', 'tests', 'mcp-server', '.agentos-backups',
        'next_steps.md', 'tech_debt_and_security.md', 'agent_os_readme.md',
        'license', 'licensing.md', 'agent_os_license', 'agent_os_licensing.md']);
    const mapped = new Map<string, 'file' | 'directory'>();
    const walk = (entry: string, relative: string, localized: boolean, expected?: 'file' | 'directory') => {
        const actual = kind(entry);
        if (!actual) return;
        if (expected && actual !== expected) throw new Error(`Unexpected payload root type: ${entry} (expected ${expected})`);
        if (within(path.join(target, relative), source)) throw new Error(`Destination overlaps installer source: ${relative}`);
        if (localized && reserved.has(relative.split(path.sep)[0].toLowerCase())) {
            throw new Error(`Reserved locale payload entry: ${relative}`);
        }
        const previous = mapped.get(relative);
        if (previous && previous !== actual) throw new Error(`Shared/locale payload type conflict: ${relative}`);
        mapped.set(relative, actual);
        if (actual === 'directory') {
            if (!localized && relative === 'mcp-server') {
                for (const name of ['index.js', 'package.json']) walk(path.join(entry, name), path.join(relative, name), false, 'file');
            } else {
                for (const name of fs.readdirSync(entry)) walk(path.join(entry, name), path.join(relative, name), localized);
            }
        }
    };
    for (const folder of SHARED_DIRECTORIES) walk(path.join(source, folder), folder, false, 'directory');
    for (const file of SHARED_FILES) walk(path.join(source, file), file, false, 'file');
    for (const name of fs.readdirSync(localeDir)) walk(path.join(localeDir, name), name, true);
    return { source, target, localeDir };
}

// Mirror the CLI fixed runtime inventory; the IDE copies both bootstrap scripts.
// This is structural presence, not source authentication or byte provenance.
function runtimePayloadContract(source: string, target: string, locale: string, isLegacy: boolean) {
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
        '.agent/workflows/session-bootstrap.md',
        `.agent/workflows/${locale === 'tr' ? 'devam' : 'continue'}.md`
    ];
    const sharedFiles = [...SHARED_FILES,
        'docs/ARCHITECTURE.md', 'docs/INSTALLATION_MANIFEST.md',
        'docs/REAL_WORLD_SCENARIOS.md', 'docs/GOVERNANCE_PROFILES.md',
        'docs/BROWNFIELD_ADOPTION_PLAYBOOK.md', 'docs/EVIDENCE_MANIFEST_TEMPLATE.md',
        'examples/phase0-interview/phase0_interview.py', 'skills/agent-os-memory/SKILL.md',
        'mcp-server/index.js', 'mcp-server/package.json',
        '.github/workflows/agent-os-enforcer.yml', '.github/workflows/agent-compliance-check.yml',
        '.gitlab/duo/agent-os-flow.yaml', 'agents/universal-agent-os.yml'
    ];
    type Entry = [string, 'file' | 'directory'];
    const shared: Entry[] = [
        ...SHARED_DIRECTORIES.map((name): Entry => [name, 'directory']),
        ...sharedFiles.map((name): Entry => [name, 'file'])
    ];
    const sourceEntries: Entry[] = [...localeFiles.map((name): Entry => [`${locale}/${name}`, 'file']), ...shared];
    const strict = ['package.json', 'cli', '.git'].some(name =>
        !!fs.lstatSync(path.join(source, name), { throwIfNoEntry: false }));
    const problems = sourceEntries.map(([name, kind]) => ({ name, problem: inspectSurface(source, name, kind) }))
        .filter(entry => entry.problem !== null);
    if (problems.some(entry => entry.problem !== 'MISSING') || (strict && problems.length)) {
        throw new Error(`Incomplete or invalid source payload; no payload or collision backup was written: ${problems.map(entry => `${entry.name}: ${entry.problem}`).join('; ')}`);
    }
    const fullPayload = problems.length === 0;
    // Fix the README destination before copying; an owner README may be preserved.
    const readme = path.relative(target, resolveCollisionDestination(target, path.join(target, 'README.md'), isLegacy));
    const installed: Entry[] = [...localeFiles.map((name): Entry => [name === 'README.md' ? readme : name, 'file']),
        ...shared.filter(([name]) => name !== 'LICENSE' && name !== 'LICENSING.md'),
        ['plans', 'directory'], ['plans/completed', 'directory']];
    return { fullPayload, installed };
}

function installAgentOSPayload(tempDir: string, rootPath: string, locale: string, isLegacy: boolean, snapshot: ReturnType<typeof collectWorkspaceSnapshot> | undefined, report?: (fullPayload: boolean) => void) {
    const validated = validatePayloadMapping(tempDir, rootPath, locale);
    tempDir = validated.source;
    rootPath = validated.target;
    const localeDir = validated.localeDir;
    const contract = runtimePayloadContract(tempDir, rootPath, locale, isLegacy);
    let backupRoot: string | undefined;
    const copyPayload = (preflight: boolean) => {
        SHARED_DIRECTORIES.forEach((folder) => {
            copyRecursiveSync(
                path.join(tempDir, folder),
                path.join(rootPath, folder),
                rootPath,
                isLegacy,
                backupRoot,
                localeDir,
                preflight
            );
        });

        SHARED_FILES.forEach((fileName) => {
            copyRecursiveSync(
                path.join(tempDir, fileName),
                path.join(rootPath, fileName),
                rootPath,
                isLegacy,
                backupRoot,
                localeDir,
                preflight
            );
        });

        copyRecursiveSync(localeDir, rootPath, rootPath, isLegacy, backupRoot, undefined, preflight);
    };

    if (isLegacy && !snapshot && !fs.lstatSync(path.join(rootPath, 'TECH_DEBT_AND_SECURITY.md'), { throwIfNoEntry: false })) {
        throw new Error('Quarantine entry disappeared after preflight; retry with a fresh inventory.');
    }
    copyPayload(true);
    assertDestination(rootPath, path.join(rootPath, 'plans', 'completed'), true);
    if (isLegacy) {
        assertDestination(rootPath, path.join(rootPath, '.agentos-backups'), true);
    }

    // Probe only when a new generated note needs non-replacing publication.
    const noteMissing = (name: string) => !fs.lstatSync(path.join(rootPath, name), { throwIfNoEntry: false });
    const noticeMissing = ['LICENSE', 'LICENSING.md'].some(name => {
        const src = path.join(tempDir, name);
        return SHARED_FILES.includes(name) && !!fs.lstatSync(src, { throwIfNoEntry: false }) &&
            !fs.lstatSync(licenseNoticeDestination(rootPath, src, path.join(rootPath, name), isLegacy), { throwIfNoEntry: false });
    });
    if (noticeMissing || noteMissing('NEXT_STEPS.md') || (isLegacy && noteMissing('TECH_DEBT_AND_SECURITY.md'))) {
        try {
            const stage = fs.mkdtempSync(path.join(rootPath, '.agentos-stage-'));
            try {
                const probe = path.join(stage, 'probe');
                fs.writeFileSync(probe, '', { flag: 'wx' });
                fs.linkSync(probe, path.join(stage, 'link'));
            } finally {
                fs.rmSync(stage, { recursive: true, force: true });
            }
        } catch (error) {
            const detail = error instanceof Error ? error.message : String(error);
            throw new Error(`Generated-note hard-link preflight failed; no payload or collision backup was written: ${detail}`);
        }
    }

    if (isLegacy) {
        const backupParent = path.join(rootPath, '.agentos-backups');
        if (fs.lstatSync(backupParent, { throwIfNoEntry: false })?.isSymbolicLink()) {
            throw new Error('Backup directory must not be a symbolic link.');
        }
        fs.mkdirSync(backupParent, { recursive: true });
        backupRoot = fs.mkdtempSync(path.join(backupParent, `${safeTimestamp()}-`));
    }

    try {
        copyPayload(false);

        const completedPlansDir = path.join(rootPath, 'plans', 'completed');
        if (!fs.existsSync(completedPlansDir)) {
            fs.mkdirSync(completedPlansDir, { recursive: true });
        }

        if (contract.fullPayload) {
            const remaining = contract.installed.flatMap(([name, kind]) => {
                const problem = inspectSurface(rootPath, name, kind);
                return problem ? [`${name}: ${problem}`] : [];
            });
            remaining.push(...licenseNoticeProblems(tempDir, rootPath));
            if (remaining.length) throw new Error(`Required installed workspace structure is incomplete or invalid: ${remaining.join('; ')}`);
        }
        if (isLegacy) {
            createLegacyQuarantine(rootPath, 'VS Code extension', snapshot);
        }
        const nextStepsPath = createNextSteps(rootPath, locale, isLegacy, contract.fullPayload);
        report?.(contract.fullPayload);
        return nextStepsPath;
    } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        const recovery = backupRoot ? ` Collision backups retained at: ${backupRoot}.` : '';
        throw new Error(`${detail}. Installation did not complete; earlier changes may remain.${recovery} Use the pre-install workspace snapshot for full recovery. A retry re-evaluates the current workspace; the original install classification is not guaranteed.`);
    }
}

// Match CLI fixed-path structural checks. The caller selects the workspace root;
// this is not a concurrent filesystem mutation guard or semantic plan validation.
function inspectSurface(rootPath: string, relativePath: string, kind: 'file' | 'directory' = 'file'): string | null {
    const parts = relativePath.split('/');
    let current = rootPath;
    for (let i = 0; i < parts.length; i++) {
        current = path.join(current, parts[i]);
        let stat: fs.Stats;
        try {
            stat = fs.lstatSync(current);
        } catch (error) {
            const code = (error as NodeJS.ErrnoException).code;
            return code === 'ENOENT' ? 'MISSING' : `UNAVAILABLE (${code || 'I/O error'})`;
        }
        const expected = i === parts.length - 1 ? kind : 'directory';
        if (stat.isSymbolicLink() || !(expected === 'directory' ? stat.isDirectory() : stat.isFile())) {
            return `INVALID (expected ${expected}: ${parts.slice(0, i + 1).join('/')})`;
        }
    }
    return null;
}

function inspectRequiredSurfaces(rootPath: string) {
    const results = TARGET_REQUIRED_FILES.map(relativePath => ({
        relativePath,
        problem: inspectSurface(rootPath, relativePath, relativePath === 'plans' || relativePath === 'plans/completed' ? 'directory' : 'file')
    }));
    const workflows = ['.agent/workflows/continue.md', '.agent/workflows/devam.md'];
    const problems = workflows.map(name => inspectSurface(rootPath, name));
    results.push({ relativePath: workflows.join(' or '), problem: problems.includes(null) ? null
        : workflows.map((name, i) => `${name}: ${problems[i]}`).join('; ') });
    return results;
}

function verifyTargetWorkspace(rootPath: string) {
    return inspectRequiredSurfaces(rootPath).filter(result => result.problem)
        .map(result => `${result.relativePath}: ${result.problem}`);
}

function buildStatusReport(rootPath: string) {
    const required = inspectRequiredSurfaces(rootPath);
    const row = (relativePath: string, problem: string | null) => `- ${problem ? '[ ]' : '[x]'} ${relativePath}${problem ? ` — ${problem}` : ''}`;
    const requiredStatus = required.map(result => row(result.relativePath, result.problem)).join('\n');
    const optionalStatus = [
        'NEXT_STEPS.md',
        'TECH_DEBT_AND_SECURITY.md',
        'BUSINESS_MODEL.md',
        'docs/REAL_WORLD_SCENARIOS.md',
        'docs/GOVERNANCE_PROFILES.md',
        'docs/SLASH_COMMANDS.md'
    ].map(relativePath => row(relativePath, inspectSurface(rootPath, relativePath))).join('\n');
    const countPlans = (relativePath: string) => {
        const problem = inspectSurface(rootPath, relativePath, 'directory');
        if (problem) return `UNKNOWN (${problem})`;
        try {
            return fs.readdirSync(path.join(rootPath, relativePath), { withFileTypes: true })
                .filter(entry => entry.isFile() && entry.name.endsWith('.md')).length;
        } catch (error) {
            return `UNKNOWN (${(error as NodeJS.ErrnoException).code || 'I/O error'})`;
        }
    };
    const quarantine = inspectSurface(rootPath, 'TECH_DEBT_AND_SECURITY.md');
    const mode = !quarantine ? 'Legacy/Brownfield' : quarantine === 'MISSING'
        ? 'Greenfield (no quarantine note found; original mode unknown)' : `Unknown (${quarantine})`;
    const failed = required.filter(result => result.problem).length;
    const gateStatus = failed === 0 ? 'PASS - all 11 required surfaces structurally present.'
        : `FAIL - ${failed} required surface(s) missing, invalid or unavailable.`;
    const health = inspectPlanHealth(rootPath);
    const topAction = health.nextActions[0];
    const topActionLine = topAction
        ? `- Next safe action (${topAction.status}): ${topAction.title} — ${topAction.reason}`
        : '- Next safe action: Review Plan Health.';
    return `# Agent OS Status

## Gate

${gateStatus}

Structural presence only; not Phase-0 agreement, IL-15 plan completeness, or independent QA.

## Required Surfaces

${requiredStatus}

## Helpful Optional Surfaces

${optionalStatus}

## Workspace Summary

- Mode: ${mode}
- Active plans: ${countPlans('plans')}
- Completed plans: ${countPlans('plans/completed')}

## Plan Health Summary

- Diagnostic status: ${health.status} (advisory; never denies user-authorized work)
- Measured workspace plan scan: ${health.performance.planScanMs} ms (other runtime/CI metrics: not measured — never inferred as 0)
${topActionLine}
- Open full report: Run \`Agent OS: Plan Health & Next Safe Action\` (\`agent-os.planHealth\`).
`;
}

type PlanHealthLocale = 'en' | 'tr';

interface PlanHealthIssue {
    code: string;
    severity: 'ERROR' | 'WARN' | 'INFO';
    path: string;
    line?: number;
    detail: string;
}

interface PlanHealthFindingFile {
    relativePath: string;
    kind: 'v1-json' | 'legacy-markdown' | 'unrecognized' | 'unavailable';
    status: string;
    riskLevel: string | null;
    tasksTotal: number;
    tasksOpen: number;
    gates: Array<{ id: string; applicability: string; status: string; decisionCount: number; evidenceCount: number; reason: string }>;
    evidenceSummary: Array<{ id: string; origin: string; verdict: string; sourceShaPresent: boolean }>;
    issues: PlanHealthIssue[];
    taskLocations: Array<{ id: string; state: string; line: number }>;
}

interface NextSafeAction {
    status: 'SAFE_NOW' | 'BLOCKED' | 'ADVISORY_REVIEW';
    title: string;
    reason: string;
    commandId?: string;
}

function fileUriFor(rootPath: string, relativePath: string, line?: number): string {
    const resolved = path.resolve(rootPath, relativePath).replace(/\\/g, '/');
    const encoded = resolved.split('/').map((seg, idx) => (idx === 0 && /^[A-Za-z]:$/.test(seg) ? seg : encodeURIComponent(seg))).join('/');
    const base = encoded.startsWith('/') ? `file://${encoded}` : `file:///${encoded}`;
    return typeof line === 'number' && line > 0 ? `${base}#L${line}` : base;
}

function detectWorkspaceLocale(rootPath: string, explicit?: string): PlanHealthLocale {
    if (explicit === 'en' || explicit === 'tr') return explicit;
    const devamOk = inspectSurface(rootPath, '.agent/workflows/devam.md') === null;
    const continueOk = inspectSurface(rootPath, '.agent/workflows/continue.md') === null;
    if (devamOk && !continueOk) return 'tr';
    return 'en';
}

function parseStrictJsonObject(text: string): { ok: true; value: Record<string, unknown> } | { ok: false; code: string } {
    if (text.length > 1048576) return { ok: false, code: 'INPUT_LIMIT' };
    let i = 0;
    let nodes = 0;
    const ws = () => { while (/[\x20\t\r\n]/.test(text[i] || '')) i++; };
    function parseVal(depth: number): unknown {
        ws();
        if (++nodes > 100000 || depth > 40) throw new Error('INPUT_LIMIT');
        const ch = text[i];
        if (ch === '"') {
            const start = i++;
            while (i < text.length) {
                const c = text[i++];
                if (c === '\\') { i++; continue; }
                if (c === '"') return JSON.parse(text.slice(start, i));
            }
            throw new Error('INVALID_JSON');
        }
        if (ch === '{') {
            i++;
            const obj: Record<string, unknown> = Object.create(null);
            ws();
            if (text[i] === '}') { i++; return obj; }
            while (true) {
                ws();
                if (text[i] !== '"') throw new Error('INVALID_JSON');
                const key = parseVal(depth + 1) as string;
                if (Object.prototype.hasOwnProperty.call(obj, key)) throw new Error('DUPLICATE_JSON_KEY');
                ws();
                if (text[i++] !== ':') throw new Error('INVALID_JSON');
                obj[key] = parseVal(depth + 1);
                ws();
                const sep = text[i++];
                if (sep === '}') return obj;
                if (sep !== ',') throw new Error('INVALID_JSON');
            }
        }
        if (ch === '[') {
            i++;
            const arr: unknown[] = [];
            ws();
            if (text[i] === ']') { i++; return arr; }
            while (true) {
                arr.push(parseVal(depth + 1));
                ws();
                const sep = text[i++];
                if (sep === ']') return arr;
                if (sep !== ',') throw new Error('INVALID_JSON');
            }
        }
        const match = /^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(text.slice(i));
        if (!match) throw new Error('INVALID_JSON');
        i += match[0].length;
        const val = JSON.parse(match[0]);
        if (typeof val === 'number' && !Number.isFinite(val)) throw new Error('INVALID_JSON');
        return val;
    }
    try {
        const parsed = parseVal(0);
        ws();
        if (i !== text.length) return { ok: false, code: 'INVALID_JSON' };
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ok: false, code: 'INVALID_ROOT' };
        return { ok: true, value: parsed as Record<string, unknown> };
    } catch (err) {
        const msg = err instanceof Error ? err.message : 'INVALID_JSON';
        return { ok: false, code: msg === 'INPUT_LIMIT' || msg === 'DUPLICATE_JSON_KEY' ? msg : 'INVALID_JSON' };
    }
}

function splitMarkdownTableRow(line: string): string[] | null {
    if (!line.includes('|')) return null;
    const cells: string[] = [];
    let buf = '';
    let codeTicks = 0;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '\\' && line[i + 1] === '|') { buf += '|'; i++; continue; }
        if (ch === '`') {
            let count = 1;
            while (line[i + count] === '`') count++;
            if (codeTicks === 0) codeTicks = count;
            else if (codeTicks === count) codeTicks = 0;
            buf += '`'.repeat(count);
            i += count - 1;
            continue;
        }
        if (ch === '|' && !codeTicks) { cells.push(buf.trim()); buf = ''; continue; }
        buf += ch;
    }
    if (codeTicks) return null;
    cells.push(buf.trim());
    if (cells[0] === '') cells.shift();
    if (cells[cells.length - 1] === '') cells.pop();
    return cells;
}

function analyzeSinglePlanFile(rootPath: string, relativePath: string): PlanHealthFindingFile {
    const surfaceProblem = inspectSurface(rootPath, relativePath, 'file');
    if (surfaceProblem) {
        return {
            relativePath, kind: 'unavailable', status: 'REVIEW_REQUIRED', riskLevel: null,
            tasksTotal: 0, tasksOpen: 0, gates: [], evidenceSummary: [], taskLocations: [],
            issues: [{ code: 'PLAN_UNAVAILABLE', severity: 'ERROR', path: relativePath, detail: surfaceProblem }]
        };
    }
    const fullPath = path.join(rootPath, relativePath);
    let raw: Buffer;
    try {
        const st = fs.lstatSync(fullPath);
        if (st.size > 1048576) {
            return {
                relativePath, kind: 'unavailable', status: 'REVIEW_REQUIRED', riskLevel: null,
                tasksTotal: 0, tasksOpen: 0, gates: [], evidenceSummary: [], taskLocations: [],
                issues: [{ code: 'INPUT_LIMIT', severity: 'ERROR', path: relativePath, detail: 'File exceeds 1 MiB bounded read limit' }]
            };
        }
        raw = fs.readFileSync(fullPath);
    } catch (err) {
        const code = (err as NodeJS.ErrnoException).code || 'IO_ERROR';
        return {
            relativePath, kind: 'unavailable', status: 'REVIEW_REQUIRED', riskLevel: null,
            tasksTotal: 0, tasksOpen: 0, gates: [], evidenceSummary: [], taskLocations: [],
            issues: [{ code: 'PLAN_READ_FAILED', severity: 'ERROR', path: relativePath, detail: code }]
        };
    }
    const text = raw.toString('utf8').replace(/^\uFEFF/, '');
    const issues: PlanHealthIssue[] = [];

    if (relativePath.endsWith('.json') || /^\s*[\[{]/.test(text)) {
        const parsed = parseStrictJsonObject(text);
        if (!parsed.ok) {
            issues.push({ code: parsed.code, severity: 'ERROR', path: relativePath, detail: `Strict JSON check failed: ${parsed.code}` });
            return {
                relativePath, kind: 'unrecognized', status: 'REVIEW_REQUIRED', riskLevel: null,
                tasksTotal: 0, tasksOpen: 0, gates: [], evidenceSummary: [], taskLocations: [], issues
            };
        }
        const plan = parsed.value;
        if (plan.schemaVersion !== '1.0.0') {
            issues.push({
                code: plan.schemaVersion === undefined ? 'MIGRATION_REQUIRED' : 'UNSUPPORTED_SCHEMA_VERSION',
                severity: 'WARN', path: relativePath, detail: `schemaVersion=${String(plan.schemaVersion ?? 'absent')}`
            });
            return {
                relativePath, kind: 'unrecognized', status: 'REVIEW_REQUIRED', riskLevel: null,
                tasksTotal: 0, tasksOpen: 0, gates: [], evidenceSummary: [], taskLocations: [], issues
            };
        }
        const tasks = Array.isArray(plan.tasks) ? plan.tasks as Array<Record<string, unknown>> : [];
        const gatesRaw = Array.isArray(plan.gates) ? plan.gates as Array<Record<string, unknown>> : [];
        const evidenceRaw = Array.isArray(plan.evidence) ? plan.evidence as Array<Record<string, unknown>> : [];
        const waiversRaw = Array.isArray(plan.waivers) ? plan.waivers as Array<Record<string, unknown>> : [];
        const profile = (plan.profile && typeof plan.profile === 'object' ? plan.profile : {}) as Record<string, unknown>;
        const features = (profile.features && typeof profile.features === 'object' ? profile.features : {}) as Record<string, Record<string, unknown>>;
        const riskLevel = typeof profile.projectType === 'string'
            ? (Object.values(features).some(f => f && f.value === 'YES') ? 'ELEVATED_OR_HIGH' : profile.projectType === 'UNKNOWN' ? 'HIGH' : 'LOW_OR_DECLARED')
            : null;
        const gates = gatesRaw.map(g => ({
            id: String(g.id ?? '?'),
            applicability: String(g.applicability ?? 'UNKNOWN'),
            status: String(g.status ?? 'UNKNOWN'),
            decisionCount: Array.isArray(g.decisionIds) ? g.decisionIds.length : 0,
            evidenceCount: Array.isArray(g.evidenceIds) ? g.evidenceIds.length : 0,
            reason: String(g.reason ?? '')
        }));
        const evidenceById = new Map(evidenceRaw.map(e => [String(e.id ?? ''), e]));
        const evidenceSummary = evidenceRaw.map(e => ({
            id: String(e.id ?? '?'),
            origin: String(e.origin ?? 'NONE'),
            verdict: String(e.verdict ?? 'NOT_RUN'),
            sourceShaPresent: typeof e.sourceSha === 'string' && /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(e.sourceSha)
        }));
        for (const e of evidenceSummary) {
            if (e.verdict === 'VERIFIED' && !['LOCAL_EXECUTION', 'RECORDED_LIVE', 'LIVE_WRITE'].includes(e.origin)) {
                issues.push({ code: 'NON_LIVE_VERIFIED_EVIDENCE', severity: 'WARN', path: relativePath, detail: `${e.id}: verdict=VERIFIED with origin=${e.origin}` });
            }
            if (e.verdict === 'VERIFIED' && !e.sourceShaPresent) {
                issues.push({ code: 'SOURCE_IDENTITY_UNVERIFIED', severity: 'WARN', path: relativePath, detail: `${e.id}: missing valid sourceSha` });
            }
        }
        for (const g of gates) {
            if (g.applicability === 'REVIEW_REQUIRED') {
                issues.push({ code: 'GATE_REVIEW', severity: 'WARN', path: relativePath, detail: `Gate ${g.id} applicability is REVIEW_REQUIRED` });
            }
            if (g.status === 'VERIFIED' && g.evidenceCount === 0) {
                issues.push({ code: 'GATE_WITHOUT_EVIDENCE', severity: 'ERROR', path: relativePath, detail: `Gate ${g.id} marked VERIFIED without evidenceIds` });
            }
            if ((g.applicability === 'N/A') !== (g.status === 'N/A')) {
                issues.push({ code: 'GATE_STATUS_MISMATCH', severity: 'ERROR', path: relativePath, detail: `Gate ${g.id} applicability/status mismatch (${g.applicability} vs ${g.status})` });
            }
        }
        const taskLocations: Array<{ id: string; state: string; line: number }> = [];
        const seenTasks = new Set<string>();
        let openCount = 0;
        for (const t of tasks) {
            const tid = String(t.id ?? '?');
            const st = String(t.status ?? 'PENDING');
            if (seenTasks.has(tid)) issues.push({ code: 'DUPLICATE_TASK_ID', severity: 'ERROR', path: relativePath, detail: `Duplicate task ${tid}` });
            seenTasks.add(tid);
            if (!['PASS', 'N/A'].includes(st)) openCount++;
            if (st === 'PASS') issues.push({ code: 'INDEPENDENT_QA_UNVERIFIED', severity: 'INFO', path: relativePath, detail: `Task ${tid} marked PASS; independent QA remains external` });
            if (['PASS', 'SELFTEST_PASS_AWAITING_QA'].includes(st)) {
                const evIds = Array.isArray(t.evidenceIds) ? t.evidenceIds.map(String) : [];
                const hasExec = evIds.some(eid => {
                    const ev = evidenceById.get(eid);
                    return ev && ev.verdict === 'VERIFIED' && ['LOCAL_EXECUTION', 'RECORDED_LIVE', 'LIVE_WRITE'].includes(String(ev.origin));
                });
                if (!hasExec) issues.push({ code: 'TEST_WITHOUT_CURRENT_EXECUTION', severity: 'WARN', path: relativePath, detail: `Task ${tid} (${st}) lacks execution-backed evidence` });
            }
            taskLocations.push({ id: tid, state: st, line: 1 });
        }
        for (const w of waiversRaw) {
            if (!w || typeof w.expiresAt !== 'string' || !Number.isFinite(Date.parse(w.expiresAt))) {
                issues.push({ code: 'WAIVER_INVALID', severity: 'ERROR', path: relativePath, detail: `Waiver ${String(w?.id ?? '?')} missing valid expiresAt` });
            }
        }
        return {
            relativePath, kind: 'v1-json',
            status: issues.some(x => x.severity === 'ERROR' || x.severity === 'WARN') ? 'REVIEW_REQUIRED' : 'DIAGNOSTIC_ONLY',
            riskLevel, tasksTotal: tasks.length, tasksOpen: openCount,
            gates, evidenceSummary, issues, taskLocations
        };
    }

    // Legacy Markdown table inspection (safe read-only, exact line numbers).
    const lines = text.split(/\r?\n/);
    if (lines.length > 20000) {
        return {
            relativePath, kind: 'legacy-markdown', status: 'REVIEW_REQUIRED', riskLevel: null,
            tasksTotal: 0, tasksOpen: 0, gates: [], evidenceSummary: [], taskLocations: [],
            issues: [{ code: 'INPUT_LIMIT', severity: 'ERROR', path: relativePath, line: 1, detail: 'Markdown exceeds 20,000 lines' }]
        };
    }
    const stripCell = (s: string) => s.trim().replace(/^\*\*(.*?)\*\*$/, '$1').replace(/^`(.*?)`$/, '$1').trim();
    const stateMap: Record<string, string> = {
        PENDING: 'PENDING', BEKLEMEDE: 'PENDING', IN_PROGRESS: 'IN_PROGRESS', DEVAM: 'IN_PROGRESS',
        SELFTEST_PASS_AWAITING_QA: 'SELFTEST_PASS_AWAITING_QA', PASS: 'PASS', DONE: 'LEGACY_COMPLETION_CLAIM',
        TAMAMLANDI: 'LEGACY_COMPLETION_CLAIM', REPAIR: 'REPAIR', BLOCKED: 'BLOCKED', BLOKE: 'BLOCKED',
        NOT_RUN: 'NOT_RUN', 'N/A': 'N/A', FAIL: 'REPAIR'
    };
    let fence: string | null = null;
    let comment = false;
    let activeTable: { idCol: number; statusCol: number; width: number } | null = null;
    let tablesFound = 0;
    const seenIds = new Set<string>();
    const taskLocations: Array<{ id: string; state: string; line: number }> = [];
    let tasksOpen = 0;
    for (let idx = 0; idx < lines.length; idx++) {
        const line = lines[idx];
        if (comment) { if (line.includes('-->')) comment = false; continue; }
        if (line.includes('<!--')) { if (!line.includes('-->')) comment = true; activeTable = null; continue; }
        const f = /^ {0,3}(`{3,}|~{3,})/.exec(line);
        if (f) {
            if (!fence) fence = f[1];
            else if (f[1][0] === fence[0] && f[1].length >= fence.length) fence = null;
            activeTable = null;
            continue;
        }
        if (fence) continue;
        const cells = splitMarkdownTableRow(line);
        if (!cells) { activeTable = null; continue; }
        if (activeTable) {
            if (cells.length !== activeTable.width) {
                issues.push({ code: 'AMBIGUOUS_TABLE_ROW', severity: 'WARN', path: relativePath, line: idx + 1, detail: `Row column count mismatch at line ${idx + 1}` });
                activeTable = null;
                continue;
            }
            const id = stripCell(cells[activeTable.idCol]);
            const rawStatus = stripCell(cells[activeTable.statusCol]).toUpperCase();
            if (!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/.test(id)) {
                issues.push({ code: 'AMBIGUOUS_TASK_ID', severity: 'WARN', path: relativePath, line: idx + 1, detail: `Ambiguous task ID at line ${idx + 1}` });
                continue;
            }
            if (seenIds.has(id)) issues.push({ code: 'DUPLICATE_TASK_ID', severity: 'ERROR', path: relativePath, line: idx + 1, detail: `Duplicate task ID ${id}` });
            seenIds.add(id);
            const mapped = Object.prototype.hasOwnProperty.call(stateMap, rawStatus) ? stateMap[rawStatus] : null;
            if (!mapped) issues.push({ code: 'UNKNOWN_TASK_STATE', severity: 'WARN', path: relativePath, line: idx + 1, detail: `Unknown state ${rawStatus} for ${id}` });
            if (mapped && ['PASS', 'LEGACY_COMPLETION_CLAIM', 'SELFTEST_PASS_AWAITING_QA'].includes(mapped)) {
                issues.push({ code: 'UNVERIFIED_LEGACY_CLOSURE', severity: 'INFO', path: relativePath, line: idx + 1, detail: `Task ${id} (${rawStatus}) requires external test/QA proof` });
            }
            const finalState = mapped || 'REVIEW_REQUIRED';
            if (!['PASS', 'N/A'].includes(finalState)) tasksOpen++;
            taskLocations.push({ id, state: finalState, line: idx + 1 });
            continue;
        }
        const nextRow = splitMarkdownTableRow(lines[idx + 1] || '');
        if (!nextRow || nextRow.length !== cells.length || !nextRow.every(c => /^:?-{3,}:?$/.test(c))) continue;
        const headers = cells.map(c => stripCell(c).toLowerCase());
        const idCols = headers.map((h, col) => (/^(?:task(?: id)?|id|görev(?: id| kimliği| no)?|gorev(?: id| no)?|task id \/ görev id)$/.test(h) ? col : -1)).filter(c => c >= 0);
        const stCols = headers.map((h, col) => (/^(?:status|current status|state|durum|güncel durum|guncel durum)$/.test(h) ? col : -1)).filter(c => c >= 0);
        if (idCols.length === 1 && stCols.length === 1) {
            activeTable = { idCol: idCols[0], statusCol: stCols[0], width: headers.length };
            tablesFound++;
            idx++;
        }
    }
    if (tablesFound === 0 || taskLocations.length === 0) {
        issues.push({ code: 'TASK_TABLE_NOT_RECOGNIZED', severity: 'INFO', path: relativePath, line: 1, detail: 'No structured Markdown task table recognized (template or prose plan)' });
    }
    if (fence || comment) {
        issues.push({ code: 'UNCLOSED_MARKDOWN_BLOCK', severity: 'WARN', path: relativePath, line: lines.length, detail: 'Unclosed code fence or HTML comment' });
    }
    return {
        relativePath, kind: 'legacy-markdown',
        status: issues.some(x => x.severity === 'ERROR' || x.severity === 'WARN') ? 'REVIEW_REQUIRED' : 'DIAGNOSTIC_ONLY',
        riskLevel: null, tasksTotal: taskLocations.length, tasksOpen,
        gates: [], evidenceSummary: [], issues, taskLocations
    };
}

function inspectPlanHealth(rootPath: string, options: { locale?: PlanHealthLocale; isTrusted?: boolean } = {}) {
    const scanStart = Date.now();
    const locale = detectWorkspaceLocale(rootPath, options.locale);
    const tr = locale === 'tr';
    const T = (enText: string, trText: string) => (tr ? trText : enText);
    const isTrusted = options.isTrusted !== false;

    const surfaceProblems = verifyTargetWorkspace(rootPath);
    const agentsProblem = inspectSurface(rootPath, 'AGENTS.md');
    const initialized = agentsProblem !== 'MISSING';
    const quarantineProblem = inspectSurface(rootPath, 'TECH_DEBT_AND_SECURITY.md');
    const isLegacy = quarantineProblem === null;

    let phase0Status: string = 'NOT_STARTED';
    const phase0Problem = inspectSurface(rootPath, 'run_artifacts/phase0_contract.json');
    if (phase0Problem && phase0Problem !== 'MISSING') {
        phase0Status = `UNAVAILABLE (${phase0Problem})`;
    } else if (phase0Problem === null) {
        try {
            const p0 = parseStrictJsonObject(fs.readFileSync(path.join(rootPath, 'run_artifacts/phase0_contract.json'), 'utf8'));
            phase0Status = p0.ok && typeof p0.value.status === 'string' ? p0.value.status : 'INVALID_JSON';
        } catch {
            phase0Status = 'UNAVAILABLE';
        }
    }

    const planFiles: PlanHealthFindingFile[] = [];
    const candidates: string[] = [];
    const plansProblem = inspectSurface(rootPath, 'plans', 'directory');
    if (plansProblem === null) {
        try {
            const entries = fs.readdirSync(path.join(rootPath, 'plans'), { withFileTypes: true })
                .filter(e => !e.isSymbolicLink() && e.isFile() && (e.name.endsWith('.json') || e.name.endsWith('.md')))
                .map(e => `plans/${e.name}`)
                .sort()
                .slice(0, 50);
            candidates.push(...entries);
        } catch {
            // Surface scan failure will be visible via plansProblem or empty candidates.
        }
    }
    if (inspectSurface(rootPath, 'AGENT_OS_PLAN_TEMPLATE.md') === null) {
        candidates.push('AGENT_OS_PLAN_TEMPLATE.md');
    }
    for (const rel of candidates) {
        planFiles.push(analyzeSinglePlanFile(rootPath, rel));
    }

    const backupRuns: string[] = [];
    if (inspectSurface(rootPath, '.agentos-backups', 'directory') === null) {
        try {
            backupRuns.push(...fs.readdirSync(path.join(rootPath, '.agentos-backups'), { withFileTypes: true })
                .filter(e => !e.isSymbolicLink() && e.isDirectory())
                .map(e => e.name).sort().slice(0, 20));
        } catch {
            // Best-effort read-only listing.
        }
    }

    const allIssues = planFiles.flatMap(f => f.issues);
    const hasBlockingFindings = allIssues.some(i => i.severity === 'ERROR' || i.severity === 'WARN');
    const overallStatus = !initialized
        ? 'NOT_INITIALIZED'
        : surfaceProblems.length > 0
            ? 'STRUCTURAL_INCOMPLETE'
            : planFiles.length === 0
                ? 'NO_PLANS_FOUND'
                : hasBlockingFindings
                    ? 'REVIEW_REQUIRED'
                    : 'DIAGNOSTIC_ONLY';

    const nextActions: NextSafeAction[] = [];
    if (!initialized) {
        nextActions.push({
            status: 'SAFE_NOW',
            title: T('Initialize Universal Agent OS in this workspace', 'Bu çalışma alanında Universal Agent OS kurulumunu başlat'),
            reason: T(
                'AGENTS.md is not present yet. Existing files are detected automatically and collision backups are kept in .agentos-backups/. Tip: preview first via CLI `agent-os init --preview`.',
                'AGENTS.md henüz yok. Mevcut dosyalar otomatik algılanır ve çakışmalar .agentos-backups/ altına yedeklenir. İpucu: önce CLI `agent-os init --preview` ile önizleme yapabilirsiniz.'
            ),
            commandId: 'agent-os.initWorkspace'
        });
    } else if (surfaceProblems.length > 0) {
        nextActions.push({
            status: 'BLOCKED',
            title: T('Repair missing or invalid governance surfaces', 'Eksik veya geçersiz yönetişim yüzeylerini onar'),
            reason: T(
                `Structural gate found ${surfaceProblems.length} problem(s): ${surfaceProblems.slice(0, 3).join('; ')}. Repair or re-initialize before trusting adapter routing.`,
                `Yapısal kontrol ${surfaceProblems.length} sorun buldu: ${surfaceProblems.slice(0, 3).join('; ')}. Adaptör yönlendirmesine güvenmeden önce onarın veya yeniden kurun.`
            ),
            commandId: 'agent-os.verifyGovernance'
        });
    } else {
        if (!isLegacy && phase0Status !== 'PHASE0_COMPLETE') {
            nextActions.push({
                status: isTrusted ? 'SAFE_NOW' : 'BLOCKED',
                title: T('Complete the Phase-0 Interview', 'Phase-0 Görüşmesini Tamamla'),
                reason: isTrusted
                    ? T(
                        `Current Phase-0 state is ${phase0Status}. Interactive Phase-0 locks project platform, stack and scope before implementation.`,
                        `Mevcut Phase-0 durumu ${phase0Status}. Etkileşimli Phase-0 kodlama öncesinde platform, teknoloji ve kapsamı kilitler.`
                    )
                    : T(
                        'Workspace is not trusted. VS Code blocks running the local Phase-0 Python script until you trust this folder.',
                        'Çalışma alanı güvenilir (Trusted) değil. Bu klasöre güvenene kadar VS Code yerel Phase-0 Python betiğini çalıştırmaz.'
                    ),
                commandId: 'agent-os.startPhase0'
            });
        }
        if (isLegacy) {
            nextActions.push({
                status: 'SAFE_NOW',
                title: T('Review Legacy Quarantine & Tech Debt before new edits', 'Yeni düzenlemelerden önce Legacy Karantina ve Teknik Borç notunu incele'),
                reason: T(
                    'TECH_DEBT_AND_SECURITY.md marks existing code as quarantined. New work follows OS rules without forcing a greenfield rewrite.',
                    'TECH_DEBT_AND_SECURITY.md mevcut kodu karantinaya alır. Yeni işler eski kodu baştan yazmaya zorlamadan OS kurallarını uygular.'
                )
            });
        }
        if (hasBlockingFindings) {
            nextActions.push({
                status: 'ADVISORY_REVIEW',
                title: T('Inspect flagged plan findings before claiming closure', 'Kapanış iddia etmeden önce işaretlenen plan bulgularını incele'),
                reason: T(
                    `Detected ${allIssues.filter(i => i.severity !== 'INFO').length} warning/error finding(s). Advisory diagnostics never block user-authorized edits, but unresolved findings prevent honest DONE/PASS.`,
                    `${allIssues.filter(i => i.severity !== 'INFO').length} uyarı/hata bulgusu saptandı. Danışma teşhisleri kullanıcının yetkili düzenlemelerini engellemez, ancak çözülmemiş bulgular dürüst DONE/PASS vermeyi engeller.`
                )
            });
        }
        nextActions.push({
            status: 'SAFE_NOW',
            title: T('Take an IL-17 pre-phase snapshot, then start scoped work', 'Faz öncesi IL-17 snapshot al ve kapsamlı işe başla'),
            reason: T(
                'Use `agent-os snapshot create <sibling>` for recoverable byte backup, use Fast-Track for tiny well-scoped edits, and Closure Check before calling work done.',
                'Geri yüklenebilir bayt yedeği için `agent-os snapshot create <kardeş-dizin>`, küçük kapsamlı işler için Fast-Track, bitirmeden önce Closure Check kullanın.'
            ),
            commandId: 'agent-os.fastTrack'
        });
    }

    const planScanMs = Math.max(0, Date.now() - scanStart);
    return {
        status: overallStatus,
        locale,
        initialized,
        isLegacy,
        isTrusted,
        phase0Status,
        surfaceProblems,
        planFiles,
        backupRuns,
        nextActions,
        performance: {
            planScanMs,
            compileMs: null as number | null,
            testSuiteMs: null as number | null
        },
        executionAuthorized: false,
        independentQA: 'NOT_VERIFIED'
    };
}

function buildPlanHealthReport(rootPath: string, options: { locale?: PlanHealthLocale; isTrusted?: boolean } = {}) {
    const h = inspectPlanHealth(rootPath, options);
    const tr = h.locale === 'tr';
    const T = (enText: string, trText: string) => (tr ? trText : enText);

    const actionLines = h.nextActions.map((a, idx) => {
        const cmdLink = a.commandId ? ` ([${T('Run command', 'Komutu çalıştır')}](command:${a.commandId}))` : '';
        return `${idx + 1}. **[${a.status}] ${a.title}**${cmdLink}\n   - ${T('Why', 'Neden')}: ${a.reason}`;
    }).join('\n');

    const planSections = h.planFiles.length > 0 ? h.planFiles.map(pf => {
        const link = `[${pf.relativePath}](${fileUriFor(rootPath, pf.relativePath)})`;
        const riskText = pf.riskLevel ?? T('Unknown (not a v1 structured profile)', 'Bilinmiyor (v1 yapısal profili değil)');
        const gatesText = pf.gates.length > 0
            ? pf.gates.map(g => `  - \`${g.id}\`: applicability=\`${g.applicability}\`, status=\`${g.status}\`, decisions=${g.decisionCount}, evidence=${g.evidenceCount}`).join('\n')
            : `  - ${T('Gate applicability (REQUIRED vs N/A) is not machine-derivable without a v1 structured JSON plan.', 'Gate uygulanabilirliği (REQUIRED / N/A) v1 yapısal JSON planı olmadan makineyle türetilemez.')}`;
        const evText = pf.evidenceSummary.length > 0
            ? pf.evidenceSummary.map(e => `  - \`${e.id}\`: origin=\`${e.origin}\`, verdict=\`${e.verdict}\`, sourceSha=${e.sourceShaPresent ? 'present' : 'missing'}`).join('\n')
            : `  - ${T('No linked v1 evidence records.', 'Bağlı v1 kanıt kaydı yok.')}`;
        const issueText = pf.issues.length > 0
            ? pf.issues.slice(0, 20).map(iss => {
                const targetUri = fileUriFor(rootPath, iss.path, iss.line);
                const loc = iss.line ? `[line ${iss.line}](${targetUri})` : `[${iss.path}](${targetUri})`;
                return `  - [${iss.severity}] \`${iss.code}\` (${loc}): ${iss.detail}`;
            }).join('\n')
            : `  - ${T('No mechanical findings detected.', 'Mekanik bulgu saptanmadı.')}`;
        return `### ${link} (\`${pf.kind}\` — \`${pf.status}\`)
- ${T('Risk classification', 'Risk sınıflandırması')}: ${riskText}
- ${T('Tasks', 'Görevler')}: ${pf.tasksTotal} ${T('total', 'toplam')}, ${pf.tasksOpen} ${T('open', 'açık')}
- ${T('Applicable Gates vs N/A', 'Uygulanabilir Gate / N/A')}:
${gatesText}
- ${T('Evidence (Origin vs Verdict)', 'Kanıt (Köken / Karar)')}:
${evText}
- ${T('Findings', 'Bulgular')}:
${issueText}`;
    }).join('\n\n') : `- ${T('No plan files found under plans/ or AGENT_OS_PLAN_TEMPLATE.md.', 'plans/ altında veya AGENT_OS_PLAN_TEMPLATE.md içinde plan dosyası bulunamadı.')}`;

    const backupNote = h.backupRuns.length > 0
        ? T(`${h.backupRuns.length} collision backup run(s) under .agentos-backups/ (collision byte backup only; not full atomic workspace rollback).`, `.agentos-backups/ altında ${h.backupRuns.length} çakışma yedek çalıştırması var (yalnız çakışma bayt yedeğidir; tam atomik geri alma değildir).`)
        : T('No collision backup runs found.', 'Çakışma yedek çalıştırması bulunamadı.');

    return `# ${T('Agent OS Plan Health & Next Safe Action', 'Agent OS Plan Sağlığı ve Güvenli Sonraki Adım')}

> **${T('Advisory notice', 'Danışma notu')}:** ${T(
    'This read-only report explains workspace plan health and safe next steps. Advisory warnings NEVER deny user-authorized edits and NEVER grant execution permission or independent QA approval.',
    'Bu salt-okunur rapor çalışma alanı plan sağlığını ve güvenli sonraki adımları açıklar. Danışma uyarıları kullanıcının yetkili düzenlemelerini ASLA engellemez ve icra yetkisi veya bağımsız QA onayı vermez.'
)}

## ${T('Overview', 'Genel Bakış')}

- **${T('Diagnostic status', 'Teşhis durumu')}:** \`${h.status}\`
- **${T('Workspace mode', 'Çalışma alanı modu')}:** ${h.isLegacy ? 'Legacy / Brownfield' : 'Greenfield'}
- **${T('Workspace trust', 'Çalışma alanı güveni')}:** ${h.isTrusted ? T('Trusted', 'Güvenilir') : T('Restricted (untrusted)', 'Kısıtlı (güvenilmeyen)')}
- **${T('Phase-0 state', 'Phase-0 durumu')}:** \`${h.phase0Status}\`
- **${T('Collision backups', 'Çakışma yedekleri')}:** ${backupNote}

## ${T('Next Safe Actions (Why Safe / Blocked)', 'Güvenli Sonraki Adımlar (Neden Güvenli / Engelli)')}

${actionLines}

## ${T('Machine-Enforced vs Advisory Boundaries', 'Makine Denetimi ve Danışma Sınırları')}

| ${T('Check', 'Kontrol')} | ${T('Nature', 'Nitelik')} | ${T('What it guarantees', 'Neyi garanti eder')} |
|---|---|---|
| ${T('11 required surface types & links', '11 zorunlu yüzey türü ve bağlantılar')} | \`MACHINE_ENFORCED\` | ${T('Verifies regular files/dirs and rejects symlinks under root', 'Normal dosya/dizinleri doğrular ve kök altındaki sembolik bağlantıları reddeder')} |
| ${T('Bounded UTF-8 & strict JSON duplicate keys', 'Sınırlı UTF-8 ve katı JSON yinelenen anahtar')} | \`MACHINE_ENFORCED\` | ${T('Reads <= 1 MiB safely without executing Markdown/JSON', 'Markdown/JSON çalıştırmadan <= 1 MiB güvenle okur')} |
| ${T('Plan semantic completeness & test/QA truth', 'Plan anlamsal yeterliliği ve test/QA doğruluğu')} | \`ADVISORY_ONLY\` | ${T('Requires real test execution and non-executor independent QA', 'Gerçek test icrası ve yürütücü dışı bağımsız QA gerektirir')} |

## ${T('Measured Performance (No Inferred Zeros)', 'Ölçülen Performans (Tahmini Sıfır Yok)')}

- **${T('Workspace plan scan (measured)', 'Çalışma alanı plan taraması (ölçülen)')}:** ${h.performance.planScanMs} ms
- **${T('Build / test / runtime metrics', 'Derleme / test / çalışma zamanı metrikleri')}:** ${T('Not measured by read-only inspector (`null`; never inferred as 0)', 'Salt-okunur denetleyici tarafından ölçülmedi (`null`; asla 0 olarak varsayılmaz)')}

## ${T('Discovered Plans & Source Links', 'Bulunan Planlar ve Kaynak Bağlantıları')}

${planSections}
`;
}

async function copyChatCommand(commandText: string, label: string) {
    await vscode.env.clipboard.writeText(commandText);
    vscode.window.showInformationMessage(`${label} prompt copied. Paste it into your AI chat.`);
}

export function activate(context: vscode.ExtensionContext) {
    console.log('Universal Agent OS is now active!');

    // Status Bar Item (conditional on workspace state)
    const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);

    function updateStatusBar() {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders?.length) {
            statusBarItem.text = '$(shield) Agent OS: No Workspace';
            statusBarItem.tooltip = 'Open a folder to use Agent OS';
            statusBarItem.command = 'agent-os.initWorkspace';
            return;
        }
        const rootPath = workspaceFolders[0].uri.fsPath;
        const agentsProblem = inspectSurface(rootPath, 'AGENTS.md');
        if (agentsProblem !== 'MISSING') {
            const missing = verifyTargetWorkspace(rootPath);
            if (missing.length > 0) {
                statusBarItem.text = '$(shield) Agent OS: Incomplete';
                statusBarItem.tooltip = 'Missing, invalid or unavailable required surfaces. Click to view status.';
                statusBarItem.command = 'agent-os.showStatus';
            } else {
                statusBarItem.text = '$(shield) Agent OS: Active';
                statusBarItem.tooltip = 'Required surfaces structurally present; click to verify or run Plan Health from the Command Palette.';
                statusBarItem.command = 'agent-os.verifyGovernance';
            }
        } else {
            statusBarItem.text = '$(shield) Agent OS: Not Initialized';
            statusBarItem.tooltip = 'Initialize Agent OS in this workspace';
            statusBarItem.command = 'agent-os.initWorkspace';
        }
    }

    updateStatusBar();
    statusBarItem.show();
    context.subscriptions.push(statusBarItem);

    // Refresh when required surface names are created or deleted, not only AGENTS.md.
    const names = [...new Set([...TARGET_REQUIRED_FILES.map(name => path.basename(name)), 'continue.md', 'devam.md', '.agent', 'workflows'])];
    const agentsWatcher = vscode.workspace.createFileSystemWatcher(`**/{${names.join(',')}}`);
    agentsWatcher.onDidCreate(() => updateStatusBar());
    agentsWatcher.onDidDelete(() => updateStatusBar());
    context.subscriptions.push(agentsWatcher);

    // Unified Init Workspace (Cloud Fetch to Root)
    let initWorkspace = vscode.commands.registerCommand('agent-os.initWorkspace', async () => {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders?.length) {
            vscode.window.showErrorMessage('No workspace folder open. Please open a folder first.');
            return;
        }
        
        const rootPath = workspaceFolders[0].uri.fsPath;

        // Ask for locale
        const localeSelection = await vscode.window.showQuickPick(
            [{ label: 'English', id: 'en' }, { label: 'Turkish', id: 'tr' }],
            { placeHolder: 'Select your preferred Agent OS language pack' }
        );

        if (!localeSelection) {
            return; // User cancelled
        }
        const locale = localeSelection.id;

        let isLegacy: boolean;
        let workspaceSnapshot: ReturnType<typeof collectWorkspaceSnapshot> | undefined;
        try {
            isLegacy = isLegacyWorkspace(rootPath);
            if (isLegacy && !fs.lstatSync(path.join(rootPath, 'TECH_DEBT_AND_SECURITY.md'), { throwIfNoEntry: false })) {
                workspaceSnapshot = collectWorkspaceSnapshot(rootPath);
            }
        } catch (error) {
            const detail = error instanceof Error ? error.message : String(error);
            vscode.window.showErrorMessage(`Workspace inventory failed; no installation changes were made: ${detail}`);
            return;
        }

        vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: "Universal Agent OS",
            cancellable: false
        }, async (progress) => {
            return new Promise<void>((resolve, reject) => {
                progress.report({ message: "Downloading Universal Agent OS from GitHub..." });
                // Own a fresh temporary directory outside the user's workspace.
                // Keep the existing default-branch git clone --depth 1 behavior.
                const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agentos-'));
                const cleanup = () => {
                    try {
                        fs.rmSync(tempDir, { recursive: true, force: true });
                    } catch (cleanupError: any) {
                        vscode.window.showWarningMessage(`Could not remove Agent OS temporary directory: ${cleanupError.message}`);
                    }
                };
                execFile('git', ['clone', '--depth', '1', REPOSITORY_URL, tempDir], { cwd: rootPath }, (error) => {
                    if (error) {
                        const gitHelp = error.message.includes('not recognized') || error.message.includes('not found')
                            ? ' Git does not appear to be installed. Please install Git from https://git-scm.com and try again, or download the ZIP from https://github.com/zyganali-glitch/Universal-Agent-OS and extract it manually.'
                            : ' Please check your internet connection and try again, or download the ZIP from https://github.com/zyganali-glitch/Universal-Agent-OS and extract it manually.';
                        vscode.window.showErrorMessage(`Failed to fetch Agent OS: ${error.message}.${gitHelp}`);
                        cleanup();
                        reject(error);
                        return;
                    }
                    
                    try {
                        progress.report({ message: `Configuring workspace (${locale})...` });
                        let fullPayload = false;
                        const nextStepsPath = installAgentOSPayload(tempDir, rootPath, locale, isLegacy, workspaceSnapshot,
                            verified => { fullPayload = verified; });
                        updateStatusBar();

                        const legacyNote = isLegacy ? ' Existing project mode enabled; collisions were backed up.' : '';
                        vscode.window.showInformationMessage(
                            fullPayload ? `Universal Agent OS (${locale}) installed (required structure verified).${legacyNote}`
                                : `Reduced Agent OS (${locale}) payload copied; full installation not verified.${legacyNote}`,
                            'Start Phase-0',
                            'Verify'
                        ).then((action) => {
                            if (action === 'Start Phase-0') {
                                vscode.commands.executeCommand('agent-os.startPhase0');
                            }
                            if (action === 'Verify') {
                                vscode.commands.executeCommand('agent-os.verifyGovernance');
                            }
                        });
                        if (fs.lstatSync(nextStepsPath, { throwIfNoEntry: false })?.isFile()) {
                            openMarkdownFile(nextStepsPath);
                        }
                        resolve();
                    } catch (e: any) {
                        vscode.window.showErrorMessage(`Error configuring workspace: ${e.message}`);
                        reject(e);
                    } finally {
                        cleanup();
                    }
                });
            });
        });
    });

    let fastTrack = vscode.commands.registerCommand('agent-os.fastTrack', async () => {
        await copyChatCommand(CHAT_COMMANDS.fastTrack, 'Fast-Track');
    });

    let showStatus = vscode.commands.registerCommand('agent-os.showStatus', async () => {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders?.length) {
            vscode.window.showErrorMessage('No workspace folder found.');
            return;
        }

        const cwd = workspaceFolders[0].uri.fsPath;
        // An untitled report never overwrites a user-owned file or follows a status-file link.
        const document = await vscode.workspace.openTextDocument({ language: 'markdown', content: buildStatusReport(cwd) });
        await vscode.window.showTextDocument(document, { preview: false });
    });

    let planHealth = vscode.commands.registerCommand('agent-os.planHealth', async () => {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders?.length) {
            vscode.window.showErrorMessage('No workspace folder found.');
            return;
        }

        const cwd = workspaceFolders[0].uri.fsPath;
        const document = await vscode.workspace.openTextDocument({
            language: 'markdown',
            content: buildPlanHealthReport(cwd, { isTrusted: vscode.workspace.isTrusted })
        });
        await vscode.window.showTextDocument(document, { preview: false });
    });

    let closureCheck = vscode.commands.registerCommand('agent-os.closureCheck', async () => {
        await copyChatCommand(CHAT_COMMANDS.closureCheck, 'Closure Check');
    });

    let startInterview = vscode.commands.registerCommand('agent-os.startPhase0', async () => {
        const folder = vscode.workspace.workspaceFolders?.[0];
        if (!folder) {
            vscode.window.showErrorMessage('No workspace folder found.');
            return;
        }
        if (!vscode.workspace.isTrusted) {
            vscode.window.showWarningMessage('Phase-0 runs a workspace Python script and requires a trusted workspace.');
            return;
        }
        const rootPath = folder.uri.fsPath;
        const relativeScript = 'examples/phase0-interview/phase0_interview.py';
        const problem = inspectSurface(rootPath, relativeScript);
        if (problem === 'MISSING') {
            const action = await vscode.window.showWarningMessage(
                'Phase-0 Interview script not found. Initialize Agent OS in this workspace?',
                'Initialize Workspace', 'Cancel'
            );
            if (action === 'Initialize Workspace') {
                vscode.commands.executeCommand('agent-os.initWorkspace');
            }
            return;
        }
        if (problem) {
            vscode.window.showErrorMessage(`Cannot start Phase-0: ${relativeScript}: ${problem}`);
            return;
        }

        try {
            // The reference script stores its state relative to the workspace.
            // Reject existing linked/type-conflicting targets before launching it.
            const stateDir = path.join(rootPath, 'run_artifacts');
            assertDestination(rootPath, stateDir, true);
            assertDestination(rootPath, path.join(stateDir, 'phase0_contract.json'), false);

            // Keep python as the first choice. Probe only interpreter availability,
            // never retry a state-changing interview command with another interpreter.
            const candidates = [{ command: 'python', prefix: [] as string[] },
                { command: 'python3', prefix: [] as string[] }];
            if (process.platform === 'win32') candidates.push({ command: 'py', prefix: ['-3'] });
            let selected: typeof candidates[number] | undefined;
            for (const candidate of candidates) {
                const available = await new Promise<boolean>(resolve => {
                    execFile(candidate.command, [...candidate.prefix, '--version'],
                        { cwd: rootPath, timeout: 5000, windowsHide: true }, (error, stdout, stderr) => {
                            resolve(!error && /^Python 3\./m.test(`${stdout}\n${stderr}`));
                        });
                });
                if (available) {
                    selected = candidate;
                    break;
                }
            }
            if (!selected) {
                vscode.window.showErrorMessage('Python 3 is unavailable. Install Python 3 or make python, python3 (or py -3 on Windows) available to VS Code. No interview task was started.');
                return;
            }
            // Recheck after the asynchronous interpreter probe. This is not a
            // guarantee against concurrent filesystem changes during execution.
            if (!vscode.workspace.isTrusted || vscode.workspace.workspaceFolders?.[0]?.uri.fsPath !== rootPath) {
                throw new Error('Workspace selection or trust changed during preflight.');
            }
            if (inspectSurface(rootPath, relativeScript)) throw new Error('Phase-0 script changed or became unavailable during preflight.');
            assertDestination(rootPath, stateDir, true);
            assertDestination(rootPath, path.join(stateDir, 'phase0_contract.json'), false);

            // Use the folder-scoped process task with fixed relative arguments.
            // Never place a workspace path in shell text or a task argument that
            // could be interpreted as a VS Code variable expression.
            const execution = new vscode.ProcessExecution(selected.command,
                [...selected.prefix, relativeScript, 'start'], { cwd: '${workspaceFolder}' });
            const task = new vscode.Task({ type: 'agent-os-phase0' }, folder, 'Phase-0 Interview', 'Agent OS', execution, []);
            task.presentationOptions = { reveal: vscode.TaskRevealKind.Always, focus: true,
                panel: vscode.TaskPanelKind.Dedicated, close: false };
            await vscode.tasks.executeTask(task);
        } catch (error) {
            const detail = error instanceof Error ? error.message : String(error);
            vscode.window.showErrorMessage(`Cannot start Phase-0: ${detail}`);
        }
    });

    let verifyGate = vscode.commands.registerCommand('agent-os.verifyGovernance', () => {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders?.length) {
            vscode.window.showErrorMessage('No workspace folder found.');
            return;
        }
        const cwd = workspaceFolders[0].uri.fsPath;
        const missing = verifyTargetWorkspace(cwd);
        if (missing.length > 0) {
            vscode.window.showErrorMessage(`Agent OS structural check failed: ${missing.join(', ')}`);
            return;
        }

        vscode.window.showInformationMessage('Agent OS structural check passed. Required surfaces are present; this is not Phase-0, plan completeness or independent QA.');
    });

    const collection = vscode.languages.createDiagnosticCollection('agentOS');
    
    vscode.workspace.onDidSaveTextDocument(document => {
        if (document.languageId === 'Log' || document.fileName.endsWith('.md')) {
            return;
        }

        const config = vscode.workspace.getConfiguration('agentOS');
        const limit = config.get<number>('antiMonolithLimit', 400);

        const diagnostics: vscode.Diagnostic[] = [];

        if (document.lineCount > limit) {
            const range = new vscode.Range(0, 0, 0, 100);
            const diagnostic = new vscode.Diagnostic(
                range,
                `[Agent OS IL-06] Anti-Monolith Violation: File exceeds ${limit} lines. Consider spawning a new module.`,
                vscode.DiagnosticSeverity.Warning
            );
            diagnostics.push(diagnostic);
        }

        const text = document.getText();
        if (text.includes('// TODO:') || text.includes('// FIXME:')) {
             const firstTodo = text.indexOf('// TODO:') !== -1 ? text.indexOf('// TODO:') : text.indexOf('// FIXME:');
             const position = document.positionAt(firstTodo);
             const range = new vscode.Range(position, position);
             
             const diagnostic = new vscode.Diagnostic(
                range,
                `[Agent OS] Zero-Zombie-Code Policy: Make sure this TODO is tracked in the Task Ledger.`,
                vscode.DiagnosticSeverity.Information
            );
            diagnostics.push(diagnostic);
        }

        collection.set(document.uri, diagnostics);
    });

    context.subscriptions.push(startInterview, verifyGate, fastTrack, showStatus, planHealth, closureCheck, collection, initWorkspace);
}

export function deactivate() {}
