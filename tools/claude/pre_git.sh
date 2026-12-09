#!/usr/bin/env bash
# Claude Code PreToolUse hook for Bash / PowerShell calls (.claude/settings.json).
#
# - git checkout / switch / pull / merge / stash / rebase / reset / restore /
#   cherry-pick: copies every preset (.json) with uncommitted changes to
#   .presets_backup/<file>.<date> first (CLAUDE.md, "Presets").
# - git commit: refuses to commit meshes, slicer output or .presets_backup/,
#   and runs tools/check.sh on the staged parts (all parts if lib/ changed).
#
# Exit 2 blocks the call and shows stderr to Claude.
set -u
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0

for py in python3 python py; do
    if "$py" -c 'import json' >/dev/null 2>&1; then PYTHON="$py"; break; fi
done
[ -n "${PYTHON:-}" ] || exit 0

cmd="$("$PYTHON" tools/claude/hook_input.py command)"
cmd="${cmd//$'\r'/}"

if echo "$cmd" | grep -qE '\bgit( +-[^ ]+)* +(checkout|switch|pull|merge|stash|rebase|reset|restore|cherry-pick)\b'; then
    changed="$(git diff --name-only HEAD -- '*.json' 2>/dev/null)"
    if [ -n "$changed" ]; then
        stamp="$(date +%Y-%m-%d_%H%M%S)"
        mkdir -p .presets_backup
        saved=""
        while IFS= read -r f; do
            [ -f "$f" ] || continue
            cp "$f" ".presets_backup/$(basename "$f").$stamp"
            saved="$saved $(basename "$f")"
        done <<< "$changed"
        msg="Presets with uncommitted changes copied to .presets_backup/ (.$stamp):$saved"
        echo "{\"systemMessage\": \"$msg\"}"
    fi
    exit 0
fi

if echo "$cmd" | grep -qE '\bgit( +-[^ ]+)* +commit\b'; then
    staged="$(git diff --cached --name-only)"
    bad="$(echo "$staged" | grep -E '\.(stl|3mf|gcode|bgcode|amf|off|csg)$|^\.presets_backup/')"
    if [ -n "$bad" ]; then
        echo "Commit blocked: these files must not be committed (CLAUDE.md, Git workflow):" >&2
        echo "$bad" | sed 's/^/  /' >&2
        exit 2
    fi
    if echo "$staged" | grep -q '^lib/.*\.scad$'; then
        parts=()      # empty = every part
    elif echo "$staged" | grep -qE '^parts/.*\.(scad|json)$'; then
        mapfile -t parts < <(echo "$staged" | grep -E '^parts/.*\.(scad|json)$' \
                             | sed 's/\.json$/.scad/' | sort -u)
        existing=()
        for p in "${parts[@]}"; do [ -f "$p" ] && existing+=("$p"); done
        [ ${#existing[@]} -eq 0 ] && exit 0
        parts=("${existing[@]}")
    else
        exit 0
    fi
    if ! out="$(tools/check.sh "${parts[@]}" 2>&1)"; then
        echo "Commit blocked: tools/check.sh failed:" >&2
        echo "$out" | grep -E '^FAIL|^      |not found' >&2
        exit 2
    fi
fi
exit 0
