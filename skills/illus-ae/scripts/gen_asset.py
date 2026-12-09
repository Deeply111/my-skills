# 用 Codex 内置 image_gen 出一张素材图：python gen_asset.py prompt.md out.png [--ref img ...]
import glob, os, shutil, subprocess, sys, tempfile
prompt, out = sys.argv[1], os.path.abspath(sys.argv[2])
refs = [os.path.abspath(p) for p in sys.argv[3:] if p != "--ref"]
codex = shutil.which("codex") or max(glob.glob(os.path.join(os.environ["LOCALAPPDATA"], "OpenAI", "Codex", "bin", "*", "codex.exe")), key=os.path.getmtime)
head = ("请用你的内置图片生成工具（image_gen）生成一张图。"
        f"生成后把图片文件复制到这个绝对路径：{out}。不要做别的事，不要修改任何其他文件。\n\n")
cmd = [codex, "exec", "--skip-git-repo-check", "-s", "workspace-write", "-C", os.path.dirname(out)]
for r in refs: cmd += ["-i", r]
cmd += ["-"]
log = out + ".log"
with open(log, "w", encoding="utf-8") as lf:
    subprocess.run(cmd, input=head + open(prompt, encoding="utf-8").read(), text=True, encoding="utf-8",
                   errors="replace", stdout=lf, stderr=subprocess.STDOUT, timeout=1200)
print("OK" if os.path.exists(out) else "MISSING", out)
