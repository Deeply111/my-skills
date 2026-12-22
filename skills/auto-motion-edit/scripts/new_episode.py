"""新建一期：拷模板工程 → 口播转 wav → 逐字时间转 SRT → 生成 episode.json（先一句一段）→ 台标 → npm ci → 切时间。
用法：python new_episode.py <工程目录> --voice 配音.wav --caps caps.json [--brand 苏格拉丁] [--no-install]
之后改 episode.json 的 segments（把句子并成段），再跑 python tools/build_timing.py。"""
import argparse, json, shutil, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('--voice', required=True); ap.add_argument('--caps', required=True)
ap.add_argument('--brand', default='苏格拉丁'); ap.add_argument('--no-install', action='store_true'); o = ap.parse_args()
D = Path(o.dir)
if D.exists() and any(D.iterdir()): sys.exit(f'{D} 已存在且不为空')
shutil.copytree(HERE.parent / 'template', D, dirs_exist_ok=True)
(D / 'public/audio').mkdir(parents=True, exist_ok=True)
# 只转封装格式，不做任何声音处理
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', o.voice, '-vn', '-ac', '2', '-ar', '48000', str(D / 'public/audio/voice.wav')], check=True)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(D / 'public/audio/voice.wav')], capture_output=True, text=True).stdout)
caps = json.loads(Path(o.caps).read_text(encoding='utf-8'))
ts = lambda s: f'{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}'
srt = []
for i, c in enumerate(caps):
    end = caps[i + 1]['t0'] if i + 1 < len(caps) else min(dur, c['t1'] + 0.5)
    srt.append(f"{i + 1}\n{ts(c['t0'])} --> {ts(end)}\n{''.join(ch for ch, _ in c['u'])}\n")
(D / 'voice.srt').write_text('\n'.join(srt), encoding='utf-8')
ep = {'episode': D.name, 'fps': 30, 'srt': 'voice.srt', 'voiceStatic': 'audio/voice.wav', 'audioEndSeconds': round(dur, 3), 'tailSeconds': 0.0,
      'segments': [[f'S{i + 1:02d}', i + 1, i + 1] for i in range(len(caps))]}
(D / 'episode.json').write_text(json.dumps(ep, ensure_ascii=False, indent=1), encoding='utf-8')
subprocess.run([sys.executable, str(HERE / 'brand.py'), str(HERE / 'assets/YouSheBiaoTiHei.ttf'), str(D / 'public/brand'), o.brand], check=True)
if not o.no_install: subprocess.run('npm ci', shell=True, cwd=D, check=True)
subprocess.run([sys.executable, 'tools/build_timing.py'], cwd=D, check=True)
print(f'ok：{D}，{len(caps)} 句，{dur:.1f} 秒。下一步：改 episode.json 的 segments、重跑 tools/build_timing.py，写 简报.md，再跑 plan.py init 生成 分镜.json')
