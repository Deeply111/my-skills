// 本期共享小件（只用 kit 的值）：作品墙、滚动数字、打字、开关音效。
// 作品墙的动作来自 N011「单条影片带叠出三行反向流动的作品墙」（components/projects/9db3f6625112/src/BatchB.tsx）：
// 每行独立 x 轨迹、相邻行方向相反；本期改成整面倾斜透视墙（原片实测沿行速度约 ±115 px/s，倾角约 -11°）。
import React, { CSSProperties } from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix } from '../kit/theme';
import { Sfx as KitSfx } from '../kit/ui';

export const SFX_ON = true;  // public/sfx：会员包原版 11 个音效（sha256 已核对）＋本期按画面找来的音效（见本期音效表）
export const Sfx = (p: React.ComponentProps<typeof KitSfx>) => (SFX_ON ? <KitSfx {...p} /> : null);

export const WALL_N = 221;
export const wallSrc = (i: number) => staticFile(`media/wall/w${String(((i % WALL_N) + WALL_N) % WALL_N).padStart(3, '0')}.jpg`);

/** 倾斜透视作品墙：行交替反向匀速流动。t 为段内秒；seed 决定取哪些图。 */
export function FlowWall({ t, seed = 0, speed = 95, rows = 9, cols = 16, tilt = -11, pitch = 24, scale = 1.42, dim = 0.5, style }: {
  t: number; seed?: number; speed?: number; rows?: number; cols?: number; tilt?: number; pitch?: number; scale?: number; dim?: number; style?: CSSProperties;
}) {
  const cw = 330, ch = 206, gap = 26, rowW = cols * (cw + gap);
  return <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: S.dark, ...style }}>
    <div style={{
      position: 'absolute', left: 960 - rowW / 2, top: 540 - rows * (ch + gap) / 2, width: rowW, height: rows * (ch + gap),
      transform: `perspective(1800px) rotateX(${pitch}deg) rotateZ(${tilt}deg) scale(${scale})`, transformOrigin: '50% 50%',
    }}>
      {Array.from({ length: rows }, (_, r) => {
        const dir = r % 2 ? -1 : 1;
        const x = ((dir * speed * t + r * 137) % (cw + gap)) - (cw + gap);
        return <div key={r} style={{ position: 'absolute', left: x, top: r * (ch + gap), width: rowW + 2 * (cw + gap), height: ch, display: 'flex', gap }}>
          {Array.from({ length: cols + 2 }, (_, c) => {
            const k = Math.floor((dir * speed * t + r * 137) / (cw + gap));
            const idx = seed + r * 29 + (c - k) * 7;
            return <div key={c} style={{ width: cw, height: ch, flex: 'none', borderRadius: 16, overflow: 'hidden', background: '#2a2a2e', boxShadow: '10px 7px 16px rgba(0,0,0,.35)' }}>
              <Img src={wallSrc(idx)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>;
          })}
        </div>;
      })}
    </div>
    <div style={{ position: 'absolute', inset: 0, background: `rgba(17,16,19,${dim})` }} />
  </div>;
}

/** 数字滚动到目标值（千分位）。 */
export const rollNum = (to: number, v: number, from = 0, digits = 0) => {
  const n = mix(from, to, clamp(v));
  return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
};

// ---- 章节卡：动作来自 T12q「解码定格」（会员源码 fred-chapter-transitions-20-20261014/src/components/T12q-Decode.tsx：
//      等宽格子里乱跳的字从左到右逐个锁定、锁定瞬间 1.06→1 回弹、乱跳 20 次/秒；取字公式按原片首帧反推）
//    + 退场取 T20j「黑底快切」（会员源码 fred-chapter-transitions-20-20261014/src/components/T20j-KineticWords.tsx：
//      满屏黑面 q() 0.62s 收缩、overflow 裁切、里面的字原地不动），原片只收高度不收宽度：黑面上下压扁成一条横带，露出 under。
// 不传 under 时不退场（原片 02 章节卡就是硬切）。时刻按原片抽帧校准：0.2s 开始锁、每字 ≤0.1s、锁完约 0.6s 开始收。
import { useVideoConfig } from 'remotion';
import { q as _q, p as _p, clamp as _clamp, textWidth as _tw } from '../kit/theme';
import { textBase as _tb } from '../kit/ui';
const POOL = Array.from('图画动件线素选音幕水剪辑组规');
export function ChapterCard({ t, num, title, under }: { t: number; num: string; title: string; under?: React.ReactNode }) {
  const { durationInFrames, fps } = useVideoConfig();
  const dur = durationInFrames / fps;
  const chars = Array.from(title);
  const size = Math.min(154, 1600 / Math.max(1, _tw(title, 1)));      // T12q fit()，上限按原片 154
  const at = 0.2, per = Math.min(0.1, 0.62 / Math.max(1, chars.length));
  const lockAt = (i: number) => at + i * per;
  const doneAt = lockAt(chars.length - 1);
  const step = Math.floor(t * 20);
  // 退场：T20j 的黑面收缩，只收高度
  const exitAt = Math.min(dur - 0.95, doneAt + 0.6);
  const s = under ? _q(t, exitAt, exitAt + 0.62) : 0;
  const h = 1080 * (1 - s), top = 540 - h / 2;
  const w = _tw(title, size);
  const NUM_Y = 306, TITLE_Y = 398;
  return <>
    {under}
    {h > 0.5 && <div style={{ position: 'absolute', left: 0, right: 0, top, height: h, background: S.dark, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: -top, width: 1920, height: 1080 }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: NUM_Y, textAlign: 'center', ..._tb(52, 600, S.mono), lineHeight: 1, color: S.accentDark, opacity: _p(t, 0, 0.15) }}>{num}</div>
        <div style={{ position: 'absolute', left: 960 - w / 2, top: TITLE_Y, display: 'flex' }}>
          {chars.map((ch, i) => {
            const cw = _tw(ch, size);
            const locked = t >= lockAt(i);
            const k = _clamp((t - lockAt(i)) / 0.18);
            const shown = locked || ch === ' ' ? ch : POOL[(step * 7 + i * 5) % POOL.length];
            return <div key={i} style={{ width: cw, height: size * 1.16, textAlign: 'center' }}>
              <span style={{ ..._tb(size, 400, S.display), color: locked ? '#fff' : S.muted, display: 'inline-block', transform: `scale(${locked ? 1 + 0.06 * (1 - k) : 1})` }}>{shown}</span>
            </div>;
          })}
        </div>
      </div>
    </div>}
    <Sfx name="typing" at={0.02} volume={0.4} duration={Math.max(1, Math.round((doneAt - 0.02) * 60))} />
    <Sfx name="pop" at={doneAt} volume={0.4} />
    {under && <Sfx name="woosh" at={exitAt} volume={0.4} />}
  </>;
}

/** 网页截图卡（route=shot）：白边截图，画面上不标出处（用户 2026-12-21 定：观众看图不要看引用标记；出处只记在 素材来源.md）。
 *  source/date 只当代码里的备注，cite 为 true 才在下方显示一行（只在用户要求时用）；英文页传 zh（中文译文/要点），压在截图底部一条深色字幕条上，zhIn 0..1 控制出现。图按原比例放进 box（不裁字），
 *  focus 0..1 时从整张推近到 zoomTo 那一块（截图坐标，按图片原始像素），用来点出某句话、某个数字。 */
export function SourceCard({ src, box, source, date, size, focus = 0, zoomTo, rot = 0, style, zh, zhIn = 1, cite = false }: {
  src: string; box: { x: number; y: number; w: number; h: number }; source?: string; date?: string; zh?: string; zhIn?: number; cite?: boolean;
  size: [number, number]; focus?: number; zoomTo?: { x: number; y: number; w: number; h: number }; rot?: number; style?: CSSProperties;
}) {
  const pad = 14, foot = cite ? 54 : 0;
  const iw = box.w - pad * 2, ih = box.h - pad * 2 - foot;
  const k0 = Math.min(iw / size[0], ih / size[1]);
  const z = zoomTo ? mix(1, Math.min(size[0] / zoomTo.w, size[1] / zoomTo.h) * 0.92, clamp(focus)) : 1;
  const cx = zoomTo ? mix(size[0] / 2, zoomTo.x + zoomTo.w / 2, clamp(focus)) : size[0] / 2;
  const cy = zoomTo ? mix(size[1] / 2, zoomTo.y + zoomTo.h / 2, clamp(focus)) : size[1] / 2;
  return <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, background: '#fff', borderRadius: 22,
    boxShadow: '0 24px 54px rgba(0,0,0,0.24)', transform: `rotate(${rot}deg)`, ...style }}>
    <div style={{ position: 'absolute', left: pad, top: pad, width: iw, height: ih, overflow: 'hidden', borderRadius: 12, background: '#f4f4f6' }}>
      <Img src={staticFile(src)} style={{ position: 'absolute', width: size[0] * k0, height: size[1] * k0, maxWidth: 'none',
        left: iw / 2 - cx * k0 * z + (size[0] * k0 * (z - 1)) / 2, top: ih / 2 - cy * k0 * z + (size[1] * k0 * (z - 1)) / 2,
        transform: `scale(${z})`, transformOrigin: '50% 50%' }} />
    </div>
    {zh && zhIn > 0 && <div style={{ position: 'absolute', left: pad, right: pad, bottom: foot + pad - 2, padding: '14px 26px', background: 'rgba(25,25,28,0.88)',
      borderRadius: '0 0 12px 12px', color: '#fff', ..._tb(Math.min(44, Math.max(30, iw / 30)), 700), whiteSpace: 'normal', lineHeight: 1.35, opacity: zhIn,
      transform: `translateY(${(1 - zhIn) * 16}px)` }}>{zh}</div>}
    {cite && <div style={{ position: 'absolute', left: pad + 6, right: pad, bottom: 12, height: foot - 16, display: 'flex', alignItems: 'center', gap: 12,
      ..._tb(26, 600), color: S.muted, whiteSpace: 'nowrap', overflow: 'hidden' }}>
      <span>来源：{source}</span>{date && <span style={{ color: S.faint }}>{date}</span>}
    </div>}
  </div>;
}
