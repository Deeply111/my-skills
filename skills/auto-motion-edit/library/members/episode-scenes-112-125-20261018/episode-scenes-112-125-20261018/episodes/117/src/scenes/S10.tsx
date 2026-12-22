// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S10：三张卡聚拢成黑胶囊问句（对象过渡“三张卡聚拢变成胶囊”）+ AI 打字气泡（INT03 Codex 输入回复的逐字打出）
//      + T14a2 A/B 两道布局（左“点鼠标”逐步演，右“打一行命令”压暗待用）+ T05b2 BeforeNow 步骤收成一叠。
// 观众要看懂的变化：为什么 AI 爱终端 → 因为 AI 最擅长打字 → 同一个任务“看看下载文件夹里有什么”，
//   让它点鼠标：截图 → 在侧栏找文件夹 → 点进去 → 再截图 → 一个个认字，步骤条每步记一颗 → 收成一叠“来回 5 步”。
// 首帧 = S09 末态（USE_CARDS 三张卡全部打勾）；末态 = s10-Lanes 两道（S11 首帧同一绘制件）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { cue } from '../lib/shell';
import { S, clamp, mix, p, q, springAt, textWidth } from '../kit/theme';
import { Box, Frame, Sfx, Spotlight, Surface, between, textBase, useT } from '../kit/ui';
import { USE_CARDS } from '../components/handoff';
import { UseCard } from '../components/shared';
import { ClickRingK, DisplayText, Pointer, pressAt } from '../components/s08-bkit';
import { finderGeo } from '../components/s10-Finder';
import { DESK, DOWNLOADS, FB, LANE_RH, LANE_SIDE, Lanes } from '../components/s10-Lanes';

const ID = 'S10';
const c = (n: number) => cue(ID, n);

const Q_TEXT = '为什么 AI 这么爱终端？';
const Q_FS = 76;
const Q_W = textWidth(Q_TEXT, Q_FS) + Q_FS * 1.8;
const PILL0: Box = { x: 960 - Q_W / 2, y: 395, w: Q_W, h: 150 };
const PILL_TOP_DY = -240;                                  // “其实很简单”时胶囊上移让出下方
const CODEX: Box = { x: 330, y: 430, w: 250, h: 250 };
const BUB: Box = { x: 620, y: 465, w: 970, h: 180 };
const AI_TEXT = '写代码、写命令、写回复';
const ASK = '帮我看看下载文件夹里有什么';

export const S10: React.FC = () => {
  const t = useT();

  // ===== 时间 =====
  const gather = q(t, 0.05, 0.6);
  const qText = p(t, 0.5, 0.85);
  const up = q(t, c(1), c(1) + 0.5);
  const aiIn = p(t, c(2) - 0.1, c(2) + 0.3);
  const ty0 = c(2) + 0.25, ty1 = c(3) + 0.55;
  const askAt = c(5) - 0.05;
  const aiOut = q(t, askAt - 0.1, askAt + 0.25);
  const askIn = p(t, askAt, askAt + 0.4);
  const exit0 = c(6) - 0.3, exitV = q(t, exit0, exit0 + 0.3);
  const laneIn = p(t, exit0 + 0.25, exit0 + 0.7);
  const shot1 = c(7) + 0.05, find0 = c(8), clickAt = c(9) + 0.05, shot2 = c(10) + 0.05, read0 = c(11) + 0.1, fold0 = c(12) + 0.05;

  // ===== Finder 状态 =====
  const g = finderGeo(FB, LANE_RH, LANE_SIDE);
  const hovSeq = [find0 + 0.12, find0 + 0.45, find0 + 0.78];
  const hover = t < hovSeq[1] ? 1 : t < hovSeq[2] ? 2 : 3;
  const hoverAmt = t >= find0 && t < clickAt + 0.05 ? 1 : 0;
  const down = t >= clickAt;
  const rows = down ? DOWNLOADS : DESK;
  const rowIn = (i: number) => (down ? q(t, clickAt + 0.1 + i * 0.06, clickAt + 0.38 + i * 0.06) : 1);
  const scan = (i: number) => q(t, read0 + i * 0.27, read0 + i * 0.27 + 0.3);
  const flashV = (a: number) => { const v = clamp((t - a) / 0.4); return v > 0 && v < 1 ? 0.85 * (1 - v) : 0; };
  const flash = Math.max(flashV(shot1), flashV(shot2));
  const shutter = t >= shot2 ? clamp((t - shot2) / 0.5) : clamp((t - shot1) / 0.5);
  const chipAt = [shot1, find0, clickAt, shot2, read0];
  const chips = chipAt.map((a) => (t >= a ? springAt(t, a, 0.45) : 0));
  const fold = q(t, fold0, fold0 + 0.5);
  const stepsPill = t >= fold0 + 0.4 ? springAt(t, fold0 + 0.4, 0.5) : 0;

  // ===== 光标（AI 的手：带 Codex 角标） =====
  const side = (i: number) => { const b = g.sideItem(i); return { x: b.x + 90, y: b.y + b.h / 2 }; };
  const pts: { t: number; x: number; y: number }[] = [
    { t: exit0 + 0.6, x: 640, y: 640 },
    { t: hovSeq[0], x: side(1).x, y: side(1).y }, { t: hovSeq[1], x: side(2).x, y: side(2).y }, { t: hovSeq[2], x: side(3).x, y: side(3).y },
    { t: read0, x: 700, y: 700 },
  ];
  let cx = pts[0].x, cy = pts[0].y;
  for (let i = 1; i < pts.length; i++) { const v = p(t, pts[i].t - 0.3, pts[i].t); cx = mix(cx, pts[i].x, v); cy = mix(cy, pts[i].y, v); }
  const showCur = t >= exit0 + 0.45 && t < fold0;

  // ===== 卡 → 胶囊 =====
  const cardBox = (i: number) => between(USE_CARDS[i], { x: 960 - 200, y: 395, w: 400, h: 150 }, clamp(gather * 1.15 - i * 0.07));
  const pillBox = between({ x: 960 - 200, y: 395, w: 400, h: 150 }, PILL0, q(t, 0.45, 0.8));

  const chat = <>
    <Surface box={CODEX} style={{ opacity: aiIn, transform: `translateY(${(1 - aiIn) * 30}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Img src={staticFile('media/x6-logo-codex.png')} style={{ width: 170, height: 170, objectFit: 'contain' }} />
    </Surface>
    {aiOut < 1 && t >= ty0 - 0.2 && <Surface box={BUB} radius={40} style={{ opacity: aiIn * (1 - aiOut), transform: `scale(${mix(1, 0.6, aiOut)})`, transformOrigin: 'left center', display: 'flex', alignItems: 'center', paddingLeft: 56 }}>
      {t >= c(3) && <div style={{ position: 'absolute', left: 48, top: 52, height: 76, width: (textWidth(AI_TEXT, 64) + 16) * p(t, c(3), c(3) + 0.4), borderRadius: 10, background: 'rgba(133,84,232,0.22)' }} />}   {/* “就是打字”：荧光刷刷过打出来的字 */}
      <span style={{ position: 'relative', ...textBase(64, 900), color: S.ink }}>{Array.from(AI_TEXT).slice(0, Math.floor(clamp((t - ty0) / (ty1 - ty0)) * Array.from(AI_TEXT).length)).join('')}</span>
      {Math.floor(t * 2.4) % 2 === 0 && <span style={{ display: 'inline-block', width: 6, height: 66, background: S.accent, marginLeft: 6 }} />}
    </Surface>}
    {askIn > 0 && (() => {
      const w = textWidth(ASK, 56) + 110;
      return <div style={{ position: 'absolute', left: BUB.x + BUB.w - w + (1 - askIn) * 120, top: BUB.y + 10, width: w, height: 160, borderRadius: 40, background: S.dark, boxShadow: S.capsuleShadow,
        display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp(askIn * 2) }}>
        <span style={{ ...textBase(56, 900), color: '#fff' }}>帮我看看<span style={{ color: S.accentDark }}>下载文件夹</span>里有什么</span>
      </div>;
    })()}
  </>;

  return <Frame>
    {/* —— 三张卡聚拢 → 问句胶囊 —— */}
    {gather < 1 && [0, 1, 2].map((i) => {
      const b = cardBox(i);
      const v = clamp(gather * 1.15 - i * 0.07);
      if (v <= 0) return <UseCard key={i} box={USE_CARDS[i]} i={i} done={1} />;   // 首帧与 S09 末帧同一画法
      return <div key={i} style={{ position: 'absolute', inset: 0, opacity: 1 - clamp((gather - 0.75) / 0.25) }}>
        <div style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: mix(S.radius, 75, v), background: S.dark, boxShadow: S.capsuleShadow, overflow: 'hidden' }}>
          <div style={{ opacity: 1 - clamp(v * 3) }}><UseCard box={{ x: 0, y: 0, w: b.w, h: b.h }} i={i} done={1} /></div>
        </div>
      </div>;
    })}
    {gather > 0.7 && exitV < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - exitV, transform: `translateY(${-exitV * 90}px) scale(${mix(1, 0.94, exitV)})`, transformOrigin: '960px 300px' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${PILL_TOP_DY * up}px) scale(${mix(1, 0.78, up)})`, transformOrigin: '960px 470px' }}>
        <div style={{ position: 'absolute', left: pillBox.x, top: pillBox.y, width: pillBox.w, height: pillBox.h, borderRadius: 75, background: S.dark, boxShadow: S.capsuleShadow,
          display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          <div style={{ clipPath: `inset(0 ${100 * (1 - qText)}% 0 0)` }}><DisplayText text={Q_TEXT} size={Q_FS} hl="终端" /></div>
        </div>
      </div>
      {chat}
    </div>}

    {/* —— 两道 —— */}
    {laneIn > 0 && <Lanes t={t} enter={laneIn} sideActive={down ? 3 : 1} hover={hover} hoverAmt={hoverAmt} rows={rows} rowIn={rowIn} scan={t >= read0 ? scan : undefined}
      flash={flash} shutter={shutter} chips={chips} fold={fold} stepsPill={stepsPill} rightOn={0}>
      {/* 找文件夹：Spotlight 扫过侧栏 */}
      <Spotlight rects={[g.sideItem(hover)]} amount={hoverAmt * p(t, find0, find0 + 0.2) * (1 - p(t, clickAt + 0.1, clickAt + 0.35))} pad={6} dim={0.45} />
      {showCur && <Pointer x={cx} y={cy} press={pressAt(t, clickAt)} badge="media/x6-logo-codex.png" />}
      <ClickRingK x={side(3).x} y={side(3).y} t={t} at={clickAt} />
    </Lanes>}

    <Sfx name="woosh" at={0.05} volume={0.4} />
    <Sfx name="pop" at={0.5} volume={0.4} />
    <Sfx name="slide" at={c(1)} volume={0.35} />
    <Sfx name="pop" at={c(2) - 0.1} volume={0.35} />
    <Sfx name="typing" at={ty0} duration={Math.round((ty1 - ty0) * 60)} volume={0.4} />
    <Sfx name="message" at={askAt} volume={0.4} />
    <Sfx name="slide" at={exit0} volume={0.4} />
    <Sfx name="whoosh-short" at={shot1} volume={0.4} />
    <Sfx name="pop" at={find0} volume={0.3} />
    <Sfx name="click" at={clickAt} volume={0.45} />
    <Sfx name="whoosh-short" at={shot2} volume={0.4} />
    <Sfx name="pop" at={read0} volume={0.3} />
    <Sfx name="woosh" at={fold0} volume={0.4} />
    <Sfx name="pop" at={fold0 + 0.4} volume={0.4} />
  </Frame>;
};
