"""复刻已有片子时用：按本期 timing.json 的分段，从参考视频里抽和 tools/cmp.mjs 同一批时刻的帧，存成 <out>/<段>_NN.jpg。
用法（在工程目录里）：python <skill>/scripts/ref_frames.py 参考.mp4 <out目录>   之后 REF=<out目录> node tools/cmp.mjs S01 S02 …"""
import json, subprocess, sys
from pathlib import Path
src, out = sys.argv[1], Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
t = json.loads(Path('src/timing.json').read_text(encoding='utf-8'))
for p in t['pages']:
    d = p['frames'] / 30; n = max(4, min(16, int(d // 0.8))); g0 = p['globalStartFrame'] / 30
    for k in range(n):
        ts = g0 + 0.15 + k * (d - 0.3) / (n - 1)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{ts:.3f}', '-i', src, '-frames:v', '1', '-vf', 'scale=960:-2', '-q:v', '3', str(out / f"{p['stableId']}_{k:02d}.jpg")], check=True)
    print(p['stableId'], n)
