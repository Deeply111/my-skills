// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S05：BrollSlot（shared.tsx；开窗/收卡沿 116 s04 BrollWindow）——Fred 人物动画 B02 占位，视频生成后放进槽里。
// 首帧 = S04 末帧黑幕：从 H_S04_PILL（问题胶囊的形状）开圆角窗，0.5s 扩到全屏；全程深色背景版角标。
// 后期叠字（按口播）：“终端 = 跟电脑发消息的聊天框”（cue1）、“命令 = 你发过去的这一行字”（cue8）。
// 末 0.45s：全屏收成卡 H_S05_MAC，收卡途中卡里换成 Mac 桌面（s06-Mac），角标换回浅色版——S06 首帧是同一张卡。
import React from 'react';
import { Frame, Sfx, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BrollSlot } from '../components/shared';
import { H_S04_PILL, H_S05_MAC } from '../components/handoff';
import { DesktopIn } from '../components/s06-Mac';

const ID = 'S05';
const BEATS = [
  'Fred 坐在电脑前，握着鼠标点图标、点按钮',
  '放下鼠标，手换到键盘上',
  '打一行字，像发消息一样，蓝色气泡发出去',
  '按下回车',
  '电脑里的小机器把三张卡收进文件夹',
  '电脑回一条绿色的文字回复',
  'Fred 拿起办好的文件夹，点头',
];

export const S05: React.FC = () => {
  const t = useT();
  const END = segSec(ID);
  const CLOSE = END - 0.45;
  return <Frame brand={false} dark>
    <BrollSlot t={t} id="B02" beats={BEATS} openFrom={H_S04_PILL} closeTo={H_S05_MAC} closeAt={CLOSE} closeDur={0.45 - 1 / 60}
      overlays={[
        { at: cue(ID, 1), end: cue(ID, 4), text: '终端 = 跟电脑发消息的聊天框' },
        { at: cue(ID, 8), end: CLOSE, text: '命令 = 你发过去的这一行字' },
      ]}
      swapTo={(w, h) => <DesktopIn w={w} h={h} />} />
    <Sfx name="whoosh-short" at={0} volume={0.45} />
    <Sfx name="pop" at={cue(ID, 1)} volume={0.4} />
    <Sfx name="pop" at={cue(ID, 8)} volume={0.4} />
    <Sfx name="woosh" at={CLOSE} volume={0.4} />
  </Frame>;
};
