// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S15：动作来源 = BrollSlot（shared，116 s04 BrollWindow 的开窗/收卡）。Fred 人物动画 B03 占位（视频未生成）。
// 首帧 = S14 末帧黑幕；从 H_S14_S15（S14 爆表的 Codex 监控卡位置）开窗。后期叠字三颗依次出现、排成一列（后出的不挤掉前面的）。
// 末 0.45s：全屏收成 H_S15_S16 终端卡，卡里换成 116 真实渲染输出（RenderCard），交给 S16 首帧。
import React from 'react';
import { cue, segSec } from '../lib/shell';
import { Frame, Sfx, useT } from '../kit/ui';
import { BrollSlot } from '../components/shared';
import { H_S14_S15, H_S15_S16 } from '../components/handoff';
import { RenderCard } from '../components/s16-Steps';

const ID = 'S15';
const BEATS = [
  '小机器人（Codex）写好一张蓝色任务条，递给 Fred',
  'Fred 把任务条插进机器（终端）',
  'Fred 按下回车',
  '机器自己转起来',
  'Fred 走到另一张桌子剪片',
  '机器吐出成片卡',
  'Fred 拿回成片，交给机器人用放大镜检查',
];

export const S15: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue(ID, n);
  const END = segSec(ID);
  const CLOSE = END - 0.45;
  return <Frame brand={false} dark>
    <BrollSlot t={t} id="B03" beats={BEATS} openFrom={H_S14_S15} closeTo={H_S15_S16} closeAt={CLOSE} closeDur={0.45 - 1 / 60}
      overlays={[
        { at: c(6), end: END + 1, text: 'AI 负责动脑', y: 600 },
        { at: c(7), end: END + 1, text: '终端负责干活', y: 720 },
        { at: c(8), end: END + 1, text: '你只负责按回车', y: 840 },
      ]}
      swapTo={(w, h) => <RenderCard w={w} h={h} t={t} />} />
    <Sfx name="whoosh-short" at={0} volume={0.45} />
    {[6, 7, 8].map((n) => <Sfx key={n} name="pop" at={c(n)} volume={0.35} />)}
    <Sfx name="woosh" at={CLOSE} volume={0.4} />
  </Frame>;
};
