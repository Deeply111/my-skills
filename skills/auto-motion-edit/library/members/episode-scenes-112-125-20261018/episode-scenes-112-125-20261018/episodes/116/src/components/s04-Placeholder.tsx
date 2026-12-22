// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// s04-Placeholder：S04 / S06 人物动画 B-roll 窗口（BrollWindow，10-13 换成真视频 broll/B01、B02）与 S06→S07 交接用的 Codex 录屏缩略图。
// 开窗：黑幕中央按上一段交来的形状（胶囊 / 黑行）开圆角窗，0.5s 扩到全屏，窗里露出全屏分镜（裁切露出，不缩放）。
// 收卡：全屏画面整张缩成下一段要的卡（画面跟着卡一起缩，不裁）。后面的底在收卡时是白画布。
import React from 'react';
import { Img, OffthreadVideo, staticFile } from 'remotion';
import { S, clamp, mix, q } from '../kit/theme';
import { Box, Brand, between } from '../kit/ui';

const FULL: Box = { x: 0, y: 0, w: 1920, h: 1080 };

/** Codex 真实界面截图（x4-codex-full.png，3024×1712）铺满 box，左下“完全访问”实心盖住 */
export function RecThumb({ box, radius = S.radius, style }: { box: Box; radius?: number; style?: React.CSSProperties }) {
  const W = 3024, H = 1712;
  const k = Math.max(box.w / W, box.h / H);
  const ox = (box.w - W * k) / 2, oy = (box.h - H * k) / 2;
  const m = { x: 1150, y: 1600, w: 170, h: 56 };
  return <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: radius, overflow: 'hidden', background: '#fff', ...style }}>
    <Img src={staticFile('media/x4-codex-full.png')} style={{ position: 'absolute', left: ox, top: oy, width: W * k, height: H * k, maxWidth: 'none' }} />
    <div style={{ position: 'absolute', left: ox + m.x * k, top: oy + m.y * k, width: m.w * k, height: m.h * k, background: '#fff' }} />
  </div>;
}

/**
 * 人物动画 B-roll（S04 / S06）：全屏正常速度从 0 秒播放（cover 铺满），原声 volume≈0.25（口播为主），浅色角标。
 * t：段内秒。openFrom：开窗起始形状；closeTo/closeAt：收成卡；swapTo：收卡途中卡里换成的内容（同一张卡）。
 * 视频只有一个元素：开窗时窗口裁出全屏画面，收卡时画面跟着卡一起缩（同一个播放器，时钟连续）。
 */
export function BrollWindow({ t, video, volume = 0.25, openFrom, closeTo, closeAt = 1e9, closeDur = 0.45, swapTo }: {
  t: number; video: string; volume?: number; openFrom: Box; closeTo?: Box; closeAt?: number; closeDur?: number; swapTo?: (w: number, h: number) => React.ReactNode;
}) {
  const open = q(t, 0, 0.5);
  const close = closeTo ? q(t, closeAt, closeAt + closeDur) : 0;
  // 第 0 帧是纯黑幕（= 上一段末帧），窗从形状中心 0.12s 内张开到该形状，再扩到全屏
  const e0 = clamp(t / 0.12);
  const seed: Box = { x: openFrom.x + openFrom.w * (1 - e0) / 2, y: openFrom.y + openFrom.h * (1 - e0) / 2, w: openFrom.w * e0, h: openFrom.h * e0 };
  const win = between(seed, FULL, open);
  const winR = mix(Math.min(seed.w, seed.h) / 2, 0, open);
  const card = closeTo ? between(FULL, closeTo, close) : FULL;
  const closing = close > 0;
  const B = closing ? card : win;
  const R = closing ? mix(0, S.radius, close) : winR;
  const inner: Box = closing ? { x: 0, y: 0, w: card.w, h: card.h } : { x: -win.x, y: -win.y, w: 1920, h: 1080 };
  const swap = swapTo ? q(t, closeAt + closeDur * 0.35, closeAt + closeDur) : 0;
  const black = open < 1;
  return <>
    {/* 底：开窗前后是黑幕，开满后换白画布（收卡时露出白底） */}
    <div style={{ position: 'absolute', inset: 0, background: black ? S.dark : '#fff' }} />
    <div style={{ position: 'absolute', left: B.x, top: B.y, width: B.w, height: B.h, borderRadius: R, overflow: 'hidden', boxShadow: closing ? S.shadow : 'none' }}>
      <OffthreadVideo src={staticFile(video)} volume={volume} style={{ position: 'absolute', left: inner.x, top: inner.y, width: inner.w, height: inner.h, objectFit: 'cover' }} />
      {swapTo && swap > 0 && <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${100 * (1 - swap)}% 0 0)` }}>{swapTo(card.w, card.h)}</div>}
    </div>
    {/* 角标：Fred 10-13 第二轮——人物动画段全程（含黑幕开窗）用深色背景版角标（白字） */}
    {/*   收卡时底变回白画布，角标随收卡换回浅色版，和下一段（白底）首帧一致 */}
    <div style={{ position: 'absolute', inset: 0, zIndex: 100, opacity: 1 - close }}><Brand dark /></div>
    <div style={{ position: 'absolute', inset: 0, zIndex: 100, opacity: close }}><Brand /></div>
  </>;
}
