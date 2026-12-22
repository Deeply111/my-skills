#!/usr/bin/env python3
# 出处：FredTalk 官方 skill fred-remotion-output/scripts/readability_audit.py（MIT License）。
# 本地改动（2026-12-18）：macOS Vision OCR（ocr_boxes.swift）换成 Windows 自带的 Windows.Media.Ocr
# （Python winrt 包，需系统装简体中文 OCR 语言），备选 rapidocr-onnxruntime；框高口径不同，阈值按后端分别
# 重新校准（数据见 references/checks-and-output.md）；字幕区/台标区按我们的版式；可用 --timing 换算段号。
"""找“满屏是字、但一个都读不清”的区间。

motion_audit.py 查的是动不动，查不出“画面一直在动，但界面字只有几像素、持续好几秒”
（例如整窗播放第三方录屏/网页）。这个检查读像素：每秒抽一帧（ffmpeg，1 fps），缩放到
1080 高，跑 OCR 拿文字框。每帧：

  1. 丢掉字幕区（底部 13%，我们的黑底字幕盒 y≈953-1054）和右上角台标区（x>1540, y<130）
     里的框，以及置信度过低的框（Windows OCR 不给置信度，按 1 算）；
  2. 统计：框数、最高框、可读面积占比 = 框高 ≥ MIN_READABLE_H 的框面积 / 全部文字面积；
  3. 框数 ≥ MIN_BOXES（字多）且可读占比 < MIN_SHARE（给观众看的大多是小字）→ 这一帧“看不清”。
     一枚大胶囊压在满屏小字上，面积不够照样算看不清。

连续看不清的秒合并成区间：≥ 3 秒阻止（退出码 1），≥ 2 秒提醒；单独一秒忽略（OCR 抖动、切点帧）。

OCR 后端与框高口径（1080 画布）：
  winocr（默认）：Windows.Media.Ocr。一行的框 = 该行所有字/词框的并集，高度≈字形墨迹高度
      （中文≈字号的 0.95-1.0 倍，字幕 47.5px 字 → 47px 框）。Vision 的框约是字形的 1.4 倍，
      所以官方的 24px 在这里对应约 17px；MIN_READABLE_H=17。
  rapid（备选）：rapidocr-onnxruntime，框带留白且小字框高有下限（11px 字也出 16-19px 框），MIN_READABLE_H=24；
      比 winocr 慢约 8 倍（195s 成片约 3 分钟），对 17-22px 中文偏严。
通过本检查 ≠ 满足“要读的字 ≥24px 字号”，那条仍要看图确认。

用法：
  python readability_audit.py out/成片.mp4 --timing src/timing.json
  python readability_audit.py --dir out/segments --allow S02 --allow S09:0-1.5 --json out.json
  python readability_audit.py 成片.mp4 --max-seconds 60 --dump stats.json   # 校准用
退出码：有未豁免的阻止级时为 1；工具失败为 2。
"""
from __future__ import annotations

import argparse
import asyncio
import json
import subprocess
import sys
import tempfile
from dataclasses import dataclass, asdict
from pathlib import Path

CANVAS_H = 1080
# 每个后端的框高口径不同，阈值分开（校准记录见 references/checks-and-output.md）
BACKENDS = {
    "winocr": {"min_readable_h": 17.0, "min_conf": 0.0},
    "rapid": {"min_readable_h": 24.0, "min_conf": 0.5},
}
MIN_SHARE = 0.45
MIN_BOXES = 8
BLOCK_SECONDS = 3
WARN_SECONDS = 2
SUBTITLE_BAND = 0.13           # 我们的字幕盒 y≈953-1054（1080 画布），953/1080 = 0.882
BADGE_X, BADGE_Y = 1540, 130   # 右上角台标约 1620-1895 × 35-120


@dataclass
class Finding:
    segment: str
    kind: str  # block | warn
    start: float
    end: float
    maxHeight: float
    boxes: int

    @property
    def duration(self) -> float:
        return round(self.end - self.start, 2)


def usable_boxes(boxes: list[dict], width: float, min_conf: float, height: float = CANVAS_H) -> list[dict]:
    """参与统计的框：不在字幕区和台标区、置信度够、有字。"""
    out = []
    for b in boxes:
        if b.get("conf", 1.0) < min_conf or not str(b.get("text", "")).strip():
            continue
        cx, cy = b["x"] + b["w"] / 2, b["y"] + b["h"] / 2
        if cy > height * (1 - SUBTITLE_BAND):
            continue
        if cx > BADGE_X * width / 1920 and cy < BADGE_Y:
            continue
        out.append(b)
    return out


def frame_stats(boxes: list[dict], min_h: float) -> tuple[int, float, float]:
    """(框数, 最高框 px, 可读面积占比)。"""
    total = sum(b["w"] * b["h"] for b in boxes)
    readable = sum(b["w"] * b["h"] for b in boxes if b["h"] >= min_h)
    return len(boxes), max((b["h"] for b in boxes), default=0.0), (readable / total if total else 1.0)


def is_unreadable(n_boxes: int, share: float, *, min_boxes: int = MIN_BOXES,
                  min_share: float = MIN_SHARE) -> bool:
    return n_boxes >= min_boxes and share < min_share


def merge_runs(flags: list[bool], stats: list[tuple[int, float, float]], *, name: str,
               block: int = BLOCK_SECONDS, warn: int = WARN_SECONDS) -> list[Finding]:
    """每个样本代表一秒 [i, i+1)。连续被标记的样本 → 发现。"""
    found: list[Finding] = []
    i, n = 0, len(flags)
    while i < n:
        if not flags[i]:
            i += 1
            continue
        j = i
        while j < n and flags[j]:
            j += 1
        length = j - i
        if length >= warn:
            seg = stats[i:j]
            found.append(Finding(name, "block" if length >= block else "warn", float(i), float(j),
                                 round(max(s[1] for s in seg), 1), max(s[0] for s in seg)))
        i = j
    return found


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


def load_pages(timing: Path | None) -> list[tuple[str, float, float]]:
    if not timing:
        return []
    t = json.loads(timing.read_text(encoding="utf-8"))
    fps = t["fps"]
    return [(p["stableId"], p["globalStartFrame"] / fps, (p["globalStartFrame"] + p["frames"]) / fps) for p in t["pages"]]


def locate(f: Finding, pages) -> str:
    if not pages:
        return ""
    hit = [p for p in pages if p[1] < f.end and f.start < p[2]] or [pages[-1]]
    a, b = hit[0], hit[-1]
    if a is b:
        return f"{a[0]} {f.start - a[1]:.1f}-{f.end - a[1]:.1f}s"
    return f"{a[0]} {f.start - a[1]:.1f}s → {b[0]} {f.end - b[1]:.1f}s"


def is_allowed(f: Finding, allow, pages=None) -> bool:
    if any(a <= f.start and f.end <= b + 1 for a, b in allow.get(f.segment, [])):
        return True
    # 整片 + timing：发现跨几段，就要求每段里的那一截都在该段的豁免区间内（段内秒）
    hit = [(sid, s0, s1) for sid, s0, s1 in pages or [] if s0 < f.end and f.start < s1]
    return bool(hit) and all(
        any(a <= max(f.start, s0) - s0 + 1 and min(f.end, s1) - s0 <= b + 1 for a, b in allow.get(sid, []))
        for sid, s0, s1 in hit)


# ---------------- OCR 后端 ----------------

def _winocr_engine():
    try:
        from winrt.windows.media.ocr import OcrEngine
        from winrt.windows.globalization import Language
    except ImportError as exc:
        raise RuntimeError("缺 winrt 包：python -m pip install --user winrt-runtime winrt-Windows.Media.Ocr "
                           "winrt-Windows.Graphics.Imaging winrt-Windows.Storage winrt-Windows.Storage.Streams "
                           "winrt-Windows.Foundation winrt-Windows.Foundation.Collections winrt-Windows.Globalization") from exc
    langs = [l.language_tag for l in OcrEngine.available_recognizer_languages]
    tag = next((t for t in langs if t.lower().startswith("zh-hans")), None)
    if not tag:
        raise RuntimeError(f"Windows OCR 没有简体中文（现有 {langs}）：设置 → 时间和语言 → 语言 → 添加“中文(简体)”并勾选 OCR/光学字符识别")
    return OcrEngine.try_create_from_language(Language(tag))


def ocr_winocr(frames: list[Path]) -> list[dict]:
    from winrt.windows.storage import StorageFile, FileAccessMode
    from winrt.windows.graphics.imaging import BitmapDecoder
    engine = _winocr_engine()

    async def one(path: Path) -> dict:
        f = await StorageFile.get_file_from_path_async(str(path.resolve()))
        stream = await f.open_async(FileAccessMode.READ)
        dec = await BitmapDecoder.create_async(stream)
        bmp = await dec.get_software_bitmap_async()
        res = await engine.recognize_async(bmp)
        boxes = []
        for ln in res.lines:
            rs = [w.bounding_rect for w in ln.words]
            if not rs:
                continue
            x0, y0 = min(r.x for r in rs), min(r.y for r in rs)
            x1, y1 = max(r.x + r.width for r in rs), max(r.y + r.height for r in rs)
            boxes.append({"x": x0, "y": y0, "w": x1 - x0, "h": y1 - y0, "conf": 1.0, "text": ln.text})
        return {"file": str(path), "width": float(dec.pixel_width), "height": float(dec.pixel_height), "boxes": boxes}

    async def all_() -> list[dict]:
        return [await one(p) for p in frames]

    return asyncio.run(all_())


def ocr_rapid(frames: list[Path]) -> list[dict]:
    try:
        from rapidocr_onnxruntime import RapidOCR
    except ImportError as exc:
        raise RuntimeError("缺 rapidocr：python -m pip install --user rapidocr-onnxruntime") from exc
    from PIL import Image
    eng = RapidOCR()
    out = []
    for p in frames:
        w, h = Image.open(p).size
        res, _ = eng(str(p))
        boxes = []
        for poly, text, conf in res or []:
            xs, ys = [q[0] for q in poly], [q[1] for q in poly]
            boxes.append({"x": min(xs), "y": min(ys), "w": max(xs) - min(xs), "h": max(ys) - min(ys),
                          "conf": float(conf), "text": text})
        out.append({"file": str(p), "width": float(w), "height": float(h), "boxes": boxes})
    return out


def pick_backend(name: str) -> str:
    if name != "auto":
        return name
    try:
        _winocr_engine()
        return "winocr"
    except RuntimeError:
        return "rapid"


def sample_frames(video: Path, outdir: Path, max_seconds: float | None) -> list[Path]:
    cmd = ["ffmpeg", "-v", "error", "-i", str(video)]
    if max_seconds:
        cmd += ["-t", str(max_seconds)]
    cmd += ["-vf", f"fps=1,scale=-2:{CANVAS_H}:flags=lanczos", str(outdir / "f%05d.png")]
    subprocess.run(cmd, check=True, capture_output=True)
    return sorted(outdir.glob("f*.png"))


def audit_video(path: Path, max_seconds: float | None, backend: str, min_h: float,
                dump: Path | None = None) -> tuple[list[Finding], int]:
    cfg = BACKENDS[backend]
    with tempfile.TemporaryDirectory(prefix="readability-") as td:
        frames = sample_frames(path, Path(td), max_seconds)
        ocr = ocr_winocr(frames) if backend == "winocr" else ocr_rapid(frames)
    if len(ocr) != len(frames):
        raise RuntimeError(f"OCR 返回 {len(ocr)} 帧结果，应为 {len(frames)}")
    flags, stats, kept = [], [], []
    for res in ocr:
        boxes = usable_boxes(res.get("boxes", []), res.get("width", 1920), cfg["min_conf"])
        s = frame_stats(boxes, min_h)
        stats.append(s)
        kept.append(boxes)
        flags.append(is_unreadable(s[0], s[2]))
    if dump:
        dump.write_text(json.dumps([{"t": i, "boxes": s[0], "maxH": round(s[1], 1), "share": round(s[2], 2), "flag": f,
                                     "hs": sorted((round(b["h"]), round(b["w"]), b["text"][:12]) for b in bx)}
                                    for i, (s, f, bx) in enumerate(zip(stats, flags, kept))], ensure_ascii=False),
                        encoding="utf-8")
    return merge_runs(flags, stats, name=path.stem), len(frames)


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("videos", nargs="*", type=Path)
    p.add_argument("--video", type=Path, action="append", default=[], help="single file (repeatable)")
    p.add_argument("--dir", type=Path, help="audit every .mp4 in this folder (name = segment id)")
    p.add_argument("--timing", type=Path, help="整片对应的 src/timing.json：发现换算成段号+段内秒，--allow 可写段号")
    p.add_argument("--ocr", choices=["auto", "winocr", "rapid"], default="auto", help="OCR 后端（auto：有 Windows 中文 OCR 就用它）")
    p.add_argument("--min-readable-h", type=float, help="覆盖该后端的可读框高阈值（px，1080 画布）")
    p.add_argument("--max-seconds", type=float, help="only the first N seconds")
    p.add_argument("--allow", action="append", default=[], help="SEG or SEG:start-end whitelisted")
    p.add_argument("--json", type=Path, help="write findings here")
    p.add_argument("--dump", type=Path, help="write per-second stats of the (last) video here, for calibration")
    args = p.parse_args(argv)

    videos = list(args.videos) + list(args.video)
    if args.dir:
        videos += sorted(args.dir.glob("*.mp4"))
    if not videos:
        p.error("no videos")
    allow = parse_allow(args.allow)
    pages = load_pages(args.timing)
    if pages and len(videos) != 1:
        p.error("--timing 只用于对一条整片跑")
    try:
        backend = pick_backend(args.ocr)
    except RuntimeError as exc:
        print(f"OCR 不可用：{exc}", file=sys.stderr)
        return 2
    min_h = args.min_readable_h or BACKENDS[backend]["min_readable_h"]
    print(f"OCR：{backend}，可读框高 ≥ {min_h}px，框数 ≥ {MIN_BOXES} 且可读面积 < {MIN_SHARE} 算看不清")

    report, blocking = [], 0
    for path in videos:
        try:
            found, n = audit_video(path, args.max_seconds, backend, min_h, args.dump)
        except (subprocess.CalledProcessError, RuntimeError, OSError) as exc:
            msg = getattr(exc, "stderr", None) or str(exc)
            if isinstance(msg, bytes):
                msg = msg.decode(errors="replace")
            print(f"{path}: 失败：{msg[-300:]}", file=sys.stderr)
            return 2
        for f in found:
            allowed = is_allowed(f, allow, pages)
            blocking += 0 if allowed or f.kind != "block" else 1
            label = "已豁免" if allowed else ("字太小读不清（阻止）" if f.kind == "block" else "字太小读不清（提醒）")
            where = locate(f, pages)
            print(f"{f.segment}\t{f.start:6.1f}-{f.end:6.1f}s\t{f.duration:4.1f}s\t{label}"
                  f"\t文字框={f.boxes} 个，大字面积占比不足（区间内最大框高 {f.maxHeight}px）" + (f"\t[{where}]" if where else ""))
            report.append({**asdict(f), "duration": f.duration, "allowed": allowed, "where": where})
        if not found:
            print(f"{path.stem}\tOK ({n}s)")
    warnings = sum(1 for f in report if f["kind"] == "warn" and not f["allowed"])
    print(f"阻止 {blocking} 处，提醒 {warnings} 处")
    if args.json:
        args.json.write_text(json.dumps({"ocr": backend, "minReadableH": min_h, "blocking": blocking,
                                         "warnings": warnings, "findings": report}, ensure_ascii=False, indent=2),
                             encoding="utf-8")
    return 1 if blocking else 0


if __name__ == "__main__":
    sys.exit(main())
