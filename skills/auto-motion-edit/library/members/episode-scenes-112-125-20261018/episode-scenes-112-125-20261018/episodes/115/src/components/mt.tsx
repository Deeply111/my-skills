// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 115 期共享件（只由主会话改；分身需要新共享件时报给主会话）。
// 来源：DotCanvas = 美图设计室网页版真实画布（浅灰点阵）+ kit cameraTransform 的 2D 推近；
//       FloatCard = T11d-AlternateFocus 的“轮流清晰、轮流退后”改成画布上的浮起 / 沉下（抬起阴影沿 T08i 毛玻璃卡）；
//       LinkChip = T09l-LinkCarry 的地址条胶囊；RecWindow = 108 大播放组件外壳 + ep.tsx 的 Shot 按源像素取景；
//       Phone = N047（library-new10-n047 PhoneUnlock：490×1010、圆角 83、#101113 边框）沿 123 期 Phone.tsx；
//       Tag = ep.tsx Label 的白/黑小胶囊；Brush = 123 期毛刷高亮（multiply 刷在真实文字上）。
import React, { CSSProperties } from 'react';
import { Img, OffthreadVideo, staticFile, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, settle, textWidth } from '../kit/theme';
import { Box, abs, center, textBase } from '../kit/ui';
import { Shot, View } from './episode-kit/ep';
import { OldTime } from '../lib/OldTime';

export const REC = { w: 2560, h: 1440 };              // 网页录屏转码后的源像素（原片 3840×2160 的 2/3）
export const BIG: Box = { x: 60, y: 33.1, w: 1800, h: 1013.8 };   // 108 大播放窗（1080 逻辑舞台）
export const IMG = 2048;                               // 生成图边长

// ---------- 美图画布：浅灰点阵底，可整体推镜 ----------
export const CANVAS_BG = '#f3f4f6';
export function DotCanvas({ cam, children, style }: { cam?: { x: number; y: number; z: number }; children?: React.ReactNode; style?: CSSProperties }) {
  const c = cam ?? { x: 960, y: 540, z: 1 };
  const grid = 34 * c.z;
  const ox = (960 - c.x * c.z) % grid, oy = (540 - c.y * c.z) % grid;
  return <div style={{ position: 'absolute', inset: 0, background: CANVAS_BG, overflow: 'hidden', ...style }}>
    <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(circle, #cfd2d8 ${Math.max(1.1, 1.5 * c.z)}px, transparent ${Math.max(1.3, 1.8 * c.z)}px)`,
      backgroundSize: `${grid}px ${grid}px`, backgroundPosition: `${ox}px ${oy}px` }} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(960px,540px) scale(${c.z}) translate(${-c.x}px,${-c.y}px)`, transformOrigin: '0 0' }}>
      {children}
    </div>
  </div>;
}
/** 画布相机关键帧：每次 0.6s quintic 到位 */
export { viewAt } from './episode-kit/ep';

// ---------- 浮卡：lift 1 = 浮起（放大、投影加深），0 = 平放在画布上，-1 = 沉下（缩小、压灰） ----------
export function FloatCard({ src, box, lift = 0, radius = 22, style, children, video, videoStart = 0, fit = 'cover', objectPosition }: {
  src: string; box: Box; lift?: number; radius?: number; style?: CSSProperties; children?: React.ReactNode; video?: boolean; videoStart?: number;
  fit?: 'cover' | 'contain'; objectPosition?: string;
}) {
  const { fps } = useVideoConfig();
  const up = clamp(lift), down = clamp(-lift);
  const sc = 1 + 0.06 * up - 0.06 * down;
  const ty = -26 * up + 10 * down;
  const sh = up > 0
    ? `0 ${mix(10, 44, up)}px ${mix(22, 70, up)}px rgba(0,0,0,${mix(0.12, 0.26, up)})`
    : `0 ${mix(10, 4, down)}px ${mix(22, 10, down)}px rgba(0,0,0,${mix(0.12, 0.06, down)})`;
  const inner: CSSProperties = { width: '100%', height: '100%', objectFit: fit, objectPosition, display: 'block' };
  return <div style={{ ...abs(box), borderRadius: radius, overflow: 'hidden', boxShadow: sh, background: '#fff',
    transform: `translateY(${ty}px) scale(${sc})`, transformOrigin: '50% 60%', zIndex: Math.round(10 + up * 20), ...style }}>
    {video ? <OldTime><OffthreadVideo muted src={staticFile(src)} startFrom={Math.round(videoStart * fps)} style={inner} /></OldTime> : <Img src={staticFile(src)} style={inner} />}
    {down > 0.001 && <div style={{ position: 'absolute', inset: 0, background: CANVAS_BG, opacity: 0.55 * down }} />}
    {children}
  </div>;
}
/** 浮起程度：a 起 0.45s 浮起，b 起 0.45s 落回；sinkA/sinkB 可选沉下区间 */
export const liftAt = (t: number, a: number, b = 1e9) => p(t, a, a + 0.45) * (1 - q(t, b, b + 0.45));

// ---------- 链接胶囊：链接图标 + 地址（T09l 地址条） ----------
export const URL_1688 = 'detail.1688.com/offer/739060017848.html';
export function LinkIcon({ size, color }: { size: number; color: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2" stroke={color} strokeWidth={2.4} fill="none" strokeLinecap="round" />
    <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2" stroke={color} strokeWidth={2.4} fill="none" strokeLinecap="round" />
  </svg>;
}
export const linkChipW = (text: string, size: number) => size * 1.1 + size * 0.5 + textWidth(maskUrl(text), size) * 1.04 + size * 1.7;
export function LinkChip({ cx, cy, size = 40, text = URL_1688, dark = false, style, badge }: {
  cx: number; cy: number; size?: number; text?: string; dark?: boolean; style?: CSSProperties; badge?: string;
}) {
  const H = size * 2.1, w = linkChipW(text, size) + (badge && badge !== '1688' ? textWidth(badge, size * 0.78) + size * 1.2 : 0);
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: dark ? S.dark : '#fff',
    boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', gap: size * 0.5, paddingLeft: size * 0.85, ...style }}>
    {badge && badge !== '1688' && <span style={{ height: H * 0.62, borderRadius: H * 0.31, background: '#19191c', color: '#fff', ...center, paddingInline: size * 0.45, ...textBase(size * 0.78, 900) }}>{badge}</span>}
    <LinkIcon size={size * 1.1} color={dark ? S.accentDark : S.accent} />
    <span style={{ ...textBase(size, 600, S.mono), color: dark ? '#fff' : S.ink, letterSpacing: -0.5 }}><MaskedUrl text={text} size={size} /></span>
  </div>;
}

// ---------- 网址部分打码（品牌 v2 意见：不出现 1688、不出现完整网址；Fred：关键部分换成 ****） ----------
/** 域名里的 1688 → ****，长数字串只留头尾各 3 位，中间 → **** */
export const maskUrl = (text: string) => text.replace(/1688/g, '****').replace(/\d{6,}/g, (v) => `${v.slice(0, 3)}****${v.slice(-3)}`);
/** 打码后的网址文字，**** 用浅灰显示 */
export function MaskedUrl({ text }: { text: string; size?: number }) {
  return <>{maskUrl(text).split(/(\*{4})/).map((s, i) => s === '****' ? <span key={i} style={{ color: '#a3a6ae' }}>{s}</span> : <span key={i}>{s}</span>)}</>;
}
/** 录屏里的打码块（放在 RecWindow / Phone 的 children 里，r 是源像素坐标）：毛玻璃糊掉底下的字 */
export function Redact({ r, opacity = 1, radius = 10, color = 'rgba(232,234,238,0.97)' }: { r: Box; opacity?: number; radius?: number; color?: string }) {
  if (opacity <= 0) return null;
  // 底色接近不透明：只靠毛玻璃时“1688”还能隐约认出（Fred 10-16 指出）
  return <div style={{ ...abs(r), borderRadius: radius, backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', background: color, opacity }} />;
}

// ---------- 录屏窗（108 大播放窗外壳）：按源像素取景 ----------
export function RecWindow({ src, box = BIG, view, from = 0, rate = 1, radius = 24, style, children, still }: {
  src: string; box?: Box; view: View; from?: number; rate?: number; radius?: number; style?: CSSProperties; children?: React.ReactNode; still?: string;
}) {
  const { fps } = useVideoConfig();
  const left = box.w / 2 - view.fx * view.s, top = box.h / 2 - view.fy * view.s;
  const inner: CSSProperties = { position: 'absolute', left: 0, top: 0, width: REC.w, height: REC.h, maxWidth: 'none' };
  return <div style={{ ...abs(box), borderRadius: radius, overflow: 'hidden', boxShadow: '0 32px 50px #0002', background: '#fff', ...style }}>
    <div style={{ position: 'absolute', left, top, width: REC.w, height: REC.h, transform: `scale(${view.s})`, transformOrigin: '0 0' }}>
      {still ? <Img src={staticFile(still)} style={inner} />
        : <OldTime><OffthreadVideo muted src={staticFile(src)} startFrom={Math.round(from * fps)} playbackRate={rate} style={inner} /></OldTime>}
      {children}
    </div>
  </div>;
}
/** 整窗看全貌时的 view */
export const fullView = (box: Box = BIG): View => ({ fx: REC.w / 2, fy: REC.h / 2, s: Math.min(box.w / REC.w, box.h / REC.h) });
/** 让 box 装下源区域 r */
export const fitRec = (box: Box, r: Box, pad = 0): View => ({ fx: r.x + r.w / 2, fy: r.y + r.h / 2, s: Math.min((box.w - pad * 2) / r.w, (box.h - pad * 2) / r.h) });

// ---------- 毛刷高亮（源像素坐标里，multiply 刷在真实文字上） ----------
export function Brush({ r, prog, color = 'rgba(133,84,232,0.30)', pad = 6 }: { r: Box; prog: number; color?: string; pad?: number }) {
  if (prog <= 0) return null;
  return <div style={{ position: 'absolute', left: r.x - pad, top: r.y + r.h * 0.08, width: (r.w + pad * 2) * clamp(prog), height: r.h * 0.9,
    background: color, borderRadius: Math.min(12, r.h * 0.3), mixBlendMode: 'multiply' }} />;
}

// ---------- 小胶囊标签 ----------
export const tagW = (text: string, size: number) => textWidth(text, size) * 1.03 + size * 1.9 * 0.8;
export function Tag({ t, at, x, y, text, size = 40, dark = true, out = 1e9, anchor = 'center', keyWord, z = 60, strike }: {
  t: number; at: number; x: number; y: number; text: string; size?: number; dark?: boolean; out?: number; anchor?: 'left' | 'center' | 'right';
  keyWord?: string; z?: number; strike?: number;
}) {
  const e = settle(t, at, 0.55), o = q(t, out, out + 0.3);
  if (t < at || o >= 1) return null;
  const H = size * 1.9, w = tagW(text, size);
  const left = anchor === 'left' ? x : anchor === 'center' ? x - w / 2 : x - w;
  const ki = keyWord ? text.indexOf(keyWord) : -1;
  const sk = strike !== undefined ? p(t, strike, strike + 0.35) : 0;
  return <div style={{ position: 'absolute', left, top: y - H / 2, width: w, height: H, borderRadius: H / 2, background: dark ? S.dark : '#fff', boxShadow: S.capsuleShadow,
    ...center, opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 18}px) scale(${mix(0.88, 1, clamp(e))})`, zIndex: z }}>
    <span style={{ ...textBase(size, 900), color: dark ? '#fff' : S.ink, opacity: mix(1, 0.45, sk) }}>
      {ki >= 0 ? <>{text.slice(0, ki)}<span style={{ color: dark ? S.accentDark : S.accent }}>{keyWord}</span>{text.slice(ki + keyWord!.length)}</> : text}
    </span>
    {sk > 0 && <div style={{ position: 'absolute', left: H * 0.32, top: H / 2 - 3, height: 6, borderRadius: 3, width: (w - H * 0.64) * sk, background: dark ? S.accentDark : S.accent }} />}
  </div>;
}

// ---------- 手机（N047 外壳）：屏幕放 1320×2868 的竖屏录屏，按源像素取景 ----------
export const PHONE_SCREEN = { w: 1320, h: 2868 };
export const PHONE = { w: 490, h: 1010, r: 83, bezel: 14 };   // 外壳逻辑尺寸（scale 前）
export function Phone({ cx, cy, scale, src, from = 0, rate = 1, view, style, children, still }: {
  cx: number; cy: number; scale: number; src: string; from?: number; rate?: number; view?: { y: number; s: number }; style?: CSSProperties; children?: React.ReactNode; still?: string;
}) {
  const { fps } = useVideoConfig();
  const W = PHONE.w * scale, H = PHONE.h * scale, b = PHONE.bezel * scale, r = PHONE.r * scale;
  const sw = W - b * 2, sh = H - b * 2;
  const k = sw / PHONE_SCREEN.w;                         // 屏幕整宽时的缩放
  const v = view ?? { y: PHONE_SCREEN.h / 2, s: 1 };
  const s = k * v.s;
  const top = sh / 2 - v.y * s, left = sw / 2 - (PHONE_SCREEN.w / 2) * s;
  const inner: CSSProperties = { position: 'absolute', left: 0, top: 0, width: PHONE_SCREEN.w, height: PHONE_SCREEN.h, maxWidth: 'none' };
  return <div style={{ position: 'absolute', left: cx - W / 2, top: cy - H / 2, width: W, height: H, borderRadius: r, background: '#101113',
    boxShadow: '30px 30px 50px rgba(0,0,0,0.28)', ...style }}>
    <div style={{ position: 'absolute', right: -3 * scale, top: 220 * scale, width: 5 * scale, height: 90 * scale, borderRadius: 3 * scale, background: '#26272b' }} />
    <div style={{ position: 'absolute', left: -3 * scale, top: 180 * scale, width: 5 * scale, height: 60 * scale, borderRadius: 3 * scale, background: '#26272b' }} />
    <div style={{ position: 'absolute', left: b, top: b, width: sw, height: sh, borderRadius: r - b, overflow: 'hidden', background: '#fff' }}>
      <div style={{ position: 'absolute', left, top, width: PHONE_SCREEN.w, height: PHONE_SCREEN.h, transform: `scale(${s})`, transformOrigin: '0 0' }}>
        {still ? <Img src={staticFile(still)} style={inner} />
          : <OldTime><OffthreadVideo muted src={staticFile(src)} startFrom={Math.round(from * fps)} playbackRate={rate} style={inner} /></OldTime>}
        {children}
      </div>
    </div>
  </div>;
}

// ---------- 美图设计室标识（官方 App 图标截自 App Store 页面录屏） ----------
export const MT_LOGO = 'media/mt-logo.png';
export function MeituMark({ cx, cy, size, name = true, style }: { cx: number; cy: number; size: number; name?: boolean; style?: CSSProperties }) {
  const fs = size * 0.5;
  const w = size + (name ? size * 0.32 + textWidth('美图设计室', fs) : 0);
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - size / 2, width: w, height: size, display: 'flex', alignItems: 'center', gap: size * 0.32, ...style }}>
    <Img src={staticFile(MT_LOGO)} style={{ width: size, height: size, borderRadius: size * 0.225, boxShadow: '0 10px 24px rgba(0,0,0,0.16)' }} />
    {name && <span style={{ ...textBase(fs, 900), color: S.ink }}>美图设计室</span>}
  </div>;
}

// ---------- 聊天气泡（S03 末 / S04 首共用）：用户气泡，左边一张链接小卡，右边一句话 ----------
export const BUBBLE_TEXT = '照着这个，帮我做一套美国站的';
export function ChatBubble({ box, prog = 1, textProg = 1, style }: { box: Box; prog?: number; textProg?: number; style?: CSSProperties }) {
  const e = clamp(prog);
  const n = Array.from(BUBBLE_TEXT).length;
  const shown = Array.from(BUBBLE_TEXT).slice(0, Math.round(n * clamp(textProg))).join('');
  return <div style={{ ...abs(box), borderRadius: 36, borderBottomRightRadius: 10, background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center',
    gap: 26, paddingLeft: 26, opacity: clamp(e * 3), transform: `scale(${mix(0.85, 1, e)})`, transformOrigin: '100% 100%', ...style }}>
    <div style={{ width: 98, height: 98, borderRadius: 20, background: '#fff', ...center, flex: 'none', position: 'relative', overflow: 'hidden' }}>
      <Img src={staticFile('media/1688-main.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%' }} />
    </div>
    <span style={{ ...textBase(44, 900), color: '#fff' }}>{shown}</span>
  </div>;
}
