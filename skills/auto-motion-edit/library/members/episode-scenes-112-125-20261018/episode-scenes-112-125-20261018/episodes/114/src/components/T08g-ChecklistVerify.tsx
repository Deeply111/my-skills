// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// T08g-ChecklistVerify：按标准检查页面
// 观众要看懂的变化：右边一条条判断标准 → 左边真实页面里对应的位置被点亮，标准打勾
// 关系：左 60% 是真实页面卡，右边白卡是判断标准清单。每一条依次：页面在卡内推近到对应位置、
// 区域描边点亮，一条引线从清单项连过去，清单项打勾。可选最后一条“不看”的项（kind: 'skip'）：
// 相机回到全貌，该项退灰、被划掉，不打勾。
// 素材：lossless-cut 仓库首页真实截图 gh-losslesscut-home.png（2026-10-12 抓取；“2 weeks ago”是相对时间）。
// README 标题在首屏外，默认指向文件列表里的 README.md 一行。换图只改 props。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, cueAt, mix, p, q, quintic, springAt, textWidth } from '../kit/theme';
import { Box, Frame, Handoff, HandoffProps, Sfx, Surface, textBase, useT } from '../kit/ui';

export type CheckItem = {
  text: string;
  region: Box;                 // 页面上对应的位置，源图像素
  kind?: 'pass' | 'skip';      // skip：不看这一项，退灰划掉
};

export type ChecklistVerifyProps = HandoffProps & {
  image: string;
  imageWidth: number;
  imageHeight: number;
  items: CheckItem[];          // 2–4 条
  cues?: number[];             // [i]=第 i 条开始被检查
};

export const checklistVerifyDefaults: ChecklistVerifyProps = {
  image: 'media/gh-losslesscut-home.png',
  imageWidth: 3840,
  imageHeight: 2160,
  items: [
    { text: 'README 写清楚了吗', region: { x: 730, y: 2048, w: 640, h: 80 } },          // 文件列表里的 README.md 一行
    { text: '最近有人更新吗', region: { x: 1940, y: 648, w: 300, h: 62 } },            // 最新提交时间
    { text: 'Star 只是参考', region: { x: 2905, y: 378, w: 236, h: 68 }, kind: 'skip' },
  ],
};

const CARD = { x: 30, w: 1200 };
const LIST = { x: 1270, w: 600 };
const ROW = 150;

type Cam = { fx: number; fy: number; z: number };

export function ChecklistVerify(props: Partial<ChecklistVerifyProps>) {
  const c = { ...checklistVerifyDefaults, ...props };
  const t = useT();
  const items = c.items.slice(0, 4);
  const n = items.length;

  // —— 终态版式 ——
  const k = CARD.w / c.imageWidth;
  const W = CARD.w, H = c.imageHeight * k;
  const Y = Math.max(190, (1080 - H) / 2 + 30);
  const listH = n * ROW + 70;
  const listY = Y + H / 2 - listH / 2;
  const enter = p(t, 0, 0.5);

  // 文字字号：最长的一条放得进白卡
  const maxText = Math.max(...items.map((it) => textWidth(it.text, 1)));
  const tSize = Math.min(46, 0.92 * (LIST.w - 90 - 80 - 34) / Math.max(1, maxText));
  const CIRC = 76;

  // —— 时间线 ——
  const at = items.map((_, i) => cueAt(c.cues, i, 0.85 + i * 1.5));
  const skip = items.map((it) => it.kind === 'skip');
  const lastReal = items.reduce((m, it, i) => (it.kind === 'skip' ? m : i), -1);
  const finalAt = at[lastReal] + 1.5;   // 最后一条打勾后，相机停在“两处都看得清”的中等倍数

  // 每条的相机目标（skip 条不推近，回到全貌）
  const zoomOf = (i: number) => clamp(600 / Math.max(1, items[i].region.w * k), 1.5, 2.4);
  const stateOf = (i: number): Cam => {
    const r = items[i].region, z = zoomOf(i);
    return { z, fx: clamp((r.x + r.w / 2) * k, W / (2 * z), W - W / (2 * z)), fy: clamp((r.y + r.h / 2) * k, H / (2 * z), H - H / (2 * z)) };
  };
  const full: Cam = { fx: W / 2, fy: H / 2, z: 1 };
  // 终态：框住所有被点亮位置的最小外框 + 边距（不回全貌，字够大）
  const real = items.filter((_, i) => !skip[i]).map((it) => it.region);
  const ux1 = Math.min(...real.map((r) => r.x)) * k, ux2 = Math.max(...real.map((r) => r.x + r.w)) * k;
  const uy1 = Math.min(...real.map((r) => r.y)) * k, uy2 = Math.max(...real.map((r) => r.y + r.h)) * k;
  const zf = clamp(Math.min(0.88 * W / Math.max(1, ux2 - ux1), 0.88 * H / Math.max(1, uy2 - uy1)), 1.15, 1.8);
  const fin: Cam = { z: zf, fx: clamp((ux1 + ux2) / 2, W / (2 * zf), W - W / (2 * zf)), fy: clamp((uy1 + uy2) / 2, H / (2 * zf), H - H / (2 * zf)) };
  const keys: { at: number; cam: Cam }[] = items.map((_, i) => ({ at: at[i], cam: stateOf(i) })).filter((_, i) => !skip[i]);
  keys.push({ at: finalAt, cam: fin });
  let cam: Cam = full;
  let prev = full;
  keys.forEach((kf) => {
    const s = quintic(t, kf.at, kf.at + 0.6);
    if (t >= kf.at) cam = { fx: mix(prev.fx, kf.cam.fx, s), fy: mix(prev.fy, kf.cam.fy, s), z: mix(prev.z, kf.cam.z, s) };
    prev = kf.cam;
  });
  const toScreen = (x: number, y: number) => ({ x: CARD.x + (x - cam.fx) * cam.z + W / 2, y: Y + (y - cam.fy) * cam.z + H / 2 });
  let idx = 0;
  at.forEach((a, i) => { if (t >= a) idx = i; });
  const zoomAmt = clamp((cam.z - 1) * 2.5);

  return <Frame>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      {/* 左：真实页面卡，卡内推近 */}
      <div style={{ position: 'absolute', left: CARD.x, top: Y + (1 - enter) * 50, width: W, height: H, borderRadius: S.radius, overflow: 'hidden', boxShadow: S.shadow, background: '#fff', opacity: enter }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(${W / 2}px, ${H / 2}px) scale(${cam.z}) translate(${-cam.fx}px, ${-cam.fy}px)` }}>
          <Img src={staticFile(c.image)} style={{ width: W, height: H, display: 'block' }} />
          {items.map((it, i) => {
            const lit = p(t, at[i] + 0.4, at[i] + 0.75);
            if (lit <= 0) return null;
            const r = it.region, pad = 8;
            const base: React.CSSProperties = {
              position: 'absolute', left: r.x * k - pad, top: r.y * k - pad, width: r.w * k + pad * 2, height: r.h * k + pad * 2, borderRadius: 12, boxSizing: 'border-box',
            };
            if (skip[i]) {
              const r0 = it.region, vw = W / (2 * fin.z), vh = H / (2 * fin.z);
              const inView = r0.x * k >= fin.fx - vw && (r0.x + r0.w) * k <= fin.fx + vw && r0.y * k >= fin.fy - vh && (r0.y + r0.h) * k <= fin.fy + vh;
              if (!inView) return null;
            }
            if (skip[i]) return <div key={i} style={{ ...base, border: `${3 / cam.z}px dashed ${S.faint}`, opacity: lit * 0.9 }} />;
            const settle = q(t, at[i] + 1.1, at[i] + 1.5);
            return <div key={i} style={{ ...base, border: `${mix(7, 4, settle) / cam.z}px solid ${S.accent}`, opacity: lit, transform: `scale(${mix(1.1, 1, lit)})` }} />;
          })}
        </div>
      </div>

      {/* 右：判断标准白卡 */}
      <Surface box={{ x: LIST.x, y: listY + (1 - enter) * 40, w: LIST.w, h: listH }} style={{ opacity: enter }}>
        {items.map((it, i) => {
          const y = 35 + i * ROW;
          const rowIn = p(t, 0.15 + i * 0.12, 0.55 + i * 0.12);
          const done = skip[i] ? 0 : springAt(t, at[i] + 1.0, 0.55);
          const tick = q(t, at[i] + 1.0, at[i] + 1.4);
          const sk = skip[i] ? p(t, at[i] + 0.35, at[i] + 0.8) : 0;
          const tw = textWidth(it.text, tSize);
          return <div key={i} style={{ position: 'absolute', left: 45, top: y, width: LIST.w - 90, height: ROW - 22, display: 'flex', alignItems: 'center', gap: 34, opacity: rowIn, transform: `translateX(${(1 - rowIn) * 30}px)` }}>
            <div style={{ position: 'relative', width: CIRC, height: CIRC, flex: 'none' }}>
              <svg width={CIRC} height={CIRC} style={{ position: 'absolute', inset: 0 }}><circle cx={CIRC / 2} cy={CIRC / 2} r={CIRC / 2 - 3} fill="none" stroke="#d3d3d9" strokeWidth={6} /></svg>
              {!skip[i] && <div style={{ position: 'absolute', inset: 0, borderRadius: CIRC, background: S.dark, transform: `scale(${mix(0.4, 1, done)})`, opacity: clamp(done * 2) }}>
                <svg width={CIRC} height={CIRC} viewBox="0 0 76 76" style={{ position: 'absolute', inset: 0 }}>
                  <path d="M21 39 L33 51 L56 26" fill="none" stroke={S.accentDark} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={60} strokeDashoffset={60 * (1 - tick)} />
                </svg>
              </div>}
              {skip[i] && <div style={{ position: 'absolute', left: 22, right: 22, top: CIRC / 2 - 3, height: 6, borderRadius: 3, background: '#d3d3d9', opacity: sk }} />}
            </div>
            <div style={{ position: 'relative', height: tSize * 1.16 }}>
              <span style={{ ...textBase(tSize, 900), color: mix(0, 1, sk) > 0.5 ? S.faint : S.ink }}>{it.text}</span>
              {skip[i] && <span style={{ position: 'absolute', left: 0, top: '56%', height: 6, width: tw * sk, background: S.ink, borderRadius: 3, opacity: 0.55 }} />}
            </div>
          </div>;
        })}
      </Surface>

      {/* 引线：从清单项连到页面上的位置（屏幕空间，跟着相机） */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        {items.map((it, i) => {
          if (skip[i]) return null;
          const d = q(t, at[i] + 0.8, at[i] + 1.15);
          if (d <= 0) return null;
          const r = it.region;
          const to = toScreen((r.x + r.w) * k + 8, (r.y + r.h / 2) * k);
          const fromX = LIST.x, fromY = listY + 35 + i * ROW + (ROW - 22) / 2;
          const mid = Math.max(to.x + 30, (to.x + fromX) / 2);
          const len = (fromX - mid) + Math.hypot(mid - to.x, fromY - to.y) + 4;
          const op = (i === idx ? 1 : 1 - zoomAmt) * (1 - q(t, at[i] + 1.5, at[i] + 1.95));
          return <path key={i} d={`M ${fromX} ${fromY} L ${mid} ${fromY} L ${to.x} ${to.y}`} stroke={S.accent} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={len} strokeDashoffset={len * (1 - d)} opacity={op} />;
        })}
      </svg>
    </Handoff>
    {items.map((_, i) => <Sfx key={i} name={skip[i] ? 'slide' : 'pop'} at={skip[i] ? at[i] + 0.35 : at[i] + 1.0} />)}
  </Frame>;
}
