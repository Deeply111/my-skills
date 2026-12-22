// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S12：shared BenefitPill（问句胶囊分出三颗好处胶囊）+ T13a StackLayers 叠层（桌面版拆成 界面/动画/各种窗口 三层，内存条一层涨一截）
//      + T09n 等待小圈（桌面版转圈加载 vs 终端一按就开）+ TermWindow 复制成 4 个并发小窗 + 内存条冲顶变红抖一下（不写数字）。
// 观众要看懂的变化：桌面版这么好用，为什么还用终端 → 两个都在用（各打勾）→ 好处有三个 → 第一，轻而且快：
//   桌面版是完整软件（三层都吃内存）vs 终端只有一层文字；打开快；开 4 个窗口并发跑，终端内存条还很低，桌面版也开 4 个就冲顶。
// 首帧 = S11 末态（s11-Cli TabbedTerm 大终端）；末态 = BENEFIT_PILLS（胶囊 1 打勾，2、3 退灰）+ 两侧画面（S13 首帧同一绘制件 S12Stage）。
import React from 'react';
import { cue, segSec } from '../lib/shell';
import { S, clamp, mix, q, springAt, textWidth } from '../kit/theme';
import { Box, Frame, Sfx, between, useT } from '../kit/ui';
import { BENEFIT_PILLS } from '../components/handoff';
import { BenefitPill } from '../components/shared';
import { DisplayText } from '../components/s08-bkit';
import { S12Stage } from '../components/s12-Stage';
import { PosedPill, headPose, mixPose, rowPose } from '../components/s12-Header';

const ID = 'S12';
const c = (n: number) => cue(ID, n);
const Q_TEXT = '为什么还要用终端？';
const Q_FS = 60;
export const S12_QP: Box = { x: 960 - (textWidth(Q_TEXT, Q_FS) + Q_FS * 1.8) / 2, y: 120, w: textWidth(Q_TEXT, Q_FS) + Q_FS * 1.8, h: 110 };
export const S12_END = segSec(ID) - 1 / 60;

/** 三颗好处胶囊在 S12 的状态：问句分出三颗 → 一排 → 胶囊 1 放大成段标题、2/3 缩到左上（沿 S14 版式）。S13 首帧沿用 S12_END 的状态 */
export function s12Pills(t: number) {
  const split0 = c(4) + 0.05;
  const head = q(t, c(5) - 0.05, c(5) + 0.5);
  const doneAt = segSec(ID) - 0.48;
  return [0, 1, 2].map((i) => ({
    split: q(t, split0 + i * 0.08, split0 + 0.5 + i * 0.08),
    pose: mixPose(rowPose(i), headPose(0, i), head),
    done: i === 0 && t >= doneAt ? Math.min(1, springAt(t, doneAt, 0.3)) : 0,
  }));
}

export const S12: React.FC = () => {
  const t = useT();
  const qIn = t >= c(2) ? springAt(t, c(2), 0.5) : 0;
  const split0 = c(4) + 0.05;
  const qTextOut = q(t, split0, split0 + 0.2);
  const pills = s12Pills(t);

  return <Frame>
    <S12Stage t={t} />

    {/* 问句胶囊 → 三颗好处胶囊 */}
    {t >= c(2) && pills[2].split < 1 && <div style={{ position: 'absolute', left: S12_QP.x, top: S12_QP.y, width: S12_QP.w, height: S12_QP.h, borderRadius: S12_QP.h / 2, background: S.dark, boxShadow: S.capsuleShadow,
      display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${mix(0.5, 1, clamp(qIn)) * (qIn > 1 ? qIn : 1)})`, opacity: clamp((t - c(2)) / 0.08) * (1 - q(t, split0 + 0.1, split0 + 0.3)) }}>
      <div style={{ opacity: 1 - qTextOut }}><DisplayText text={Q_TEXT} size={Q_FS} hl="终端" /></div>
    </div>}
    {pills.map((st, i) => st.split > 0 && (st.split < 1
      ? <div key={i} style={{ opacity: clamp((st.split - 0.35) * 2.5) }}><BenefitPill box={between(S12_QP, BENEFIT_PILLS[i], st.split)} i={i} /></div>
      : <PosedPill key={i} i={i} pose={st.pose} done={st.done} />))}

    <Sfx name="woosh" at={0.05} volume={0.4} />
    <Sfx name="whoosh-short" at={c(1) - 0.15} volume={0.35} />
    <Sfx name="pop" at={c(2)} volume={0.4} />
    <Sfx name="pop" at={c(3) + 0.05} volume={0.35} />
    <Sfx name="woosh" at={split0} volume={0.4} />
    <Sfx name="pop" at={c(5) - 0.05} volume={0.4} />
    <Sfx name="slide" at={c(7) - 0.05} volume={0.35} />
    <Sfx name="pop" at={c(7) + 0.4} volume={0.35} />
    <Sfx name="pop" at={c(7) + 0.9} volume={0.35} />
    <Sfx name="whoosh-short" at={c(9) + 0.05} volume={0.35} />
    <Sfx name="click" at={c(10) - 0.02} volume={0.45} />
    <Sfx name="pop" at={c(10) + 0.2} volume={0.4} />
    <Sfx name="slide" at={c(11) + 0.1} volume={0.4} />
    <Sfx name="whoosh-short" at={c(12) + 0.05} volume={0.35} />
    <Sfx name="pop" at={c(13) + 0.25} volume={0.45} />
    <Sfx name="pop" at={segSec(ID) - 0.48} volume={0.4} />
  </Frame>;
};
