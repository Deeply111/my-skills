#!/usr/bin/env python3
# 出处：FredTalk 官方 skill fred-remotion-output/scripts/motion_audit.py（MIT License）。
# 本地改动（2026-12-18）：右上角台标区域也遮掉；可对整片跑并用 --timing 把发现换算到段号和段内秒；
# 新增“局部持续动态”降级：move/slow 若只发生在画面一小部分（播放头、打字、计数、小播放窗、虚化实拍底），
# 降为提醒；整幅画面一起变的慢推/慢移仍阻止。校准数据见 references/checks-and-output.md。
"""找成片/分段里“慢”或“定住”的区间。

静帧看不出“缓慢推进 / 定格凑时长 / 纯滚动干播”，这个检查读真实视频。每个采样帧
和上一帧比（每步变化），也和 hold 秒之后比（净变化）：

- hold：画面几乎不变超过 --max-hold 秒（定格、干等、凑时长）。
- slow：画面一直在动，但每步都很小，超过 --max-slow 秒（慢推、慢滚、卡片漂移）。
- move：一次运动（一条缓动曲线）超过 --max-move 秒。
- scroll：纯滚动/平移超过 --max-scroll 秒。

默认裁掉底部字幕条（我们的黑底字幕盒在 1080 画布 y≈953-1054）并遮掉右上角台标
（x>1540, y<130），所以“画面定住、只有字幕在换”照样会报。结果是待查清单，不是结论：
读停顿、认可的实拍 B-roll 可以用 --allow 豁免。

用法：
  python motion_audit.py out/成片.mp4 --timing src/timing.json
  python motion_audit.py S01.mp4 S02.mp4 ...
  python motion_audit.py --dir out/segments --allow S02 --allow S09:0-1.5 --json audit.json
--timing：对整片跑时把每条发现换算成“段号 + 段内秒”，--allow 也就能按段号写。
退出码：有未豁免的阻止级发现时为 1（作为 4K 正式渲染的门槛）；视频读不了为 2。
2-3 秒的停留只是提醒。
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from dataclasses import dataclass, asdict
from pathlib import Path

import numpy as np

W, H = 192, 108
BADGE_X, BADGE_Y = 1540, 130   # 1920×1080 画布上的右上角台标区域（我们的台标约 1620-1895 × 35-120）
BLOCKING = {"hold", "slow", "move", "scroll"}
LABELS = {"hold": "定格/干等", "hold-warn": "停留偏长（提醒）", "slow": "缓慢漂移", "move": "单次运动过长（慢推/慢移）",
          "scroll": "纯滚动过长", "nonstop": "持续运动不停稳（提醒）",
          "local": "局部持续动态（提醒：播放窗/打字/计数/播放头等，确认是有意的）"}


@dataclass
class Finding:
    segment: str
    kind: str  # hold | hold-warn | slow | move | scroll | nonstop | local
    start: float
    end: float
    meanStep: float
    netChange: float

    @property
    def duration(self) -> float:
        return round(self.end - self.start, 2)


def read_frames(path: Path, fps: float) -> np.ndarray:
    cmd = [
        "ffmpeg", "-v", "error", "-i", str(path),
        "-vf", f"fps={fps},scale={W}:{H}:flags=area,format=gray",
        "-f", "rawvideo", "-",
    ]
    raw = subprocess.run(cmd, check=True, capture_output=True).stdout
    frames = np.frombuffer(raw, dtype=np.uint8)
    n = frames.size // (W * H)
    return frames[: n * W * H].reshape(n, H, W).astype(np.float32)


def crop_picture(frames: np.ndarray, subtitle_band: float, badge: bool = True) -> np.ndarray:
    keep = int(round(H * (1 - subtitle_band)))
    out = frames[:, :keep, :].copy()
    if badge:  # 台标区域置成常数：台标自己的入场/闪动不算画面运动
        out[:, : int(round(BADGE_Y * H / 1080)), int(round(BADGE_X * W / 1920)):] = 0
    return out


def runs(mask: np.ndarray):
    start = None
    for i, flag in enumerate(list(mask) + [False]):
        if flag and start is None:
            start = i
        elif not flag and start is not None:
            yield start, i
            start = None


def translation(a: np.ndarray, b: np.ndarray) -> tuple[int, int, float]:
    """Global shift b≈shift(a) by phase correlation, plus residual after the shift."""
    fa = np.fft.fft2(a - a.mean())
    fb = np.fft.fft2(b - b.mean())
    r = fa * np.conj(fb)
    r /= np.abs(r) + 1e-6
    corr = np.fft.ifft2(r).real
    dy, dx = np.unravel_index(int(corr.argmax()), corr.shape)
    h, w = a.shape
    if dy > h // 2:
        dy -= h
    if dx > w // 2:
        dx -= w
    shifted = np.roll(a, (-dy, -dx), axis=(0, 1))
    ys = slice(max(0, -dy) + 2, h - max(0, dy) - 2)
    xs = slice(max(0, -dx) + 2, w - max(0, dx) - 2)
    if ys.start >= ys.stop or xs.start >= xs.stop:
        return int(dy), int(dx), float(np.abs(a - b).mean())
    return int(dy), int(dx), float(np.abs(shifted[ys, xs] - b[ys, xs]).mean())


def count_peaks(values: np.ndarray) -> int:
    """Separate accelerations inside one motion run (one ease curve = 1)."""
    if len(values) < 3:
        return 1
    v = np.convolve(values, np.ones(3) / 3, mode="same")
    top = float(v.max())
    peaks = [i for i in range(1, len(v) - 1)
             if v[i] >= v[i - 1] and v[i] >= v[i + 1] and v[i] >= 0.35 * top]
    if not peaks:
        return 1
    count, last = 1, peaks[0]
    for p in peaks[1:]:
        if float(v[last:p + 1].min()) < 0.6 * min(v[last], v[p]):
            count += 1
            last = p
        elif v[p] > v[last]:
            last = p
    return count


def spread(frames: np.ndarray, a: int, b: int, gy: int = 4, gx: int = 6) -> float:
    """运动铺开程度：每一步里，有内容的格子（4×6 网格、格内不是纯色）中有多少格在变，取中位数。
    镜头推拉/整体平移时几乎所有有内容的格子都在变（实测 0.70-0.86）；播放头、打字机、数字滚动、
    嵌入的小播放窗只占几格（FT90 复刻与原片实测 0.05-0.41）。"""
    h, w = frames.shape[1:]
    vals = []
    for i in range(a, min(b, len(frames) - 1)):
        d = np.abs(frames[i + 1] - frames[i])
        tot = moved = 0
        for y in range(gy):
            for x in range(gx):
                ys, xs = slice(y * h // gy, (y + 1) * h // gy), slice(x * w // gx, (x + 1) * w // gx)
                if frames[i][ys, xs].std() < 4:
                    continue
                tot += 1
                moved += (d[ys, xs] > 6).mean() > 0.01
        vals.append(moved / tot if tot else 0.0)
    return float(np.median(vals)) if vals else 0.0


def analyse(frames: np.ndarray, fps: float, *, step_still: float, step_slow: float,
            max_hold: float, max_slow: float, max_move: float, max_scroll: float,
            cut_step: float, name: str, max_hold_block: float = 3.0,
            max_nonstop: float = 3.0, local_spread: float = 0.5) -> list[Finding]:
    if len(frames) < 3:
        return []
    step = np.abs(np.diff(frames, axis=0)).mean(axis=(1, 2))  # step i = frame i -> i+1
    findings: list[Finding] = []

    def net(a: int, b: int) -> float:
        return float(np.abs(frames[b] - frames[a]).mean())

    def add(kind: str, a: int, b: int) -> None:
        if kind in ("move", "slow") and local_spread > 0 and spread(frames, a, b) < local_spread:
            kind = "local"  # 只有画面局部在动：不是慢镜头，降为提醒
        findings.append(Finding(name, kind, round(a / fps, 2), round(b / fps, 2),
                                round(float(step[a:b].mean()), 3), round(net(a, b), 2)))

    # hold: the picture does not change (a single tiny jitter does not end a hold)
    still = step < step_still
    for a, b in list(runs(~still)):  # one jittery frame = up to two small steps
        if 0 < a and b < len(still) and b - a <= 2 and float(step[a:b].max()) < step_slow:
            still[a:b] = True
    for a, b in runs(still):
        dur = (b - a) / fps
        if dur >= max_hold:
            add("hold" if dur >= max_hold_block else "hold-warn", a, b)

    moving = step >= step_still
    for i in range(1, len(moving) - 1):  # bridge one-sample dips
        if not moving[i] and moving[i - 1] and moving[i + 1]:
            moving[i] = True
    for a, b in runs(moving):
        dur = (b - a) / fps
        seg = step[a:b]
        if dur > max_slow and float(seg.max()) < step_slow:
            add("slow", a, b)  # creeping drift, every step tiny
            continue
        if seg.max() >= cut_step:
            # split at hard cuts; the cut step itself belongs to neither piece
            pieces, prev = [], a
            for c in [a + i for i, v in enumerate(seg) if v >= cut_step]:
                pieces.append((prev, c))
                prev = c + 1
            pieces.append((prev, b))
            pieces = [(x, y) for x, y in pieces if y - x >= 2]
        else:
            pieces = [(a, b)]
        for x, y in pieces:
            d = (y - x) / fps
            if d <= max_move:
                continue
            shifts = [translation(frames[i], frames[i + 1]) for i in range(x, y)]
            pan = sum(1 for k, (dy, dx, res) in enumerate(shifts)
                      if (dy or dx) and res < 0.8 * step[x + k])
            if d > max_scroll and pan / (y - x) >= 0.5:
                add("scroll", x, y)  # long pure scroll/pan of a page
            elif count_peaks(step[x:y]) == 1:
                add("move", x, y)  # one camera/object move that takes too long
            elif d > max_nonstop:
                add("nonstop", x, y)  # keeps moving, never settles for reading
    findings.sort(key=lambda f: f.start)
    return findings


def load_pages(timing: Path | None) -> list[tuple[str, float, float]]:
    """timing.json -> [(段号, 全片起点秒, 全片终点秒)]。"""
    if not timing:
        return []
    t = json.loads(timing.read_text(encoding="utf-8"))
    fps = t["fps"]
    return [(p["stableId"], p["globalStartFrame"] / fps, (p["globalStartFrame"] + p["frames"]) / fps) for p in t["pages"]]


def locate(f: Finding, pages: list[tuple[str, float, float]]) -> str:
    """'S05 2.3-4.1s'：发现落在哪一段（跨段时列出首尾两段）。"""
    if not pages:
        return ""
    hit = [p for p in pages if p[1] < f.end and f.start < p[2]] or [pages[-1]]
    a, b = hit[0], hit[-1]
    if a is b:
        return f"{a[0]} {f.start - a[1]:.1f}-{f.end - a[1]:.1f}s"
    return f"{a[0]} {f.start - a[1]:.1f}s → {b[0]} {f.end - b[1]:.1f}s"


def parse_allow(values: list[str]) -> dict[str, list[tuple[float, float]]]:
    allow: dict[str, list[tuple[float, float]]] = {}
    for value in values:
        name, _, span = value.partition(":")
        if span:
            a, _, b = span.partition("-")
            try:
                window = (float(a) if a else 0.0, float(b) if b else float("inf"))
            except ValueError:
                raise SystemExit(f"--allow 格式应为 段号 或 段号:起-止，收到 {value!r}")
            allow.setdefault(name, []).append(window)
        else:
            allow.setdefault(name, []).append((0.0, float("inf")))
    return allow


def is_allowed(f: Finding, allow, pages=None) -> bool:
    if any(a <= f.start and f.end <= b + 0.05 for a, b in allow.get(f.segment, [])):
        return True
    # 整片 + timing：发现跨几段，就要求每段里的那一截都在该段的豁免区间内（段内秒）
    hit = [(sid, s0, s1) for sid, s0, s1 in pages or [] if s0 < f.end and f.start < s1]
    return bool(hit) and all(
        any(a <= max(f.start, s0) - s0 + 0.05 and min(f.end, s1) - s0 <= b + 0.05 for a, b in allow.get(sid, []))
        for sid, s0, s1 in hit)


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("videos", nargs="*", type=Path)
    p.add_argument("--dir", type=Path, help="audit every .mp4 in this folder (name = segment id)")
    p.add_argument("--timing", type=Path, help="整片对应的 src/timing.json：发现换算成段号+段内秒，--allow 可写段号")
    p.add_argument("--fps", type=float, default=10.0,
                   help="sampling rate; the per-sample thresholds below are calibrated at 10")
    p.add_argument("--subtitle-band", type=float, default=0.13,
                   help="bottom fraction ignored (burned subtitles); 0 to keep")
    p.add_argument("--no-badge-mask", action="store_true", help="不遮右上角台标")
    p.add_argument("--step-still", type=float, default=0.12,
                   help="mean abs change per sample (0-255) below which the picture counts as still")
    p.add_argument("--step-slow", type=float, default=0.9,
                   help="per-sample change below which motion counts as slow")
    p.add_argument("--max-hold", type=float, default=2.0,
                   help="seconds; longer still picture is listed as a warning (reading pause is 0.85-1.65s)")
    p.add_argument("--max-hold-block", type=float, default=3.0,
                   help="seconds; longer still picture blocks the 4K render")
    p.add_argument("--max-slow", type=float, default=1.2, help="seconds of creeping drift")
    p.add_argument("--max-move", type=float, default=1.4,
                   help="seconds; one camera/object move should land in ~0.6s")
    p.add_argument("--max-scroll", type=float, default=2.0, help="seconds of pure page scroll/pan")
    p.add_argument("--cut-step", type=float, default=80.0,
                   help="per-sample change treated as a hard cut (fast scrolls reach ~50)")
    p.add_argument("--local-spread", type=float, default=0.5,
                   help="move/slow 的运动铺开程度低于此值降为“局部持续动态”提醒；0 = 关闭（与官方原版一致）")
    p.add_argument("--allow", action="append", default=[],
                   help="SEG or SEG:start-end whitelisted (B-roll, approved hold)")
    p.add_argument("--json", type=Path, help="write findings here")
    args = p.parse_args(argv)

    videos = list(args.videos)
    if args.dir:
        videos += sorted(args.dir.glob("*.mp4"))
    if not videos:
        p.error("no videos")
    allow = parse_allow(args.allow)
    pages = load_pages(args.timing)
    if pages and len(videos) != 1:
        p.error("--timing 只用于对一条整片跑")

    report = []
    blocking = 0
    for path in videos:
        try:
            frames = crop_picture(read_frames(path, args.fps), args.subtitle_band, not args.no_badge_mask)
        except subprocess.CalledProcessError as exc:
            print(f"{path}: ffmpeg 读取失败：{exc.stderr.decode(errors='replace')[-300:]}", file=sys.stderr)
            return 2
        found = analyse(frames, args.fps, step_still=args.step_still, step_slow=args.step_slow,
                        max_hold=args.max_hold, max_slow=args.max_slow, max_move=args.max_move,
                        max_scroll=args.max_scroll, cut_step=args.cut_step, name=path.stem,
                        max_hold_block=args.max_hold_block, local_spread=args.local_spread)
        seg_total = round(len(frames) / args.fps, 2)
        for f in found:
            allowed = is_allowed(f, allow, pages)
            blocking += 0 if allowed or f.kind not in BLOCKING else 1
            label = "已豁免" if allowed else LABELS[f.kind]
            where = locate(f, pages)
            print(f"{f.segment}\t{f.start:6.2f}-{f.end:6.2f}s\t{f.duration:4.1f}s\t{label}"
                  f"\tstep={f.meanStep} net={f.netChange}" + (f"\t[{where}]" if where else ""))
            report.append({**asdict(f), "duration": f.duration, "allowed": allowed, "where": where})
        if not found:
            print(f"{path.stem}\tOK ({seg_total}s)")
    if args.json:
        args.json.write_text(json.dumps({"findings": report, "blocking": blocking,
                                         "params": {k: v for k, v in vars(args).items()
                                                    if k not in ("videos", "dir", "json")}},
                                        ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    warnings = sum(1 for f in report if f["kind"] not in BLOCKING and not f["allowed"])
    print(f"\n未豁免问题：{blocking} 处（阻止正式渲染）；提醒：{warnings} 处")
    return 1 if blocking else 0


if __name__ == "__main__":
    sys.exit(main())
