// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// s01-ClaudeMark：Claude 星芒标——官方 logo，Fred 提供（public/media/claude-mark.png，554×554 透明底）。
// grow 0→1：星芒从中心按圆形向外放射露出（clipPath 圆半径随 grow 长大），配合外层旋转做发布会式揭示。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { clamp } from '../kit/theme';

export const CLAUDE_ORANGE = '#D97757';

export function ClaudeMark({ size, grow = 1, style }: { size: number; grow?: number; style?: React.CSSProperties }) {
  const g = clamp(grow);
  return <Img src={staticFile('media/claude-mark.png')} style={{
    display: 'block', width: size, height: size, clipPath: `circle(${Math.max(0.1, g * 72)}% at 50% 50%)`, ...style,
  }} />;
}
