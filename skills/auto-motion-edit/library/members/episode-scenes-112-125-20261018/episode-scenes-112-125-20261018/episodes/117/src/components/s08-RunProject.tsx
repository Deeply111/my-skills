// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S08 末态 / S09 首态：项目在终端里跑起来——终端（TermWindow）+ 弹出的程序窗口（FredTalk 视觉库真实截图）。
// 两段 import 同一个绘制件，保证接缝像素一致。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { Box, MacWindow } from '../kit/ui';
import { TermWindow } from './shared';
import { RLine, TermLines } from './s08-bkit';

export const S08_TERM: Box = { x: 110, y: 180, w: 1180, h: 560 };
export const S08_PROG: Box = { x: 1080, y: 400, w: 740, h: 440 };
/** 两者合起来的范围（S09 开头整组收回卡 2 用） */
export const S08_GROUP: Box = { x: 110, y: 180, w: 1710, h: 660 };

export const S08_LINES: RLine[] = [
  { kind: 'cmd', text: 'cd Downloads/FredTalk-main/apps/library' },
  { kind: 'cmd', text: 'npm install' },
  { kind: 'cmd', text: 'npm run build' },
  { kind: 'dim', text: '> node build.mjs' },
  { kind: 'ok', text: 'Built FredTalk Design System: dist' },
  { kind: 'cmd', text: 'open dist/index.html' },
  { kind: 'cmd', text: '' },
];

export function ProgramWindow({ box, style }: { box: Box; style?: React.CSSProperties }) {
  return <MacWindow box={box} light bar={52} radius={22} title="FredTalk 视觉库" style={style}>
    <Img src={staticFile('media/s08-fredtalk-library.png')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'left top', display: 'block' }} />
  </MacWindow>;
}

/** 终端 + 程序窗口的完整末态 */
export function RunProjectEnd({ t, caret = true }: { t: number; caret?: boolean }) {
  return <>
    <TermWindow box={S08_TERM} lines={[]} t={t}><TermLines lines={S08_LINES} t={t} caret={caret} /></TermWindow>
    <ProgramWindow box={S08_PROG} />
  </>;
}
