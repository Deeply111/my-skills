// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// C 组（S08–S10）本期小件。动作来源：
//   TipPill ← 117 UseCard 黑卡打勾（缩成胶囊：勾 + 一句话；120 C-common 同款）
//   StampPill ← 119 S01 PaidTag“划掉”改盖章（120 C-common Stamp 的落下压一下、轻转角，改黑胶囊、无红框）
//   CropImg ← 117 v2b-kit PageView（按源像素取景，透明底产品图裁到主体）
//   VClip / Phone ← 108 大播放组件外壳改竖屏（手机外框里按源像素推近）
//   Wave ← 本期声波条（S01 声波同一画法：圆角竖条，紫色=重建的声音，灰=旧录音）
//   rowLayout ← 118 S07“卡片逐张加入时每步整组居中”的平滑重排
import React, { CSSProperties } from 'react';
import { Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, settle, textWidth } from '../kit/theme';
import { Box, abs, center, textBase } from '../kit/ui';
import { MarkIcon, Mark } from '../components/chap';

/** 勾/叉/半 + 一句话的胶囊，(cx, cy) 中心。 */
export function TipPill({ t, at, cx, cy, text, mark = 'good', size = 46, dark = false, out = 1e9, keyWord, style }: {
  t: number; at: number; cx: number; cy: number; text: string; mark?: Mark; size?: number; dark?: boolean; out?: number; keyWord?: string; style?: CSSProperties;
}) {
  if (t < at) return null;
  const e = settle(t, at, 0.5), o = q(t, out, out + 0.3);
  if (o >= 1) return null;
  const H = size * 1.9, r = size * 0.55;
  const w = tipWidth(text, size);
  const ki = keyWord ? text.indexOf(keyWord) : -1;
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: dark ? S.dark : '#fff',
    boxShadow: dark ? S.capsuleShadow : '0 14px 30px rgba(0,0,0,0.14)', display: 'flex', alignItems: 'center', gap: 22, paddingLeft: H * 0.26,
    opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 26}px) scale(${mix(1, 0.92, o)})`, zIndex: 70, ...style }}>
    <MarkIcon mark={mark} r={r} t={t} at={at + 0.1} />
    <span style={{ ...textBase(size, 900), color: dark ? '#fff' : S.ink, whiteSpace: 'nowrap' }}>
      {ki >= 0 ? <>{text.slice(0, ki)}<span style={{ color: dark ? S.accentDark : S.accent }}>{keyWord}</span>{text.slice(ki + keyWord!.length)}</> : text}
    </span>
  </div>;
}
export const tipWidth = (text: string, size = 46) => size * 1.1 + 22 + textWidth(text, size) * 1.03 + size * 1.9 * 0.7;

/** 盖章胶囊：黑底白字，at 起 0.28s 从 1.5 倍压到 1 倍（无回弹），轻转角。 */
export function StampPill({ t, at, cx, cy, text, size = 54, rot = -6, keyWord, out = 1e9 }: {
  t: number; at: number; cx: number; cy: number; text: string; size?: number; rot?: number; keyWord?: string; out?: number;
}) {
  if (t < at) return null;
  const e = p(t, at, at + 0.28), o = q(t, out, out + 0.3);
  if (o >= 1) return null;
  const H = size * 1.8, w = textWidth(text, size) * 1.03 + H * 0.9;
  const ki = keyWord ? text.indexOf(keyWord) : -1;
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center,
    transform: `rotate(${rot}deg) scale(${mix(1.5, 1, e) * mix(1, 0.9, o)})`, opacity: clamp(e * 2.5) * (1 - o), zIndex: 75 }}>
    <span style={{ ...textBase(size, 900), color: '#fff' }}>
      {ki >= 0 ? <>{text.slice(0, ki)}<span style={{ color: S.accentDark }}>{keyWord}</span>{text.slice(ki + keyWord!.length)}</> : text}
    </span>
  </div>;
}

/** 静图按源像素裁到 crop 区域，contain 进 box（不带底；外层自己给卡片）。 */
export function CropImg({ src, w, h, crop, box, style }: { src: string; w: number; h: number; crop: Box; box: Box; style?: CSSProperties }) {
  const s = Math.min(box.w / crop.w, box.h / crop.h);
  const left = box.w / 2 - (crop.x + crop.w / 2) * s, top = box.h / 2 - (crop.y + crop.h / 2) * s;
  return <div style={{ ...abs(box), overflow: 'hidden', ...style }}>
    <Img src={staticFile(src)} style={{ position: 'absolute', left, top, width: w * s, height: h * s, maxWidth: 'none' }} />
  </div>;
}

/** 竖屏视频窗（1080×1920 源），view 按源像素取景；at/until 为场景秒，from 为片段内秒。 */
export function VClip({ src, box, at, until, from, rate = 1, view, radius = 0 }: {
  src: string; box: Box; at: number; until: number; from: number; rate?: number; view: { fx: number; fy: number; s: number }; radius?: number;
}) {
  const { fps } = useVideoConfig();
  const a = Math.round(at * fps), d = Math.max(1, Math.round(until * fps) - a);
  const left = box.w / 2 - view.fx * view.s, top = box.h / 2 - view.fy * view.s;
  return <Sequence from={a} durationInFrames={d} layout="none">
    <div style={{ ...abs(box), overflow: 'hidden', borderRadius: radius, background: '#111' }}>
      <div style={{ position: 'absolute', left, top, width: 1080, height: 1920, transform: `scale(${view.s})`, transformOrigin: '0 0' }}>
        <OffthreadVideo muted src={staticFile(src)} startFrom={Math.round(from * fps)} playbackRate={rate} style={{ width: 1080, height: 1920 }} />
      </div>
    </div>
  </Sequence>;
}

/** 手机外框（黑色圆角边框）；children 放屏幕内容（坐标相对屏幕）。 */
export const PHONE_BEZEL = 16;
export function Phone({ box, children, style }: { box: Box; children?: React.ReactNode; style?: CSSProperties }) {
  return <div style={{ ...abs(box), borderRadius: 62, background: S.dark, boxShadow: '0 30px 50px rgba(0,0,0,0.25)', ...style }}>
    <div style={{ position: 'absolute', left: PHONE_BEZEL, top: PHONE_BEZEL, right: PHONE_BEZEL, bottom: PHONE_BEZEL, borderRadius: 48, overflow: 'hidden', background: '#111' }}>{children}</div>
  </div>;
}

/** 声波条：n 根圆角竖条；live=1 时随时间跳动，0 时为静止的低矮条。 */
export function Wave({ t: t0, box, n = 18, color = S.accent, live = 1, seed = 1, minH = 0.12, freezeAt = 1e9 }: { t: number; box: Box; n?: number; color?: string; live?: number; seed?: number; minH?: number; freezeAt?: number }) {
  const t = Math.min(t0, freezeAt);   // 结尾停稳：到点后声波定住
  const bw = box.w / (n * 1.7);
  return <div style={{ ...abs(box), display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    {Array.from({ length: n }).map((_, i) => {
      const base = 0.35 + 0.55 * Math.abs(Math.sin(i * 1.7 + seed * 2.3));
      const wob = 0.5 + 0.5 * Math.sin(t * (7 + (i % 5)) + i * 1.3 + seed);
      const h = mix(minH, base * mix(0.55, 1, wob), live);
      return <div key={i} style={{ width: bw, height: Math.max(bw, box.h * h), borderRadius: bw / 2, background: color }} />;
    })}
  </div>;
}

/** 一排卡片平滑重排：ws=每张宽度，ks=每张出现进度（0..1），返回每张左缘 x（整组以 cx 居中）。 */
export function rowLayout(ws: number[], ks: number[], gap: number, cx = 960) {
  const occ = ws.map((w, i) => (w + gap) * clamp(ks[i]));
  const total = occ.reduce((a, b) => a + b, 0) - gap * Math.max(0, ...ks.map((k) => clamp(k)));
  let x = cx - total / 2;
  return ws.map((_, i) => { const v = x; x += occ[i]; return v; });
}
