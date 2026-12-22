// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 画面时间映射（115 v4，整篇改激动语气重配后）：场景代码仍按旧配音（timing-v2.json）的段内秒写，
// 播放时把新配音的段内秒按逐句起止点分段线性映射回旧时间轴，动作仍落在同一个字上。
// useT() 返回旧时间；Sfx 的 at 按反向映射换成新时间。口播内容改了的段（NO_WARP）由场景直接按新 timing 写。
import { createContext } from 'react';
import oldTiming from '../timing-v2.json';
import newTiming from '../timing.json';

export type Warp = { fwd: (t: number) => number; inv: (t: number) => number };
export const IDENTITY: Warp = { fwd: (t) => t, inv: (t) => t };
export const WarpCtx = createContext<Warp>(IDENTITY);

/** 重写过、直接按新 timing 写的段 */
export const NO_WARP = new Set<string>(['S02', 'S04', 'S10', 'VID']);

type Pg = { stableId: string; frames: number; cues: { start: number; end: number; text: string }[] };
const norm = (s: string) => s.replace(/[\s，。、！？：；“”"'‘’,.!?:;…·-]/g, '');

const lerp = (xs: number[], ys: number[], x: number) => {
  if (x <= xs[0]) return ys[0] + (x - xs[0]);
  for (let i = 1; i < xs.length; i++) if (x <= xs[i]) {
    const d = xs[i] - xs[i - 1];
    return d <= 1e-6 ? ys[i] : ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / d;
  }
  return ys[ys.length - 1] + (x - xs[xs.length - 1]);
};

export function warpFor(id: string): Warp {
  if (NO_WARP.has(id)) return IDENTITY;
  const fps = newTiming.fps;
  const o = (oldTiming.pages as Pg[]).find((p) => p.stableId === id), n = (newTiming.pages as Pg[]).find((p) => p.stableId === id);
  if (!o || !n) return IDENTITY;
  // 新、旧两条时间轴上的对应点：段首、每句起止（按句子文字顺序匹配）、段尾
  const xs = [0], ys = [0];
  let j = 0;
  for (const c of n.cues) {
    let k = j; while (k < o.cues.length && norm(o.cues[k].text) !== norm(c.text)) k++;
    if (k >= o.cues.length) continue;
    const oc = o.cues[k]; j = k + 1;
    for (const [x, y] of [[c.start, oc.start], [c.end, oc.end]] as const)
      if (x > xs[xs.length - 1] + 1e-3 && y > ys[ys.length - 1] + 1e-3) { xs.push(x); ys.push(y); }
  }
  const nx = n.frames / fps, oy = o.frames / fps;
  if (nx > xs[xs.length - 1] + 1e-3 && oy > ys[ys.length - 1] + 1e-3) { xs.push(nx); ys.push(oy); }
  return { fwd: (t) => lerp(xs, ys, t), inv: (t) => lerp(ys, xs, t) };
}
