// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 手机外壳几何与“近景退到全貌”动作来自 N047（library-new10-n047 PhoneUnlock：490×1010、圆角 83、#101113 边框、侧键、右下投影）；
// 屏幕内容不是重画的界面，而是 Fred 手机录屏拼成的整段对话长图（public/media/long/），按真实滚动位置取景。
import React from 'react';
import { Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { C, CropKey, HL, HLKey, LONG_H, TILE } from './data';
import { Spotlight } from './kit/ui';
import { clamp, p } from './kit/theme';

export const SW = 1320, SH = 2868;           // 录屏屏幕像素
export const VIEW_TOP = 330, VIEW_BOT = 2400; // 对话区在屏幕里的上下沿
export const BEZEL = 40;                     // 14/462×1320
export const longToScreen = (y: number, S: number) => VIEW_TOP + y - S;

// 长图分块：只画落在对话区里的块
export function LongStrip({ S, revealY = 1e9 }: { S: number; revealY?: number }) {
  const a = Math.max(0, S - 50), b = S + (VIEW_BOT - VIEW_TOP) + 50;
  const tiles: number[] = [];
  for (let k = Math.floor(a / TILE); k * TILE < Math.min(b, LONG_H); k++) tiles.push(k);
  const cut = longToScreen(revealY, S);
  return <div style={{ position: 'absolute', left: 0, top: VIEW_TOP, width: SW, height: VIEW_BOT - VIEW_TOP, overflow: 'hidden', background: '#fff' }}>
    {tiles.map((k) => <Img key={k} src={staticFile(`media/long/L${String(k).padStart(2, '0')}.jpg`)}
      style={{ position: 'absolute', left: 0, top: k * TILE - S, width: SW, height: Math.min(TILE, LONG_H - k * TILE) }} />)}
    {cut < VIEW_BOT && <div style={{ position: 'absolute', left: 0, right: 0, top: Math.max(0, cut - VIEW_TOP), bottom: 0, background: '#fff' }} />}
  </div>;
}

// 长图里的一块（卡片、提取出来的局部）
export function LongCrop({ k, scale, style }: { k: CropKey; scale: number; style?: React.CSSProperties }) {
  const [x0, y0, x1, y1] = C[k];
  const w = x1 - x0, h = y1 - y0;
  const tiles: number[] = [];
  for (let t = Math.floor(y0 / TILE); t * TILE < y1; t++) tiles.push(t);
  return <div style={{ position: 'relative', width: w * scale, height: h * scale, overflow: 'hidden', ...style }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
      {tiles.map((t) => <Img key={t} src={staticFile(`media/long/L${String(t).padStart(2, '0')}.jpg`)}
        style={{ position: 'absolute', left: -x0, top: t * TILE - y0, width: SW, height: Math.min(TILE, LONG_H - t * TILE) }} />)}
    </div>
  </div>;
}
export const cropSize = (k: CropKey) => { const [x0, y0, x1, y1] = C[k]; return { w: x1 - x0, h: y1 - y0 }; };

// 毛刷高亮：从左往右刷过（multiply 叠在真实文字上）
export function Brush({ r, prog, color = 'rgba(133,84,232,0.30)', pad = 6 }: { r: readonly number[]; prog: number; color?: string; pad?: number }) {
  if (prog <= 0) return null;
  const [x, y, w, h] = r;
  return <div style={{ position: 'absolute', left: x - pad, top: y + h * 0.12, width: (w + pad * 2) * clamp(prog), height: h * 0.9,
    background: color, borderRadius: 10, mixBlendMode: 'multiply' }} />;
}

export type ScreenExtra = {
  brushes?: { k: HLKey; at: number; color?: string }[];      // 长图坐标里的高亮
  spots?: { rects: { x: number; y: number; w: number; h: number }[]; a: number; b: number }[]; // 长图坐标
  typing?: { text: string; a: number; b: number; send: number };
  fly?: { k: CropKey; a: number; dur?: number };             // 气泡从输入框飞到对话里的位置
  clips?: { from: number; src: string; startFrom: number; len: number }[];
  stills?: { a: number; b: number; src: string }[];
};

// 按字宽估算折行（中文 50px，西文约 0.56 字号），保证渲染确定
const charW = (ch: string) => (/[\u2E80-\uFFEF]/.test(ch) ? 50 : ch === ' ' ? 14 : 28);
export function wrapInput(text: string, maxW: number) {
  const out: string[] = []; let cur = '', w = 0;
  for (const ch of Array.from(text)) { const cw = charW(ch); if (w + cw > maxW && cur) { out.push(cur); cur = ''; w = 0; } cur += ch; w += cw; }
  if (cur) out.push(cur);
  return out;
}

// 输入框（录屏底栏里“发消息或按住说话…”的位置）
const INPUT = { x: 190, y: 2600, w: 800, h: 100 };

export function Screen({ t, S, revealY, extra, dim = 0 }: { t: number; S: number; revealY: number; extra: ScreenExtra; dim?: number }) {
  const { fps } = useVideoConfig();
  const ty = extra.typing;
  const typingOn = ty && t >= ty.a - 0.2 && t < ty.send + 0.05;
  const typedText = ty ? Array.from(ty.text).slice(0, Math.floor(clamp((t - ty.a) / (ty.b - ty.a)) * Array.from(ty.text).length)).join('') : '';
  const still = extra.stills?.find((s) => t >= s.a && t < s.b);
  return <div style={{ position: 'absolute', left: 0, top: 0, width: SW, height: SH, overflow: 'hidden', background: '#fff' }}>
    <LongStrip S={S} revealY={revealY} />
    {/* 高亮与聚焦都在长图坐标里，换算到屏幕 */}
    <div style={{ position: 'absolute', left: 0, top: VIEW_TOP, width: SW, height: VIEW_BOT - VIEW_TOP, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: -S, width: SW, height: LONG_H }}>
        {extra.brushes?.map((b, i) => <Brush key={i} r={HL[b.k]} prog={p(t, b.at, b.at + 0.45)} color={b.color} />)}
        {extra.spots?.map((s, i) => {
          const amt = Math.min(p(t, s.a, s.a + 0.35), 1 - p(t, s.b - 0.3, s.b));
          return <Spotlight key={i} rects={s.rects} amount={amt} pad={14} radius={22} feather={10} />;
        })}
      </div>
    </div>
    {/* 顶栏与底栏：取自录屏同一帧（顶栏状态条、标题；底栏快捷项和输入框） */}
    <div style={{ position: 'absolute', left: 0, top: 0, width: SW, height: VIEW_TOP, overflow: 'hidden' }}>
      <Img src={staticFile('media/frame-clean.jpg')} style={{ position: 'absolute', left: 0, top: 0, width: SW, height: SH }} />
    </div>
    <div style={{ position: 'absolute', left: 0, top: VIEW_BOT, width: SW, height: SH - VIEW_BOT, overflow: 'hidden' }}>
      <Img src={staticFile('media/frame-clean.jpg')} style={{ position: 'absolute', left: 0, top: -VIEW_BOT, width: SW, height: SH }} />
    </div>
    {/* 输入框：打字时整框盖住原输入栏，按行折行、向上长高（不横向滚动） */}
    {typingOn && (() => {
      const lines = wrapInput(typedText, 880);
      const n = Math.max(1, lines.length), LH = 64, H = 165 + (n - 1) * LH, bottom = 2728;
      return <div style={{ position: 'absolute', left: 38, top: bottom - H, width: 1244, height: H, borderRadius: 52, background: '#fff',
        boxShadow: '0 10px 28px rgba(0,0,0,0.10)', border: '2px solid #ececf0', boxSizing: 'border-box' }}>
        <svg width="76" height="76" viewBox="0 0 24 24" style={{ position: 'absolute', left: 44, bottom: 44 }}><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.4-2h5l1.4 2h1.6A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z" stroke="#111" strokeWidth="1.8" fill="none" strokeLinejoin="round" /><circle cx="12" cy="12.5" r="3.2" stroke="#111" strokeWidth="1.8" fill="none" /></svg>
        <div style={{ position: 'absolute', left: 152, bottom: 50, width: 900, fontFamily: 'Fred MiSans', fontWeight: 500, fontSize: 50, lineHeight: `${LH}px`, color: '#111' }}>
          {(lines.length ? lines : ['']).map((l, i, arr) => <div key={i} style={{ height: LH, whiteSpace: 'pre', display: 'flex', alignItems: 'center' }}>
            {l}{i === arr.length - 1 && <span style={{ width: 4, height: 56, background: '#2a6af5', marginLeft: 3, opacity: Math.floor(t * 2.5) % 2 ? 0.2 : 1 }} />}
          </div>)}
        </div>
        {typedText.length > 0 && <div style={{ position: 'absolute', right: 34, bottom: 34, width: 96, height: 96, borderRadius: 48, background: '#2a6af5',
          transform: `scale(${1 - 0.18 * p(t, ty!.send - 0.12, ty!.send)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="48" height="48" viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>}
      </div>;
    })()}
    {/* 气泡从输入框飞上去 */}
    {extra.fly && (() => {
      const f = extra.fly!; const v = p(t, f.a, f.a + (f.dur ?? 0.55));
      if (t < f.a || v >= 1) return null;
      const [x0, y0, x1, y1] = C[f.k];
      const ty0 = INPUT.y - 40, tx0 = INPUT.x, ty1 = longToScreen(y0, S), tx1 = x0;
      return <div style={{ position: 'absolute', left: tx0 + (tx1 - tx0) * v, top: ty0 + (ty1 - ty0) * v, transform: `scale(${0.7 + 0.3 * v})`, transformOrigin: '100% 0', opacity: Math.min(1, v * 3) }}>
        <LongCrop k={f.k} scale={1} />
      </div>;
    })()}
    {extra.clips?.map((c, i) => <Sequence key={i} from={Math.round(c.from * fps)} durationInFrames={Math.round(c.len * fps)} layout="none">
      <OffthreadVideo src={staticFile(c.src)} startFrom={Math.round(c.startFrom * fps)} muted
        style={{ position: 'absolute', left: 0, top: 0, width: SW, height: SH }} />
    </Sequence>)}
    {still && <Img src={staticFile(still.src)} style={{ position: 'absolute', left: 0, top: 0, width: SW, height: SH }} />}
    {/* 灵动岛：盖住录屏时的红点 */}
    <div style={{ position: 'absolute', left: 392, top: 42, width: 516, height: 110, borderRadius: 55, background: '#000' }} />
    {dim > 0 && <div style={{ position: 'absolute', inset: 0, background: `rgba(0,0,0,${dim})` }} />}
  </div>;
}

// 外壳：屏幕坐标系里画，整体由相机缩放
export function PhoneShell({ children, shadow = 1 }: { children: React.ReactNode; shadow?: number }) {
  const R = 237, IR = 200;
  return <div style={{ position: 'absolute', left: -BEZEL, top: -BEZEL, width: SW + BEZEL * 2, height: SH + BEZEL * 2, borderRadius: R, background: '#101113',
    boxShadow: `${31 * shadow}px ${37 * shadow}px ${52 * shadow}px rgba(0,0,0,${0.32 * shadow}), inset 0 0 0 8px #888` }}>
    <div style={{ position: 'absolute', left: -8, top: 628, width: 14, height: 257, borderRadius: 10, background: '#444' }} />
    <div style={{ position: 'absolute', right: -8, top: 708, width: 14, height: 303, borderRadius: 10, background: '#444' }} />
    <div style={{ position: 'absolute', left: BEZEL, top: BEZEL, width: SW, height: SH, borderRadius: IR, overflow: 'hidden', background: '#fff', transform: 'translateZ(0)' }}>
      {children}
    </div>
  </div>;
}

// 相机：屏幕点 (fx,fy) 放到画布 (cx,cy)，缩放 z，绕焦点轻微转动
export type Cam = { fx: number; fy: number; cx: number; cy: number; z: number; ry?: number; rx?: number };
export function placeStyle(c: Cam): React.CSSProperties {
  return {
    position: 'absolute', left: 0, top: 0, width: SW, height: SH,
    transformOrigin: `${c.fx}px ${c.fy}px`,
    transform: `translate(${c.cx - c.fx}px, ${c.cy - c.fy}px) scale(${c.z}) rotateY(${c.ry ?? 0}deg) rotateX(${c.rx ?? 0}deg)`,
  };
}
// 屏幕点在画布上的位置（忽略转动）
export const toCanvas = (c: Cam, sx: number, sy: number) => ({ x: c.cx + (sx - c.fx) * c.z, y: c.cy + (sy - c.fy) * c.z });
