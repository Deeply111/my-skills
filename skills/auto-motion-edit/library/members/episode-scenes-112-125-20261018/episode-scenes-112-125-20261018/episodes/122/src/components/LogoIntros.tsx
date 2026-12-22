// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 122 v6 开场五选一：豆包 logo 在口播头 1 秒内亮相，再交给录屏窗口。口播和 BGM 都从 0s 开始，开场只是画面层。
// win = 完整录屏窗口（已定位），inner = 窗内录屏画面（不带窗框），g = 108 大播放窗几何。
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { S, clamp, mix, quintic, springAt } from '../kit/theme';
import { Sfx, textBase, useT } from '../kit/ui';

export type Intro = 'A' | 'B' | 'C' | 'D' | 'E';
export const INTRO_END: Record<Intro, number> = { A: 1.15, B: 1.0, C: 0.85, D: 1.2, E: 1.15 };
type G = { left: number; top: number; width: number; height: number; borderRadius: number };
type P = { win: React.ReactNode; inner: React.ReactNode; g: G };

const LOGO = staticFile('media/doubao-logo-circle.png');
const D = 460;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const easeIn = (t: number, a: number, b: number) => Math.pow(clamp((t - a) / (b - a)), 3);
const BG = '#ffffff';

export function LogoIntro({ intro, ...p }: P & { intro: Intro }) {
  const t = useT();
  if (t >= INTRO_END[intro]) return <>{p.win}</>;
  const C = { A: ZoomThrough, B: Glitch, C: FlipCard, D: Mosaic, E: SlamBlinds }[intro];
  return <C {...p} />;
}

// A 穿越推进：logo 弹入，随后镜头加速冲进头像，速度线 + 录屏从中心拉出
function ZoomThrough({ win }: P) {
  const t = useT();
  const pop = springAt(t, 0, 0.6);
  const fly = easeIn(t, 0.5, 1.0);
  const recIn = quintic(t, 0.78, 1.12);
  const lines = clamp((t - 0.45) / 0.15) * (1 - clamp((t - 0.95) / 0.15));
  return <AbsoluteFill style={{ background: BG }}>
    {Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * 360 + rnd(i) * 8;
      const len = mix(80, 520, fly) * (0.6 + rnd(i + 9) * 0.6);
      const r0 = mix(300, 120, fly) + rnd(i + 3) * 80;
      return <div key={i} style={{
        position: 'absolute', left: 960 - 2, top: 540, width: 4, height: len, borderRadius: 2,
        background: 'linear-gradient(#5aa7ff00, #5aa7ffcc)', opacity: lines * 0.9,
        transformOrigin: '50% 0', transform: `rotate(${a}deg) translateY(${r0}px)`,
      }} />;
    })}
    <div style={{ position: 'absolute', left: 960 - D / 2, top: 540 - D / 2, width: D, height: D,
      transformOrigin: '50% 42%', transform: `scale(${pop * mix(1, 14, fly)})`, opacity: 1 - clamp((t - 0.9) / 0.12),
      filter: `blur(${fly * 6}px)` }}>
      <Img src={LOGO} style={{ width: '100%', height: '100%', filter: `drop-shadow(0 24px 40px rgba(0,0,0,${0.3 * clamp(pop)}))` }} />
    </div>
    {recIn > 0 && <AbsoluteFill style={{ opacity: clamp(recIn * 2.5), transform: `scale(${mix(1.35, 1, recIn)})` }}>{win}</AbsoluteFill>}
    <Sfx name="pop" at={0.08} volume={0.45} />
    <Sfx name="woosh" at={0.5} volume={0.5} />
  </AbsoluteFill>;
}

// B 故障闪切：logo 带红青色差和横向切片抖动，最后录屏以切片错位“闪”进来
function Glitch({ win }: P) {
  const t = useT();
  const f = Math.floor(t * 30);
  const appear = clamp(t / 0.08);
  const spike = (rnd(f) > 0.55 || (t > 0.55 && t < 0.72)) ? 1 : 0.25;
  const amp = (t < 0.12 ? 1 : spike) * 26;
  const cut = 0.72, done = 0.95;
  const bands = 9;
  const logoAt = (dx: number, tint?: string) => <div style={{ position: 'absolute', left: 960 - D / 2 + dx, top: 540 - D / 2, width: D, height: D,
    mixBlendMode: tint ? 'multiply' : undefined, opacity: tint ? 0.75 : 1 }}>
    <Img src={LOGO} style={{ width: '100%', height: '100%', filter: tint }} />
  </div>;
  return <AbsoluteFill style={{ background: '#fff' }}>
    {t < cut && <AbsoluteFill style={{ opacity: appear * (rnd(f + 50) > 0.92 ? 0.4 : 1) }}>
      {Array.from({ length: bands }, (_, i) => {
        const dx = (rnd(f * 13 + i) - 0.5) * amp * (rnd(f * 7 + i) > 0.6 ? 3 : 0.6);
        return <AbsoluteFill key={i} style={{ clipPath: `inset(${(i / bands) * 100}% 0 ${100 - ((i + 1) / bands) * 100}% 0)` }}>
          {logoAt(dx - amp * 0.4, 'sepia(1) saturate(9) hue-rotate(-50deg)')}
          {logoAt(dx + amp * 0.4, 'sepia(1) saturate(9) hue-rotate(150deg)')}
          {logoAt(dx)}
        </AbsoluteFill>;
      })}
      {/* 扫描线 */}
      <AbsoluteFill style={{ background: 'repeating-linear-gradient(0deg, #0000 0 3px, #0001 3px 4px)' }} />
    </AbsoluteFill>}
    {t >= cut && <AbsoluteFill>
      {Array.from({ length: bands }, (_, i) => {
        const k = 1 - quintic(t, cut, done);
        const dx = (rnd(f * 11 + i) - 0.5) * 220 * k;
        return <AbsoluteFill key={i} style={{ clipPath: `inset(${(i / bands) * 100}% 0 ${100 - ((i + 1) / bands) * 100}% 0)`, transform: `translateX(${dx}px)` }}>{win}</AbsoluteFill>;
      })}
      <AbsoluteFill style={{ background: '#fff', opacity: 1 - clamp((t - cut) / 0.08) }} />
    </AbsoluteFill>}
    {[0.0, 0.2, 0.58].map((a, i) => <Sfx key={i} name="click" at={a} volume={0.4} />)}
    <Sfx name="whoosh-short" at={cut - 0.04} volume={0.5} />
  </AbsoluteFill>;
}

// C 3D 翻牌：logo 像硬币落下，翻转 180° 的同时长成录屏窗口，背面就是录屏
function FlipCard({ inner, g }: P) {
  const t = useT();
  const drop = springAt(t, 0, 0.45);   // v7：开场缩短，0.3s 起翻、0.8s 完成
  const f = quintic(t, 0.3, 0.8);
  const w = mix(D, g.width, f), h = mix(D, g.height, f);
  const cx = 960, cy = mix(540, g.top + g.height / 2, f);
  const r = mix(D / 2, g.borderRadius, f);
  const k = Math.max(w / g.width, h / g.height);
  const face: React.CSSProperties = { position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden', backfaceVisibility: 'hidden' };
  return <AbsoluteFill style={{ background: BG, perspective: 2200 }}>
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, transformStyle: 'preserve-3d',
      transform: `translateY(${(1 - drop) * -260}px) scale(${mix(0.6, 1, clamp(drop))}) rotateY(${180 * f}deg) rotateZ(${mix(-10, 0, clamp(drop))}deg)` }}>
      <div style={{ ...face, boxShadow: `0 30px 60px rgba(0,0,0,${0.3 * (1 - f)})` }}>
        <Img src={LOGO} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      <div style={{ ...face, transform: 'rotateY(180deg)', background: '#fff', boxShadow: '0 16px 25px #0002' }}>
        <div style={{ position: 'absolute', left: (w - g.width * k) / 2, top: (h - g.height * k) / 2, width: g.width, height: g.height,
          transformOrigin: '0 0', transform: `scale(${k})` }}>{inner}</div>
      </div>
    </div>
    <Sfx name="pop" at={0.1} volume={0.45} />
    <Sfx name="woosh" at={0.3} volume={0.5} />
  </AbsoluteFill>;
}

// D 马赛克：logo 由 6×6 碎片从四周飞来拼合，随后满屏方块由中心向外翻走露出录屏
function Mosaic({ win }: P) {
  const t = useT();
  const N = 6, s = D / N;
  const cols = 16, rows = 9, cell = 120;
  return <AbsoluteFill style={{ background: '#eef5ff' }}>
    {win}
    {Array.from({ length: cols * rows }, (_, i) => {
      const x = i % cols, y = Math.floor(i / cols);
      const dist = Math.hypot(x + 0.5 - cols / 2, (y + 0.5 - rows / 2) * 1.2) / 9.5;
      const v = quintic(t, 0.62 + dist * 0.28, 0.62 + dist * 0.28 + 0.28);
      return v < 1 && <div key={i} style={{ position: 'absolute', left: x * cell, top: y * cell, width: cell + 1, height: cell + 1,
        background: '#eef5ff', transform: `scale(${1 - v}) rotate(${v * 90}deg)` }} />;
    })}
    {Array.from({ length: N * N }, (_, i) => {
      const x = i % N, y = Math.floor(i / N);
      const inn = quintic(t, rnd(i) * 0.15, rnd(i) * 0.15 + 0.42);
      const out = easeIn(t, 0.58 + rnd(i + 5) * 0.08, 0.95);
      const sx = (rnd(i + 1) - 0.5) * 1600, sy = (rnd(i + 2) - 0.5) * 900, sr = (rnd(i + 3) - 0.5) * 360;
      const ox = (x + 0.5 - N / 2) * 900, oy = (y + 0.5 - N / 2) * 600;
      const dx = mix(sx, 0, inn) + ox * out, dy = mix(sy, 0, inn) + oy * out;
      return (1 - out) > 0 && <div key={i} style={{ position: 'absolute', left: 960 - D / 2 + x * s, top: 540 - D / 2 + y * s, width: s + 0.5, height: s + 0.5,
        backgroundImage: `url(${LOGO})`, backgroundSize: `${D}px ${D}px`, backgroundPosition: `${-x * s}px ${-y * s}px`,
        opacity: clamp(inn * 3) * (1 - out),
        transform: `translate(${dx}px, ${dy}px) rotate(${mix(sr, 0, inn) + out * sr}deg) scale(${1 - out * 0.5})` }} />;
    })}
    <Sfx name="gather" at={0.0} volume={0.45} />
    <Sfx name="whoosh-short" at={0.6} volume={0.45} />
  </AbsoluteFill>;
}

// E 品牌砸屏 + 百叶开幕：logo 从左、「豆包」大字从右撞到中间带震屏，随后竖向百叶交错收起露出录屏
function SlamBlinds({ win }: P) {
  const t = useT();
  const hit = 0.28;
  const inL = quintic(t, 0, hit), inR = quintic(t, 0.04, hit);
  const shake = t > hit && t < hit + 0.18 ? (rnd(Math.floor(t * 60)) - 0.5) * 22 * (1 - (t - hit) / 0.18) : 0;
  const bump = t > hit ? 1 + 0.06 * Math.exp(-(t - hit) * 14) * Math.cos((t - hit) * 40) : 1;
  const away = easeIn(t, 0.58, 0.85);
  const bars = 10;
  return <AbsoluteFill>
    {win}
    {Array.from({ length: bars }, (_, i) => {
      const v = quintic(t, 0.6 + i * 0.03, 0.6 + i * 0.03 + 0.32);
      return v < 1 && <div key={i} style={{ position: 'absolute', left: i * 192, top: 0, width: 193, height: 1080, background: BG,
        backgroundSize: '1920px 1080px', backgroundPosition: `${-i * 192}px 0`,
        transformOrigin: i % 2 ? '50% 0' : '50% 100%', transform: `scaleY(${1 - v})` }} />;
    })}
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6 - away * 420}px) scale(${bump})`, opacity: 1 - away }}>
      <div style={{ position: 'absolute', left: mix(-600, 960 - 470, inL), top: 540 - 190, width: 380, height: 380 }}>
        <Img src={LOGO} style={{ width: '100%', height: '100%', filter: 'drop-shadow(0 20px 36px rgba(0,0,0,.35))' }} />
      </div>
      <div style={{ position: 'absolute', left: mix(1920, 960 - 40, inR), top: 540 - 150, height: 300, display: 'flex', alignItems: 'center',
        ...textBase(260, 400, S.display), color: S.ink, whiteSpace: 'nowrap' }}>豆包</div>
    </AbsoluteFill>
    <Sfx name="woosh" at={0} volume={0.4} />
    <Sfx name="pop" at={hit - 0.02} volume={0.6} />
    <Sfx name="slide" at={0.6} volume={0.45} />
  </AbsoluteFill>;
}
