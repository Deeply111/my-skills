// FredTalk 2.5 distribution: fred-chapter-transitions-wave2-20261014
// T12x 翻书页（快过渡 3s）：上一段的画面（真实截图）像一页纸，以左边为轴向里翻走；翻开的同时，下面黑底上的本章序号、标签和章节名升起。
// 观众要看懂的变化：上一章那一页 → 像书页一样翻过去 → 背后就是本章。
// 动作来源：书页绕左缘 rotateY 翻走（翻页时页面变暗、底页阴影随翻开减弱，motion-craft 第 7 节景深）；底页文字沿 T12k 逐行上推。和 T12m（长条方块上翻）、T12k（翻页钟上下翻折）、T12n（顶卡抽走）动作不同。
import React from 'react';
import { S, cueAt, mix, p, wipe } from '../kit/theme';
import { Brand, Frame, Handoff, HandoffProps, Media, Sfx, textBase, useT } from '../kit/ui';
import { fit, pad2, partLabel } from './_shared';

export type PageTurnProps = HandoffProps & {
  index: number;
  label: string;          // 留空用「第N部分」
  title: string;
  fromImage: string;      // 被翻走的上一页画面（public/ 下路径，通常是上一段最后一帧）
  fromDark: boolean;      // 上一页是深色画面时设 true，角标用深底版
  cues?: number[];        // [0]=开始翻页
};

export const pageTurnDefaults: PageTurnProps = {
  index: 2,
  label: '',
  title: 'PDF 一键翻译',
  fromImage: 'media/gh-pdf2zh.png',
  fromDark: false,
};

const NUM = 300, LAB = 54;

export function PageTurn(props: Partial<PageTurnProps>) {
  const c = { ...pageTurnDefaults, ...props };
  const t = useT();
  const turnAt = cueAt(c.cues, 0, 0.32);
  const turn = wipe(t, turnAt, turnAt + 0.85);
  const angle = 96 * turn;
  const num = pad2(c.index), label = partLabel(c.index, c.label);

  const tSize = fit(c.title, 150, 1640);
  const stackH = NUM + 30 + LAB * 1.16 + 14 + tSize * 1.12;
  const top = (1080 - stackH) / 2;
  const nIn = p(t, turnAt + 0.3, turnAt + 0.8);
  const lab = p(t, turnAt + 0.45, turnAt + 0.85);
  const ti = p(t, turnAt + 0.5, turnAt + 0.98);
  const darkBrand = c.fromDark ? 1 : p(t, turnAt + 0.3, turnAt + 0.6);

  return <Frame dark brand={false}>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      {/* 底页：本章 */}
      <div style={{ position: 'absolute', left: 0, right: 0, top, height: NUM, overflow: 'hidden', textAlign: 'center' }}>
        <div style={{ ...textBase(NUM, 900), lineHeight: 1, color: '#fff', fontVariantNumeric: 'tabular-nums', transform: `translateY(${(1 - nIn) * NUM * 0.6}px)`, opacity: nIn }}>{num}</div>
      </div>
      <div style={{
        ...textBase(LAB, 600), position: 'absolute', left: 0, right: 0, top: top + NUM + 30, textAlign: 'center',
        color: S.accentDark, letterSpacing: 4, opacity: lab, transform: `translateY(${(1 - lab) * 18}px)`,
      }}>{label}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: top + NUM + 30 + LAB * 1.16 + 14, height: tSize * 1.12, overflow: 'hidden', textAlign: 'center' }}>
        <div style={{ ...textBase(tSize, 400, S.display), lineHeight: 1.12, color: '#fff', transform: `translateY(${(1 - ti) * tSize * 1.12}px)` }}>{c.title}</div>
      </div>
      {/* 翻页压在底页上的阴影：翻开越多越淡 */}
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: 0.55 * (1 - turn) }} />
      {/* 上一页 */}
      {angle < 90 && <div style={{
        position: 'absolute', inset: 0, transformOrigin: '0px 540px',
        transform: `perspective(2400px) rotateY(${angle}deg)`, boxShadow: `${mix(0, 60, turn)}px 0 80px #0007`,
        filter: `brightness(${mix(1, 0.5, turn)})`,
      }}>
        <Media src={c.fromImage} box={{ x: 0, y: 0, w: 1920, h: 1080 }} radius={0} objectPosition="50% 0%" />
      </div>}
    </Handoff>
    <div style={{ opacity: 1 - darkBrand }}><Brand /></div>
    <div style={{ opacity: darkBrand }}><Brand dark /></div>
    <Sfx name="woosh" at={turnAt} />
    <Sfx name="pop" at={turnAt + 0.5} volume={0.4} />
  </Frame>;
}
