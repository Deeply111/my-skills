// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S07 视频要求：动作来自 T09g-ScreenSideNotes（录屏推近 + 要点按口播逐条点亮；v3 去掉下沿要点胶囊，改为真实提示词上 Brush + 跟读蒙版）、T20m-PillToWindow（卡片撑开成大窗口）；画布浮卡沿 mt.tsx FloatCard（T11d）。场景为本期重写。
// 观众要看懂的变化：图有了 → 同一对话里给一段视频要求（真实提示词逐条刷亮）→ 画布上长出竖版视频卡 → 撑成播放窗。
import React from 'react';
import { Img, OffthreadVideo, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic } from '../kit/theme';
import { Box, Frame, Sfx, Spotlight, between, useT } from '../kit/ui';
import { BIG, Brush, CANVAS_BG, DotCanvas, FloatCard, RecWindow, fullView } from '../components/mt';
import { viewAt } from '../components/episode-kit/ep';
import { DE, EN, PLAYER, TB_CARD, img, rowBox, videoCardBox } from '../components/handoff';
import { cue } from '../lib/shell';

// rec-video.mp4（2560×1440）：1.5 提示词已在输入框，2.5 点发送，3.0 气泡；3.2–5.2 静止 → 3.5 静帧 b-rv-3.5.jpg
// 3.5 静帧里用户气泡的文字行（源像素，按 3.5 帧实测）
const L = {   // Vision OCR 实测行框（2560 源像素），按字宽 25.3 切出词
  product: { x: 126, y: 245, w: 127, h: 33 },        // 用这个商品
  video: { x: 278, y: 245, w: 354, h: 33 },          // 再帮我做一条美国站的带货视频
  vertical: { x: 156, y: 320, w: 180, h: 37 },       // 15秒，9:16竖屏
  tap1: { x: 401, y: 550, w: 280, h: 37 },           // 一只手轻拍南瓜灯，灯一
  tap2: { x: 130, y: 587, w: 101, h: 37 },           // 下亮起来
  soft: { x: 246, y: 625, w: 152, h: 37 },           // 暖黄柔光特写
  halloween: { x: 412, y: 702, w: 228, h: 37 },      // 万圣节装饰场景切换
  timer: { x: 273, y: 777, w: 282, h: 37 },          // 展示30分钟定时自动关灯
};

/** 竖版播放窗两侧的同片模糊铺底（VID / S08 也用同一画法） */
export function PlayerBackdrop({ src, still, from = 0, amount = 1 }: { src?: string; still?: string; from?: number; amount?: number }) {
  if (amount <= 0.001) return null;
  const inner: React.CSSProperties = { position: 'absolute', left: -60, top: -60, width: 2040, height: 1200, objectFit: 'cover', filter: 'blur(46px) saturate(1.1)' };
  return <div style={{ position: 'absolute', inset: 0, opacity: amount, overflow: 'hidden', background: '#111' }}>
    {still ? <Img src={staticFile(still)} style={inner} /> : <OffthreadVideo muted src={staticFile(src!)} startFrom={from} style={inner} />}
    <div style={{ position: 'absolute', inset: 0, background: 'rgba(12,12,14,0.42)' }} />
  </div>;
}
export function PlayerFrame({ box, children }: { box: Box; children: React.ReactNode }) {
  return <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 28 * box.w / PLAYER.w, overflow: 'hidden',
    boxShadow: '0 30px 60px rgba(0,0,0,0.45)', background: '#000', zIndex: 70 }}>{children}</div>;
}

export function S07() {
  const t = useT();
  const c = (n: number) => cue('S07', n);
  // 口播卡点
  const ack = 0.0;                        // “图有了”：画布上的卡轻轻一起浮一下（0.6s 内停稳，再起录屏窗）
  const winIn = 0.9;                      // 录屏窗浮起
  const REC0 = 1.55;                      // 窗口浮起时录屏所在时间（提示词已在输入框）
  const recT = (tt: number) => REC0 + (tt - winIn);
  const bubbleAt = winIn + (3.0 - REC0);  // 录屏里气泡出现（段内 2.35）
  const stillAt = winIn + (3.5 - REC0);   // 之后用 3.5 静帧
  const sayProduct = c(0) + 2.15, sayVideo = c(1) + 0.1, sayVertical = c(2) + 0.1, sayTap = c(2) + 1.15;
  const saySoft = c(3) + 0.35, sayHal = c(3) + 1.2, sayTimer = c(3) + 2.3;
  const look = c(4);                      // “我们来看一下成片”
  const winOut = look - 0.55;             // 录屏窗沉回画布
  const vidUp = look - 0.05;              // 视频卡浮起
  const grow = look + 0.55;               // 撑成播放窗

  // —— 录屏窗：浮起 → 推近（读字）→ 沉下 ——
  const inE = p(t, winIn, winIn + 0.5);
  const outE = quintic(t, winOut, winOut + 0.55);
  const W0: Box = { ...BIG, y: BIG.y + 260, w: BIG.w * 0.9, x: BIG.x + BIG.w * 0.05, h: BIG.h * 0.9 };
  const winBox: Box = between(between(W0, BIG, inE), { x: 560, y: 760, w: 800, h: 450 }, outE);
  const v0 = fullView(winBox);
  const inputView = { fx: 400, fy: 1280, s: 1.75 };   // 输入框（4K [34,1733,1096,385] → 2560 [23,1155,731,257]）
  const view = viewAt(t, v0, [
    { t: winIn + 0.2, to: inputView, dur: 0.55 },
    { t: bubbleAt - 0.05, to: { fx: 420, fy: 300, s: 2.25 }, dur: 0.6 },      // 气泡上半：商品、视频、竖屏
    { t: sayTap - 0.55, to: { fx: 430, fy: 665, s: 2.25 }, dur: 0.55 },       // 镜头顺序几行
    { t: winOut - 0.05, to: fullView(winBox), dur: 0.5 },
  ]);
  const useStill = t >= stillAt;
  const brush = (r: Box, at: number) => <Brush r={r} prog={p(t, at, at + 0.4)} />;

  // —— 画布：英文、德语两行 + 淘宝长图卡；“图有了”一起轻浮；最后长图卡让位、视频卡浮起 ——
  const wave = (i: number) => p(t, ack + i * 0.03, ack + i * 0.03 + 0.25) * (1 - q(t, ack + 0.3 + i * 0.03, ack + 0.55 + i * 0.03));
  const dimUnderWin = 0.55 * inE * (1 - outE);
  const tbAway = quintic(t, vidUp - 0.25, vidUp + 0.35);
  const vc = videoCardBox();
  const vcIn = p(t, vidUp, vidUp + 0.45);
  const g = quintic(t, grow, grow + 0.7);
  const vcBox: Box = between(vc, PLAYER, g);
  const canvasDim = clamp(g);

  // 跟读蒙版：当前念到的那几个词保持原亮度，气泡其余部分压暗
  const reads: { at: number; r: Box[] }[] = [
    { at: sayProduct, r: [L.product] }, { at: sayVideo, r: [L.video] }, { at: sayVertical, r: [L.vertical] },
    { at: sayTap, r: [L.tap1, L.tap2] }, { at: saySoft, r: [L.soft] }, { at: sayHal, r: [L.halloween] }, { at: sayTimer, r: [L.timer] },
  ];
  const cur = reads.filter((x) => t >= x.at).pop();
  const readDim = p(t, sayProduct, sayProduct + 0.3) * (1 - q(t, winOut - 0.3, winOut));
  const brand = !(inE > 0.98 && outE < 0.02) && g < 0.5;

  return <Frame brand={brand}>
    <DotCanvas>
      {EN.map((k, i) => <FloatCard key={k} src={img(k)} box={rowBox(0, i, 1)} lift={wave(i) * 0.5} />)}
      {DE.map((k, i) => <FloatCard key={k} src={img(k)} box={rowBox(1, i, 1)} lift={wave(i + 1) * 0.5} />)}
      {tbAway < 1 && <FloatCard src="media/tb-long.jpg" box={{ ...TB_CARD, x: TB_CARD.x + tbAway * 380, y: TB_CARD.y + tbAway * 40 }} lift={wave(5) * 0.5 - tbAway}
        style={{ opacity: 1 - clamp((tbAway - 0.5) * 2) }} />}
      {t >= vidUp && g <= 0.001 && <FloatCard src="media/promo-first.jpg" box={vc} lift={vcIn} style={{ opacity: clamp(vcIn * 3) }} />}
    </DotCanvas>
    {dimUnderWin > 0.001 && <div style={{ position: 'absolute', inset: 0, background: CANVAS_BG, opacity: dimUnderWin }} />}

    {/* 视频卡长成播放窗：画布退暗、同片模糊铺底 */}
    <PlayerBackdrop still="media/promo-first.jpg" amount={canvasDim} />
    {g > 0.001 && <PlayerFrame box={vcBox}><Img src={staticFile('media/promo-first.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></PlayerFrame>}

    {/* 录屏窗 */}
    {t >= winIn && outE < 1 && <RecWindow src="media/rec-video.mp4" from={REC0 - winIn} box={winBox} view={view} still={useStill ? 'media/b-rv-3.5.jpg' : undefined}
      style={{ opacity: clamp(inE * 3) * (1 - clamp((outE - 0.7) / 0.3)), zIndex: 60 }}>
      {useStill && <>
        {brush(L.product, sayProduct)}
        {brush(L.video, sayVideo)}
        {brush(L.vertical, sayVertical)}
        {brush(L.tap1, sayTap)}{brush(L.tap2, sayTap + 0.3)}
        {brush(L.soft, saySoft)}
        {brush(L.halloween, sayHal)}
        {brush(L.timer, sayTimer)}
        {cur && <Spotlight rects={cur.r} amount={readDim} dim={0.42} pad={10} radius={12} feather={10} />}
      </>}
    </RecWindow>}

    <Sfx name="woosh" at={ack} volume={0.3} />
    <Sfx name="whoosh-short" at={winIn} volume={0.45} />
    <Sfx name="click" at={winIn + (2.5 - REC0)} volume={0.5} />
    {reads.map((n, i) => <Sfx key={i} name="pop" at={n.at} volume={0.22} />)}
    <Sfx name="woosh" at={winOut} volume={0.4} />
    <Sfx name="pop" at={vidUp} volume={0.4} />
    <Sfx name="whoosh-short" at={grow} volume={0.5} />
  </Frame>;
}
