#!/usr/bin/env bash
# Claude Code PostToolUse hook for Edit / Write (.claude/settings.json).
#
# After Claude edits a part (parts/**/*.scad or its .json presets) it compiles
# that part with its defaults and every preset; after an edit in lib/ it
# compiles every part. Failures go back to Claude (exit 2) so it fixes them
# before going on.
set -u
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0

for py in python3 python py; do
    if "$py" -c 'import json' >/dev/null 2>&1; then PYTHON="$py"; break; fi
done
[ -n "${PYTHON:-}" ] || exit 0

path="$("$PYTHON" tools/claude/hook_input.py path)"
path="${path//$'\r'/}"

case "$path" in
    lib/*.scad)              targets=() ;;
    parts/*.scad)            targets=("$path") ;;
    parts/*.json)            targets=("${path%.json}.scad") ;;
    *)                       exit 0 ;;
esac
if [ ${#targets[@]} -gt 0 ] && [ ! -f "${targets[0]}" ]; then exit 0; fi

if ! out="$(tools/check.sh "${targets[@]}" 2>&1)"; then
    echo "tools/check.sh failed after editing $path:" >&2
    echo "$out" | grep -E '^FAIL|^      |not found' >&2
    exit 2
fi
exit 0
