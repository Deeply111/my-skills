#!/bin/bash
# render.sh <project> preview [t1,t2,...]   -> work/preview/contact.jpg (~40 s)
# render.sh <project> final                 -> renders/<name>-vN.mp4 + qa.py report (~2 min for 15 s)
# Wraps the video-explainer engine with the Windows fixes: explicit Chrome path, UTF-8 Python.
P="$1"; MODE="${2:-preview}"; AT="$3"
ROOT="${VE_ROOT:-/d/claude项目/口播/_tools/video-explainer}"
S="$ROOT/skills/video-explainer/scripts"
CH=$(ls -d ~/.cache/hyperframes/chrome/chrome-headless-shell/win64-*/chrome-headless-shell-win64/chrome-headless-shell.exe 2>/dev/null | sort -V | tail -1)
[ -z "$CH" ] && { echo "no headless Chrome: run python setup_engine.py"; exit 1; }
export HYPERFRAMES_BROWSER_PATH="$(cygpath -w "$CH")" PYTHONUTF8=1
if [ "$MODE" = "preview" ]; then
  if [ -n "$AT" ]; then "$S/py" "$S/render.py" "$P" --preview --at "$AT" 2>&1 | tail -2
  else "$S/py" "$S/render.py" "$P" --preview 2>&1 | tail -2; fi
else
  "$S/py" "$S/render.py" "$P" 2>&1 | tail -2
  "$S/py" "$S/qa.py" "$P" 2>&1 | grep -E "^- \[|^\[(layout|contrast|lint)" | head -24
fi
