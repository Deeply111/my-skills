# Scaffold a depth-explainer project from a talking-head recording.
#   python new_project.py <out_dir> --voice voice.wav --caps caps.json|caps.js --talk talk.mp4
#          [--start 0] [--end 15] [--talk-dur 7.5] [--talk-start 0] [--title name] [--music path|none]
# caps: a JSON list of {t0,t1,text} phrases, or a caps.js "window.CAPS=[{id,t0,t1,u:[[char,t],...]}]".
#   No caps yet? make them from the recording + transcript first:
#   python make_caps.py --video talk.mp4 --script 逐字稿.txt --out caps.js
# --music: default 若如初见 (no beat-sync, sits under the voice); "none" for no music.
# Writes media/{voice.wav,presenter.mp4,music.*}, work/{narration.wav,words.json,caps.json,transcript.md},
# fonts/, style.json, script.md, action-table.md (blank), graphics/world.html (layered template, CAPS + W()).
import argparse, json, os, shutil, subprocess, glob, sys
sys.stdout.reconfigure(encoding="utf-8")

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument("out"); ap.add_argument("--voice", required=True); ap.add_argument("--caps", required=True)
ap.add_argument("--talk", required=True); ap.add_argument("--start", type=float, default=0.0)
ap.add_argument("--end", type=float, default=15.0); ap.add_argument("--talk-start", type=float, default=None)
ap.add_argument("--talk-dur", type=float, default=7.5); ap.add_argument("--title", default=None)
ap.add_argument("--music", default=r"E:\若如初见 (纯享版) - 秋成.mp3")
a = ap.parse_args()
O = os.path.abspath(a.out); dur = a.end - a.start
for d in ("graphics", "media", "work", "fonts", "prompts", "sheets", "cut"):
    os.makedirs(os.path.join(O, d), exist_ok=True)

def ff(*args): subprocess.run(["ffmpeg", "-y", "-v", "error", *args], check=True)

voice = os.path.join(O, "media", "voice.wav")
ff("-ss", f"{a.start}", "-i", a.voice, "-t", f"{dur}", "-af", f"afade=t=out:st={max(0, dur - 0.18):.3f}:d=0.18",
   "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", voice)
shutil.copy(voice, os.path.join(O, "work", "narration.wav"))
ts = a.start if a.talk_start is None else a.talk_start
ff("-ss", f"{ts}", "-i", a.talk, "-t", f"{a.talk_dur + 0.3}", "-an", "-vf", "fps=30,scale=1080:-2",
   "-c:v", "libx264", "-crf", "19", "-g", "15", "-pix_fmt", "yuv420p", os.path.join(O, "media", "presenter.mp4"))

# phrase-level words: the engine's Parakeet aligner has no Chinese, and caption_chunks joins
# words with spaces, so one "word" = one caption phrase (max_words 1 in style.json).
# caps.json keeps per-character times for W() in world.html.
raw = open(a.caps, encoding="utf-8").read()
caps = json.loads(raw[raw.index("["): raw.rindex("]") + 1])
words, kcaps = [], []
for i, c in enumerate(caps):
    t0, t1 = c["t0"] - a.start, min(c["t1"], a.end) - a.start
    if t1 <= 0 or t0 >= dur - 0.05: continue
    text = c.get("text") or "".join(u[0] for u in c["u"])
    words.append({"text": text.strip().rstrip("，。：；、,.").replace("，", " "), "start": round(max(0, t0), 3), "end": round(t1, 3)})
    if "u" in c:
        u = [[ch, round(t - a.start, 3)] for ch, t in c["u"]]
    else:  # phrase only: spread the characters evenly
        chars = [ch for ch in text if ch.strip()]
        u = [[ch, round(t0 + (t1 - t0) * k / max(1, len(chars)), 3)] for k, ch in enumerate(chars)]
    kcaps.append({"id": c.get("id", f"c{i+1:02d}"), "t0": round(max(0, t0), 3), "t1": round(t1, 3), "u": u})
json.dump(words, open(os.path.join(O, "work", "words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(kcaps, open(os.path.join(O, "work", "caps.json"), "w", encoding="utf-8"), ensure_ascii=False)
open(os.path.join(O, "work", "transcript.md"), "w", encoding="utf-8").write("# transcript\n")
shutil.copy(os.path.join(HERE, "..", "references", "action-table-blank.md"), os.path.join(O, "action-table.md"))

music = "none"
if a.music.lower() != "none":
    if os.path.isfile(a.music):
        ext = os.path.splitext(a.music)[1]
        ff("-ss", f"{a.start}", "-i", a.music, "-t", f"{dur}", "-af", f"afade=t=out:st={max(0, dur - 0.6):.3f}:d=0.6",
           os.path.join(O, "media", "music.wav"))
        music = "media/music.wav"
    else:
        print("music not found, going without:", a.music)

fonts = [f for n in ("MiSans-Bold.ttf", "MiSans-Medium.ttf")
         for f in glob.glob(os.path.join(os.environ.get("LOCALAPPDATA", ""), "Microsoft", "Windows", "Fonts", n))
         + glob.glob(os.path.join(r"C:\Windows\Fonts", n))][:2]
for f in fonts: shutil.copy(f, os.path.join(O, "fonts"))
fb = (O + "/fonts/MiSans-Bold.ttf").replace(os.sep, "/"); fm = (O + "/fonts/MiSans-Medium.ttf").replace(os.sep, "/")
json.dump({"caption_y": {"16:9": 975},
           "caption": {"font": fb, "weight": 700, "size": 46, "max_words": 1, "max_chars": 40, "color": "#FFFFFF", "box": "#1C1917E6"},
           "theme": {"title_font": fb, "body_font": fm, "number_font": fb, "accent": "#D9452B", "accent_2": "#B8321C", "danger": "#D9452B"}},
          open(os.path.join(O, "style.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

name = a.title or os.path.basename(O)
lines = "\n".join(f"  {k['id']}  {k['t0']:.2f}-{k['t1']:.2f}  {''.join(x[0] for x in k['u'])}" for k in kcaps)
n1 = "，".join(w["text"] for w in words if w["start"] < a.talk_dur)
n2 = "，".join(w["text"] for w in words if w["start"] >= a.talk_dur)
open(os.path.join(O, "script.md"), "w", encoding="utf-8").write(f"""# script.md: {name}

Mode: motion
Aspect: 16:9
Audience: general
Style: paper
Voice: media/voice.wav
Captions: off
Music: {music}
Music level: -24
Sound effects: on
Max duration: {int(dur + 0.999)}

## Narration
- s01: {n1}
- s02: {n2}

## Scenes
| id | start | end | visual | note |
|---|---|---|---|---|
| s01 | 0 | {a.talk_dur:.2f} | graphic: graphics/world.html | presenter section |
| s02 | {a.talk_dur:.2f} | {dur:.2f} | graphic: graphics/world.html | illustrated world |

## Sound
- 0.50: pop 0.4
""")
tpl = open(os.path.join(HERE, "..", "templates", "world.html"), encoding="utf-8").read()
open(os.path.join(O, "graphics", "world.html"), "w", encoding="utf-8").write(
    tpl.replace("__DUR__", f"{dur:.2f}").replace("__TALK__", f"{a.talk_dur:.2f}").replace("__CAPS__", json.dumps(kcaps, ensure_ascii=False)))
print("project", O); print("caps (id, time, text) — use W(id, char) in world.html:"); print(lines)
