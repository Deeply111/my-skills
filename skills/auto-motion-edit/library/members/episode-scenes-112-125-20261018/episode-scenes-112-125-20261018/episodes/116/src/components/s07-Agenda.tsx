// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// s07-Agenda：S07 末四颗议程黑胶囊（编号 1–4 + FOUR 短名），S08 首帧原样接过来；章节胶囊文字的画法（CHAPTER_PILL 里“第一件 · 优化整体 Skill”）。
import React from 'react';
import { S, accentOn, mix } from '../kit/theme';
import { Box, textBase } from '../kit/ui';
import { CHAPTER_TEXT_SIZE, FOUR } from './handoff';
import { Mixed } from './s02-Home';

export const AGENDA_FS = 34;
const NUM = 56;

/** 一颗议程胶囊。lit：0=暗（字半透明）→ 1=亮；contentOpacity 给变形时淡出旧字用 */
export function AgendaPill({ box, i, lit = 0, contentOpacity = 1, style }: { box: Box; i: number; lit?: number; contentOpacity?: number; style?: React.CSSProperties }) {
  const ink = `rgba(255,255,255,${mix(0.55, 1, lit)})`;   // 返修：暗态白字约 55%，保证能读
  return <div style={{
    position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: Math.min(box.w, box.h) / 2, background: S.dark, boxShadow: S.capsuleShadow,
    display: 'flex', alignItems: 'center', justifyContent: 'center', ...style,
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: contentOpacity }}>
      <div style={{ width: NUM, height: NUM, borderRadius: NUM / 2, background: `rgba(255,255,255,${mix(0.18, 1, lit)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ ...textBase(32, 900), color: lit > 0.5 ? S.ink : ink, lineHeight: 1 }}>{i + 1}</span>
      </div>
      <Mixed text={FOUR[i]} size={AGENDA_FS} color={ink} />
    </div>
  </div>;
}

/** 章节胶囊里的字：“第一件 · 优化整体 Skill”，序号染紫（深底紫） */
export function ChapterText({ ord, name, size = CHAPTER_TEXT_SIZE }: { ord: string; name: string; size?: number }) {
  return <div style={{ display: 'flex', alignItems: 'center' }}>
    <Mixed text={ord} size={size} color={accentOn(true)} />
    <Mixed text={' · '} size={size} color="#fff" />
    <Mixed text={name} size={size} color="#fff" />
  </div>;
}
