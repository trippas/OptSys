"""Read a Claude Code hook payload (JSON on stdin) and print one field.

    hook_input.py command   -> the shell command of a Bash / PowerShell call
    hook_input.py path      -> the edited file, relative to the repository
                               root with forward slashes (empty if outside it)
"""
import json
import os
import sys

data = json.load(sys.stdin)
tool_input = data.get("tool_input") or {}
what = sys.argv[1]

if what == "command":
    print(tool_input.get("command", ""))
elif what == "path":
    path = tool_input.get("file_path", "")
    root = os.environ.get("CLAUDE_PROJECT_DIR") or data.get("cwd") or os.getcwd()
    if path:
        rel = os.path.relpath(os.path.abspath(path), os.path.abspath(root))
        if not rel.startswith(".."):
            print(rel.replace(os.sep, "/"))
