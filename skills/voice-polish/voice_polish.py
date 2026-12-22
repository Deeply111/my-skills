"""口播人声后期：一条命令把发糊的人声处理清楚。

处理链（顺序固定）：
  高通 80Hz → 降噪 → EQ 削闷区 / 提清晰度 / 提空气感 → 压缩 → 去齿音
  → 两遍响度标准化（默认 -14 LUFS，真峰值 -1 dB）

用法：
  python voice_polish.py 文件或文件夹 [更多文件...] [选项]

输入可以是视频（画面原样复制，只换声音）或音频。
输出写在原文件旁边，文件名加 “_清晰” 后缀，原文件不动。
"""

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

VIDEO_EXT = {".mp4", ".mov", ".mkv", ".m4v", ".avi", ".webm"}
AUDIO_EXT = {".wav", ".mp3", ".m4a", ".aac", ".flac", ".ogg"}

# 不同声音的“发糊”频段不一样
MUD_FREQ = {"male": 200, "female": 300, "auto": 250}

# 三档力度：降噪量(dB)、削闷区(dB)、提清晰度(dB)、提空气感(dB)、压缩比
STRENGTH = {
    "light":  dict(nr=8,  mud=-2, presence=1.5, air=1.0, ratio=2.5),
    "normal": dict(nr=12, mud=-3, presence=2.0, air=1.5, ratio=3.0),
    "strong": dict(nr=18, mud=-4, presence=3.0, air=2.0, ratio=4.0),
}

AUDIO_CODEC = {
    ".wav": ["-c:a", "pcm_s16le"],
    ".flac": ["-c:a", "flac"],
    ".mp3": ["-c:a", "libmp3lame", "-b:a", "256k"],
    ".m4a": ["-c:a", "aac", "-b:a", "256k"],
    ".aac": ["-c:a", "aac", "-b:a", "256k"],
    ".ogg": ["-c:a", "libvorbis", "-q:a", "7"],
}


def build_chain(voice: str, strength: str, denoise: bool) -> str:
    s = STRENGTH[strength]
    parts = ["highpass=f=80"]
    if denoise:
        # tn=1：跟踪噪声变化；nf：噪声底估计
        parts.append(f"afftdn=nr={s['nr']}:nf=-50:tn=1")
    parts += [
        f"equalizer=f={MUD_FREQ[voice]}:t=q:w=1.5:g={s['mud']}",
        f"equalizer=f=3000:t=q:w=1:g={s['presence']}",
        f"highshelf=f=10000:g={s['air']}",
        # threshold 0.1 ≈ -20 dB；makeup 1.6 ≈ +4 dB
        f"acompressor=threshold=0.1:ratio={s['ratio']}:attack=10:release=80:makeup=1.6",
        "deesser=i=0.4",
    ]
    return ",".join(parts)


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")


def measure(src: Path, chain: str, lufs: float, tp: float):
    """第一遍：测出处理后的响度，给第二遍做精确的线性标准化。"""
    af = f"{chain},loudnorm=I={lufs}:TP={tp}:LRA=11:print_format=json"
    r = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-vn", "-af", af, "-f", "null", "-"])
    m = re.search(r"\{\s*\"input_i\".*?\}", r.stderr, re.S)
    if not m:
        raise RuntimeError("测量响度失败：\n" + r.stderr[-1500:])
    return json.loads(m.group(0))


def _loud_json(path: Path):
    r = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-vn",
             "-af", "loudnorm=print_format=json", "-f", "null", "-"])
    m = re.search(r"\{\s*\"input_i\".*?\}", r.stderr, re.S)
    return json.loads(m.group(0)) if m else None


def integrated(path: Path) -> float:
    d = _loud_json(path)
    if not d:
        raise RuntimeError(f"无法测量响度：{path.name}")
    return float(d["input_i"])


def loudness_of(path: Path) -> str:
    d = _loud_json(path)
    if not d:
        return "?"
    return f"{float(d['input_i']):.1f} LUFS，峰值 {float(d['input_tp']):.1f} dB"


def process(src: Path, args) -> Path:
    ext = src.suffix.lower()
    is_video = ext in VIDEO_EXT
    out = src.with_name(f"{src.stem}{args.suffix}{src.suffix}")
    if out.exists() and not args.overwrite:
        raise RuntimeError(f"输出已存在：{out.name}（加 --overwrite 覆盖）")

    chain = build_chain(args.voice, args.strength, not args.no_denoise)
    m = measure(src, chain, args.lufs, args.tp)
    # 补到目标响度，再用限幅器压住峰值（比 loudnorm 线性模式更能稳定达到目标）
    gain = args.lufs - float(m["input_i"])
    limit = 10 ** ((args.tp - 0.5) / 20)  # 留 0.5 dB 余量给真峰值

    # 限幅会吃掉一点响度：渲染后实测，差多少补多少，最多 3 次
    for _ in range(3):
        af = (f"{chain},volume={gain:.2f}dB,"
              f"alimiter=limit={limit:.4f}:attack=5:release=50:level=false,aresample=48000")
        cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src)]
        if is_video:
            cmd += ["-map", "0:v?", "-map", "0:a:0", "-c:v", "copy", "-af", af,
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"]
        else:
            cmd += ["-vn", "-af", af] + AUDIO_CODEC.get(ext, ["-c:a", "pcm_s16le"])
        cmd.append(str(out))

        r = run(cmd)
        if r.returncode != 0:
            raise RuntimeError("处理失败：\n" + r.stderr[-1500:])
        diff = args.lufs - integrated(out)
        if abs(diff) <= 0.5:
            break
        gain += diff
    return out


def collect(paths):
    files = []
    for p in map(Path, paths):
        if p.is_dir():
            files += sorted(f for f in p.iterdir()
                            if f.suffix.lower() in VIDEO_EXT | AUDIO_EXT and "_清晰" not in f.stem)
        elif p.is_file():
            files.append(p)
        else:
            print(f"找不到：{p}", file=sys.stderr)
    return files


def main():
    ap = argparse.ArgumentParser(description="口播人声后期：让发糊的人声变清楚")
    ap.add_argument("inputs", nargs="+", help="视频/音频文件，或包含它们的文件夹")
    ap.add_argument("--voice", choices=["auto", "male", "female"], default="auto",
                    help="声音类型，决定削哪个闷区频点（男 200Hz / 女 300Hz / 默认 250Hz）")
    ap.add_argument("--strength", choices=["light", "normal", "strong"], default="strong",
                    help="处理力度，默认 strong")
    ap.add_argument("--no-denoise", action="store_true", help="跳过降噪（录音很干净时用）")
    ap.add_argument("--lufs", type=float, default=-14.0, help="目标响度，默认 -14（短视频平台）")
    ap.add_argument("--tp", type=float, default=-1.0, help="真峰值上限，默认 -1 dB")
    ap.add_argument("--suffix", default="_清晰", help="输出文件名后缀")
    ap.add_argument("--overwrite", action="store_true", help="覆盖已存在的输出")
    args = ap.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit("没找到 ffmpeg，请先安装：winget install Gyan.FFmpeg")

    files = collect(args.inputs)
    if not files:
        sys.exit("没有可处理的文件")

    ok = 0
    for f in files:
        print(f"处理中：{f.name}")
        try:
            before = loudness_of(f)
            out = process(f, args)
            print(f"  处理前：{before}")
            print(f"  处理后：{loudness_of(out)}")
            print(f"  已保存：{out}")
            ok += 1
        except Exception as e:  # noqa: BLE001
            print(f"  失败：{e}", file=sys.stderr)
    print(f"完成 {ok}/{len(files)} 个")
    sys.exit(0 if ok == len(files) else 1)


if __name__ == "__main__":
    main()
