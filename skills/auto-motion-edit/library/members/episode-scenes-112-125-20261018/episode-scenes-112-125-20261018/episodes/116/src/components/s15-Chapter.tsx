// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// s15-Chapter：章节黑胶囊（CHAPTER_PILL 位置；S15 末 / S16 首、S16 末 / S17 首共用同一画法）。
// 文字：锐字真言白字，字号 CHAPTER_TEXT_SIZE（handoff.ts，与 S08、S12/S13 同画法：整句锐字真言）。
// reveal：0→1 文字从左往右擦出（clipPath，带 24px 位移）；hide：0→1 文字往回收（胶囊要变形成别的东西之前先清掉字）。
import React from 'react';
import { S, clamp } from '../kit/theme';
import { Box, Pill, textBase } from '../kit/ui';
import { CHAPTER_PILL, CHAPTER_TEXT_SIZE } from './handoff';

export function DisplayRuns({ text, size, color }: { text: string; size: number; color: string }) {
  const runs = text.match(/[\u0000-ÿ]+|[^\u0000-ÿ]+/g) ?? [text];
  return <span style={{ ...textBase(size, 400, S.display), color }}>
    {runs.map((r, i) => <React.Fragment key={i}>{r}</React.Fragment>)}
  </span>;
}

export function ChapterPill({ text, box = CHAPTER_PILL, reveal = 1, hide = 0, radius, z = 400 }: {
  text: string; box?: Box; reveal?: number; hide?: number; radius?: number; z?: number;
}) {
  const r = clamp(reveal) * (1 - clamp(hide));
  return <Pill box={box} style={{ zIndex: z, borderRadius: radius ?? Math.min(box.w, box.h) / 2 }}>
    {r > 0 && <div style={{ clipPath: `inset(-20% ${100 * (1 - r)}% -20% 0)`, transform: `translateX(${(1 - r) * 24}px)` }}>
      <DisplayRuns text={text} size={CHAPTER_TEXT_SIZE} color="#fff" />
    </div>}
  </Pill>;
}
