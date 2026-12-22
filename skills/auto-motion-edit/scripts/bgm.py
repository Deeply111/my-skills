#!/usr/bin/env python3
# 出处：参考 FredTalk 官方 skill fred-remotion-output/scripts/bgm.py、bgm_policy.py（MIT License）：
# 音乐按采样精确裁到片长、内部选段补足+交叉淡化、混音只做一次、AAC 实测真峰值、视频流 hash 核对。
# 本地改动（2026-12-18）：去掉 Fred 私人音乐/机器绑定/静音区间计划；加淡入淡出、按人声响度定音乐电平、
# sidechain 闪避；峰值超标时只降音乐（官方是总线限幅，会碰到人声，这里不用）。
"""可选背景音乐：用户给了音乐文件才加，不默认加。

硬规矩：不处理用户人声。人声（口播+音效的整段混音）不做响度标准化、不压缩、不 EQ、不限幅，
只调音乐。混完 AAC 实测真峰值超过 -1 dBTP 时降音乐重混，不降人声。混音只做一次，AAC 只编一次。

流程：
  1. 音乐：重采样 48k 立体声；比片子短就保留开头、用内部 45%-90% 段循环补足（接缝交叉淡化）；
     按采样裁到片长；淡入、淡出；电平 = 人声整体响度 + --music-rel（默认 -16 LU，即比人声低 16 LU）；
  2. 闪避：以人声为 sidechain 压音乐（sidechaincompress），说话时音乐再低约 8-12 dB，停顿时回来；
  3. 人声 + 音乐 amix（normalize=0，纯相加）→ PCM；核对“混音 - 音乐 = 原人声”逐采样一致；
  4. 视频流 copy + AAC 320k 封装一次，实测真峰值；> -1 dBTP 就音乐再降 3 dB 重来（最多 5 次）；
  5. 核对视频流 hash 未变、帧数未变；旁边写 <输出>.bgm.json 记录。

用法：
  python bgm.py --video 无BGM成片.mp4 --bgm 音乐.mp3 --out 成片_BGM.mp4
  python bgm.py --video 静音画面.mp4 --voice-audio 混音.wav --bgm 音乐.wav --out 成片.mp4   # render.py final 用这个，人声是 PCM，AAC 只编一次
可调：--music-rel -16  --fade-in 2  --fade-out 3  --no-duck  --loop-crossfade 1.0
"""
from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import math
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

RATE = 48000
TP_LIMIT = -1.0


def run(args: list) -> str:
    r = subprocess.run([str(a) for a in args], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        raise SystemExit(f"命令失败：{' '.join(map(str, args))[:200]}\n{r.stderr[-1500:]}")
    return r.stdout + r.stderr


def digest(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def probe(path: Path) -> dict:
    return json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
                                     capture_output=True, text=True, encoding="utf-8", errors="replace", check=True).stdout)


def loudness(path: Path) -> dict:
    log = run(["ffmpeg", "-hide_banner", "-nostats", "-nostdin", "-i", path, "-vn", "-af", "ebur128=peak=true",
               "-f", "null", "-"])
    s = log[log.rfind("Summary:"):]
    i = re.search(r"I:\s*([-\d.]+) LUFS", s)
    tp = re.search(r"Peak:\s*([-\d.inf]+)", s)
    return {"lufs": float(i[1]) if i else -math.inf, "truePeakDbtp": float(tp[1]) if tp else -math.inf}


def raw_f32(path: Path, samples: int) -> np.ndarray:
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-af",
                          f"aresample={RATE},aformat=sample_fmts=flt:channel_layouts=stereo,apad=whole_len={samples},"
                          f"atrim=end_sample={samples}", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32)


def music_segments(duration: float, src: float, crossfade: float) -> list[tuple[float, float]]:
    """官方做法：够长就从头裁；不够就保留开头，之后重复内部 45%-90% 段（接缝交叉淡化）。"""
    if duration <= src:
        return [(0.0, duration)]
    loop = (src * 0.45, src * 0.9)
    if loop[1] - loop[0] <= crossfade * 2:
        raise SystemExit(f"音乐太短（{src:.1f}s），无法循环补足")
    segs, length = [(0.0, src)], src
    while length < duration:
        segs.append(loop)
        length += loop[1] - loop[0] - crossfade
    return segs


def build_bed(music: Path, voice: Path, out: Path, *, samples: int, duration: float, music_src: float,
              gain_db: float, fade_in: float, fade_out: float, crossfade: float, duck: bool) -> list:
    segs = music_segments(duration, music_src, crossfade)
    f = [f"[0:a]aresample={RATE},aformat=sample_fmts=flt:channel_layouts=stereo,asplit={len(segs)}"
         + "".join(f"[s{i}]" for i in range(len(segs)))]
    for i, (a, b) in enumerate(segs):
        f.append(f"[s{i}]atrim=start={a}:end={b},asetpts=PTS-STARTPTS[p{i}]")
    cur = "p0"
    for i in range(1, len(segs)):
        f.append(f"[{cur}][p{i}]acrossfade=d={crossfade}:c1=qsin:c2=qsin[j{i}]")
        cur = f"j{i}"
    fo_start = max(0.0, duration - fade_out)
    f.append(f"[{cur}]atrim=end_sample={samples},asetpts=PTS-STARTPTS,afade=t=in:st=0:d={fade_in},"
             f"afade=t=out:st={fo_start:.6f}:d={fade_out},volume={gain_db:.2f}dB[m]")
    if duck:
        f.append(f"[1:a]aresample={RATE},aformat=sample_fmts=flt:channel_layouts=stereo,apad=whole_len={samples},"
                 f"atrim=end_sample={samples}[sc]")
        # 人声只作控制信号，不进输出；说话时音乐被压，停顿时 0.5s 回来
        f.append("[m][sc]sidechaincompress=threshold=0.02:ratio=4:attack=30:release=500:makeup=1:knee=4[bed]")
    else:
        f.append("[m]anull[bed]")
    run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-i", music, "-i", voice, "-filter_complex", ";".join(f),
         "-map", "[bed]", "-c:a", "pcm_f32le", out])
    return [list(s) for s in segs]


def mix(video: Path, music: Path, out: Path, voice_audio: Path | None, *, music_rel: float, fade_in: float,
        fade_out: float, crossfade: float, duck: bool) -> dict:
    video, music, out = video.resolve(), music.resolve(), out.resolve()
    if out.exists():
        raise SystemExit(f"{out} 已存在，换个输出名（不覆盖）")
    info = probe(video)
    vs = next(s for s in info["streams"] if s["codec_type"] == "video")
    num, den = map(int, vs["avg_frame_rate"].split("/"))
    frames = int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries",
                                 "stream=nb_read_packets", "-of", "csv=p=0", str(video)],
                                capture_output=True, text=True, encoding="utf-8", errors="replace", check=True).stdout.strip().rstrip(","))
    duration = frames * den / num
    samples = round(duration * RATE)
    music_src = float(probe(music)["format"]["duration"])
    music_sha, video_sha = digest(music), digest(video)
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="bgm-") as td:
        tmp = Path(td)
        if voice_audio:
            voice = voice_audio.resolve()
        else:
            if not any(s["codec_type"] == "audio" for s in info["streams"]):
                raise SystemExit("视频没有音轨，也没给 --voice-audio")
            voice = tmp / "voice.wav"   # 从成片取出原混音（若是 AAC，会多一代编码；render.py 会直接给 PCM）
            run(["ffmpeg", "-v", "error", "-y", "-i", video, "-map", "0:a:0", "-c:a", "pcm_f32le", voice])
            print("提示：人声取自成片里的已编码音轨，最终会再编一次 AAC；要只编一次请用 --voice-audio 给 PCM")
        voice_sha = digest(voice)
        v_loud = loudness(voice)
        m_loud = loudness(music)
        base_gain = (v_loud["lufs"] + music_rel) - m_loud["lufs"]
        print(f"人声 {v_loud['lufs']:.1f} LUFS / {v_loud['truePeakDbtp']:.1f} dBTP；音乐原始 {m_loud['lufs']:.1f} LUFS；"
              f"音乐增益 {base_gain:+.1f} dB（目标比人声低 {-music_rel:g} LU，说话时再闪避）")
        voice_raw = raw_f32(voice, samples)
        attempts = []
        gain = base_gain
        for k in range(6):
            bed, mixed, cand = tmp / "bed.wav", tmp / "mix.wav", tmp / "cand.mp4"
            segs = build_bed(music, voice, bed, samples=samples, duration=duration, music_src=music_src, gain_db=gain,
                             fade_in=fade_in, fade_out=fade_out, crossfade=crossfade, duck=duck)
            run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-i", voice, "-i", bed, "-filter_complex",
                 f"[0:a]aresample={RATE},aformat=sample_fmts=flt:channel_layouts=stereo,apad=whole_len={samples},"
                 f"atrim=end_sample={samples}[v];[v][1:a]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[o]",
                 "-map", "[o]", "-c:a", "pcm_f32le", mixed])
            # 证明人声没被动：混音 - 音乐 = 原人声（逐采样）
            resid = float(np.abs(raw_f32(mixed, samples) - raw_f32(bed, samples) - voice_raw).max())
            run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-i", video, "-i", mixed, "-map", "0:v:0", "-map", "1:a:0",
                 "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-t", f"{duration:.6f}", "-movflags", "+faststart", cand])
            meas = loudness(cand)
            attempts.append({"musicGainDb": round(gain, 2), **meas, "voiceResidualMax": resid,
                             "passed": meas["truePeakDbtp"] <= TP_LIMIT})
            print(f"  第 {k + 1} 次：音乐 {gain:+.1f} dB → 成片 {meas['lufs']:.1f} LUFS / {meas['truePeakDbtp']:.1f} dBTP；"
                  f"混音-音乐-人声 最大差 {resid:.2e}")
            if resid > 1e-5:
                raise SystemExit("混音里的人声和原人声不一致，停止（不应发生）")
            if meas["truePeakDbtp"] <= TP_LIMIT:
                break
            if v_loud["truePeakDbtp"] > TP_LIMIT - 0.3:
                print(f"  注意：人声本身真峰值 {v_loud['truePeakDbtp']:.1f} dBTP 已接近/超过上限：按规矩不动人声，降音乐也压不下来，"
                      "保留这一版并请检查口播/音效音量")
                break
            gain -= 3
        # 视频流原样
        def vhash(p: Path) -> str:
            return run(["ffmpeg", "-v", "error", "-i", p, "-map", "0:v:0", "-c:v", "copy", "-f", "hash", "-hash",
                        "sha256", "-"]).strip()
        if vhash(video) != vhash(cand):
            raise SystemExit("视频流在封装时变了（不应发生）")
        shutil.move(str(cand), str(out))  # 临时目录可能在另一块盘，os.replace 跨盘会失败
    report = {"input": str(video), "inputSha256": video_sha, "voiceAudio": str(voice_audio) if voice_audio else "(取自视频)",
              "voiceSha256": voice_sha, "voiceLoudness": v_loud, "music": str(music), "musicSha256": music_sha,
              "musicLoudness": m_loud, "musicRelLU": music_rel, "segments": segs, "loopCrossfade": crossfade,
              "fadeIn": fade_in, "fadeOut": fade_out, "duck": duck, "durationSeconds": duration, "videoFrames": frames,
              "attempts": attempts, "voiceUntouched": True, "videoStreamUnchanged": True, "aacEncodes": 1,
              "output": str(out), "outputSha256": digest(out), "seamListened": False}
    out.with_suffix(".bgm.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"输出 {out}（记录 {out.with_suffix('.bgm.json').name}）")
    return report


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--video", type=Path, required=True)
    p.add_argument("--bgm", type=Path, required=True, help="用户提供的音乐文件")
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--voice-audio", type=Path, help="人声整段混音 PCM（不给就取视频音轨）")
    p.add_argument("--music-rel", "--music-db", dest="music_rel", type=float, default=-16.0,
                   help="音乐整体响度相对人声（LU），默认 -16")
    p.add_argument("--fade-in", type=float, default=2.0)
    p.add_argument("--fade-out", type=float, default=3.0)
    p.add_argument("--loop-crossfade", type=float, default=1.0)
    p.add_argument("--no-duck", action="store_true")
    a = p.parse_args()
    mix(a.video, a.bgm, a.out, a.voice_audio, music_rel=a.music_rel, fade_in=a.fade_in, fade_out=a.fade_out,
        crossfade=a.loop_crossfade, duck=not a.no_duck)


if __name__ == "__main__":
    main()
