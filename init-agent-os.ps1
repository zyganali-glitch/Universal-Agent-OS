# ==============================================================================
# Universal Agent OS - Zero-Leak Installer (PowerShell)
# ==============================================================================
# Installs the runtime Agent OS governance payload into a target project.
# Usage: ./init-agent-os.ps1 -TargetDir <your-project-path> [-Locale en|tr] [-Legacy] [-Preview]
# ==============================================================================

[CmdletBinding()]
param(
    [Parameter(Mandatory = $true, HelpMessage = "Target project directory path")]
    [string]$TargetDir,

    [Parameter(Mandatory = $false, HelpMessage = "Locale pack to install (en or tr)")]
    [ValidateSet("en", "tr")]
    [string]$Locale = "en",

    [Parameter(Mandatory = $false)]
    [switch]$Legacy,

    [Parameter(Mandatory = $false)]
    [switch]$Preview
)

$ErrorActionPreference = "Stop"

$SourceDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$CleanFolderIgnores = @(".git", ".vscode", ".idea", ".DS_Store", "Thumbs.db", "node_modules", ".agentos-temp", ".agentos-backups")
$SharedDirectories = @(".agent", ".github", ".gitlab", "agents", "docs", "examples", "mcp-server", "skills")
$SharedFiles = @(
    "CHANGELOG.md",
    "LICENSE",
    "LICENSING.md",
    "VERSION",
    "VERSIONING.md",
    "agent_memory.json",
    "requirements-dev.txt",
    "sweep.yaml",
    "walkthrough.md"
)

$RequiredLocaleFiles = @(
    "AGENTS.md", "AGENT_OS_RULES.md", "AGENT_OS_PLAN_TEMPLATE.md",
    "AGENT_MEMORY_AND_LESSONS.md", "AGENT_ARCHITECTURE_AND_PATTERNS.md",
    "AGENT_ENVIRONMENT_AND_API.md", "AGENT_USER_PREFERENCES.md", "README.md",
    "CLAUDE.md", "GEMINI.md", "AIDER.md", ".agentrules", ".aider.conf.yml",
    ".clinerules", ".cursorrules", ".devinrules", ".openhands_instructions",
    ".roorules", ".windsurfrules", ".codex/AGENTS.md",
    ".cursor/rules/global-governance.mdc", ".github/copilot-instructions.md",
    ".github/instructions/global-agent.instructions.md",
    ".agent/rules/global-governance.md", ".agent/skills/global-governance/SKILL.md",
    ".agent/workflows/session-bootstrap.md"
)
$RequiredSharedFiles = @(
    "CHANGELOG.md", "LICENSE", "LICENSING.md", "VERSION", "VERSIONING.md",
    "agent_memory.json", "requirements-dev.txt", "sweep.yaml", "walkthrough.md",
    "docs/ARCHITECTURE.md", "docs/INSTALLATION_MANIFEST.md",
    "docs/REAL_WORLD_SCENARIOS.md", "docs/GOVERNANCE_PROFILES.md",
    "docs/BROWNFIELD_ADOPTION_PLAYBOOK.md", "docs/EVIDENCE_MANIFEST_TEMPLATE.md",
    "examples/phase0-interview/phase0_interview.py",
    "skills/agent-os-memory/SKILL.md", "mcp-server/index.js", "mcp-server/package.json",
    ".github/workflows/agent-os-enforcer.yml", ".github/workflows/agent-compliance-check.yml",
    ".gitlab/duo/agent-os-flow.yaml", "agents/universal-agent-os.yml"
)
$ReservedLocaleRoots = @(
    "plans", ".git", "node_modules", "extensions", "tests", "mcp-server", ".agentos-backups",
    "next_steps.md", "tech_debt_and_security.md", "agent_os_readme.md",
    "license", "licensing.md", "agent_os_license", "agent_os_licensing.md"
)
$script:FullPayload = $false
$script:CopiedBootstraps = @()

function Get-AgentOsEntry {
    param([string]$Path)

    $entry = Get-Item -LiteralPath $Path -Force -ErrorAction SilentlyContinue
    if ($entry) { return $entry }
    $parent = Split-Path -Parent $Path
    $leaf = Split-Path -Leaf $Path
    if ([string]::IsNullOrWhiteSpace($parent) -or [string]::IsNullOrWhiteSpace($leaf)) { return $null }
    return (Get-ChildItem -LiteralPath $parent -Force -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -eq $leaf } | Select-Object -First 1)
}

function Test-AgentOsSurface {
    param(
        [string]$RootPath,
        [string]$RelativePath,
        [ValidateSet("file", "directory")]
        [string]$Kind = "file"
    )

    $parts = $RelativePath -split '[\\/]'
    $current = $RootPath
    for ($i = 0; $i -lt $parts.Length; $i++) {
        $current = Join-Path $current $parts[$i]
        $entry = Get-AgentOsEntry -Path $current
        if (-not $entry) { return "MISSING" }
        $expectedDir = ($i -lt ($parts.Length - 1)) -or ($Kind -eq "directory")
        if ($entry.Attributes -band [System.IO.FileAttributes]::ReparsePoint) {
            return "INVALID (reparse point: $($parts[0..$i] -join '/'))"
        }
        if ($expectedDir -and -not $entry.PSIsContainer) {
            return "INVALID (expected directory: $($parts[0..$i] -join '/'))"
        }
        if (-not $expectedDir -and ($entry.PSIsContainer -or -not ($entry -is [System.IO.FileInfo]))) {
            return "INVALID (expected file: $($parts[0..$i] -join '/'))"
        }
    }
    return $null
}

function Test-AgentOsWithinPath {
    param([string]$Parent, [string]$Child)

    $p = [System.IO.Path]::GetFullPath($Parent).TrimEnd([System.IO.Path]::DirectorySeparatorChar, [System.IO.Path]::AltDirectorySeparatorChar)
    $c = [System.IO.Path]::GetFullPath($Child).TrimEnd([System.IO.Path]::DirectorySeparatorChar, [System.IO.Path]::AltDirectorySeparatorChar)
    if ($p.Equals($c, [System.StringComparison]::OrdinalIgnoreCase)) { return $true }
    $prefix = $p + [System.IO.Path]::DirectorySeparatorChar
    return $c.StartsWith($prefix, [System.StringComparison]::OrdinalIgnoreCase)
}

function Test-AgentOsPayloadMapping {
    param([string]$Source, [string]$Target, [string]$LocaleName)

    $targetRoot = [System.IO.Path]::GetPathRoot($Target).TrimEnd([System.IO.Path]::DirectorySeparatorChar, [System.IO.Path]::AltDirectorySeparatorChar)
    $targetTrim = $Target.TrimEnd([System.IO.Path]::DirectorySeparatorChar, [System.IO.Path]::AltDirectorySeparatorChar)
    if ($targetTrim.Equals($targetRoot, [System.StringComparison]::OrdinalIgnoreCase) -or (Test-AgentOsWithinPath -Parent $Source -Child $Target)) {
        throw "Target overlaps installer source or filesystem root: $Target"
    }

    $localeDir = Join-Path $Source $LocaleName
    $localeProb = Test-AgentOsSurface -RootPath $Source -RelativePath $LocaleName -Kind "directory"
    if ($localeProb) { throw "Source locale directory invalid or missing: $localeDir ($localeProb)" }
    $agentsProb = Test-AgentOsSurface -RootPath $Source -RelativePath "$LocaleName/AGENTS.md" -Kind "file"
    if ($agentsProb) { throw "Source locale requires an ordinary AGENTS.md: $localeDir ($agentsProb)" }

    $mapped = @{}
    function Walk-Payload {
        param([string]$EntryPath, [string]$RelPath, [bool]$Localized, [string]$ExpectedKind = "")

        $entry = Get-AgentOsEntry -Path $EntryPath
        if (-not $entry) { return }
        if ($entry.Attributes -band [System.IO.FileAttributes]::ReparsePoint) {
            throw "Unsafe payload entry (reparse point): $EntryPath"
        }
        $actual = if ($entry.PSIsContainer) { "directory" } elseif ($entry -is [System.IO.FileInfo]) { "file" } else { throw "Unsafe payload entry: $EntryPath" }
        if ($ExpectedKind -and $actual -ne $ExpectedKind) {
            throw "Unexpected payload root type: $EntryPath (expected $ExpectedKind)"
        }
        if ($RelPath) {
            $norm = $RelPath.Replace("\", "/")
            if (Test-AgentOsWithinPath -Parent (Join-Path $Target $RelPath) -Child $Source) {
                throw "Destination overlaps installer source: $norm"
            }
            if ($Localized) {
                $top = ($norm -split '/')[0].ToLowerInvariant()
                if ($ReservedLocaleRoots -contains $top) {
                    throw "Reserved locale payload entry: $norm"
                }
            }
            if ($mapped.ContainsKey($norm) -and $mapped[$norm] -ne $actual) {
                throw "Shared/locale payload type conflict: $norm"
            }
            $mapped[$norm] = $actual
        }
        if ($actual -eq "directory") {
            if (-not $Localized -and $RelPath -ceq "mcp-server") {
                foreach ($name in @("index.js", "package.json")) {
                    Walk-Payload -EntryPath (Join-Path $EntryPath $name) -RelPath "$RelPath/$name" -Localized $false -ExpectedKind "file"
                }
                return
            }
            foreach ($child in (Get-ChildItem -LiteralPath $EntryPath -Force)) {
                $childRel = if ($RelPath) { "$RelPath/$($child.Name)" } else { $child.Name }
                Walk-Payload -EntryPath $child.FullName -RelPath $childRel -Localized $Localized
            }
        }
    }

    foreach ($folder in $SharedDirectories) {
        Walk-Payload -EntryPath (Join-Path $Source $folder) -RelPath $folder -Localized $false -ExpectedKind "directory"
    }
    foreach ($file in $SharedFiles) {
        Walk-Payload -EntryPath (Join-Path $Source $file) -RelPath $file -Localized $false -ExpectedKind "file"
    }
    Walk-Payload -EntryPath $localeDir -RelPath "" -Localized $true
}

function Test-AgentOsRuntimeSourceContract {
    param([string]$Source, [string]$LocaleName)

    $workflow = if ($LocaleName -eq "tr") { ".agent/workflows/devam.md" } else { ".agent/workflows/continue.md" }
    $strict = $false
    foreach ($marker in @("package.json", "cli", ".git")) {
        if (Get-AgentOsEntry -Path (Join-Path $Source $marker)) { $strict = $true; break }
    }

    $required = @()
    foreach ($f in $RequiredLocaleFiles) { $required += ,@("$LocaleName/$f", "file") }
    $required += ,@("$LocaleName/$workflow", "file")
    foreach ($d in $SharedDirectories) { $required += ,@($d, "directory") }
    foreach ($f in $RequiredSharedFiles) { $required += ,@($f, "file") }
    $required += ,@("init-agent-os.ps1", "file")

    $problems = @()
    foreach ($item in $required) {
        $prob = Test-AgentOsSurface -RootPath $Source -RelativePath $item[0] -Kind $item[1]
        if ($prob) { $problems += [pscustomobject]@{ Name = $item[0]; Problem = $prob } }
    }

    if (($problems | Where-Object { $_.Problem -ne "MISSING" }) -or ($strict -and $problems.Count -gt 0)) {
        $summary = ($problems | ForEach-Object { "$($_.Name): $($_.Problem)" }) -join "; "
        throw "Incomplete or invalid source payload; no payload or collision backup was written: $summary"
    }

    $script:FullPayload = ($problems.Count -eq 0)
    $bootstraps = @()
    if ($script:FullPayload) {
        $bootstraps += "init-agent-os.ps1"
        $shProb = Test-AgentOsSurface -RootPath $Source -RelativePath "init-agent-os.sh" -Kind "file"
        if ($null -eq $shProb) { $bootstraps += "init-agent-os.sh" }
        elseif ($shProb -ne "MISSING") { throw "Invalid optional bootstrap script init-agent-os.sh: $shProb" }
    }
    $script:CopiedBootstraps = $bootstraps
}

function Test-LegacyTarget {
    param([string]$Path)

    # Enumerate strictly; unreadable directories must fail closed rather than look greenfield.
    $entries = Get-ChildItem -LiteralPath $Path -Force
    foreach ($entry in $entries) {
        if ($CleanFolderIgnores -notcontains $entry.Name) {
            return $true
        }
    }
    return $false
}

function Get-AgentOsWorkspaceSnapshot {
    param([string]$Path)

    $rootEntries = Get-ChildItem -LiteralPath $Path -Force | Where-Object { $CleanFolderIgnores -notcontains $_.Name }
    $topLevelNames = @($rootEntries | ForEach-Object { $_.Name } | Sort-Object)
    $markers = @(
        "package.json", "pyproject.toml", "requirements.txt", "Cargo.toml",
        "go.mod", "pom.xml", "build.gradle", "composer.json", "Gemfile",
        "src", "app", "pages", "public", "README.md"
    ) | Where-Object { Get-AgentOsEntry -Path (Join-Path $Path $_) }

    $fileCount = 0
    $directoryCount = 0
    $otherCount = 0
    $truncated = $false
    $visitLimit = 2000
    $pending = New-Object System.Collections.Generic.Stack[string]
    $currentEntries = $rootEntries

    while ($true) {
        foreach ($entry in $currentEntries) {
            if (($fileCount + $directoryCount + $otherCount) -ge $visitLimit) {
                $truncated = $true
                break
            }
            if ($entry.Attributes -band [System.IO.FileAttributes]::ReparsePoint) {
                $otherCount++
            } elseif ($entry.PSIsContainer) {
                $directoryCount++
                $pending.Push($entry.FullName)
            } elseif ($entry -is [System.IO.FileInfo]) {
                $fileCount++
            } else {
                $otherCount++
            }
        }
        if ($truncated -or $pending.Count -eq 0) { break }
        $nextDir = $pending.Pop()
        $currentEntries = Get-ChildItem -LiteralPath $nextDir -Force | Where-Object { $CleanFolderIgnores -notcontains $_.Name }
    }

    return [pscustomobject]@{
        Entries = $topLevelNames
        Markers = @($markers)
        FileCount = $fileCount
        DirectoryCount = $directoryCount
        OtherCount = $otherCount
        Truncated = $truncated
    }
}

function Format-AgentOsWorkspaceSnapshot {
    param($Snapshot)

    $escapeMd = {
        param([string]$Name)
        $json = ConvertTo-Json -InputObject $Name -Compress
        return ($json -replace '([\\`*_{}\[\]()<>!#|])', '\$1')
    }
    $topLevel = if ($Snapshot.Entries.Count -gt 0) {
        ($Snapshot.Entries | Select-Object -First 30 | ForEach-Object { "- $(& $escapeMd $_)" }) -join "`n"
    } else {
        "- No existing project files detected."
    }

    $markers = if ($Snapshot.Markers.Count -gt 0) {
        ($Snapshot.Markers | ForEach-Object { "- $_" }) -join "`n"
    } else {
        "- No common project markers detected."
    }

    $truncLine = if ($Snapshot.Truncated) { "`n- Scan note: inventory capped at 2,000 entries; counts are partial." } else { "" }
    $dispLine = if ($Snapshot.Entries.Count -gt 30) { "`n- Display note: showing the first 30 top-level names." } else { "" }

    return @"
## Existing Project Snapshot
- Inventory only; not a recoverable workspace backup.
- Existing top-level entries: $($Snapshot.Entries.Count)
- Regular files scanned: $($Snapshot.FileCount)
- Directories scanned: $($Snapshot.DirectoryCount)
- Other entries scanned (including reparse points): $($Snapshot.OtherCount)$truncLine$dispLine

### Top-Level Entries
$topLevel

### Detected Project Markers
$markers
"@
}

function New-AgentOsFileIfMissing {
    param([string]$Path, [string]$Content)

    if (Get-AgentOsEntry -Path $Path) { return }
    $parent = Split-Path -Parent $Path
    $stageDir = Join-Path $parent (".agentos-stage-" + [Guid]::NewGuid().ToString("N"))
    New-Item -Path $stageDir -ItemType Directory | Out-Null
    $staged = Join-Path $stageDir "payload"
    try {
        $encoding = New-Object System.Text.UTF8Encoding($false)
        $bytes = $encoding.GetBytes($Content + [System.Environment]::NewLine)
        [System.IO.File]::WriteAllBytes($staged, $bytes)
        if (-not (Get-AgentOsEntry -Path $Path)) {
            try {
                [System.IO.File]::Move($staged, $Path)
            } catch [System.IO.IOException] {
                if (-not (Get-AgentOsEntry -Path $Path)) { throw }
            }
        }
    } finally {
        if (Test-Path -LiteralPath $stageDir) {
            Remove-Item -LiteralPath $stageDir -Recurse -Force -ErrorAction SilentlyContinue
        }
    }
}

function New-AgentOsNextSteps {
    param(
        [string]$RootPath,
        [string]$Locale,
        [bool]$IsLegacy
    )

    $nextStepsPath = Join-Path $RootPath "NEXT_STEPS.md"
    if (Get-AgentOsEntry -Path $nextStepsPath) { return }

    if ($Locale -eq "tr") {
        $installLine = if ($script:FullPayload) {
            "Universal Agent OS zorunlu kurulum yapisi bu klasorde dogrulandi."
        } else {
            "Azaltilmis Agent OS payload kopyalandi; tam kurulum dogrulanmadi."
        }
        $modeLine = if ($IsLegacy) {
            "Bu klasorde mevcut dosyalar bulundugu icin Legacy/Brownfield mod aktif."
        } else {
            "Bu klasor temiz kurulum olarak algilandi."
        }
        $content = @"
# Agent OS Next Steps

$installLine

## 1. Ajanla basla

AI asistanina sunu yaz:

``````text
Bir fikrim var. Bunu bir projeye donusturmeme yardim et.
``````

## 2. Kurulum tipini bil

- $modeLine
- Ajan once Phase-0 gorusmesi yapmali.
- Kod yazmadan once plan ve kanit disiplinini kurmali.

## 3. Hizli komutlar

- Fast-Track: kucuk ve net islerde daha hafif surec
- Status / Plan Health: Agent OS dosyalarinin kurulu olup olmadigini ve plan sagligini kontrol
- Closure Check: "bitti" demeden once kanit ve gate kontrolu

VS Code komut paletinde "Agent OS:" yazarak bu komutlara ulasabilirsin.
"@
    } else {
        $installLine = if ($script:FullPayload) {
            "Universal Agent OS required installation structure has been verified in this workspace."
        } else {
            "Reduced Agent OS payload copied; full installation has not been verified."
        }
        $modeLine = if ($IsLegacy) {
            "Existing files were detected, so Legacy/Brownfield mode is active."
        } else {
            "This folder was treated as a clean greenfield install."
        }
        $content = @"
# Agent OS Next Steps

$installLine

## 1. Start with your agent

Send this to your AI assistant:

``````text
I have an idea. Help me turn it into a project.
``````

## 2. Know the install mode

- $modeLine
- The agent should run Phase-0 first.
- The agent should create or update plans before implementation.
- Completion claims should include evidence and gate status.

## 3. Helpful commands

- Fast-Track: lighter process for tiny, well-scoped changes
- Status / Plan Health: check whether Agent OS files are present and inspect plan health
- Closure Check: evidence checklist before calling work done

Open the VS Code Command Palette and type "Agent OS:" to use these commands when the extension is installed.
"@
    }

    New-AgentOsFileIfMissing -Path $nextStepsPath -Content $content
}

function Get-AgentOsRelativePath {
    param([string]$RootPath, [string]$Destination)

    $rootFull = [System.IO.Path]::GetFullPath($RootPath).TrimEnd([System.IO.Path]::DirectorySeparatorChar, [System.IO.Path]::AltDirectorySeparatorChar)
    $destFull = [System.IO.Path]::GetFullPath($Destination)
    $rootPrefix = $rootFull + [System.IO.Path]::DirectorySeparatorChar

    if ($destFull.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
        return $destFull.Substring($rootPrefix.Length)
    }
    return Split-Path -Leaf $Destination
}

function Get-AgentOsDestination {
    param([string]$RootPath, [string]$Destination, [bool]$IsLegacy)

    if (-not $IsLegacy -or -not (Get-AgentOsEntry -Path $Destination)) {
        return $Destination
    }

    $relative = (Get-AgentOsRelativePath -RootPath $RootPath -Destination $Destination).Replace("\", "/")
    if ($relative -eq "README.md") {
        return (Join-Path $RootPath "AGENT_OS_README.md")
    }
    return $Destination
}

function Assert-AgentOsDestination {
    param([string]$RootPath, [string]$Destination, [bool]$Directory)

    $root = [System.IO.Path]::GetFullPath($RootPath).TrimEnd([System.IO.Path]::DirectorySeparatorChar, [System.IO.Path]::AltDirectorySeparatorChar)
    $prefix = $root + [System.IO.Path]::DirectorySeparatorChar
    $probe = [System.IO.Path]::GetFullPath($Destination)
    while (-not $probe.TrimEnd([System.IO.Path]::DirectorySeparatorChar, [System.IO.Path]::AltDirectorySeparatorChar).Equals($root, [System.StringComparison]::OrdinalIgnoreCase)) {
        if (-not $probe.StartsWith($prefix, [System.StringComparison]::OrdinalIgnoreCase)) {
            throw "Destination escapes workspace: $probe"
        }
        $entry = Get-AgentOsEntry -Path $probe
        if ($entry -and (($entry.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -or ($Directory -and -not $entry.PSIsContainer) -or (-not $Directory -and ($entry.PSIsContainer -or -not ($entry -is [System.IO.FileInfo]))))) {
            throw "Unsafe destination or type conflict: $probe"
        }
        if ($entry -and -not $Directory -and $entry.LinkType -eq "HardLink") {
            throw "Destination has multiple hard links: $probe"
        }
        $probe = [System.IO.Path]::GetDirectoryName($probe)
        $Directory = $true
    }
}

# Stage file copy beside destination before replacing; failed writes never truncate existing files.
function Test-AgentOsNoticeBytes {
    param([string]$Source, [string]$Destination)
    return ((Get-FileHash -LiteralPath $Source -Algorithm SHA256).Hash -eq (Get-FileHash -LiteralPath $Destination -Algorithm SHA256).Hash)
}

function Get-AgentOsLicenseDestination {
    param([string]$RootPath, [string]$Source, [string]$Destination, [bool]$IsLegacy)
    $relative = (Get-AgentOsRelativePath -RootPath $RootPath -Destination $Destination).Replace("\", "/")
    $alternate = if ($relative -eq "LICENSE") { "AGENT_OS_LICENSE" } else { "AGENT_OS_LICENSING.md" }
    Assert-AgentOsDestination -RootPath $RootPath -Destination $Destination -Directory $false
    $existing = Get-AgentOsEntry -Path $Destination
    if ($existing -and (Test-AgentOsNoticeBytes -Source $Source -Destination $Destination)) { return $Destination }
    if ($existing -or $IsLegacy) { $Destination = Join-Path $RootPath $alternate }
    Assert-AgentOsDestination -RootPath $RootPath -Destination $Destination -Directory $false
    if ((Get-AgentOsEntry -Path $Destination) -and -not (Test-AgentOsNoticeBytes -Source $Source -Destination $Destination)) {
        throw "Product license destination contains different bytes: $Destination"
    }
    return $Destination
}

function Copy-AgentOsFileStaged {
    param([string]$RootPath, [string]$Source, [string]$Destination, [bool]$Backup = $false, [bool]$NoReplace = $false)

    Assert-AgentOsDestination -RootPath $RootPath -Destination $Destination -Directory $false
    $existing = Get-AgentOsEntry -Path $Destination
    if ($Backup -and $existing) { throw "Backup already exists: $Destination" }
    if ($NoReplace -and $existing) { throw "Product license destination already exists: $Destination" }
    if ($existing -and ($existing.Attributes -band [System.IO.FileAttributes]::ReadOnly)) {
        throw "Destination is read-only: $Destination"
    }

    $parent = Split-Path -Parent $Destination
    $stageDir = Join-Path $parent (".agentos-stage-" + [Guid]::NewGuid().ToString("N"))
    New-Item -Path $stageDir -ItemType Directory | Out-Null
    $staged = Join-Path $stageDir "payload"
    try {
        [System.IO.File]::Copy($Source, $staged, $false)
        Assert-AgentOsDestination -RootPath $RootPath -Destination $Destination -Directory $false
        if ($Backup -and (Get-AgentOsEntry -Path $Destination)) {
            throw "Backup already exists: $Destination"
        }
        if ($existing) {
            $replaceBak = Join-Path $stageDir "replaced"
            [System.IO.File]::Replace($staged, $Destination, $replaceBak)
        } else {
            [System.IO.File]::Move($staged, $Destination)
        }
    } finally {
        if (Test-Path -LiteralPath $stageDir) {
            Remove-Item -LiteralPath $stageDir -Recurse -Force -ErrorAction SilentlyContinue
        }
    }
}

function Backup-AgentOsCollision {
    param([string]$RootPath, [string]$Destination, [string]$BackupRoot)

    if ([string]::IsNullOrWhiteSpace($BackupRoot)) { return }
    $existing = Get-AgentOsEntry -Path $Destination
    if (-not $existing -or $existing.PSIsContainer) { return }

    $relative = Get-AgentOsRelativePath -RootPath $RootPath -Destination $Destination
    $backupPath = Join-Path $BackupRoot $relative
    $backupDir = Split-Path -Parent $backupPath
    if (-not (Test-Path -LiteralPath $backupDir)) {
        New-Item -Path $backupDir -ItemType Directory -Force | Out-Null
    }
    # Keep the first pre-install bytes, never an intermediate shared payload.
    if (-not (Get-AgentOsEntry -Path $backupPath)) {
        Copy-AgentOsFileStaged -RootPath $RootPath -Source $Destination -Destination $backupPath -Backup $true
    }
}

function Copy-AgentOsItem {
    param(
        [string]$Source,
        [string]$Destination,
        [string]$RootPath,
        [bool]$IsLegacy,
        [string]$BackupRoot,
        [string]$PreferredLocaleDir,
        [bool]$Preflight = $false
    )

    $sourceEntry = Get-AgentOsEntry -Path $Source
    if (-not $sourceEntry) { return }
    if (($sourceEntry.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -or (-not $sourceEntry.PSIsContainer -and -not ($sourceEntry -is [System.IO.FileInfo]))) {
        throw "Unsafe payload entry: $Source"
    }

    if ($sourceEntry.PSIsContainer) {
        Assert-AgentOsDestination -RootPath $RootPath -Destination $Destination -Directory $true
        if (-not $Preflight -and -not (Test-Path -LiteralPath $Destination)) {
            New-Item -Path $Destination -ItemType Directory -Force | Out-Null
        }

        $children = if ((Get-AgentOsRelativePath -RootPath $RootPath -Destination $Destination).Replace("\", "/") -ceq "mcp-server") {
            foreach ($name in @("index.js", "package.json")) {
                $child = Get-AgentOsEntry -Path (Join-Path $Source $name)
                if ($child) {
                    if ($child.PSIsContainer) { throw "Unexpected MCP runtime file type: $($child.FullName)" }
                    $child
                }
            }
        } else { Get-ChildItem -LiteralPath $Source -Force }
        $children | ForEach-Object {
            Copy-AgentOsItem `
                -Source $_.FullName `
                -Destination (Join-Path $Destination $_.Name) `
                -RootPath $RootPath `
                -IsLegacy $IsLegacy `
                -BackupRoot $BackupRoot `
                -PreferredLocaleDir $PreferredLocaleDir `
                -Preflight $Preflight
        }
        return
    }

    $noticeRelative = (Get-AgentOsRelativePath -RootPath $RootPath -Destination $Destination).Replace("\", "/")
    if ($noticeRelative -eq "LICENSE" -or $noticeRelative -eq "LICENSING.md") {
        $noticeDest = Get-AgentOsLicenseDestination -RootPath $RootPath -Source $Source -Destination $Destination -IsLegacy $IsLegacy
        $present = Get-AgentOsEntry -Path $noticeDest
        if ($Preflight) {
            if ($Preview) {
                $action = if ($present) { "PRESERVE" } else { "CREATE" }
                Write-Host ("PREVIEW {0} {1}" -f $action, (ConvertTo-Json -InputObject (Get-AgentOsRelativePath -RootPath $RootPath -Destination $noticeDest) -Compress))
            }
            return
        }
        if (-not $present) {
            Copy-AgentOsFileStaged -RootPath $RootPath -Source $Source -Destination $noticeDest -NoReplace $true
        }
        return
    }

    if ($PreferredLocaleDir) {
        $relative = Get-AgentOsRelativePath -RootPath $RootPath -Destination $Destination
        if (Test-Path -LiteralPath (Join-Path $PreferredLocaleDir $relative) -PathType Leaf) {
            return
        }
    }

    $finalDestination = Get-AgentOsDestination -RootPath $RootPath -Destination $Destination -IsLegacy $IsLegacy
    Assert-AgentOsDestination -RootPath $RootPath -Destination $finalDestination -Directory $false
    if ($Preflight) {
        if ($Preview) {
            $action = "CREATE"
            if (Test-Path -LiteralPath $finalDestination -PathType Leaf) {
                $action = if ($IsLegacy) { "REPLACE_WITH_COLLISION_BACKUP" } else { "REPLACE_WITHOUT_COLLISION_BACKUP" }
            }
            Write-Host ("PREVIEW {0} {1}" -f $action, (ConvertTo-Json -InputObject (Get-AgentOsRelativePath -RootPath $RootPath -Destination $finalDestination) -Compress))
        }
        return
    }
    $destinationDir = Split-Path -Parent $finalDestination
    if (-not (Test-Path -LiteralPath $destinationDir)) {
        New-Item -Path $destinationDir -ItemType Directory -Force | Out-Null
    }

    Backup-AgentOsCollision -RootPath $RootPath -Destination $finalDestination -BackupRoot $BackupRoot
    Copy-AgentOsFileStaged -RootPath $RootPath -Source $Source -Destination $finalDestination
}

function Test-AgentOsInstalledContract {
    param([string]$RootPath, [string]$LocaleName, [bool]$IsLegacy, [string]$ReadmeDestRel)

    if (-not $script:FullPayload) { return }
    $workflow = if ($LocaleName -eq "tr") { ".agent/workflows/devam.md" } else { ".agent/workflows/continue.md" }
    $checks = @()
    foreach ($f in $RequiredLocaleFiles) {
        $rel = if ($f -eq "README.md") { $ReadmeDestRel } else { $f }
        $checks += ,@($rel, "file")
    }
    $checks += ,@($workflow, "file")
    foreach ($d in $SharedDirectories) { $checks += ,@($d, "directory") }
    foreach ($f in $RequiredSharedFiles) {
        if ($f -eq "LICENSE" -or $f -eq "LICENSING.md") { continue }
        $checks += ,@($f, "file")
    }
    foreach ($name in @("LICENSE", "LICENSING.md")) {
        $alternate = if ($name -eq "LICENSE") { "AGENT_OS_LICENSE" } else { "AGENT_OS_LICENSING.md" }
        $found = $false
        foreach ($candidate in @($name, $alternate)) {
            if (-not (Test-AgentOsSurface -RootPath $RootPath -RelativePath $candidate -Kind "file") -and
                (Test-AgentOsNoticeBytes -Source (Join-Path $SourceDir $name) -Destination (Join-Path $RootPath $candidate))) {
                $found = $true; break
            }
        }
        if (-not $found) { throw "Installed product license notice missing or different: $name" }
    }
    foreach ($b in $script:CopiedBootstraps) { $checks += ,@($b, "file") }
    $checks += ,@("plans", "directory")
    $checks += ,@("plans/completed", "directory")

    $missing = @()
    foreach ($c in $checks) {
        $prob = Test-AgentOsSurface -RootPath $RootPath -RelativePath $c[0] -Kind $c[1]
        if ($prob) { $missing += "$($c[0]): $prob" }
    }
    if ($missing.Count -gt 0) {
        throw "Required installed workspace structure is incomplete or invalid: $($missing -join '; ')"
    }
}

Write-Host "=========================================================="
Write-Host "Universal Agent OS - Native Bootstrap Installer" -ForegroundColor Cyan
Write-Host "=========================================================="

$targetEntry = Get-AgentOsEntry -Path $TargetDir
if (-not $targetEntry -or ($targetEntry.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -or -not $targetEntry.PSIsContainer) {
    Write-Error "ERROR: Target directory not found or unsafe: $TargetDir"
    exit 1
}

$TargetDir = (Resolve-Path -LiteralPath $TargetDir).ProviderPath
$SourceDir = (Resolve-Path -LiteralPath $SourceDir).ProviderPath

Write-Host "Loading '$Locale' locale pack..."

$OsSource = Join-Path $SourceDir $Locale
if (-not (Test-Path -LiteralPath $OsSource -PathType Container)) {
    Write-Error "ERROR: Source locale directory not found: $OsSource"
    exit 1
}

Test-AgentOsPayloadMapping -Source $SourceDir -Target $TargetDir -LocaleName $Locale
Test-AgentOsRuntimeSourceContract -Source $SourceDir -LocaleName $Locale

$IsLegacy = $Legacy -or (Test-LegacyTarget -Path $TargetDir)
Write-Host "Checking installation destinations..."
foreach ($folder in $SharedDirectories) {
    Copy-AgentOsItem -Source (Join-Path $SourceDir $folder) -Destination (Join-Path $TargetDir $folder) -RootPath $TargetDir -IsLegacy $IsLegacy -PreferredLocaleDir $OsSource -Preflight $true
}
foreach ($file in $SharedFiles) {
    Copy-AgentOsItem -Source (Join-Path $SourceDir $file) -Destination (Join-Path $TargetDir $file) -RootPath $TargetDir -IsLegacy $IsLegacy -PreferredLocaleDir $OsSource -Preflight $true
}
foreach ($b in $script:CopiedBootstraps) {
    Copy-AgentOsItem -Source (Join-Path $SourceDir $b) -Destination (Join-Path $TargetDir $b) -RootPath $TargetDir -IsLegacy $IsLegacy -PreferredLocaleDir $OsSource -Preflight $true
}
Copy-AgentOsItem -Source $OsSource -Destination $TargetDir -RootPath $TargetDir -IsLegacy $IsLegacy -Preflight $true
Assert-AgentOsDestination -RootPath $TargetDir -Destination (Join-Path $TargetDir "plans/completed") -Directory $true
if ($IsLegacy) {
    Assert-AgentOsDestination -RootPath $TargetDir -Destination (Join-Path $TargetDir ".agentos-backups") -Directory $true
}

if ($Preview) {
    Write-Host ("PREVIEW MODE legacy={0}" -f $IsLegacy)
    Write-Host "PREVIEW ENSURE_DIRECTORY plans/completed"
    foreach ($note in @("NEXT_STEPS.md", "TECH_DEBT_AND_SECURITY.md")) {
        if ($note -eq "TECH_DEBT_AND_SECURITY.md" -and -not $IsLegacy) { continue }
        $action = if (Get-AgentOsEntry -Path (Join-Path $TargetDir $note)) { "PRESERVE" } else { "CREATE_IF_MISSING" }
        Write-Host ("PREVIEW {0} {1}" -f $action, $note)
    }
    Write-Host "PREVIEW COMPLETE / ONIZLEME TAMAM: no payload or backup written; filesystem writes and installation NOT_RUN."
    exit 0
}

# Preflight generated-note writeability before mutating payload or creating backups.
$noteMissing = (-not (Get-AgentOsEntry -Path (Join-Path $TargetDir "NEXT_STEPS.md"))) -or ($IsLegacy -and -not (Get-AgentOsEntry -Path (Join-Path $TargetDir "TECH_DEBT_AND_SECURITY.md")))
if ($noteMissing) {
    $probeStage = Join-Path $TargetDir (".agentos-stage-" + [Guid]::NewGuid().ToString("N"))
    try {
        New-Item -Path $probeStage -ItemType Directory | Out-Null
        [System.IO.File]::WriteAllText((Join-Path $probeStage "probe"), "")
    } catch {
        throw "Generated-note staging preflight failed; no payload or collision backup was written: $_"
    } finally {
        if (Test-Path -LiteralPath $probeStage) {
            Remove-Item -LiteralPath $probeStage -Recurse -Force -ErrorAction SilentlyContinue
        }
    }
}

$WorkspaceSnapshot = Get-AgentOsWorkspaceSnapshot -Path $TargetDir
$ReadmeDestRel = (Get-AgentOsRelativePath -RootPath $TargetDir -Destination (Get-AgentOsDestination -RootPath $TargetDir -Destination (Join-Path $TargetDir "README.md") -IsLegacy $IsLegacy)).Replace("\", "/")
$BackupRoot = ""
if ($IsLegacy) {
    $backupParent = Join-Path $TargetDir ".agentos-backups"
    $existingParent = Get-AgentOsEntry -Path $backupParent
    if ($existingParent -and ($existingParent.Attributes -band [System.IO.FileAttributes]::ReparsePoint)) {
        throw "Backup directory must not be a symbolic link or junction."
    }
    New-Item -Path $backupParent -ItemType Directory -Force | Out-Null
    $backupName = (Get-Date -Format "yyyyMMdd-HHmmss") + "-" + [Guid]::NewGuid().ToString("N")
    $BackupRoot = Join-Path $backupParent $backupName
    New-Item -Path $BackupRoot -ItemType Directory | Out-Null
}

try {
    Write-Host "Copying shared Agent OS runtime files..."
    foreach ($folder in $SharedDirectories) {
        Copy-AgentOsItem -Source (Join-Path $SourceDir $folder) -Destination (Join-Path $TargetDir $folder) -RootPath $TargetDir -IsLegacy $IsLegacy -BackupRoot $BackupRoot -PreferredLocaleDir $OsSource
    }
    foreach ($file in $SharedFiles) {
        Copy-AgentOsItem -Source (Join-Path $SourceDir $file) -Destination (Join-Path $TargetDir $file) -RootPath $TargetDir -IsLegacy $IsLegacy -BackupRoot $BackupRoot -PreferredLocaleDir $OsSource
    }
    foreach ($b in $script:CopiedBootstraps) {
        Copy-AgentOsItem -Source (Join-Path $SourceDir $b) -Destination (Join-Path $TargetDir $b) -RootPath $TargetDir -IsLegacy $IsLegacy -BackupRoot $BackupRoot -PreferredLocaleDir $OsSource
    }

    Write-Host "Copying localized Agent OS files..."
    Copy-AgentOsItem -Source $OsSource -Destination $TargetDir -RootPath $TargetDir -IsLegacy $IsLegacy -BackupRoot $BackupRoot

    Write-Host "Creating planning directory and archive..."
    $CompletedDir = Join-Path (Join-Path $TargetDir "plans") "completed"
    if (-not (Test-Path -LiteralPath $CompletedDir)) {
        New-Item -Path $CompletedDir -ItemType Directory -Force | Out-Null
    }

    Test-AgentOsInstalledContract -RootPath $TargetDir -LocaleName $Locale -IsLegacy $IsLegacy -ReadmeDestRel $ReadmeDestRel

    if ($IsLegacy) {
        Write-Host "Applying Legacy/Brownfield Quarantine..."
        $TechDebtFile = Join-Path $TargetDir "TECH_DEBT_AND_SECURITY.md"
        $LegacyContent = @"
# Legacy Quarantine & Tech Debt

> [!WARNING]
> This project was onboarded as a Brownfield project via Phase-X.
> The existing codebase is quarantined. Do not refactor existing code unless explicitly requested.
> ALL NEW code must adhere strictly to Universal Agent OS rules.

$(Format-AgentOsWorkspaceSnapshot -Snapshot $WorkspaceSnapshot)

## Onboarding Notes
- Onboarded by PowerShell bootstrap.
- Existing files were detected before Agent OS installation.
- Any overwritten governance/adapter file collisions were backed up under .agentos-backups/.

## Known Legacy Systems
(Agent: Run a full project scan to populate this section with existing architectural patterns and debt.)
"@
        New-AgentOsFileIfMissing -Path $TechDebtFile -Content $LegacyContent
        Write-Host "   -> Legacy quarantine is active."
    }

    New-AgentOsNextSteps -RootPath $TargetDir -Locale $Locale -IsLegacy $IsLegacy
} catch {
    $recovery = if ($BackupRoot) { " Collision backups retained at: $BackupRoot." } else { "" }
    Write-Error "ERROR: $_ Installation did not complete; earlier changes may remain.$recovery Use the pre-install workspace snapshot for full recovery."
    exit 1
}

Write-Host "=========================================================="
if ($script:FullPayload) {
    Write-Host "SUCCESS: Universal Agent OS installed (required structure verified)!"
} else {
    Write-Host "REDUCED INSTALL / AZALTILMIS KURULUM: partial source copied; full required structure not verified."
}
Write-Host ""
Write-Host "Next Steps (Mentor Recommendations):"
Write-Host "1. Open your target project in an AI-enabled IDE."
Write-Host "2. Start a new chat and type as the first message:"
Write-Host "   'I have an idea. Help me turn it into a project.'"
Write-Host "   (or 'Bir fikrim var.' in Turkish)"
Write-Host "3. The agent will begin the Interactive Phase-0 interview with you."
Write-Host "=========================================================="
exit 0
