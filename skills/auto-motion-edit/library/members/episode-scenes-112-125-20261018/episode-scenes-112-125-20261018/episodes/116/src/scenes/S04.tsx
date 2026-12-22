// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S04：人物动画 B-roll（broll/B01.mp4，全屏正常速度从 0 秒播，cover 铺满，原声 0.25，浅色角标），s04-Placeholder 的 BrollWindow。
// 首帧 = S03 末帧的黑幕：中央按时间胶囊形状（TIME_CAPSULE）开圆角窗，0.5s 扩到全屏露出人物动画。
// 末 0.4s：全屏画面收成居中圆角卡 H_S04_S05_CARD（720×405），交给 S05 当模型选择器外壳。
import React from 'react';
import { Frame, Sfx, useT } from '../kit/ui';
import { segSec } from '../lib/shell';
import { H_S04_S05_CARD, TIME_CAPSULE } from '../components/handoff';
import { BrollWindow } from '../components/s04-Placeholder';

const ID = 'S04';

export const S04: React.FC = () => {
  const t = useT();
  const END = segSec(ID);
  const CLOSE = END - 0.4;
  return <Frame brand={false} dark>
    <BrollWindow t={t} video="broll/B01.mp4" volume={0.25} openFrom={TIME_CAPSULE}
      closeTo={H_S04_S05_CARD} closeAt={CLOSE} closeDur={0.4 - 1 / 60} />
    <Sfx name="whoosh-short" at={0} volume={0.45} />
    <Sfx name="woosh" at={CLOSE} volume={0.4} />
  </Frame>;
};
