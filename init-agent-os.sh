#!/bin/bash
# ==============================================================================
# Universal Agent OS - Zero-Leak Installer
# ==============================================================================
# Installs the runtime Agent OS governance payload into a target project.
# Usage: ./init-agent-os.sh <target-dir> [locale] [--legacy]
# Example: ./init-agent-os.sh /path/to/project en
#          ./init-agent-os.sh . tr --legacy
# ==============================================================================

set -e

SOURCE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_DIR="$1"
LANG_CHOICE="${2:-en}"
LEGACY_FLAG="${3:-}"
LOCALE="$LANG_CHOICE"

CLEAN_FOLDER_IGNORES=" .git .vscode .idea .DS_Store Thumbs.db node_modules .agentos-backups "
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

echo "=========================================================="
echo "Universal Agent OS - Native Bootstrap Installer"
echo "=========================================================="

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

TARGET_DIR="$(cd -- "$TARGET_DIR" && pwd -P)"

echo "Loading '$LOCALE' locale pack..."

OS_SOURCE="$SOURCE_DIR/$LOCALE"
if [ ! -d "$OS_SOURCE" ]; then
    echo "ERROR: Source locale directory not found: $OS_SOURCE"
    exit 1
fi

is_legacy_target() {
    local found=1
    while IFS= read -r -d '' entry; do
        local base
        base="$(basename "$entry")"
        if [[ "$CLEAN_FOLDER_IGNORES" != *" $base "* ]]; then
            found=0
            break
        fi
    done < <(find "$TARGET_DIR" -mindepth 1 -maxdepth 1 -print0)
    return "$found"
}

workspace_snapshot() {
    local target="$1"
    local entries
    entries="$(find "$target" -mindepth 1 -maxdepth 1 -printf '%f\n' 2>/dev/null | sort | grep -vxE '(\.git|\.vscode|\.idea|\.DS_Store|Thumbs.db|node_modules|\.agentos-backups)' || true)"
    local entry_count
    entry_count="$(printf '%s\n' "$entries" | sed '/^$/d' | wc -l | tr -d ' ')"
    local file_count
    file_count="$(find "$target" -path "$target/.git" -prune -o -path "$target/node_modules" -prune -o -type f -print 2>/dev/null | head -n 2000 | wc -l | tr -d ' ')"
    local dir_count
    dir_count="$(find "$target" -path "$target/.git" -prune -o -path "$target/node_modules" -prune -o -type d -print 2>/dev/null | head -n 2000 | wc -l | tr -d ' ')"

    echo "## Existing Project Snapshot"
    echo "- Existing top-level entries: $entry_count"
    echo "- Estimated files scanned: $file_count"
    echo "- Estimated directories scanned: $dir_count"
    echo ""
    echo "### Top-Level Entries"
    if [ -n "$entries" ]; then
        printf '%s\n' "$entries" | head -n 30 | sed 's/^/- /'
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
}

write_next_steps() {
    local target="$1"
    local is_legacy="$2"
    local next_steps="$target/NEXT_STEPS.md"
    if [ -e "$next_steps" ] || [ -L "$next_steps" ]; then
        return
    fi

    local mode_line="This folder was treated as a clean greenfield install."
    if [ "$is_legacy" -eq 1 ]; then
        mode_line="Existing files were detected, so Legacy/Brownfield mode is active."
    fi

    (set -o noclobber; cat > "$next_steps" << EOF
# Agent OS Next Steps

Universal Agent OS has been installed in this workspace.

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
    )
}

LEGACY_MODE=0
if [ "$LEGACY_FLAG" = "--legacy" ] || is_legacy_target; then
    LEGACY_MODE=1
fi

BACKUP_ROOT=""
PREFLIGHT_ONLY=1

resolve_destination() {
    local dest="$1"
    if [ "$LEGACY_MODE" -eq 1 ] && [ -e "$dest" ]; then
        local relative="${dest#"$TARGET_DIR"/}"
        if [ "$relative" = "README.md" ]; then
            echo "$TARGET_DIR/AGENT_OS_README.md"
            return
        fi
    fi
    echo "$dest"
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
        probe="$(dirname -- "$probe")"
        kind=directory
    done
}

backup_collision() {
    local dest="$1"
    if [ "$LEGACY_MODE" -ne 1 ] || [ -z "$BACKUP_ROOT" ] || [ ! -f "$dest" ]; then
        return
    fi

    local relative="${dest#"$TARGET_DIR"/}"
    local backup_path="$BACKUP_ROOT/$relative"
    mkdir -p "$(dirname "$backup_path")"
    # Never replace the pre-install bytes with an intermediate payload.
    if [ ! -e "$backup_path" ] && [ ! -L "$backup_path" ]; then
        cp -p "$dest" "$backup_path"
    fi
}

copy_file() {
    local src="$1"
    local dest="$2"
    local final_dest
    local relative="${dest#"$TARGET_DIR"/}"
    # A localized file wins over its shared counterpart without a second write.
    if [[ "$src" != "$OS_SOURCE/"* ]] && [ -f "$OS_SOURCE/$relative" ]; then
        return
    fi
    final_dest="$(resolve_destination "$dest")"
    assert_destination "$final_dest" file
    if [ "$PREFLIGHT_ONLY" -eq 1 ]; then return; fi
    mkdir -p "$(dirname "$final_dest")"
    backup_collision "$final_dest"
    cp -f "$src" "$final_dest"
}

# Never follow links or read special files from an installation payload.
assert_source() {
    if [ -L "$1" ] || { [ -e "$1" ] && [ ! -f "$1" ] && [ ! -d "$1" ]; }; then
        echo "ERROR: Unsafe payload entry: $1" >&2
        exit 1
    fi
}

copy_tree() {
    local src="$1"
    local dest="$2"

    assert_source "$src"
    if [ ! -e "$src" ]; then
        return
    fi

    if [ -f "$src" ]; then
        copy_file "$src" "$dest"
        return
    fi

    assert_destination "$dest" directory
    if [ "$PREFLIGHT_ONLY" -eq 0 ]; then mkdir -p "$dest"; fi
    while IFS= read -r -d '' item; do
        assert_source "$item"
        local relative="${item#"$src"/}"
        local target="$dest/$relative"
        if [ -d "$item" ]; then
            assert_destination "$target" directory
            if [ "$PREFLIGHT_ONLY" -eq 0 ]; then mkdir -p "$target"; fi
        else
            copy_file "$item" "$target"
        fi
    done < <(find "$src" -mindepth 1 -print0)
}

copy_payload() {
    for folder in "${SHARED_DIRECTORIES[@]}"; do
        copy_tree "$SOURCE_DIR/$folder" "$TARGET_DIR/$folder"
    done
    for file in "${SHARED_FILES[@]}"; do
        copy_tree "$SOURCE_DIR/$file" "$TARGET_DIR/$file"
    done
    copy_tree "$OS_SOURCE" "$TARGET_DIR"
}

echo "Checking installation destinations..."
copy_payload
assert_destination "$TARGET_DIR/plans/completed" directory
if [ "$LEGACY_MODE" -eq 1 ]; then
    assert_destination "$TARGET_DIR/.agentos-backups" directory
fi

WORKSPACE_SNAPSHOT=""
if [ "$LEGACY_MODE" -eq 1 ]; then
    WORKSPACE_SNAPSHOT="$(workspace_snapshot "$TARGET_DIR")"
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

if [ "$LEGACY_MODE" -eq 1 ]; then
    echo "Applying Legacy/Brownfield Quarantine..."
    TECH_DEBT_FILE="$TARGET_DIR/TECH_DEBT_AND_SECURITY.md"
    if [ ! -e "$TECH_DEBT_FILE" ] && [ ! -L "$TECH_DEBT_FILE" ]; then
        (set -o noclobber; cat << EOF > "$TECH_DEBT_FILE"
# Legacy Quarantine & Tech Debt

> [!WARNING]
> This project was onboarded as a Brownfield project via Phase-X.
> The existing codebase is quarantined. Do not refactor existing code unless explicitly requested.
> ALL NEW code must adhere strictly to Universal Agent OS rules.

${WORKSPACE_SNAPSHOT}

## Onboarding Notes
- Onboarded by Bash bootstrap.
- Existing files were detected before Agent OS installation.
- Any overwritten governance/adapter file collisions were backed up under .agentos-backups/.

## Known Legacy Systems
(Agent: Run a full project scan to populate this section with existing architectural patterns and debt.)
EOF
        )
    fi
    echo "   -> Legacy quarantine is active."
fi

write_next_steps "$TARGET_DIR" "$LEGACY_MODE"

echo "=========================================================="
echo "SUCCESS: Universal Agent OS installed!"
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
