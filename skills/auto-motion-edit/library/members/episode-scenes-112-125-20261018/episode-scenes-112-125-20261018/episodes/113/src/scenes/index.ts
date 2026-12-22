// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 21 段 + 109 过渡的注册表。A 组 S01–S05（主会话）、B 组 S06–S13（分身 B）、C 组 S14–S21（分身 C）。
import React from 'react';
import { Insert109 } from '../lib/shell';
import { S01, S02, S03, S04, S05 } from './GroupA';
import { S06, S07, S08, S09, S10, S11, S12, S13 } from './GroupB';
import { S14, S15, S16, S17, S18, S19, S20, S21 } from './GroupC';
export const SCENES: Record<string, React.FC> = { S01, S02, S03, S04, S05, INSERT: Insert109, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21 };
