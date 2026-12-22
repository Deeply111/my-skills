// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S06：人物动画 B-roll（broll/B02.mp4，全屏正常速度从 0 秒播，cover 铺满，原声 0.25，浅色角标），s04-Placeholder 的 BrollWindow。
// 首帧 = S05 末帧的黑幕：中央按选中的“Opus 5.5”黑行形状（H_S05_S06_ROW）开圆角窗，0.5s 扩到全屏露出人物动画。
// 末 0.55s：全屏画面缩成 S07 时间轴第一个节点上方的缩略图卡（H_S06_S07_CARD），缩的途中卡里从左擦成 Codex 真实界面（S07 的“录屏”卡）。
import React from 'react';
import { Frame, Sfx, useT } from '../kit/ui';
import { segSec } from '../lib/shell';
import { H_S05_S06_ROW, H_S06_S07_CARD } from '../components/handoff';
import { BrollWindow, RecThumb } from '../components/s04-Placeholder';

const ID = 'S06';

export const S06: React.FC = () => {
  const t = useT();
  const END = segSec(ID);
  const CLOSE = END - 0.55;
  return <Frame brand={false} dark>
    <BrollWindow t={t} video="broll/B02.mp4" volume={0.25} openFrom={H_S05_S06_ROW}
      closeTo={H_S06_S07_CARD} closeAt={CLOSE} closeDur={0.55 - 1 / 60}
      swapTo={(w, h) => <RecThumb box={{ x: 0, y: 0, w, h }} radius={0} />} />
    <Sfx name="whoosh-short" at={0} volume={0.45} />
    <Sfx name="woosh" at={CLOSE} volume={0.4} />
  </Frame>;
};
