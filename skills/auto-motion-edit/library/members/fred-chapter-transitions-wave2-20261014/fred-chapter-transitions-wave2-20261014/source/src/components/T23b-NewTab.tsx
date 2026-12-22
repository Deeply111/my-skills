// FredTalk 2.5 distribution: fred-chapter-transitions-wave2-20261014
// T23b 新开标签页（快过渡 3s）：白底一扇深色窗口，标题栏里排着前几章的标签；新标签从右侧长出来并成为当前页，页里换成本章标签和大号章节名，窗口随后撑大。
// 观众要看懂的变化：标签栏 → 新开一个本章标签 → 标签页撑开成本章标题。
// 动作来源：浏览器新开标签（标签宽度裁切擦出，motion-craft 第 5 节）+ 窗口 between() 撑大（第 1 节）。外壳是 kit MacWindow，不画假网页。和 T12r（胶囊横移）、T12n（卡叠抽走）动作不同。
import React from 'react';
import { S, cueAt, mix, p, q, textWidth } from '../kit/theme';
import { Box, Frame, Handoff, HandoffProps, MacWindow, Sfx, between, textBase, useT } from '../kit/ui';
import { fit, pad2, partLabel } from './_shared';

export type NewTabProps = HandoffProps & {
  index: number;
  label: string;          // 留空用「第N部分」
  title: string;
  previous: string[];     // 前几章的名字（标签栏里已有的标签）；可以只给最近两三个
  cues?: number[];        // [0]=新标签打开，[1]=窗口撑大
};

export const newTabDefaults: NewTabProps = {
  index: 3,
  label: '',
  title: '语音输入法',
  previous: ['装好 Codex', 'PDF 一键翻译'],
};

const W0: Box = { x: 280, y: 200, w: 1360, h: 720 }, W1: Box = { x: 150, y: 150, w: 1620, h: 880 };
const BAR = 90, TAB_H = 66, TAB_FONT = 32, TABS_X = 210, LAB = 56;

export function NewTab(props: Partial<NewTabProps>) {
  const c = { ...newTabDefaults, ...props };
  const t = useT();
  const label = partLabel(c.index, c.label);
  const openAt = cueAt(c.cues, 0, 0.5);
  const growAt = cueAt(c.cues, 1, openAt + 0.62);

  const rise = p(t, 0, 0.36);
  const open = p(t, openAt, openAt + 0.42);
  const grow = q(t, growAt, growAt + 0.6);
  const win = between(W0, W1, grow);

  // 标签：前几章 + 本章；宽度按文字，放不下时等比收窄（文字省略号）
  const firstNo = c.index - c.previous.length;
  const names = [...c.previous.map((s, i) => `${pad2(firstNo + i)} ${s}`), `${pad2(c.index)} ${c.title}`];
  const natural = names.map((s) => Math.min(420, textWidth(s, TAB_FONT) + 76));
  const avail = W0.w - TABS_X - 40;
  const k = Math.min(1, avail / natural.reduce((a, b) => a + b, 0));
  const widths = natural.map((w) => w * k);
  const last = names.length - 1;

  const tSize = fit(c.title, 160, W0.w - 200);
  const bodyH = win.h - BAR;
  const blockH = LAB * 1.16 + 20 + tSize * 1.12;
  const oldOut = q(t, openAt, openAt + 0.2);
  const lab = p(t, openAt + 0.2, openAt + 0.58);
  const ti = p(t, openAt + 0.26, openAt + 0.74);
  const prevName = c.previous[c.previous.length - 1] ?? '';

  let x = TABS_X;
  return <Frame>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      <div style={{ position: 'absolute', inset: 0, opacity: rise, transform: `translateY(${(1 - rise) * 60}px)` }}>
        <MacWindow box={win}>
          {/* 旧页：上一章，标签切走时上移淡出 */}
          {prevName && oldOut < 1 && <div style={{
            ...textBase(64, 900), position: 'absolute', left: 0, right: 0, top: bodyH / 2 - 40, textAlign: 'center',
            color: S.faint, opacity: 1 - oldOut, transform: `translateY(${-oldOut * 40}px)`,
          }}>{prevName}</div>}
          <div style={{ position: 'absolute', left: 0, right: 0, top: (bodyH - blockH) / 2, textAlign: 'center' }}>
            <div style={{ ...textBase(LAB, 600), color: S.accentDark, letterSpacing: 4, opacity: lab, transform: `translateY(${(1 - lab) * 18}px)` }}>{label}</div>
            <div style={{ height: tSize * 1.12, overflow: 'hidden', marginTop: 20 }}>
              <div style={{ ...textBase(tSize, 400, S.display), lineHeight: 1.12, color: '#fff', transform: `translateY(${(1 - ti) * tSize * 1.12}px)` }}>{c.title}</div>
            </div>
          </div>
        </MacWindow>
        {/* 标签栏（叠在窗口标题栏上，随窗口走） */}
        {names.map((s, i) => {
          const isNew = i === last;
          const w = widths[i];
          const left = win.x + x;
          x += w + 8;
          const active = isNew ? open > 0.5 : i === last - 1 && open <= 0.5;
          const reveal = isNew ? open : 1;
          if (isNew && open <= 0) return null;
          return <div key={i} style={{
            position: 'absolute', left, top: win.y + BAR - TAB_H, width: w, height: TAB_H,
            borderRadius: '18px 18px 0 0', background: active ? S.windowBody : 'transparent',
            clipPath: `inset(0 ${100 * (1 - reveal)}% 0 0)`, display: 'flex', alignItems: 'center', padding: '0 28px', boxSizing: 'border-box',
          }}>
            <span style={{ ...textBase(TAB_FONT, active ? 600 : 500), color: active ? '#fff' : '#8d8d93', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s}</span>
          </div>;
        })}
      </div>
    </Handoff>
    <Sfx name="whoosh-short" at={0} />
    <Sfx name="pop" at={openAt} />
    <Sfx name="slide" at={growAt} volume={0.4} />
  </Frame>;
}
