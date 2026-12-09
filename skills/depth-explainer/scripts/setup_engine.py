# Make sure the video-explainer engine is cloned and patched for Windows. Safe to run again.
#   python setup_engine.py [--root D:/claude项目/口播/_tools/video-explainer]
# Prints the engine scripts folder and the headless Chrome path that render.sh uses.
import argparse, glob, os, shutil, subprocess, sys

DEFAULT_ROOT = r"D:\claude项目\口播\_tools\video-explainer"
ap = argparse.ArgumentParser()
ap.add_argument("--root", default=os.environ.get("VE_ROOT", DEFAULT_ROOT))
a = ap.parse_args()
root = a.root
if not os.path.isdir(root):
    print("cloning video-explainer into", root)
    subprocess.run(["git", "clone", "--depth", "1", "https://github.com/petergyang/video-explainer", root], check=True)
S = os.path.join(root, "skills", "video-explainer", "scripts")

# 1) py launcher: venv python lives in Scripts/ on Windows
py = os.path.join(S, "py")
PY = '''#!/bin/bash
# Windows-patched: venv python lives in Scripts/.
V="${VIDEO_EXPLAINER_VENV:-$HOME/.cache/video-explainer/venv}"
pyx() { if [ -x "$V/Scripts/python.exe" ]; then echo "$V/Scripts/python.exe"; else echo "$V/bin/python"; fi; }
if [ ! -x "$(pyx)" ]; then python -m venv "$V" || exit 1; fi
P="$(pyx)"
"$P" -c "import numpy" 2>/dev/null || "$P" -m pip install -q --disable-pip-version-check numpy || exit 1
exec "$P" -B "$@"
'''
if "Windows-patched" not in open(py, encoding="utf-8").read():
    open(py, "w", encoding="utf-8", newline="\n").write(PY); print("patched py")

# 2) common.hf_cmd: npx cache is under %LOCALAPPDATA%\npm-cache, and "npx" needs .cmd
cp = os.path.join(S, "common.py")
s = open(cp, encoding="utf-8").read()
old = '    return ([_HF_BIN, *args] if _HF_BIN else ["npx", "-y", HF, *args])'
new = '''        if not _HF_BIN and os.name == "nt":   # Windows patch: npm cache lives in %LOCALAPPDATA%; run the .mjs with node
            for pkg in glob.glob(os.path.join(os.environ.get("LOCALAPPDATA", ""), "npm-cache", "_npx", "*", "node_modules", "hyperframes", "package.json")):
                try:
                    if json.load(open(pkg, encoding="utf-8")).get("version") == HF_VERSION:
                        mjs = os.path.join(os.path.dirname(pkg), "bin", "hyperframes.mjs")
                        if os.path.isfile(mjs):
                            _HF_BIN = mjs
                            break
                except Exception:
                    continue
    if _HF_BIN and _HF_BIN.endswith(".mjs"):
        return ["node", _HF_BIN, *args]
    return ([_HF_BIN, *args] if _HF_BIN else [("npx.cmd" if os.name == "nt" else "npx"), "-y", HF, *args])'''
if "Windows patch" not in s:
    assert old in s, "common.py changed upstream: re-check hf_cmd by hand"
    open(cp, "w", encoding="utf-8").write(s.replace(old, new)); print("patched common.py")

# 3) headless Chrome. A killed `hyperframes browser ensure` leaves a lock and every later render
#    waits on it forever ("Checking browser..."), so render.sh always passes the path explicitly.
chromes = sorted(glob.glob(os.path.expanduser(r"~/.cache/hyperframes/chrome/chrome-headless-shell/win64-*/chrome-headless-shell-win64/chrome-headless-shell.exe")))
if not chromes:
    print("no headless Chrome yet: run  npx.cmd -y hyperframes@0.9.79 browser ensure  once and let it finish")
    sys.exit(1)
for lock in glob.glob(os.path.expanduser("~/.cache/hyperframes/.chrome.install*.lock")):
    shutil.rmtree(lock, ignore_errors=True); print("removed stale lock", lock)
print("ENGINE", S)
print("CHROME", chromes[-1])
