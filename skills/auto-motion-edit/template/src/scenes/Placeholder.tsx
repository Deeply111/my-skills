// 还没写的段：白底 + 段号，方便先渲整片看节奏。
import React from 'react';
import { S } from '../kit/theme';
import { Frame, textBase } from '../kit/ui';
export default function Placeholder() {
  return <Frame><div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...textBase(80, 400, S.display), color: S.faint }}>待写</div></Frame>;
}
