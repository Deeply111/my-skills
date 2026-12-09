# 出片自检：抽帧拼一张 4x4 联系表 + 时长 + 响度
# python check_video.py video.mp4 out.png [--every 40]
import argparse, os, shutil, subprocess, tempfile
ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("out"); ap.add_argument("--every", type=int, default=40)
a = ap.parse_args()
# ffmpeg on Windows can choke on non-ASCII paths in filters: work from an ASCII temp copy
tmp = tempfile.mkdtemp(); src = os.path.join(tmp, "v.mp4"); shutil.copy(a.video, src)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vf", f"select='not(mod(n\\,{a.every}))',scale=480:-1,tile=4x4",
                "-frames:v", "1", os.path.join(tmp, "t.png")], check=True)
shutil.copy(os.path.join(tmp, "t.png"), a.out)
dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip()
vd = subprocess.run(["ffmpeg", "-hide_banner", "-i", src, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
lv = [l.split("] ")[-1] for l in vd.splitlines() if "mean_volume" in l or "max_volume" in l]
print("duration", dur, "|", " ".join(lv) or "NO AUDIO", "| sheet ->", a.out)
