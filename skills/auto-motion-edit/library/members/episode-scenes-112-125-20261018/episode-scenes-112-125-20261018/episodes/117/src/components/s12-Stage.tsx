// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S12 画面下半（桌面版 vs 终端版，两张同尺寸正放的对比卡，版式沿 C 组 S14 的 LANE_L / LANE_R）。S13 开头拿 S12 末帧状态沉出，所以单独成件。
// 动作来源：T13a StackLayers 的“板块逐层落下、压在下一层上”（这里正放：界面 / 动画 / 各种窗口 三层）、T09n 等待小圈（转圈加载）、
//   T14a2 两道对比、TermWindow（终端复制成 4 个小窗并发跑）。内存只用计量条表达，不写任何数字。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { cue, segSec } from '../lib/shell';
import { S, clamp, mix, p, q, springAt } from '../kit/theme';
import { Box, Pill, Surface, between, textBase } from '../kit/ui';
import { TermWindow } from './shared';
import { RLine, TermLines, TickBadge, fitTransform, lerpTransform, pillW } from './s08-bkit';
import { BT, TabbedTerm } from './s11-Cli';
import { CARD_L, CARD_R, inner } from './s12-Header';
import { PageView } from './v2b-kit';

const RED = '#19191c';     // 只用于内存冲过顶
const c = (n: number) => cue('S12', n);
const IL = inner(CARD_L), IR = inner(CARD_R);
const fit = (b: Box, aspect: number): Box => { const h = Math.min(b.h, b.w / aspect), w = h * aspect; return { x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h }; };
const DESK = fit(IL, 3024 / 1712);
const TERMF = fit(IR, BT.w / BT.h);
const ROW_H = 110, ROW_GAP = 25;
const row = (b: Box, k: number): Box => ({ x: b.x, y: b.y + b.h - (k + 1) * ROW_H - k * ROW_GAP, w: b.w, h: ROW_H });

/** Codex 桌面版真实截图（左下“完全访问”实心盖住） */
export function CodexDesk({ box, style }: { box: Box; style?: React.CSSProperties }) {
  const s = box.w / 3024;
  return <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 14, overflow: 'hidden', boxShadow: S.shadow, ...style }}>
    <PageView src="media/x4-codex-full.png" srcW={3024} srcH={1712} view={{ box: { x: 0, y: 0, w: box.w, h: box.h }, fx: 1512, fy: 856, s, r: 0 }} shadow="none">
      <div style={{ position: 'absolute', left: 1150, top: 1594, width: 175, height: 70, background: '#fff', borderRadius: 8 }} />
    </PageView>
  </div>;
}

function Meter({ card, f, shake = 0, op = 1 }: { card: Box; f: number; shake?: number; op?: number }) {
  const W = card.w - 80 - 110, over = f > 1;
  return <div style={{ position: 'absolute', left: card.x + 40, top: card.y + card.h - 64, opacity: op, transform: `translateX(${shake}px)` }}>
    <span style={{ position: 'absolute', left: 0, top: -6, ...textBase(36, 900), color: over ? RED : S.ink }}>内存</span>
    <div style={{ position: 'absolute', left: 110, top: 4, width: W, height: 26, borderRadius: 13, background: 'rgba(25,25,28,0.10)' }} />
    <div style={{ position: 'absolute', left: 110, top: 4, width: W * Math.max(0, f), height: 26, borderRadius: 13, background: over ? RED : S.ink }} />
  </div>;
}

const LanePill = ({ card, text, logo }: { card: Box; text: string; logo?: string }) =>
  <Pill box={{ x: card.x + 30, y: card.y + 26, w: pillW(text, 36) + (logo ? 56 : 0), h: 70 }} shadow="10px 8px 14px #0003" style={{ gap: 12 }}>
    {logo && <Img src={staticFile(logo)} style={{ width: 42, height: 42, objectFit: 'contain' }} />}
    <span style={{ ...textBase(36, 900), color: '#fff' }}>{text}</span>
  </Pill>;

/** 一层（正放的横条）：左边黑标签 + 右边内容 */
function Layer({ box, label, children, op = 1, dy = 0 }: { box: Box; label: string; children?: React.ReactNode; op?: number; dy?: number }) {
  return <Surface box={{ ...box, y: box.y + dy }} radius={18} style={{ opacity: op, zIndex: 5 }}>
    <Pill box={{ x: 18, y: (box.h - 64) / 2, w: pillW(label, 32) + 8, h: 64 }} shadow="6px 6px 10px #0003"><span style={{ ...textBase(32, 900), color: '#fff' }}>{label}</span></Pill>
    <div style={{ position: 'absolute', left: pillW(label, 32) + 50, right: 18, top: 14, bottom: 14, overflow: 'hidden', borderRadius: 10 }}>{children}</div>
  </Surface>;
}

const MINI = [0, 1, 2, 3].map((k): Box => ({ x: IR.x + (k % 2) * (IR.w / 2 + 10), y: IR.y + Math.floor(k / 2) * (IR.h / 2 + 10), w: IR.w / 2 - 10, h: IR.h / 2 - 10 }));
const miniLines = (k: number): RLine[] => Array.from({ length: 30 }, (_, i) => ({ kind: i % 5 === 4 ? 'ok' : 'dim', text: i % 5 === 4 ? `✓ task ${String.fromCharCode(65 + k)} step done` : `running task ${String.fromCharCode(65 + k)} …` }));

export function S12Stage({ t }: { t: number }) {
  const tt = t + segSec('S11');       // 终端光标与 S11 连续闪
  // ===== 时间 =====
  const toCard = q(t, 0.05, 0.6);
  const cardR = p(t, 0.2, 0.6);
  const deskIn = p(t, c(1) - 0.15, c(1) + 0.3);
  const tickAt = c(3) + 0.05;
  const ticks = (k: number) => (t >= tickAt + k * 0.15 ? springAt(t, tickAt + k * 0.15, 0.45) : 0) * (1 - q(t, c(4), c(4) + 0.25));
  const meterIn = p(t, c(6) + 0.05, c(6) + 0.4);
  const focusL = q(t, c(6), c(6) + 0.3) * (1 - q(t, c(9) - 0.1, c(9) + 0.2));
  const lay0 = c(7) - 0.05, toRow = q(t, lay0, lay0 + 0.4);
  const dropAt = [lay0 + 0.45, lay0 + 0.95];
  const txt0 = c(9) + 0.05, toTxt = q(t, txt0, txt0 + 0.4);
  const close0 = c(10) - 0.02, closeV = q(t, close0, close0 + 0.12);
  const termRe = close0 + 0.13, deskRe = close0 + 0.95;
  const split0 = Math.max(c(11) + 0.1, termRe + 0.45), split = q(t, split0, split0 + 0.45);
  const clone0 = c(12) + 0.05, cloneV = q(t, clone0 - 0.2, clone0 + 0.1);
  const over0 = c(13) - 0.15, overV = q(t, over0, over0 + 0.4);
  const shake = t >= over0 + 0.4 && t < over0 + 0.75 ? Math.sin((t - over0) * 70) * 10 * (1 - (t - over0 - 0.4) / 0.35) : 0;

  const lf = 0.15 + 0.2 * q(t, lay0 + 0.1, lay0 + 0.4) + 0.2 * q(t, dropAt[0] + 0.2, dropAt[0] + 0.5) + 0.23 * q(t, dropAt[1] + 0.2, dropAt[1] + 0.5) + 0.36 * overV;
  const rf = 0.06 + 0.05 * q(t, txt0 + 0.3, txt0 + 0.6) + 0.17 * q(t, split0 + 0.2, split0 + 0.7);

  // ===== 左卡：桌面版 =====
  const closing = t >= close0 && t < close0 + 0.12;
  const layersOn = t < close0 + 0.12;
  const r0 = row(IL, 0);
  const deskBox = t < close0 ? between(DESK, { x: r0.x + 160, y: r0.y + 14, w: 82 * 3024 / 1712 * 1.0, h: 82 }, toRow) : DESK;
  const closeS = (k: number) => mix(1, 0.3, k);
  const deskPop = t >= deskRe ? springAt(t, deskRe, 0.4) : 0;
  const CL_MAIN: Box = { x: IL.x, y: IL.y + 29, w: 620, h: 620 * 1712 / 3024 };
  const leftContent = <>
    {/* 拆层：界面（截图原位缩成最下面一层）/ 动画 / 各种窗口 */}
    {layersOn && toRow > 0 && <div style={{ position: 'absolute', inset: 0, transform: closing ? `scale(${closeS(closeV)})` : undefined, transformOrigin: `${IL.x + IL.w / 2}px ${IL.y + IL.h / 2}px`, opacity: closing ? 1 - closeV : 1 }}>
      <Layer box={r0} label="界面" op={clamp((toRow - 0.4) / 0.4)}><CodexDesk box={{ x: 0, y: 0, w: 82 * 3024 / 1712, h: 82 }} style={{ boxShadow: 'none' }} /></Layer>
      {[0, 1].map((li) => {
        const a = dropAt[li];
        if (t < a) return null;
        const d = p(t, a, a + 0.42) * 1.04 - 0.04 * q(t, a + 0.42, a + 0.6);
        return <Layer key={li} box={row(IL, li + 1)} label={li === 0 ? '动画' : '各种窗口'} op={clamp((t - a) / 0.1)} dy={(1 - d) * -160}>
          {li === 0 ? [0, 1, 2, 3].map((m) => <div key={m} style={{ position: 'absolute', left: 10 + m * 110, top: 6, width: 70, height: 70, borderRadius: 35, border: `9px solid ${S.accent}`, opacity: 0.25 + 0.2 * m }} />)
            : [0, 1, 2, 3].map((m) => <div key={m} style={{ position: 'absolute', left: 10 + m * 100, top: 4 + (m % 2) * 8, width: 130, height: 70, borderRadius: 10, background: '#fff', boxShadow: S.shadow, border: '2px solid #ececf0' }}>
              <div style={{ height: 16, background: '#f4f4f6', borderRadius: '10px 10px 0 0' }} /></div>)}
        </Layer>;
      })}
    </div>}
    {/* 截图本身（拆层前 / 重新打开后） */}
    {(toRow < 1 || t >= deskRe) && !(t >= close0 && t < deskRe) && (() => {
      const k = t >= deskRe ? deskPop : 1;
      const b = t >= deskRe ? between(DESK, CL_MAIN, cloneV) : deskBox;
      return <div style={{ position: 'absolute', inset: 0, transform: `scale(${mix(0.3, 1, clamp(k)) * (k > 1 ? k : 1)})`, transformOrigin: `${IL.x + IL.w / 2}px ${IL.y + IL.h / 2}px`, opacity: clamp(k * 3) * (t < deskRe ? 1 - clamp((toRow - 0.6) / 0.3) : 1) }}>
        {t >= deskRe && [3, 2, 1].map((j) => {
          const a = clone0 + (j - 1) * 0.14;
          if (t < a) return null;
          const e = clamp(springAt(t, a, 0.4));
          return <CodexDesk key={j} box={{ x: CL_MAIN.x + 40 * j * e, y: CL_MAIN.y - 14 * j * e, w: CL_MAIN.w, h: CL_MAIN.h }} style={{ opacity: clamp((t - a) / 0.08) }} />;
        })}
        <CodexDesk box={b} />
      </div>;
    })()}
    {/* 重新打开：转圈加载（T09n 小圈） */}
    {t >= close0 + 0.1 && t < deskRe && <Surface box={{ x: IL.x + IL.w / 2 - 170, y: IL.y + IL.h / 2 - 130, w: 340, h: 260 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
      <Img src={staticFile('media/x6-logo-codex.png')} style={{ width: 90, height: 90 }} />
      <svg width={60} height={60} viewBox="0 0 44 44" style={{ transform: `rotate(${t * 520}deg)` }}><circle cx={22} cy={22} r={17} fill="none" stroke={S.ink} strokeWidth={5} strokeDasharray="62 200" strokeLinecap="round" /></svg>
    </Surface>}
  </>;

  // ===== 右卡：终端 =====
  const rTxt = row(IR, 0);
  const termBoxNow = t < close0 ? between(TERMF, { x: rTxt.x + 170, y: rTxt.y + 14, w: 82 * BT.w / BT.h, h: 82 }, toTxt) : TERMF;
  const termPop = t >= termRe ? springAt(t, termRe, 0.3) : 0;
  const rightContent = <>
    {toTxt > 0 && t < close0 + 0.12 && <div style={{ position: 'absolute', inset: 0, transform: closing ? `scale(${closeS(closeV)})` : undefined, transformOrigin: `${IR.x + IR.w / 2}px ${IR.y + IR.h / 2}px`, opacity: closing ? 1 - closeV : 1 }}>
      <Layer box={rTxt} label="文字" op={clamp((toTxt - 0.4) / 0.4)}>
        <div style={{ position: 'absolute', inset: 0, background: S.windowBody, borderRadius: 10, display: 'flex', alignItems: 'center', paddingLeft: 20 }}>
          <span style={{ fontFamily: `"${S.mono}"`, fontWeight: 600, fontSize: 30, color: S.accentDark, whiteSpace: 'pre' }}>yeong@MacBook ~ % </span>
        </div>
      </Layer>
    </div>}
    {t >= 0.0 && t < close0 + 0.12 && toTxt < 1 && <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0',
      transform: t < 0.6 && toCard < 1 ? lerpTransform(BT, TERMF, toCard) : fitTransform(BT, termBoxNow), opacity: (closing ? 1 - closeV : 1) * (1 - clamp((toTxt - 0.6) / 0.3)) }}>
      <TabbedTerm t={tt} />
    </div>}
    {t >= termRe && split < 1 && <div style={{ position: 'absolute', inset: 0, transform: `scale(${mix(0.3, 1, clamp(termPop)) * (termPop > 1 ? termPop : 1)})`, transformOrigin: `${IR.x + IR.w / 2}px ${IR.y + IR.h / 2}px`, opacity: clamp(termPop * 3) * (1 - split) }}>
      <TermWindow box={IR} lines={[]} t={tt}><TermLines lines={[{ kind: 'cmd', text: '' }]} t={tt} /></TermWindow>
    </div>}
    {split > 0 && MINI.map((b, k) => {
      const e = q(t, split0 + k * 0.06, split0 + 0.4 + k * 0.06);
      return <TermWindow key={k} box={between(IR, b, e)} lines={[]} t={tt} title="终端"><TermLines lines={miniLines(k)} t={tt} fs={18} caret={false} scroll={Math.max(0, t - split0 - 0.3) * (55 + k * 9)} /></TermWindow>;
    })}
  </>;

  return <div style={{ position: 'absolute', inset: 0 }}>
    {/* 左卡 */}
    {deskIn > 0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(deskIn * 2), transform: `translateY(${(1 - deskIn) * 50}px) scale(${1 + 0.025 * focusL})`, transformOrigin: `${CARD_L.x + CARD_L.w / 2}px ${CARD_L.y + CARD_L.h / 2}px` }}>
      <Surface box={CARD_L} />
      <LanePill card={CARD_L} text="桌面版" logo="media/x6-logo-codex.png" />
      {leftContent}
      {t >= tickAt && <TickBadge x={CARD_L.x + CARD_L.w - 14} y={CARD_L.y + 14} s={ticks(0)} />}
    </div>}
    {/* 右卡（S11 末态的大终端缩进来）；讲“桌面版是完整的软件”时右卡退淡、左卡抬起 */}
    <div style={{ position: 'absolute', inset: 0, opacity: mix(1, 0.45, focusL) }}>
    <div style={{ position: 'absolute', inset: 0, opacity: cardR }}>
      <Surface box={CARD_R} />
      <LanePill card={CARD_R} text="终端" />
    </div>
    {rightContent}
    </div>
    {/* “我自己两个都在用”：Fred 头像落在两张卡中间 */}
    {t >= tickAt - 0.1 && t < c(4) + 0.3 && <Img src={staticFile('media/x7-fred-avatar.jpg')} style={{ position: 'absolute', left: 960 - 60, top: 520, width: 120, height: 120, borderRadius: 60, border: '6px solid #fff', boxShadow: S.shadow, zIndex: 40,
      transform: `scale(${clamp(springAt(t, tickAt - 0.1, 0.45)) * (1 - q(t, c(4), c(4) + 0.3))})` }} />}
    {t >= tickAt && <TickBadge x={CARD_R.x + CARD_R.w - 14} y={CARD_R.y + 14} s={ticks(1)} />}
    {meterIn > 0 && <>
      <Meter card={CARD_L} f={lf} shake={shake} op={meterIn} />
      <Meter card={CARD_R} f={rf} op={meterIn} />
    </>}
  </div>;
}
