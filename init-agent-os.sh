#!/bin/bash
# ==============================================================================
# Universal Agent OS - Zero-Leak Installer
# ==============================================================================
# Installs the runtime Agent OS governance payload into a target project.
# Usage: ./init-agent-os.sh <target-dir> [locale] [--legacy] [--preview]
# Example: ./init-agent-os.sh /path/to/project en
#          ./init-agent-os.sh . tr --legacy
# ==============================================================================

set -e

# Resolve caller-selected paths physically and independently of CDPATH.
# Keep the final slash as a sentinel so command substitution does not strip
# a trailing newline from a directory name.
resolve_root() (
    CDPATH= cd -P -- "$1" || exit 1
    printf '%s/' "$PWD"
)
source_entry="${BASH_SOURCE[0]}"
# Git Bash may receive a native drive path from a Windows subprocess.
case "$OSTYPE" in
    msys*|cygwin*)
        case "$source_entry" in
            [A-Za-z]:[\\/]*) source_entry="$(cygpath -u -- "$source_entry")" || exit 1 ;;
        esac
        ;;
esac
source_parent="${source_entry%/*}"
if [ "$source_parent" = "$source_entry" ]; then source_parent=.; fi
if [ -z "$source_parent" ]; then source_parent=/; fi
if [[ "$source_parent" != /* ]]; then source_parent="./$source_parent"; fi
SOURCE_DIR="$(resolve_root "$source_parent")"
SOURCE_DIR="${SOURCE_DIR%/}"
TARGET_DIR="${1:-}"
LANG_CHOICE="${2:-en}"
LEGACY_FLAG="${3:-}"
PREVIEW_ONLY=0
LOCALE="$LANG_CHOICE"

SHARED_DIRECTORIES=( ".agent" ".github" ".gitlab" "agents" "docs" "examples" "mcp-server" "skills" )
SHARED_FILES=(
  "CHANGELOG.md"
  "LICENSE"
  "LICENSING.md"
  "VERSION"
  "VERSIONING.md"
  "agent_memory.json"
  "requirements-dev.txt"
  "sweep.yaml"
  "walkthrough.md"
)

# Fixed runtime contract mirrors cli/payload.js; the parity test checks both inventories.
REQUIRED_LOCALE_FILES=(
    "AGENTS.md"
    "AGENT_OS_RULES.md"
    "AGENT_OS_PLAN_TEMPLATE.md"
    "AGENT_MEMORY_AND_LESSONS.md"
    "AGENT_ARCHITECTURE_AND_PATTERNS.md"
    "AGENT_ENVIRONMENT_AND_API.md"
    "AGENT_USER_PREFERENCES.md"
    "README.md"
    "CLAUDE.md"
    "GEMINI.md"
    "AIDER.md"
    ".agentrules"
    ".aider.conf.yml"
    ".clinerules"
    ".cursorrules"
    ".devinrules"
    ".openhands_instructions"
    ".roorules"
    ".windsurfrules"
    ".codex/AGENTS.md"
    ".cursor/rules/global-governance.mdc"
    ".github/copilot-instructions.md"
    ".github/instructions/global-agent.instructions.md"
    ".agent/rules/global-governance.md"
    ".agent/skills/global-governance/SKILL.md"
    ".agent/workflows/session-bootstrap.md"
)
REQUIRED_SHARED_FILES=(
    "CHANGELOG.md"
    "LICENSE"
    "LICENSING.md"
    "VERSION"
    "VERSIONING.md"
    "agent_memory.json"
    "requirements-dev.txt"
    "sweep.yaml"
    "walkthrough.md"
    "docs/ARCHITECTURE.md"
    "docs/INSTALLATION_MANIFEST.md"
    "docs/REAL_WORLD_SCENARIOS.md"
    "docs/GOVERNANCE_PROFILES.md"
    "docs/BROWNFIELD_ADOPTION_PLAYBOOK.md"
    "docs/EVIDENCE_MANIFEST_TEMPLATE.md"
    "examples/phase0-interview/phase0_interview.py"
    "skills/agent-os-memory/SKILL.md"
    "mcp-server/index.js"
    "mcp-server/package.json"
    ".github/workflows/agent-os-enforcer.yml"
    ".github/workflows/agent-compliance-check.yml"
    ".gitlab/duo/agent-os-flow.yaml"
    "agents/universal-agent-os.yml"
)
BOOTSTRAP_FILES=( "init-agent-os.sh" "init-agent-os.ps1" )
FULL_PAYLOAD=0
COPIED_BOOTSTRAPS=()

echo "=========================================================="
echo "Universal Agent OS - Native Bootstrap Installer"
echo "=========================================================="

case "${3:-}:${4:-}" in
    :|--legacy:) ;;
    --preview:) LEGACY_FLAG=""; PREVIEW_ONLY=1 ;;
    --legacy:--preview) PREVIEW_ONLY=1 ;;
    *) echo "ERROR: Invalid installer arguments. Usage: ./init-agent-os.sh <target-dir> [locale] [--legacy] [--preview]" >&2; exit 1 ;;
esac
if [ "$#" -gt 4 ] || { [ "$#" -eq 4 ] && [ "$4" != "--preview" ]; }; then
    echo "ERROR: Invalid installer arguments." >&2
    exit 1
fi

if [ -z "$TARGET_DIR" ]; then
    echo "ERROR: Target directory not specified."
    echo "Usage: ./init-agent-os.sh <target-dir> [locale] [--legacy]"
    echo "Example: ./init-agent-os.sh . en"
    exit 1
fi

if [ ! -d "$TARGET_DIR" ]; then
    echo "ERROR: Target directory not found: $TARGET_DIR"
    exit 1
fi

if [[ "$LOCALE" != "en" && "$LOCALE" != "tr" ]]; then
    echo "ERROR: Only 'en' or 'tr' locales are supported."
    exit 1
fi

# Normalize native Windows drive paths only on Git Bash/MSYS/Cygwin.
case "$OSTYPE" in
    msys*|cygwin*)
        case "$TARGET_DIR" in
            [A-Za-z]:[\\/]*)
                TARGET_DIR="$(cygpath -u -- "$TARGET_DIR")" || exit 1
                ;;
        esac
        ;;
esac

# Prefix relative paths, including a literal directory named '-', so cd
# cannot reinterpret the argument as a directory-stack operation.
if [[ "$TARGET_DIR" != /* ]]; then TARGET_DIR="./$TARGET_DIR"; fi
TARGET_DIR="$(resolve_root "$TARGET_DIR")"
TARGET_DIR="${TARGET_DIR%/}"
if [ "$TARGET_DIR" = / ]; then
    echo "ERROR: Select a project directory, not the filesystem root." >&2
    exit 1
fi

echo "Loading '$LOCALE' locale pack..."

OS_SOURCE="$SOURCE_DIR/$LOCALE"
if [ ! -d "$OS_SOURCE" ] || [ -L "$OS_SOURCE" ]; then
    echo "ERROR: Source locale directory missing or unsafe: $OS_SOURCE" >&2
    exit 1
fi
if [ ! -f "$OS_SOURCE/AGENTS.md" ] || [ -L "$OS_SOURCE/AGENTS.md" ]; then
    echo "ERROR: Source locale requires an ordinary AGENTS.md: $OS_SOURCE" >&2
    exit 1
fi

# A project may contain an installed package (for example node_modules),
# but must not be the package itself or a descendant of its copied payload.
if [ "$TARGET_DIR" = "$SOURCE_DIR" ]; then
    echo "ERROR: Target overlaps installer source: $TARGET_DIR" >&2
    exit 1
fi
for folder in en tr "${SHARED_DIRECTORIES[@]}"; do
    payload="$SOURCE_DIR/$folder"
    if [[ "$TARGET_DIR" == "$payload" || "$TARGET_DIR" == "$payload/"* ]]; then
        echo "ERROR: Target overlaps installer payload: $TARGET_DIR" >&2
        exit 1
    fi
done

is_ignored_entry() {
    case "$1" in
        .git|.vscode|.idea|.DS_Store|Thumbs.db|node_modules|.agentos-backups) return 0 ;;
        *) return 1 ;;
    esac
}

detect_legacy_target() (
    local listing entry base
    listing="$(mktemp)" || exit 1
    trap 'rm -f -- "$listing"' EXIT
    # A failed scan must not classify an existing project as greenfield.
    find "$TARGET_DIR" -mindepth 1 -maxdepth 1 -print0 > "$listing" || exit 1
    while IFS= read -r -d '' entry; do
        # TMPDIR may be the workspace itself; ignore only this owned scan file.
        if [ "$entry" -ef "$listing" ]; then continue; fi
        base="${entry##*/}"
        if ! is_ignored_entry "$base"; then
            echo 1
            return
        fi
    done < "$listing"
    echo 0
)

workspace_snapshot() (
    local target="$1" listing dir entry base index marker
    local entry_count=0 file_count=0 dir_count=0 other_count=0 visited=0 truncated=0
    local pending=("$target") entries=()
    listing="$(mktemp)" || exit 1
    trap 'rm -f -- "$listing"' EXIT
    # Enumerate one directory at a time, checking the scan before using its output.
    # Keep the top-level count complete, but bound the recursive inventory.
    while [ "${#pending[@]}" -gt 0 ]; do
        if [ "$visited" -ge 2000 ]; then truncated=1; break; fi
        index=$((${#pending[@]} - 1))
        dir="${pending[$index]}"
        unset 'pending[index]'
        find "$dir" -mindepth 1 -maxdepth 1 -print0 > "$listing" || exit 1
        while IFS= read -r -d '' entry; do
            if [ "$entry" -ef "$listing" ]; then continue; fi
            base="${entry##*/}"
            if is_ignored_entry "$base"; then continue; fi
            if [ "$dir" = "$target" ]; then
                entry_count=$((entry_count + 1))
                if [ "${#entries[@]}" -lt 30 ]; then entries+=("$base"); fi
            fi
            if [ "$visited" -ge 2000 ]; then
                truncated=1
                if [ "$dir" != "$target" ]; then break; fi
                continue
            fi
            visited=$((visited + 1))
            if [ -L "$entry" ]; then
                other_count=$((other_count + 1))
            elif [ -d "$entry" ]; then
                dir_count=$((dir_count + 1))
                pending+=("$entry")
            elif [ -f "$entry" ]; then
                file_count=$((file_count + 1))
            else
                other_count=$((other_count + 1))
            fi
        done < "$listing"
    done
    rm -f -- "$listing" || exit 1
    trap - EXIT

    echo "## Existing Project Snapshot"
    echo "- Existing top-level entries: $entry_count"
    echo "- Estimated files scanned: $file_count"
    echo "- Estimated directories scanned: $dir_count"
    echo "- Other entries scanned: $other_count"
    if [ "$truncated" -eq 1 ]; then
        echo "- Scan note: entry limit (2000) reached; some entries or descendants may not have been checked."
    fi
    echo ""
    echo "### Top-Level Entries"
    if [ "$entry_count" -gt 0 ]; then
        printf -- '- %q\n' "${entries[@]}"
        if [ "$entry_count" -gt 30 ]; then echo "- Listing limited to 30 entries."; fi
    else
        echo "- No existing project files detected."
    fi
    echo ""
    echo "### Detected Project Markers"
    local found_marker=0
    for marker in package.json pyproject.toml requirements.txt Cargo.toml go.mod pom.xml build.gradle composer.json Gemfile src app pages public README.md; do
        if [ -e "$target/$marker" ]; then
            echo "- $marker"
            found_marker=1
        fi
    done
    if [ "$found_marker" -eq 0 ]; then
        echo "- No common project markers detected."
    fi
)

# Publish generated notes only after all bytes have been written. Linking into
# the parent directory uses the same basename and fails if that entry exists.
create_generated_file() (
    local dest="$1" parent stage base
    parent="${dest%/*}"
    base="${dest##*/}"
    stage="$(mktemp -d "$parent/.agentos-stage-XXXXXXXX")" || exit 1
    trap 'rm -f -- "$stage/$base"; rmdir -- "$stage"' EXIT
    cat > "$stage/$base" || exit 1
    ln -- "$stage/$base" "$parent/" || exit 1
    exit 0
)

write_next_steps() {
    local target="$1"
    local is_legacy="$2"
    local next_steps="$target/NEXT_STEPS.md"
    if [ -e "$next_steps" ] || [ -L "$next_steps" ]; then
        return
    fi

    local mode_line="This folder was treated as a clean greenfield install."
    if [ "$is_legacy" -eq 1 ]; then
        mode_line="Legacy/Brownfield mode was selected or detected."
    fi

    local install_line="Reduced Agent OS payload copied; full installation has not been verified."
    if [ "${FULL_PAYLOAD:-0}" -eq 1 ]; then
        install_line="Universal Agent OS required installation structure has been verified in this workspace."
    fi

    create_generated_file "$next_steps" << EOF
# Agent OS Next Steps

$install_line

## 1. Start with your agent

Send this to your AI assistant:

I have an idea. Help me turn it into a project.

## 2. Know the install mode

- $mode_line
- The agent should run Phase-0 first.
- The agent should create or update plans before implementation.
- Completion claims should include evidence and gate status.

## 3. Helpful commands

- Fast-Track: lighter process for tiny, well-scoped changes
- Status: check whether Agent OS files are present
- Closure Check: evidence checklist before calling work done

Open the VS Code Command Palette and type "Agent OS:" to use these commands when the extension is installed.
EOF
}

if [ "$LEGACY_FLAG" = "--legacy" ]; then
    LEGACY_MODE=1
else
    if ! LEGACY_MODE="$(detect_legacy_target)"; then
        echo "ERROR: Workspace classification scan failed; no payload or collision backup was written." >&2
        exit 1
    fi
fi

BACKUP_ROOT=""
PREFLIGHT_ONLY=1

# Append a sentinel so a literal trailing newline in the destination survives.
resolve_destination() {
    local dest="$1"
    if [ "$LEGACY_MODE" -eq 1 ] && [ -e "$dest" ]; then
        local relative="${dest#"$TARGET_DIR"/}"
        if [ "$relative" = "README.md" ]; then
            printf '%s/' "$TARGET_DIR/AGENT_OS_README.md"
            return
        fi
    fi
    printf '%s/' "$dest"
}

# Reject unsafe destination entries before any payload or backup is written.
assert_destination() {
    local probe="$1" kind="$2"
    while [ "$probe" != "$TARGET_DIR" ]; do
        if [[ "$probe" != "$TARGET_DIR/"* ]]; then
            echo "ERROR: Destination escapes workspace: $probe" >&2
            exit 1
        fi
        if [ -L "$probe" ] || { [ -e "$probe" ] && { { [ "$kind" = directory ] && [ ! -d "$probe" ]; } || { [ "$kind" = file ] && [ ! -f "$probe" ]; }; }; }; then
            echo "ERROR: Unsafe destination or type conflict: $probe" >&2
            exit 1
        fi
        if [ "$kind" = file ] && [ -f "$probe" ]; then
            local linked
            linked="$(find "$probe" -maxdepth 0 -links +1 -print)"
            if [ -n "$linked" ]; then
                echo "ERROR: Destination has multiple hard links: $probe" >&2
                exit 1
            fi
        fi
        probe="${probe%/*}"
        kind=directory
    done
}

# Copy into a private sibling directory before replacing a destination. A
# failed copy must leave the old destination (or absence of one) intact.
atomic_copy() (
    local src="$1" dest="$2" kind="$3" stage
    stage="$(mktemp -d "${dest%/*}/.agentos-stage-XXXXXXXX")"
    trap 'rm -f -- "$stage/payload"; rmdir -- "$stage"' EXIT
    if [ "$kind" = backup ]; then
        cp -p -- "$src" "$stage/payload"
    else
        # Preserve existing ordinary file metadata as with an in-place copy.
        if [ -f "$dest" ]; then cp -p -- "$dest" "$stage/payload"; fi
        cp -f -- "$src" "$stage/payload"
    fi
    assert_destination "$dest" file
    mv -f -- "$stage/payload" "$dest"
)

backup_collision() {
    local dest="$1"
    if [ "$LEGACY_MODE" -ne 1 ] || [ -z "$BACKUP_ROOT" ] || [ ! -f "$dest" ]; then
        return
    fi

    local relative="${dest#"$TARGET_DIR"/}"
    local backup_path="$BACKUP_ROOT/$relative"
    mkdir -p "${backup_path%/*}"
    # Never replace the pre-install bytes with an intermediate payload.
    if [ ! -e "$backup_path" ] && [ ! -L "$backup_path" ]; then
        atomic_copy "$dest" "$backup_path" backup
    fi
}

# Owner license documents are never replacement targets, even in legacy mode.
license_destination() {
    local src="$1" dest="$2" relative="${2#"$TARGET_DIR"/}" alt
    case "$relative" in
        LICENSE) alt="$TARGET_DIR/AGENT_OS_LICENSE" ;;
        LICENSING.md) alt="$TARGET_DIR/AGENT_OS_LICENSING.md" ;;
        *) return 1 ;;
    esac
    assert_destination "$dest" file
    if [ -f "$dest" ] && cmp -s -- "$src" "$dest"; then
        printf '%s/' "$dest"; return
    fi
    if [ -e "$dest" ] || [ "$LEGACY_MODE" -eq 1 ]; then dest="$alt"; fi
    assert_destination "$dest" file
    if [ -e "$dest" ] && ! cmp -s -- "$src" "$dest"; then
        echo "ERROR: Product license destination contains different bytes: $dest" >&2
        exit 1
    fi
    printf '%s/' "$dest"
}

license_publication_needed() {
    local name dest
    for name in LICENSE LICENSING.md; do
        [ -f "$SOURCE_DIR/$name" ] || continue
        dest="$(license_destination "$SOURCE_DIR/$name" "$TARGET_DIR/$name")" || return 2
        if [ ! -e "${dest%/}" ]; then return 0; fi
    done
    return 1
}

copy_license_notice() {
    local src="$1" dest="$2" final action
    final="$(license_destination "$src" "$dest")" || exit 1
    final="${final%/}"
    if [ -e "$final" ]; then
        if [ "$PREFLIGHT_ONLY" -eq 1 ] && [ "$PREVIEW_ONLY" -eq 1 ]; then
            printf 'PREVIEW PRESERVE %q\n' "${final#"$TARGET_DIR"/}"
        fi
        return
    fi
    if [ "$PREFLIGHT_ONLY" -eq 1 ]; then
        if [ "$PREVIEW_ONLY" -eq 1 ]; then printf 'PREVIEW CREATE %q\n' "${final#"$TARGET_DIR"/}"; fi
        return
    fi
    # Stage full notice bytes and publish without replacing any existing entry.
    create_generated_file "$final" < "$src"
}

check_license_notice() {
    local name="$1" alt="$2" candidate
    for candidate in "$name" "$alt"; do
        if inspect_contract_path "$TARGET_DIR" "$candidate" file &&
           cmp -s -- "$SOURCE_DIR/$name" "$TARGET_DIR/$candidate"; then return 0; fi
    done
    echo "ERROR: Installed product license notice missing or different: $name" >&2
    exit 1
}

copy_file() {
    local src="$1"
    local dest="$2"
    local final_dest
    local relative="${dest#"$TARGET_DIR"/}"
    case "$relative" in
        LICENSE|LICENSING.md) copy_license_notice "$src" "$dest"; return ;;
    esac
    # A localized file wins over its shared counterpart without a second write.
    if [[ "$src" != "$OS_SOURCE/"* ]] && [ -f "$OS_SOURCE/$relative" ]; then
        return
    fi
    final_dest="$(resolve_destination "$dest")"
    final_dest="${final_dest%/}"
    assert_destination "$final_dest" file
    if [ "$PREFLIGHT_ONLY" -eq 1 ]; then
        if [ "$PREVIEW_ONLY" -eq 1 ]; then
            local action=CREATE
            if [ -f "$final_dest" ]; then
                action=REPLACE_WITHOUT_COLLISION_BACKUP
                if [ "$LEGACY_MODE" -eq 1 ]; then action=REPLACE_WITH_COLLISION_BACKUP; fi
            fi
            printf 'PREVIEW %s %q\n' "$action" "${final_dest#"$TARGET_DIR"/}"
        fi
        return
    fi
    mkdir -p "${final_dest%/*}"
    backup_collision "$final_dest"
    atomic_copy "$src" "$final_dest" payload
}

# Never follow links or read special files from an installation payload.
assert_source() {
    if [ -L "$1" ] || { [ -e "$1" ] && [ ! -f "$1" ] && [ ! -d "$1" ]; }; then
        echo "ERROR: Unsafe payload entry: $1" >&2
        exit 1
    fi
}

# Shared roots may be absent in reduced payloads, but a present root must
# match its declared kind. Never reinterpret a shared file as a subtree.
assert_source_kind() {
    local src="$1" kind="$2"
    assert_source "$src"
    if [ ! -e "$src" ]; then return; fi
    if { [ "$kind" = directory ] && [ ! -d "$src" ]; } ||
       { [ "$kind" = file ] && [ ! -f "$src" ]; }; then
        echo "ERROR: Unexpected payload root type: $src (expected $kind)" >&2
        exit 1
    fi
}

is_reserved_locale_root() (
    LC_ALL=C
    shopt -s nocasematch
    case "$1" in
        plans|.git|node_modules|extensions|tests|mcp-server|.agentos-backups|NEXT_STEPS.md|TECH_DEBT_AND_SECURITY.md|AGENT_OS_README.md|LICENSE|LICENSING.md|AGENT_OS_LICENSE|AGENT_OS_LICENSING.md) return 0 ;;
        *) return 1 ;;
    esac
)

# Validate the combined shared/locale mapping before the first copy. A
# destination that contains the installer source must never be traversed as
# an output subtree; a disjoint local node_modules package remains valid.
assert_payload_mapping() {
    local src="$1" dest="$2" relative counterpart
    if [ "$src" = "$OS_SOURCE" ]; then return; fi
    if [[ "$SOURCE_DIR" == "$dest" || "$SOURCE_DIR" == "$dest/"* ]]; then
        echo "ERROR: Destination overlaps installer source: $dest" >&2
        exit 1
    fi
    relative="${dest#"$TARGET_DIR"/}"
    if [[ "$src" == "$OS_SOURCE/"* ]]; then
        if is_reserved_locale_root "${relative%%/*}"; then
            echo "ERROR: Reserved locale payload entry: $relative" >&2
            exit 1
        fi
    else
        counterpart="$OS_SOURCE/$relative"
        assert_source "$counterpart"
        if [ -e "$counterpart" ] && { { [ -d "$src" ] && ! [ -d "$counterpart" ]; } ||
                                       { [ -f "$src" ] && ! [ -f "$counterpart" ]; }; }; then
            echo "ERROR: Shared/locale payload type conflict: $relative" >&2
            exit 1
        fi
    fi
}

copy_tree() (
    local src="$1"
    local dest="$2"
    local listing item

    assert_source "$src"
    if [ ! -e "$src" ]; then
        return
    fi

    assert_payload_mapping "$src" "$dest"
    if [ -f "$src" ]; then
        copy_file "$src" "$dest"
        return
    fi

    # Check the complete traversal result before processing any entries.
    listing="$(mktemp)"
    trap 'rm -f -- "$listing"' EXIT
    if [ "$src" = "$SOURCE_DIR/mcp-server" ]; then
        # Only declared runtime files; never traverse installed dependencies.
        for item in "$src/index.js" "$src/package.json"; do
            assert_source_kind "$item" file
            if [ -f "$item" ]; then printf '%s\0' "$item"; fi
        done > "$listing"
    else
        find "$src" -mindepth 1 -print0 > "$listing"
    fi
    assert_destination "$dest" directory
    if [ "$PREFLIGHT_ONLY" -eq 0 ]; then mkdir -p "$dest"; fi
    while IFS= read -r -d '' item; do
        assert_source "$item"
        local relative="${item#"$src"/}"
        local target="$dest/$relative"
        assert_payload_mapping "$item" "$target"
        if [ -d "$item" ]; then
            assert_destination "$target" directory
            if [ "$PREFLIGHT_ONLY" -eq 0 ]; then mkdir -p "$target"; fi
        else
            copy_file "$item" "$target"
        fi
    done < "$listing"
)

copy_payload() {
    for folder in "${SHARED_DIRECTORIES[@]}"; do
        assert_source_kind "$SOURCE_DIR/$folder" directory
        copy_tree "$SOURCE_DIR/$folder" "$TARGET_DIR/$folder"
    done
    for file in "${SHARED_FILES[@]}"; do
        assert_source_kind "$SOURCE_DIR/$file" file
        copy_tree "$SOURCE_DIR/$file" "$TARGET_DIR/$file"
    done
    copy_tree "$OS_SOURCE" "$TARGET_DIR"
}

# Inspect fixed relative paths one component at a time; never follow a link
# beneath the selected root. 1 = missing, 2 = invalid type/link.
inspect_contract_path() {
    local current="$1" relative="$2" kind="$3" component expected
    while :; do
        component="${relative%%/*}"
        current="$current/$component"
        expected="$kind"
        if [[ "$relative" == */* ]]; then expected=directory; fi
        if [ -L "$current" ]; then return 2; fi
        if [ ! -e "$current" ]; then return 1; fi
        if { [ "$expected" = directory ] && [ ! -d "$current" ]; } ||
           { [ "$expected" = file ] && [ ! -f "$current" ]; }; then return 2; fi
        if [[ "$relative" != */* ]]; then return 0; fi
        relative="${relative#*/}"
    done
}

contract_entry() {
    local root="$1" relative="$2" kind="$3" result
    if inspect_contract_path "$root" "$relative" "$kind"; then return 0; else result=$?; fi
    if [ "$result" -eq 2 ]; then
        CONTRACT_INVALID=1
        CONTRACT_PROBLEMS+=("$relative: INVALID (expected $kind, no links)")
    else
        CONTRACT_PROBLEMS+=("$relative: MISSING")
    fi
}

# A recognizable product checkout/npm payload must not fall back to reduced
# mode just because required files are missing. Unmarked historical reduced
# sources keep their prior copy behavior, with an explicit reduced verdict.
check_source_contract() {
    local relative marker strict=0
    CONTRACT_INVALID=0
    CONTRACT_PROBLEMS=()
    for marker in package.json cli .git; do
        if [ -e "$SOURCE_DIR/$marker" ] || [ -L "$SOURCE_DIR/$marker" ]; then strict=1; fi
    done
    for relative in "${REQUIRED_LOCALE_FILES[@]}" "$CONTINUE_WORKFLOW"; do
        contract_entry "$SOURCE_DIR" "$LOCALE/$relative" file
    done
    for relative in "${SHARED_DIRECTORIES[@]}"; do contract_entry "$SOURCE_DIR" "$relative" directory; done
    for relative in "${REQUIRED_SHARED_FILES[@]}" init-agent-os.sh; do contract_entry "$SOURCE_DIR" "$relative" file; done
    if [ "$CONTRACT_INVALID" -eq 1 ] || { [ "$strict" -eq 1 ] && [ "${#CONTRACT_PROBLEMS[@]}" -ne 0 ]; }; then
        echo "ERROR: Incomplete or invalid source payload; no payload or collision backup was written." >&2
        printf '  %s\n' "${CONTRACT_PROBLEMS[@]}" >&2
        exit 1
    fi
    if [ "${#CONTRACT_PROBLEMS[@]}" -ne 0 ]; then
        printf 'WARNING: Reduced source payload (%s required paths missing); full installation will not be claimed.\n' "${#CONTRACT_PROBLEMS[@]}" >&2
        return
    fi
    FULL_PAYLOAD=1
    # Match the IDE's additional script files for full sources only. Preserve
    # the historic reduced-source file set; the other platform script is optional.
    for relative in "${BOOTSTRAP_FILES[@]}"; do
        assert_source_kind "$SOURCE_DIR/$relative" file
        if [ -f "$SOURCE_DIR/$relative" ]; then
            copy_tree "$SOURCE_DIR/$relative" "$TARGET_DIR/$relative"
            SHARED_FILES+=("$relative")
            COPIED_BOOTSTRAPS+=("$relative")
        fi
    done
}

check_installed_contract() {
    local relative
    if [ "$FULL_PAYLOAD" -ne 1 ]; then return 0; fi
    CONTRACT_INVALID=0
    CONTRACT_PROBLEMS=()
    for relative in "${REQUIRED_LOCALE_FILES[@]}" "$CONTINUE_WORKFLOW"; do
        if [ "$relative" = README.md ]; then relative="$README_DESTINATION"; fi
        contract_entry "$TARGET_DIR" "$relative" file
    done
    for relative in "${SHARED_DIRECTORIES[@]}" plans plans/completed; do contract_entry "$TARGET_DIR" "$relative" directory; done
    for relative in "${REQUIRED_SHARED_FILES[@]}" "${COPIED_BOOTSTRAPS[@]}"; do
        case "$relative" in LICENSE|LICENSING.md) continue ;; esac
        contract_entry "$TARGET_DIR" "$relative" file
    done
    check_license_notice LICENSE AGENT_OS_LICENSE
    check_license_notice LICENSING.md AGENT_OS_LICENSING.md
    if [ "${#CONTRACT_PROBLEMS[@]}" -ne 0 ]; then
        echo "ERROR: Required installed workspace structure is incomplete or invalid." >&2
        printf '  %s\n' "${CONTRACT_PROBLEMS[@]}" >&2
        exit 1
    fi
}

CONTINUE_WORKFLOW=.agent/workflows/continue.md
if [ "$LOCALE" = tr ]; then CONTINUE_WORKFLOW=.agent/workflows/devam.md; fi
README_DESTINATION="$(resolve_destination "$TARGET_DIR/README.md")"
README_DESTINATION="${README_DESTINATION%/}"
README_DESTINATION="${README_DESTINATION#"$TARGET_DIR"/}"

echo "Checking installation destinations..."
copy_payload
check_source_contract
assert_destination "$TARGET_DIR/plans/completed" directory
if [ "$LEGACY_MODE" -eq 1 ]; then
    assert_destination "$TARGET_DIR/.agentos-backups" directory
fi

# Preview ends before generated-note probes, snapshots, backups or payload writes.
if [ "$PREVIEW_ONLY" -eq 1 ]; then
    printf 'PREVIEW MODE legacy=%s full_source=%s\n' "$LEGACY_MODE" "$FULL_PAYLOAD"
    printf 'PREVIEW ENSURE_DIRECTORY %s\n' plans/completed
    for note in NEXT_STEPS.md TECH_DEBT_AND_SECURITY.md; do
        if [ "$note" = TECH_DEBT_AND_SECURITY.md ] && [ "$LEGACY_MODE" -ne 1 ]; then continue; fi
        action=CREATE_IF_MISSING
        if [ -e "$TARGET_DIR/$note" ] || [ -L "$TARGET_DIR/$note" ]; then action=PRESERVE; fi
        printf 'PREVIEW %s %s\n' "$action" "$note"
    done
    echo "PREVIEW COMPLETE / ONIZLEME TAMAM: no payload or backup written; filesystem write probes and installation NOT_RUN."
    exit 0
fi

# Probe the workspace filesystem only when a generated note is missing.
# Do not create a real note, backup, or payload until the probe succeeds.
preflight_generated_notes() (
    local next="$TARGET_DIR/NEXT_STEPS.md" debt="$TARGET_DIR/TECH_DEBT_AND_SECURITY.md" stage
    local license_probe=0
    if license_publication_needed; then license_probe=1; else
        if [ "$?" -ne 1 ]; then exit 1; fi
    fi
    if [ "$license_probe" -eq 0 ] && { [ -e "$next" ] || [ -L "$next" ]; } &&
       { [ "$LEGACY_MODE" -ne 1 ] || [ -e "$debt" ] || [ -L "$debt" ]; }; then
        exit 0
    fi
    stage="$(mktemp -d "$TARGET_DIR/.agentos-stage-XXXXXXXX")" || exit 1
    trap 'rm -f -- "$stage/probe" "$stage/link"; rmdir -- "$stage"' EXIT
    : > "$stage/probe" || exit 1
    ln -- "$stage/probe" "$stage/link" || exit 1
    rm -f -- "$stage/probe" "$stage/link" || exit 1
    rmdir -- "$stage" || exit 1
    trap - EXIT
)

if ! preflight_generated_notes; then
    echo "ERROR: Generated-note hard-link preflight failed; no payload or collision backup was written (also required for new license notices)." >&2
    exit 1
fi

report_install_failure() {
    local status=$?
    if [ "$status" -ne 0 ]; then
        echo "ERROR: Installation did not complete; earlier changes may remain." >&2
        if [ -n "$BACKUP_ROOT" ]; then
            printf 'Collision backups retained at: %s\n' "$BACKUP_ROOT" >&2
        fi
        echo "Use the pre-install workspace snapshot for full recovery." >&2
        echo "A retry re-evaluates the current workspace; the original install classification is not guaranteed." >&2
    fi
}
WORKSPACE_SNAPSHOT=""
if [ "$LEGACY_MODE" -eq 1 ] && [ ! -e "$TARGET_DIR/TECH_DEBT_AND_SECURITY.md" ] && [ ! -L "$TARGET_DIR/TECH_DEBT_AND_SECURITY.md" ]; then
    if ! WORKSPACE_SNAPSHOT="$(workspace_snapshot "$TARGET_DIR")"; then
        echo "ERROR: Workspace snapshot failed; no payload or collision backup was written." >&2
        exit 1
    fi
fi

trap report_install_failure EXIT
if [ "$LEGACY_MODE" -eq 1 ]; then
    local_backup_parent="$TARGET_DIR/.agentos-backups"
    if [ -L "$local_backup_parent" ]; then
        echo "ERROR: Backup directory must not be a symbolic link." >&2
        exit 1
    fi
    mkdir -p "$local_backup_parent"
    BACKUP_ROOT="$(mktemp -d "$local_backup_parent/$(date +%Y%m%d-%H%M%S)-XXXXXXXX")"
fi

PREFLIGHT_ONLY=0
echo "Copying shared and localized Agent OS runtime files..."
copy_payload

echo "Creating planning directory and archive..."
mkdir -p "$TARGET_DIR/plans/completed"
check_installed_contract

if [ "$LEGACY_MODE" -eq 1 ]; then
    echo "Applying Legacy/Brownfield Quarantine..."
    TECH_DEBT_FILE="$TARGET_DIR/TECH_DEBT_AND_SECURITY.md"
    if [ ! -e "$TECH_DEBT_FILE" ] && [ ! -L "$TECH_DEBT_FILE" ]; then
        create_generated_file "$TECH_DEBT_FILE" << EOF
# Legacy Quarantine & Tech Debt

> [!WARNING]
> This project was onboarded as a Brownfield project via Phase-X.
> The existing codebase is quarantined. Do not refactor existing code unless explicitly requested.
> ALL NEW code must adhere strictly to Universal Agent OS rules.

${WORKSPACE_SNAPSHOT}

## Onboarding Notes
- Onboarded by Bash bootstrap.
- Legacy/Brownfield mode was selected or detected before Agent OS installation.
- Any overwritten governance/adapter file collisions were backed up under .agentos-backups/.

## Known Legacy Systems
(Agent: Run a full project scan to populate this section with existing architectural patterns and debt.)
EOF
    fi
    echo "   -> Legacy quarantine is active."
fi

write_next_steps "$TARGET_DIR" "$LEGACY_MODE"

INSTALL_RESULT="Reduced Agent OS payload copied; full installation not verified."
if [ "${FULL_PAYLOAD:-0}" -eq 1 ]; then
    INSTALL_RESULT="Universal Agent OS installed (required structure verified)."
fi
echo "=========================================================="
echo "SUCCESS: $INSTALL_RESULT"
echo ""
echo "Next Steps (Mentor Recommendations):"
echo "1. Open your target project in an AI-enabled IDE."
echo "2. Start a new chat and type as the first message:"
echo "   'I have an idea. Help me turn it into a project.'"
echo "   (or 'Bir fikrim var.' in Turkish)"
echo "3. The agent will auto-discover the governance framework"
echo "   and begin the Interactive Phase-0 interview with you."
echo "=========================================================="
exit 0
