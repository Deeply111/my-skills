// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S16：动作来源 = T21d SaveChecklist（可截图清单：整页铺开、截图白闪轻按、逐条打勾）+ 116 S12 的镜头逐块推近（quintic 相机）
//      + 第 1–3 步小演示（s16-Panels：T09m Keycap、N030 搜索框、INT03 Codex 输入发送、T09l 复制变勾、T17b 终端运行）。
// 首帧 = S15 末态：H_S15_S16 终端卡（116 真实渲染输出，RenderCard）→ 成片文件卡从 ✓ 那行长出来（Fred：“接回真实的终端渲染和成片文件”）
// → 终端卡变白、长成五步清单纸（全景停住，相机角标“咔嚓”）→ 镜头推到第一步 / 第二步 / 第三步，行下方展开演示。
// 末态（交给 S17）：镜头停在第三步，第三步演示（已粘贴、已回车）展开，1–3 步打勾。
import React from 'react';
import { cue } from '../lib/shell';
import { S, clamp, mix, p, q, springAt } from '../kit/theme';
import { Box, Frame, Sfx, abs, between, useT } from '../kit/ui';
import { H_S15_S16 } from '../components/handoff';
import { CAM_FULL, PANEL, PAPER, RenderCard, StepPanel, StepsPaper, camAt, camRow, unfoldAt } from '../components/s16-Steps';
import { ASK_A, ASK_B, P1Times, P1_INPUT, P2Times, Panel0, Panel1, Panel2, ZoomInput, panel0Done, panel1Text, panel1Zoom } from '../components/s16-Panels';
import { Ep116Thumb, FileTile } from '../components/s14-CKit';

const ID = 'S16';
const FILE: Box = { x: 1310, y: 300, w: 460, h: 330 };

/** S17 复用：S16 里各动作的绝对时间 */
export function s16Times() {
  const c = (n: number) => cue(ID, n);
  const p1: P1Times = { bad: c(6) + 0.45, ask: c(7) - 0.05, tA: c(8), tA2: c(8) + 2.9, tB: c(9), tB2: c(9) + 0.7, send: c(9) + 0.8, copy: c(9) + 1.4 };
  const MOVE2 = p1.copy + 0.1;
  const p2: P2Times = { paste: MOVE2 + 0.62, enter: MOVE2 + 0.82 };
  return { c, p1, MOVE2, p2, tick2: MOVE2 + 0.72 };
}

export const S16: React.FC = () => {
  const t = useT();
  const { c, p1, MOVE2, p2, tick2 } = s16Times();

  // —— 终端卡 + 成片文件 ——
  const fileIn = q(t, 0.3, 0.75);
  const fileBox = between({ x: 1080, y: 470, w: 90, h: 64 }, FILE, fileIn);
  const M0 = c(1) - 0.1;
  const m = q(t, M0, M0 + 0.55);
  const cardBox = between(H_S15_S16, PAPER, m);
  const camBadge = { x: PAPER.x + PAPER.w - 93, y: PAPER.y + 60, w: 82, h: 70 };
  const fileFly = between(FILE, camBadge, q(t, M0, M0 + 0.45));

  // —— 清单 ——
  const rowsIn = [0, 1, 2, 3, 4].map((i) => p(t, M0 + 0.22 + i * 0.1, M0 + 0.55 + i * 0.1));
  const titleIn = p(t, M0 + 0.15, M0 + 0.5);
  const numPulse = springAt(t, c(2), 0.5);
  const snapAt = c(3) + 0.2;
  const snap = clamp((t - snapAt) / 0.32);
  const a0 = c(5);
  const tick0 = panel0Done(a0);
  const tick1 = p1.send + 0.35;
  const ticks = [p(t, tick0, tick0 + 0.45), p(t, tick1, tick1 + 0.45), p(t, tick2, tick2 + 0.4)];
  const K0 = c(4) - 0.05, K1 = c(6) - 0.05;
  const cam = camAt(t, [{ t: 0, cam: CAM_FULL }, { t: K0, cam: camRow(0) }, { t: K1, cam: camRow(1) }, { t: MOVE2, cam: camRow(2), dur: 0.5 }]);
  const focus = t < K0 ? -1 : t < K1 ? 0 : t < MOVE2 ? 1 : 2;
  const fStart = [K0, K1, MOVE2][Math.max(0, focus)];
  const spot = focus < 0 ? 0 : p(t, fStart + 0.15, fStart + 0.55);
  const u0 = unfoldAt(t, K0 + 0.55, K1 - 0.2);
  const u1 = unfoldAt(t, K1 + 0.5, MOVE2 - 0.05);
  const u2 = unfoldAt(t, MOVE2 + 0.32);
  const zk = panel1Zoom(t, p1);

  return <Frame>
    {/* 终端卡（S15 收卡的同一张）→ 实心白卡长成清单纸：终端内容淡出、清单内容淡入（交叉切换，不出现空灰块） */}
    {m > 0 && m < 1 && <StepsPaper cam={CAM_FULL} rowsIn={rowsIn} ticks={ticks} titleIn={titleIn} clip={m < 1 ? cardBox : undefined} />}
    {m >= 1 && <StepsPaper cam={cam} rowsIn={rowsIn} ticks={ticks} titleIn={titleIn} snap={snap} numPulse={numPulse} />}
    {m < 0.6 && <div style={{ ...abs(cardBox), borderRadius: S.radius, overflow: 'hidden', boxShadow: m > 0 ? 'none' : S.shadow, clipPath: `inset(${100 * clamp(m / 0.55)}% 0 0 0)` }}>
      <RenderCard w={cardBox.w} h={cardBox.h} t={t} />
    </div>}
    {t >= 0.3 && m < 1 && <FileTile box={m > 0 ? fileFly : fileBox} name="EP116-Opus55-v1-4K60.mp4" fs={24} thumb={<Ep116Thumb />}
      style={{ opacity: clamp(fileIn * 3) * (1 - clamp((m - 0.55) * 3)), transform: `scale(${fileIn < 1 ? mix(0.7, 1, fileIn) : 1})` }} />}

    <StepPanel u={u0}><Panel0 t={t} a={a0} /></StepPanel>
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - zk, zIndex: 20 }}><StepPanel u={u1}><Panel1 t={t} T={p1} /></StepPanel></div>
    <ZoomInput k={zk} t={t} text={panel1Text(t, p1)} fs0={34} fs1={50}
      small={{ x: PANEL.x + P1_INPUT.x, y: PANEL.y + P1_INPUT.y, w: P1_INPUT.w, h: P1_INPUT.h }} big={{ x: 310, y: 400, w: 1300, h: 300 }} />
    <StepPanel u={u2}><Panel2 t={t} T={p2} /></StepPanel>

    <Sfx name="pop" at={0.3} volume={0.4} />
    <Sfx name="woosh" at={M0} volume={0.4} />
    <Sfx name="pop" at={c(2)} volume={0.4} />
    <Sfx name="click" at={snapAt} volume={0.45} />
    {[K0, K1, MOVE2].map((a, i) => <Sfx key={`m${i}`} name="woosh" at={a} volume={0.35} />)}
    {/* 第一步 */}
    <Sfx name="click" at={a0} volume={0.4} />
    <Sfx name="click" at={a0 + 0.22} volume={0.4} />
    <Sfx name="typing" at={a0 + 0.5} duration={20} volume={0.4} />
    <Sfx name="click" at={a0 + 1.4} volume={0.45} />
    <Sfx name="whoosh-short" at={a0 + 1.52} volume={0.35} />
    {/* 第二步 */}
    <Sfx name="typing" at={p1.bad} duration={30} volume={0.35} />
    <Sfx name="pop" at={p1.bad + 0.62} volume={0.35} />
    <Sfx name="whoosh-short" at={p1.ask} volume={0.35} />
    <Sfx name="typing" at={p1.tA} duration={Math.round((p1.tA2 - p1.tA) * 60)} volume={0.4} />
    <Sfx name="typing" at={p1.tB} duration={Math.round((p1.tB2 - p1.tB) * 60)} volume={0.4} />
    <Sfx name="click" at={p1.send} volume={0.45} />
    <Sfx name="message" at={p1.send + 0.2} volume={0.4} />
    <Sfx name="click" at={p1.copy} volume={0.45} />
    {/* 第三步 */}
    <Sfx name="click" at={p2.paste - 0.12} volume={0.4} />
    <Sfx name="click" at={p2.enter} volume={0.45} />
    {[tick0, tick1].map((a, i) => <Sfx key={`k${i}`} name="pop" at={a} volume={0.3} />)}
  </Frame>;
};
export { ASK_A, ASK_B };
