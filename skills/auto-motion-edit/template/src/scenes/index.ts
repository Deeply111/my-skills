// 段 id → 场景组件。每写一段就在这里登记；没写的段先用 Placeholder。
import React from 'react';
import Placeholder from './Placeholder';
export const SCENES: Record<string, React.FC> = new Proxy({} as Record<string, React.FC>, { get: (o, k: string) => o[k] ?? Placeholder });
// 例：import S01 from './S01'; Object.assign(SCENES, { S01 });
