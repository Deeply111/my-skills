// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// s08-FileRow：跨组交接 S08 末 / S09 首的 FILE_ROW 白卡的标准画法（S09 想严格对上首帧时直接 import 这个组件）。
// 白卡 FILE_ROW（560,300,800×84）、圆角 24、软阴影 S.shadow；左侧文件图标（T17c 同款，墨色，42px，距左 34）；
// 等宽字 Source Code Pro 600、36px、墨色 “scripts/references.py”，图标右侧 20px 起，垂直居中。
import React from 'react';
import { S } from '../kit/theme';
import { Box, textBase } from '../kit/ui';
import { FileIcon } from './v2c-kit';
import { FILE_ROW, FILE_ROW_TEXT } from './handoff';

export const FILE_ROW_FS = 36, FILE_ROW_ICON = 42, FILE_ROW_PAD = 34, FILE_ROW_GAP = 20;   // 与 S09 首帧一致（主会话 10-13 对齐）

export function FileRowCard({ box = FILE_ROW, text = FILE_ROW_TEXT, style, children }: { box?: Box; text?: React.ReactNode; style?: React.CSSProperties; children?: React.ReactNode }) {
  return <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: S.radius, background: '#fff', boxShadow: S.shadow, overflow: 'hidden', ...style }}>
    <div style={{ position: 'absolute', left: FILE_ROW_PAD, top: 0, height: box.h, display: 'flex', alignItems: 'center', gap: FILE_ROW_GAP }}>
      <FileIcon folder={false} size={FILE_ROW_ICON} color={S.ink} />
      <span style={{ ...textBase(FILE_ROW_FS, 600, S.mono), color: S.ink, lineHeight: 1 }}>{text}</span>
    </div>
    {children}
  </div>;
}
