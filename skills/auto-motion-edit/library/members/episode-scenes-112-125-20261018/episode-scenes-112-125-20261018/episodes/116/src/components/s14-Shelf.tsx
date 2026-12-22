// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// s14-Shelf：S14、S15“新组件陈列”共用的外框——五个类别标签（TABS，接 S13 末态）+ 展示窗（窗里实时渲染 1920×1080 的组件）。
// 动作：当前类别标签由白变黑；展示窗从这个标签里“抽出来”（从标签中心放大飞到格位，过冲一点再落定），
//       换类别时旧窗缩回旧标签（同一进度的反向），新窗从新标签抽出——标签像抽屉，窗是抽屉里的东西。
// 窗口比例统一 2:1（组件画布按宽度缩放、上下各裁掉 1/18，组件内容都在中间区域）。几何常量 S14/S15 共用，接缝不手填坐标。
import React from 'react';
import { Sequence } from 'remotion';
import { S, clamp, mix, p, q } from '../kit/theme';
import { Box, Pill, textBase } from '../kit/ui';
import { TABS, TAB_FONT_SIZE, TAB_LABELS } from './handoff';
import { overshoot } from './v2b-kit';

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mixColor = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], clamp(t)))).join(',')})`;
};

/** 五个类别标签。sel[i]=0 白底黑字（未选中），1 黑底白字（选中）。gone[i]：收进章节胶囊的进度（S15 末）。 */
export function Tabs({ sel, gone, into }: { sel: number[]; gone?: number; into?: { x: number; y: number } }) {
  const g = gone ?? 0;
  return <>
    {TABS.map((b, i) => {
      const s = sel[i] ?? 0;
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      const dx = into ? (into.x - cx) * g : 0, dy = into ? (into.y - cy) * g : 0;
      const sc = mix(1, 0.2, g) * (1 + 0.06 * Math.sin(Math.PI * clamp(s)) * (s < 1 ? 1 : 0));
      if (g >= 0.999) return null;
      // 画法与 S13 末态逐项相同：kit Pill（dark=false）+ S.shadow + MiSans 900 / TAB_FONT_SIZE / 墨色；选中时只把底色和字色换成黑底白字
      return <Pill key={i} box={b} dark={false} shadow={S.shadow} style={{
        background: s > 0 ? mixColor('#ffffff', S.dark, s) : undefined, zIndex: 300,
        transform: g > 0 || s > 0 && s < 1 ? `translate(${dx}px, ${dy}px) scale(${sc})` : undefined, opacity: g > 0.8 ? 1 - clamp((g - 0.8) / 0.2) : undefined,
      }}>
        <span style={{ ...textBase(TAB_FONT_SIZE, 900), color: s > 0 ? mixColor(S.ink, '#ffffff', s) : S.ink }}>{TAB_LABELS[i]}</span>
      </Pill>;
    })}
  </>;
}

export const tabCenter = (i: number) => ({ x: TABS[i].x + TABS[i].w / 2, y: TABS[i].y + TABS[i].h / 2 });

// —— 版式（2:1 窗）——
const WH = (w: number) => w / 2;
/** 2×2 格：600×300（底边 870，抽出过冲也不碰字幕条） */
export const GRID4: Box[] = (() => {
  const w = 600, h = WH(w), gx = 20, gy = 18, x0 = 960 - (w * 2 + gx) / 2, y0 = 252;
  return [0, 1, 2, 3].map((k) => ({ x: x0 + (k % 2) * (w + gx), y: y0 + Math.floor(k / 2) * (h + gy), w, h }));
})();
/** 念到哪个就把哪个窗切到接近展示区全幅（1260×630，约 2.1 倍，窗里字能读） */
export const ZOOM_BOX: Box = { x: 960 - 630, y: 250, w: 1260, h: 630 };

/** 一大三小：大窗 1180×590 在左，右侧三个 372×186 竖排（S15 “跟着镜头变化 / 突出内容”时主次交换用） */
export const FOCUS4 = (big: number): Box[] => {
  const W = 1180, H = WH(W), sw = 372, sh = WH(sw), gap = 24, gy = (H - sh * 3) / 2, x0 = 960 - (W + gap + sw) / 2, y0 = 262;
  const bigBox = { x: x0, y: y0, w: W, h: H };
  let k = 0;
  return [0, 1, 2, 3].map((i) => (i === big ? bigBox : { x: x0 + W + gap, y: y0 + (k++) * (sh + gy), w: sw, h: sh }));
};
/** S14 “对比”：主窗 1120×560 + 右侧两个 544×272 */
export const COMPARE3: Box[] = (() => {
  const W = 1120, sw = 544, gap = 24, x0 = 960 - (W + gap + sw) / 2, y0 = 262;
  return [{ x: x0, y: y0, w: W, h: WH(W) }, { x: x0 + W + gap, y: y0, w: sw, h: WH(sw) }, { x: x0 + W + gap, y: y0 + WH(W) - WH(sw), w: sw, h: WH(sw) }];
})();
/** S15 “强调”：两个 820×410 并排、竖向居中在展示区 */
export const PAIR2: Box[] = (() => {
  const w = 820, h = WH(w), gap = 30, x0 = 960 - (w * 2 + gap) / 2, y0 = 262 + (628 - h) / 2;
  return [{ x: x0, y: y0, w, h }, { x: x0 + w + gap, y: y0, w, h }];
})();
/** S15 “highlight”时：左窗让成小窗，右窗放大（主次交换，不交叠） */
export const PAIR2_FOCUS: Box[] = (() => {
  const ws = 560, wb = 1080, gap = 30, x0 = 960 - (ws + wb + gap) / 2;
  return [{ x: x0, y: 262 + (628 - WH(ws)) / 2, w: ws, h: WH(ws) }, { x: x0 + ws + gap, y: 262 + (628 - WH(wb)) / 2, w: wb, h: WH(wb) }];
})();

export const boxLerp = (a: Box, b: Box, v: number): Box => ({ x: mix(a.x, b.x, v), y: mix(a.y, b.y, v), w: mix(a.w, b.w, v), h: mix(a.h, b.h, v) });

/** 抽出 / 缩回进度：in 带一点过冲，out 用 smoothstep */
export const drawerIn = (t: number, at: number) => overshoot(t, at, 0.42, 0.22, 0.035);
export const drawerOut = (t: number, at: number) => q(t, at, at + 0.38);

/**
 * 展示窗：box=终态格位；m=0..1（0 = 缩在标签里，1 = 落在格位）；from=组件第 0 秒对应的段内秒（可为负，用于接上一段的组件时钟）。
 * 窗里是 1920×1080 的组件画布，按窗宽缩放、竖向居中裁切。lift=聚焦时的轻微抬起。
 */
export function ShowWin({ box, m, origin, from, lift = 0, grow = 0.045, anchor = [0.5, 0.5], z = 0, radius = 22, veil = 0, children }: {
  box: Box; m: number; origin: { x: number; y: number }; from: number; lift?: number; grow?: number; anchor?: [number, number]; z?: number;
  radius?: number; veil?: number; children: React.ReactNode;
}) {
  if (m <= 0.001) return null;
  const k = box.w / 1920;
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  // 抽出：以窗中心缩放；聚焦放大：以 anchor（窗内比例点）为原点放大 grow，朝展示区中间长，不压标签
  const sc = mix(0.06, 1, m);
  const g = 1 + grow * lift;
  const dx = (origin.x - cx) * (1 - m) + (1 - g) * (anchor[0] - 0.5) * box.w, dy = (origin.y - cy) * (1 - m) + (1 - g) * (anchor[1] - 0.5) * box.h;
  return <div style={{
    position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: radius, overflow: 'hidden', background: '#fff',
    boxShadow: lift > 0.01 ? `0 ${mix(16, 30, lift)}px ${mix(25, 44, lift)}px 0 rgba(0,0,0,${mix(0.1333, 0.22, lift)})` : S.shadow,
    transform: `translate(${dx}px, ${dy}px) scale(${sc * g})`, transformOrigin: 'center', opacity: clamp(m * 6), zIndex: 10 + z,
  }}>
    <div style={{ position: 'absolute', left: 0, top: (box.h - 1080 * k) / 2, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0' }}>
      <Sequence from={Math.round(from * 60)} layout="none">{children}</Sequence>
    </div>
    {/* 收成黑胶囊时：黑面盖上来（同一个窗变成胶囊，S15 末） */}
    {veil > 0 && <div style={{ position: 'absolute', inset: 0, background: S.dark, opacity: clamp(veil) }} />}
  </div>;
}

/** 聚焦放大后的屏幕框（给 Spotlight 用；与 ShowWin 的 grow/anchor 同一算法） */
export const grownBox = (b: Box, grow: number, lift: number, anchor: [number, number]): Box => {
  const g = 1 + grow * lift;
  const ax = b.x + anchor[0] * b.w, ay = b.y + anchor[1] * b.h;
  return { x: ax - (ax - b.x) * g, y: ay - (ay - b.y) * g, w: b.w * g, h: b.h * g };
};
/** 2×2 格位聚焦放大时的锚点：上排从顶边往下长，下排从底边往上长；左列往左、右列往右 */
export const GRID_ANCHOR: [number, number][] = [[1, 0], [0, 0], [1, 1], [0, 1]];

/** 聚焦框：在几个格位之间平滑切换（每次 0.22s），amount 由调用方给 */
export function focusRect(t: number, keys: { at: number; box: Box }[]): Box {
  let cur = keys[0].box;
  for (let i = 1; i < keys.length; i++) cur = boxLerp(cur, keys[i].box, q(t, keys[i].at, keys[i].at + 0.22));
  return cur;
}

export { p };
