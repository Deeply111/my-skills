"""Measure how much a film moves, second by second, and compare two films.
usage: motion_energy.py <orig.mp4> <replica.mp4> [--fps 15] [--out report.json] [--range t0,t1]
Per frame pair (subtitle band and logo corner masked):
  act  = mean |frame diff| (0-255): anything changing on screen
  cam  = global camera motion from tracked features: |dlog scale|*1000 + |translation| px (at 320 wide)
Per second it reports both films; the summary says where the original moves and the replica sits still.
"""
import argparse, json, subprocess
import numpy as np, cv2

W, H = 320, 180

def frames(src, fps, rng):
    cmd = ["ffmpeg", "-v", "error"]
    if rng: cmd += ["-ss", str(rng[0]), "-t", str(rng[1] - rng[0])]
    cmd += ["-i", src, "-vf", f"fps={fps},scale={W}:{H},format=gray", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W)

MASK = np.ones((H, W), np.uint8); MASK[int(H * .86):, :] = 0; MASK[:int(H * .1), int(W * .8):] = 0

def measure(fr):
    act, cam = [], []
    for a, b in zip(fr[:-1], fr[1:]):
        d = cv2.absdiff(a, b).astype(np.float32)
        act.append(float(d[MASK > 0].mean()))
        p0 = cv2.goodFeaturesToTrack(a, 200, .01, 6, mask=MASK)
        c = 0.0
        if p0 is not None and len(p0) >= 12:
            p1, st, _ = cv2.calcOpticalFlowPyrLK(a, b, p0, None, winSize=(15, 15), maxLevel=3)
            g = st.ravel() == 1
            if g.sum() >= 12:
                M, inl = cv2.estimateAffinePartial2D(p0[g], p1[g], method=cv2.RANSAC, ransacReprojThreshold=1.5)
                if M is not None and inl is not None and inl.sum() >= max(10, .5 * g.sum()):
                    s = float(np.hypot(M[0, 0], M[1, 0]))
                    c = abs(np.log(s)) * 1000 + float(np.hypot(M[0, 2], M[1, 2]))
        cam.append(c)
    return np.array(act), np.array(cam)

def per_sec(x, fps):
    n = len(x) // fps
    return x[:n * fps].reshape(n, fps).mean(1)

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("orig"); ap.add_argument("rep"); ap.add_argument("--fps", type=int, default=15)
    ap.add_argument("--out"); ap.add_argument("--range")
    a = ap.parse_args()
    rng = [float(v) for v in a.range.split(",")] if a.range else None
    t0 = rng[0] if rng else 0
    A = measure(frames(a.orig, a.fps, rng)); B = measure(frames(a.rep, a.fps, rng))
    n = min(len(A[0]), len(B[0]))
    oa, oc = per_sec(A[0][:n], a.fps), per_sec(A[1][:n], a.fps)
    ra, rc = per_sec(B[0][:n], a.fps), per_sec(B[1][:n], a.fps)
    rows = [dict(t=t0 + i, act_o=round(oa[i], 2), act_r=round(ra[i], 2), cam_o=round(oc[i], 2), cam_r=round(rc[i], 2))
            for i in range(len(oa))]
    # "still" = almost nothing changes; "dead" = original moves, replica still
    still_o = float((oa < .15).mean()); still_r = float((ra < .15).mean())
    camfree_o = float((oc < .3).mean()); camfree_r = float((rc < .3).mean())
    gap = [r["t"] for r in rows if r["act_o"] > .4 and r["act_r"] < .15]
    camgap = [r["t"] for r in rows if r["cam_o"] > 1.5 and r["cam_r"] < .5]
    summ = dict(seconds=len(rows),
                act_mean_o=round(float(oa.mean()), 3), act_mean_r=round(float(ra.mean()), 3),
                cam_mean_o=round(float(oc.mean()), 3), cam_mean_r=round(float(rc.mean()), 3),
                still_o=round(still_o, 3), still_r=round(still_r, 3),
                camstill_o=round(camfree_o, 3), camstill_r=round(camfree_r, 3),
                act_corr=round(float(np.corrcoef(oa, ra)[0, 1]), 3),
                cam_corr=round(float(np.corrcoef(oc, rc)[0, 1]), 3),
                dead_seconds=gap, cam_missing_seconds=camgap)
    print(json.dumps(summ, ensure_ascii=False))
    if a.out:
        json.dump(dict(summary=summ, rows=rows), open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
