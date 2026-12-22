// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// B 组（S04–S07）本组小件，只在本组用。来源：
//   Stamp ← T01f 黑胶囊 + slam（无过冲砸下，盖章）
//   StepBar ← 117 S12 段标题胶囊的横排点亮（四步只亮当前，已走过保持黑）
//   DotRow ← T14 计数点逐个点亮（七连中 / 八步）
//   RoundPill ← 120 S06 轮次胶囊（T14 数字落定）
//   VersionRoll ← T14 数字落定 + T12k 翻页手法（末位数字逐格上翻）
//   LogoLabel ← 119 ModelChip（logo + 名字白胶囊）
//   GateBar ← T14 进度条（竖向，水位下降）
import React, { CSSProperties } from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, abs, center, textBase } from '../kit/ui';
import { slam } from '../components/chap';

/** 沉出时的不透明度：前半段保持实心，只在快出画时才淡（不做半透明溶解） */
export const so = (k: number) => 1 - clamp((k - 0.55) / 0.45);

export type VK = { fx: number; fy: number; k: number };
/** 视频窗（1920×1080 源）按倍数取景：k=1 正好铺满 box */
export const vk = (box: Box, v: VK) => ({ fx: v.fx, fy: v.fy, s: Math.max(box.w / 1920, box.h / 1080) * v.k });
/** 关键帧相机（倍数版）：每次 0.6 秒 quintic 到位 */
export function vkAt(t: number, v0: VK, keys: { t: number; to: VK; dur?: number }[]): VK {
  let v = v0;
  for (const kk of keys) {
    const e = quintic(t, kk.t, kk.t + (kk.dur ?? 0.6));
    if (e <= 0) break;
    v = { fx: mix(v.fx, kk.to.fx, e), fy: mix(v.fy, kk.to.fy, e), k: mix(v.k, kk.to.k, e) };
  }
  return v;
}
/** 源像素 → 窗口内局部坐标 */
export const toLocal = (box: Box, view: { fx: number; fy: number; s: number }, r: Box): Box => ({
  x: box.w / 2 + (r.x - view.fx) * view.s, y: box.h / 2 + (r.y - view.fy) * view.s, w: r.w * view.s, h: r.h * view.s,
});

/** 盖章胶囊：黑底白字，从 1.5 倍砸下（无过冲） */
export function Stamp({ t, at, cx, cy, text, keyWord, size = 56, out = 1e9, rot = -3 }: {
  t: number; at: number; cx: number; cy: number; text: string; keyWord?: string; size?: number; out?: number; rot?: number;
}) {
  if (t < at) return null;
  const s = slam(t, at, 0.26, 1.6), o = q(t, out, out + 0.3);
  if (o >= 1) return null;
  const H = size * 1.9, w = textWidth(text, size) * 1.03 + H * 0.9;
  const ki = keyWord ? text.indexOf(keyWord) : -1;
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center,
    transform: `rotate(${rot}deg) scale(${s.s * mix(1, 0.86, o)})`, opacity: s.o * (1 - o), zIndex: 72 }}>
    <span style={{ ...textBase(size, 900), color: '#fff' }}>
      {ki >= 0 ? <>{text.slice(0, ki)}<span style={{ color: S.accentDark }}>{keyWord}</span>{text.slice(ki + keyWord!.length)}</> : text}
    </span>
  </div>;
}

/** 四步胶囊条：lit[i] = 第 i 步点亮时刻；当前步黑底、序号紫；未到白底灰字 */
export const stepW = (text: string, fs = 34) => 64 + 12 + textWidth(text, fs) * 1.03 + 40;
export function StepBar({ t, x0, y, steps, lit, appear, out = 1e9, fs = 34, gap = 14 }: {
  t: number; x0: number; y: number; steps: string[]; lit: number[]; appear: number; out?: number; fs?: number; gap?: number;
}) {
  const a = settle(t, appear, 0.5), o = quintic(t, out, out + 0.4);
  if (t < appear || o >= 1) return null;
  const H = 76;
  let x = x0;
  return <div style={{ position: 'absolute', inset: 0, opacity: clamp(a * 3) * so(o), transform: `translateY(${(1 - clamp(a)) * -30 - o * o * 320}px)`, zIndex: 66 }}>
    {steps.map((s, i) => {
      const w = stepW(s, fs), left = x; x += w + gap;
      const on = p(t, lit[i], lit[i] + 0.25);
      const cur = t >= lit[i] && (i === steps.length - 1 || t < lit[i + 1]);
      return <div key={i} style={{ position: 'absolute', left, top: y, width: w, height: H, borderRadius: H / 2, background: on > 0.5 ? S.dark : '#fff',
        boxShadow: on > 0.5 ? S.capsuleShadow : S.shadow, display: 'flex', alignItems: 'center', paddingLeft: 8, gap: 12,
        transform: `scale(${cur ? 1 + 0.06 * (1 - p(t, lit[i], lit[i] + 0.3)) : 1})` }}>
        <div style={{ width: 60, height: 60, borderRadius: 30, background: on > 0.5 ? '#fff' : '#ececef', ...center, ...textBase(32, 900), color: on > 0.5 ? S.accent : S.faint }}>{i + 1}</div>
        <span style={{ ...textBase(fs, 900), color: on > 0.5 ? '#fff' : S.faint }}>{s}</span>
      </div>;
    })}
  </div>;
}
export const stepBarW = (steps: string[], fs = 34, gap = 14) => steps.reduce((a, s) => a + stepW(s, fs), 0) + gap * (steps.length - 1);

/** 一排/一列计数点：litAt[i] 时刻点亮（黑），last=true 的最后一个点亮成紫 */
export function Dots({ t, pts, r, litAt, appear, out = 1e9, numbers = false, lastAccent = false }: {
  t: number; pts: { x: number; y: number }[]; r: number; litAt: number[]; appear: number; out?: number; numbers?: boolean; lastAccent?: boolean;
}) {
  const a = settle(t, appear, 0.45), o = quintic(t, out, out + 0.35);
  if (t < appear || o >= 1) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: clamp(a * 3) * (1 - o), zIndex: 64 }}>
    {pts.map((pt, i) => {
      const on = p(t, litAt[i], litAt[i] + 0.2);
      const pop = t >= litAt[i] ? 1 + 0.18 * (1 - p(t, litAt[i], litAt[i] + 0.25)) : 1;
      const accent = lastAccent && i === pts.length - 1;
      const fill = on > 0.5 ? (accent ? S.accent : S.dark) : '#fff';
      return <div key={i} style={{ position: 'absolute', left: pt.x - r, top: pt.y - r, width: r * 2, height: r * 2, borderRadius: r, background: fill,
        boxShadow: on > 0.5 ? '0 8px 16px rgba(0,0,0,0.22)' : `inset 0 0 0 4px #dcdce1, ${S.shadow}`, transform: `scale(${pop * mix(0.6, 1, clamp(a))})`, ...center }}>
        {numbers && <span style={{ ...textBase(r * 0.95, 900), color: on > 0.5 ? '#fff' : S.faint, lineHeight: 1 }}>{i + 1}</span>}
      </div>;
    })}
  </div>;
}

/** “第 n 轮”计数胶囊 */
export function RoundPill({ t, at, out, cx, cy, round, total = 6 }: { t: number; at: number; out: number; cx: number; cy: number; round: number; total?: number }) {
  const e = settle(t, at, 0.4), o = q(t, out, out + 0.25);
  if (t < at || o >= 1) return null;
  const H = 110, w = 400;
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * -24}px)`, zIndex: 70 }}>
    <span style={{ ...textBase(48, 900), color: '#fff' }}>第</span>
    <span style={{ ...textBase(80, 900), color: S.accentDark, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{round}</span>
    <span style={{ ...textBase(48, 900), color: '#fff' }}>轮</span>
    <span style={{ ...textBase(34, 600), color: S.faint, marginLeft: 6 }}>/ {total}</span>
  </div>;
}

/** 版本号：整数部分固定，小数位按 steps 时刻逐格上翻（每格 0.12s），落定最后一格 */
export function VersionRoll({ t, cx, top, major, minors, stepAt, size = 260, appear }: {
  t: number; cx: number; top: number; major: string; minors: number[]; stepAt: number[]; size?: number; appear: number;
}) {
  const a = settle(t, appear, 0.5);
  if (t < appear) return null;
  let pos = 0;
  stepAt.forEach((s) => { pos += q(t, s, s + 0.12); });
  const lh = size * 1.05;
  // textWidth 按 0.58em 估数字，实际粗体数字更宽 → 小数位槽按 0.72em 留，且只在竖直方向裁切
  const wMaj = textWidth(major, size), wMin = size * 0.72;
  const W = wMaj + wMin;
  const land = stepAt.length ? stepAt[stepAt.length - 1] + 0.12 : 0;
  const pulse = t >= land ? 1 + 0.04 * (1 - clamp((t - land) / 0.25)) : 1;
  return <div style={{ position: 'absolute', left: cx - W / 2, top, width: W, height: lh, display: 'flex', opacity: clamp(a * 3), transform: `translateY(${(1 - clamp(a)) * 50}px) scale(${pulse})`, zIndex: 50 }}>
    <span style={{ ...textBase(size, 900), lineHeight: `${lh}px`, color: S.ink }}>{major}</span>
    <div style={{ width: wMin, height: lh, clipPath: 'inset(0px -80px)', position: 'relative' }}>
      <div style={{ position: 'absolute', left: 0, width: wMin, textAlign: 'center', top: -pos * lh }}>
        {minors.map((m, i) => <div key={i} style={{ ...textBase(size, 900), lineHeight: `${lh}px`, height: lh, color: i === minors.length - 1 ? S.accent : S.ink, fontVariantNumeric: 'tabular-nums' }}>{m}</div>)}
      </div>
    </div>
  </div>;
}

/** logo + 文字白胶囊（居中于 cx, cy） */
export function LogoLabel({ t, at, cx, cy, logo, text, size = 46, out = 1e9, keyWord }: { t: number; at: number; cx: number; cy: number; logo: string; text: string; size?: number; out?: number; keyWord?: string }) {
  const e = settle(t, at, 0.45), o = q(t, out, out + 0.3);
  if (t < at || o >= 1) return null;
  const H = size * 1.9, L = size * 1.2;
  const w = L + 18 + textWidth(text, size) * 1.03 + H * 0.7;
  const ki = keyWord ? text.indexOf(keyWord) : -1;
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: '#fff', boxShadow: '0 16px 34px rgba(0,0,0,0.22)',
    display: 'flex', alignItems: 'center', gap: 18, paddingLeft: H * 0.32, opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 24}px)`, zIndex: 72 }}>
    <Img src={staticFile(logo)} style={{ width: L, height: L, objectFit: 'contain' }} />
    <span style={{ ...textBase(size, 900), color: S.ink }}>
      {ki >= 0 ? <>{text.slice(0, ki)}<span style={{ color: S.accent }}>{keyWord}</span>{text.slice(ki + keyWord!.length)}</> : text}
    </span>
  </div>;
}

/** 竖向“门槛”条：level 0..1（1=最高），标签胶囊跟着水位走 */
export function GateBar({ t, x, top, h, level, appear, label, lowWord, lowAt }: {
  t: number; x: number; top: number; h: number; level: number; appear: number; label: string; lowWord: string; lowAt: number;
}) {
  const a = settle(t, appear, 0.5);
  if (t < appear) return null;
  const W = 96, y = top + h * (1 - level);
  const low = p(t, lowAt, lowAt + 0.3);
  const fs = 46, H = fs * 1.9;
  const txt = label + (low > 0 ? ' ' : '');
  const pw = textWidth(label, fs) * 1.03 + (low > 0 ? textWidth(' ' + lowWord, fs) * 1.03 * low : 0) + H * 0.8;
  return <div style={{ position: 'absolute', inset: 0, opacity: clamp(a * 3), transform: `translateY(${(1 - clamp(a)) * 60}px)`, zIndex: 50 }}>
    <div style={{ position: 'absolute', left: x, top, width: W, height: h, borderRadius: W / 2, background: '#ececef' }} />
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: top + h - y, borderRadius: W / 2, background: S.dark }} />
    <div style={{ position: 'absolute', left: x + W + 28, top: y - H / 2, width: pw, height: H, borderRadius: H / 2, background: '#fff', boxShadow: S.shadow, ...center, overflow: 'hidden' }}>
      <span style={{ ...textBase(fs, 900), color: S.ink }}>{txt}{low > 0 && <span style={{ color: S.accent, opacity: low }}>{lowWord}</span>}</span>
    </div>
  </div>;
}

/** 白底引语卡：多行，每行 at 时刻出现；hi = 该行要紫色强调的词 */
export function QuoteCard({ box, t, appear, out = 1e9, lines, style }: {
  box: Box; t: number; appear: number; out?: number; lines: { pre?: string; text: string; hi?: string; at: number; size?: number }[]; style?: CSSProperties;
}) {
  const a = settle(t, appear, 0.5), o = quintic(t, out, out + 0.4);
  if (t < appear || o >= 1) return null;
  return <div style={{ ...abs(box), background: '#fff', borderRadius: 30, boxShadow: S.shadow, opacity: clamp(a * 3) * so(o),
    transform: `translateX(${(1 - clamp(a)) * 80}px) translateY(${o * o * 900}px)`, zIndex: 52, padding: '0 56px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 30, ...style }}>
    {lines.map((l, i) => {
      const e = p(t, l.at, l.at + 0.4);
      const fs = l.size ?? 52;
      const ki = l.hi ? l.text.indexOf(l.hi) : -1;
      return <div key={i} style={{ opacity: t < l.at ? 0.0 : e, transform: `translateY(${(1 - e) * 18}px)` }}>
        {l.pre && <div style={{ ...textBase(34, 600), color: S.muted, marginBottom: 8 }}>{l.pre}</div>}
        <div style={{ ...textBase(fs, 900), color: S.ink }}>
          {ki >= 0 ? <>{l.text.slice(0, ki)}<span style={{ color: S.accent }}>{l.hi}</span>{l.text.slice(ki + l.hi!.length)}</> : l.text}
        </div>
      </div>;
    })}
  </div>;
}

/** 横向箭头（只在“照着网页改 → 照着动作练”这种明确对应处用） */
export function Arrow({ x0, x1, y, k, sw = 10 }: { x0: number; x1: number; y: number; k: number; sw?: number }) {
  if (k <= 0) return null;
  const len = (x1 - x0) * k;
  return <svg width={x1 - x0 + 20} height={60} style={{ position: 'absolute', left: x0, top: y - 30, overflow: 'visible', zIndex: 60 }}>
    <line x1={0} y1={30} x2={Math.max(0, len - 18)} y2={30} stroke={S.ink} strokeWidth={sw} strokeLinecap="round" />
    {k > 0.6 && <path d={`M ${len - sw * 2.2} ${30 - sw * 1.6} L ${len} 30 L ${len - sw * 2.2} ${30 + sw * 1.6}`} stroke={S.ink} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={clamp((k - 0.6) * 2.5)} />}
  </svg>;
}

/** 横向“门槛”条（整组居中于 cx）：左侧黑胶囊“门槛”（lowAt 后变“门槛 很低”，紫色），右侧刻度条 level 0..1（右=高，左=低） */
export function HGateBar({ t, cx, cy, w, level, appear, label, lowWord, lowAt }: {
  t: number; cx: number; cy: number; w: number; level: number; appear: number; label: string; lowWord: string; lowAt: number;
}) {
  const a = settle(t, appear, 0.5);
  if (t < appear) return null;
  const fs = 44, H = fs * 1.9;
  const pw = textWidth(label + ' ' + lowWord, fs) * 1.03 + H * 0.8;
  const gap = 34, x0 = cx - w / 2, tx = x0 + pw + gap, tw = w - pw - gap, TH = 40, KN = 64;
  const low = p(t, lowAt, lowAt + 0.3);
  const fx = tx + tw * level;
  return <div style={{ position: 'absolute', inset: 0, opacity: clamp(a * 3), transform: `translateY(${(1 - clamp(a)) * 50}px)`, zIndex: 50 }}>
    <div style={{ position: 'absolute', left: x0, top: cy - H / 2, width: pw, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center }}>
      <span style={{ ...textBase(fs, 900), color: '#fff', whiteSpace: 'nowrap' }}>{label}{low > 0 && <span style={{ color: S.accentDark, opacity: low }}> {lowWord}</span>}</span>
    </div>
    <div style={{ position: 'absolute', left: tx, top: cy - TH / 2, width: tw, height: TH, borderRadius: TH / 2, background: '#ececef', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.08)' }} />
    <div style={{ position: 'absolute', left: tx, top: cy - TH / 2, width: fx - tx, height: TH, borderRadius: TH / 2, background: low > 0.5 ? S.accent : S.dark }} />
    <div style={{ position: 'absolute', left: fx - KN / 2, top: cy - KN / 2, width: KN, height: KN, borderRadius: KN / 2, background: '#fff', boxShadow: '0 8px 18px rgba(0,0,0,0.25)' }} />
    <div style={{ position: 'absolute', left: tx, top: cy + TH / 2 + 12, ...textBase(30, 800), color: S.muted }}>低</div>
    <div style={{ position: 'absolute', left: tx + tw - 30, top: cy + TH / 2 + 12, ...textBase(30, 800), color: S.muted }}>高</div>
  </div>;
}
