// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S02：T22a PostCard 的荧光刷 + T09l LinkCarry 的复制键动作 + T17b TerminalRun 的输出滚动 + T09n WaitSkip 的钟面快进（本期适配见 s02-Install）。
// 首帧 = S01 末态（两张卡 + 问句胶囊；小黑框在画外左侧）。小黑框从画外弹回右侧，桌面版卡与问句沉出画面，教程文章卡压上来
// → “打开终端，输入这行命令”：紫色荧光刷刷过第 3 步 → 光标点代码块复制键（变勾“已复制”）
// → “你贴进去”：小黑框放大回 TERM_MAIN，命令粘进提示符，return 键帽按下 → 满屏英文日志往上滚
// → “关也不敢关”：光标移到左上第一个点，悬停出 ×，犹豫抖两下又退回 → “要等到什么时候”：右上白色等待胶囊，钟面一直转，日志继续翻。
// 末态（交给 S03）：TERM_MAIN 日志停在 S02 末尾状态 + 等待胶囊（光标已退场）。
import React from 'react';
import { S, clamp, mix, p, q, springAt } from '../kit/theme';
import { ClickRing, Cursor, Frame, Sfx, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { TERM_MAIN } from '../components/handoff';
import { TermWindow } from '../components/shared';
import { FS, KeyCap, MAIN_POSE, Pose, Posed, Segs, cursorPath, keyDown, poseMix, posePt, rich, tipToCursor } from '../components/s01-Term';
import { APP_CARDS, ASK_PILL, AppCard, AskPill, EDGE_POSE, SMALL_K } from '../components/s01-Desktop';
import { S01_LINE } from './S01';
import { INSTALL_CMD, LOG_A, TUT_COPY, TutorialCard, WAIT_PILL, WaitPill, installTerm, logCount } from '../components/s02-Install';

const ID = 'S02';
export const RIGHT_POSE: Pose = { cx: 1602, cy: 600, k: SMALL_K };
/** S02 的时间点（S03 首帧要用同一个日志状态） */
export const s02Times = () => {
  const c = (n: number) => cue(ID, n);
  const ENTER = c(3) - 0.04;
  return { ENTER, LOG0: ENTER + LOG_A, FAST_END: c(4) - 0.1, WAIT: c(5) + 0.12 };
};
const DOT = { x: TERM_MAIN.x + 38.6 + 8, y: TERM_MAIN.y + 30.6 };
/** “关也不敢关”：镜头推近左上角那个点（推到 520,330，放大 1.4） */
const DOT_AT = { x: 520, y: 330 };
const DOT_POSE: Pose = { cx: DOT_AT.x - 1.4 * (DOT.x - 960), cy: DOT_AT.y - 1.4 * (DOT.y - 510), k: 1.4 };

export const S02: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue(ID, n);
  const END = segSec(ID);
  const { ENTER, LOG0, FAST_END, WAIT } = s02Times();

  // —— 开场：S01 的东西沉出画面，小黑框被拉回右侧 ——
  const sink = q(t, 0.05, 0.45);
  const pull = p(t, 0.05, 0.5);
  const card = p(t, 0.42, 0.85);
  // —— 刷、复制 ——
  const BR = c(1) + 0.12;
  const brush = p(t, BR, BR + 0.6);
  const COPY = c(1) + 1.1;
  const copied = p(t, COPY, COPY + 0.35);
  // —— 终端放大回标准位、粘贴、回车 ——
  const HOVER = c(4) + 0.3;
  const BACK = HOVER + 0.6;
  const GROW0 = c(2), grow = q(t, GROW0, GROW0 + 0.45);
  const PASTE = GROW0 + 0.4;
  let pose: Pose = poseMix(EDGE_POSE, RIGHT_POSE, pull);
  pose = poseMix(pose, MAIN_POSE, grow);
  pose = poseMix(pose, DOT_POSE, q(t, HOVER - 0.4, HOVER + 0.1) * (1 - q(t, BACK + 0.1, BACK + 0.55)));
  const count = logCount(t, LOG0, FAST_END);
  const st = installTerm(count, INSTALL_CMD);
  const lines = t < PASTE ? [{ text: rich(<Segs segs={S01_LINE} />), kind: 'cmd' as const }] : st.lines;
  const keyIn = p(t, ENTER - 0.3, ENTER - 0.1) * (1 - q(t, ENTER + 0.45, ENTER + 0.65));
  // —— 关也不敢关 ——
  const jit = t > HOVER + 0.05 && t < HOVER + 0.55 ? Math.sin((t - HOVER) * 38) * 7 * (1 - clamp((t - HOVER - 0.05) / 0.5)) : 0;
  const hoverX = clamp((t - HOVER + 0.08) / 0.1) * (1 - clamp((t - BACK) / 0.1));
  // —— 光标 ——
  const grabTo = posePt(RIGHT_POSE, TERM_MAIN.x + 700, TERM_MAIN.y + 330);
  const tip = cursorPath(t, [
    { t: 0, x: grabTo.x, y: grabTo.y },
    { t: COPY, x: TUT_COPY.x, y: TUT_COPY.y, dur: 0.55 },
    { t: HOVER - 0.4, x: 760, y: 560, dur: 0.01 },
    { t: HOVER, x: DOT_AT.x, y: DOT_AT.y, dur: 0.38 },
    { t: BACK + 0.45, x: 760, y: 520, dur: 0.45 },
  ]);
  const curOn = Math.max(clamp((t - 0.6) / 0.15) * (1 - clamp((t - (GROW0 - 0.1)) / 0.12)), t > HOVER - 0.4 ? clamp((t - HOVER + 0.4) / 0.12) * (1 - clamp((t - (END - 0.8)) / 0.2)) : 0);
  const holding = 0;
  const pressC = clamp(1 - Math.abs(t - COPY) / 0.12);
  // —— 等待胶囊 ——
  const wait = springAt(t, WAIT, 0.55);

  const cp = tipToCursor(tip.x + jit, tip.y);
  return <Frame>
    {/* S01 留下的两张卡 + 问句：整组沉出画面 */}
    {sink < 1 && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 540px', transform: `translateY(${sink * 120}px) scale(${mix(1, 0.9, sink)})`, opacity: 1 - sink }}>
      {APP_CARDS.map((b, i) => <AppCard key={i} i={i} box={b} />)}
      <AskPill box={ASK_PILL} />
    </div>}

    {/* 教程文章卡：从近处压上来；终端放大时退后 */}
    {card > 0 && grow < 1 && <TutorialCard brush={brush} copied={copied} style={{ transformOrigin: '770px 475px', transform: `scale(${mix(1.12, 1, card) * mix(1, 0.94, grow)})`, opacity: clamp(card * 2) }} />}

    {/* 同一个终端 */}
    <Posed pose={pose}>
      <TermWindow box={TERM_MAIN} t={t + segSec('S01')} fontSize={FS} lines={lines} scroll={st.scroll} caret={t < ENTER} />
      {/* 关窗那个点：悬停时出 × */}
      {hoverX > 0 && <svg width={16} height={16} viewBox="0 0 16 16" style={{ position: 'absolute', left: DOT.x - 8, top: DOT.y - 8, opacity: hoverX }}>
        <path d="M5 5 L11 11 M11 5 L5 11" stroke="#2a1660" strokeWidth={2} strokeLinecap="round" />
      </svg>}
    </Posed>

    {/* return 键帽 */}
    {keyIn > 0 && <KeyCap box={{ x: 1560, y: 760, w: 200, h: 110 }} label="return" down={keyDown(t, ENTER, ENTER + 0.18)} dark={keyDown(t, ENTER, ENTER + 0.18)}
      style={{ opacity: keyIn, transform: `translateY(${(1 - keyIn) * 30}px)` }} />}

    {wait > 0 && <WaitPill t={t} at={WAIT} style={{ opacity: clamp((t - WAIT) / 0.08), transform: `scale(${mix(0.6, 1, Math.min(1.06, wait))})` }} box={WAIT_PILL} />}

    {curOn > 0 && <Cursor x={cp.x} y={cp.y} press={Math.max(holding, pressC)} style={{ opacity: curOn }} />}
    <ClickRing x={TUT_COPY.x} y={TUT_COPY.y} t={t} at={COPY} />

    <Sfx name="slide" at={0.05} volume={0.4} />
    <Sfx name="whoosh-short" at={BR} volume={0.4} />
    <Sfx name="click" at={COPY} volume={0.45} />
    <Sfx name="woosh" at={GROW0} volume={0.45} />
    <Sfx name="click" at={ENTER} volume={0.45} />
    <Sfx name="whoosh-short" at={LOG0} volume={0.35} />
    <Sfx name="woosh" at={HOVER - 0.4} volume={0.35} />
    <Sfx name="pop" at={WAIT} volume={0.45} />
  </Frame>;
};
