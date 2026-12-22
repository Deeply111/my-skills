// FredTalk 2.5 distribution: fred-chapter-transitions-wave2-20261014
// T23c 通知弹出（快过渡 3s）：一条白色通知卡从顶部落下，只写本章标签和章节名；停一下后，同一张卡原地撑大成画面中央的大卡，章节名换成大字。
// 观众要看懂的变化：一条通知从顶部滑入 → 同一张卡展开成整屏本章标题。
// 动作来源：系统通知落下 + 对象连续放大（motion-craft 第 4 节：同一个 div 改尺寸，文字字号用同一进度）。和 T20m（胶囊撑成播放窗）不同：这里是信息卡展开成章节页，内容不换。
// 版式：无头像，卡片宽度按文字算（标签与标题同一左边界，文字块在卡内水平居中），小卡、大卡都不留大块空白。
import React from 'react';
import { S, cueAt, mix, p, q, textWidth } from '../kit/theme';
import { Box, Frame, Handoff, HandoffProps, Sfx, Surface, between, textBase, useT } from '../kit/ui';
import { partLabel } from './_shared';

export type NotifyProps = HandoffProps & {
  index: number;
  label: string;        // 留空用「第N部分」
  title: string;
  cues?: number[];      // [0]=通知落下，[1]=展开
};

export const notifyDefaults: NotifyProps = {
  index: 2,
  label: '',
  title: 'PDF 一键翻译',
};

const PAD0 = 44, PAD1 = 110;
const blockW = (label: string, labSize: number, ls: number, title: string, tSize: number) =>
  Math.max(textWidth(label, labSize) + ls * label.length, textWidth(title, tSize));

export function Notify(props: Partial<NotifyProps>) {
  const c = { ...notifyDefaults, ...props };
  const t = useT();
  const label = partLabel(c.index, c.label);
  const dropAt = cueAt(c.cues, 0, 0.06);
  const growAt = cueAt(c.cues, 1, dropAt + 0.95);

  // 卡宽按文字算：小卡最宽 900，大卡最宽 1680；文字块居中
  const title0 = Math.min(48, (900 - PAD0 * 2) / textWidth(c.title, 1));
  const title1 = Math.min(150, (1680 - PAD1 * 2) / textWidth(c.title, 1));
  const w0 = Math.max(480, blockW(label, 30, 1, c.title, title0) + PAD0 * 2);
  const w1 = Math.max(1000, blockW(label, 60, 4, c.title, title1) + PAD1 * 2);
  const small: Box = { x: 960 - w0 / 2, y: 56, w: w0, h: 132 };
  const big: Box = { x: 960 - w1 / 2, y: 540 - 210, w: w1, h: 420 };

  const drop = p(t, dropAt, dropAt + 0.45);
  const grow = q(t, growAt, growAt + 0.65);
  const box = between({ ...small, y: mix(-190, small.y, drop) }, big, grow);
  const labSize = mix(30, 60, grow), tSize = mix(title0, title1, grow);

  return <Frame>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      <Surface box={box} radius={mix(30, S.radius * 1.5, grow)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', whiteSpace: 'nowrap' }}>
          <div style={{ ...textBase(labSize, 600), color: S.accent, letterSpacing: mix(1, 4, grow) }}>{label}</div>
          <div style={{ ...textBase(tSize, 400, S.display), lineHeight: 1.12, color: S.ink, marginTop: mix(4, 18, grow) }}>{c.title}</div>
        </div>
      </Surface>
    </Handoff>
    <Sfx name="message" at={dropAt} />
    <Sfx name="woosh" at={growAt} />
  </Frame>;
}
