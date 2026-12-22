// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// VID 成片播放（插入段）：动作来自 108 大播放组件（竖版居中窗）+ S07 的 PlayerBackdrop（同片放大模糊铺底）。主内容播放，不挂角标、无字幕。
// 观众要看懂的变化：美图生成的 15 秒带货视频完整原声播放一遍。
import React from 'react';
import { OffthreadVideo, staticFile } from 'remotion';
import { Frame } from '../kit/ui';
import { PLAYER } from '../components/handoff';
import { PlayerBackdrop, PlayerFrame } from './S07';

export function VID() {
  return <Frame brand={false} background="#111">
    <PlayerBackdrop src="media/promo15.mp4" />
    <PlayerFrame box={PLAYER}>
      <OffthreadVideo src={staticFile('media/promo15-mix.mp4')} volume={1} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </PlayerFrame>
  </Frame>;
}
