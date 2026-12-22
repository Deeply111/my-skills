// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S09/S10 共用：五个检索词 + 各自真实检索到的第一名（qc/real-queries.txt）。
// S09 末态 = S10 首态，两段都用这里的 HitPill / HitCard 画，几何取 handoff.ts 的 HIT_*。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, textWidth } from '../kit/theme';
import { Box, Pill, Surface, abs, textBase } from '../kit/ui';
import { HIT_CARDS, HIT_PILL_H, HIT_PILL_TOP, HIT_THUMB_H, HIT_W } from './handoff';

export type Hit = { word: string; id: string; name: string; thumb: string; batch: string; line: string };

/** 真实检索结果（2026-10-13 运行 references.py --query 的第一名；名字按组件原名缩短，编号不改） */
export const HITS: Hit[] = [
  { word: '数据', id: 'T15e', name: '折线走势', thumb: 'thumbs/new/fred-wave3-40__T15e-TrendLine.jpg', batch: '第三轮', line: '数据 matched 22' },
  { word: '价格', id: 'T14c', name: '价格落定', thumb: 'thumbs/new/fred-native-16__T14c-PriceLand.jpg', batch: '第一轮', line: '价格 matched 22' },
  { word: '要点', id: 'T02e', name: '三项汇聚', thumb: 'thumbs/new/fred-wave2-42__T02e-ThreeMerge.jpg', batch: '第二轮', line: '要点 matched 58' },
  { word: '代码', id: 'T04e', name: '拆开看里面', thumb: 'thumbs/new/fred-wave3-40__T04e-PackOpen.jpg', batch: '第三轮', line: '代码 matched 34' },
  { word: '终端', id: 'T09j', name: '验证码交接', thumb: 'thumbs/new/fred-wave3-40__T09j-DeviceCode.jpg', batch: '第三轮', line: '终端 matched 23' },
];

/** “数据”一词的真实前五名（终端里打印的那几行；S10“现在”也用这组） */
export const DATA_TOP5 = [
  { id: 'T15e', name: '折线走势' },
  { id: 'L81-B062', name: '人物与AI柱状图数值对照' },
  { id: 'T15b', name: '表格行聚焦' },
  { id: 'T15f', name: '占比环' },
  { id: 'T14e', name: '三个关键数字' },
];

export const PILL_FS = 38;
export const hitPillBox = (i: number): Box => {
  const w = textWidth(HITS[i].word, PILL_FS) + 76;
  const c = HIT_CARDS[i];
  return { x: c.x + c.w / 2 - w / 2, y: HIT_PILL_TOP, w, h: HIT_PILL_H };
};

/** 等宽字里夹中文时，中文段换回 MiSans（Source Code Pro 没有中文字形） */
export function MonoText({ text, size, color, weight = 600 }: { text: string; size: number; color?: string; weight?: number }) {
  const parts = text.split(/([　-鿿＀-￯]+)/);
  return <span style={{ fontFamily: S.mono, fontWeight: weight, fontSize: size, color, whiteSpace: 'pre', fontSynthesis: 'none', lineHeight: 1 }}>
    {parts.map((s, k) => (k % 2 === 1
      ? <span key={k} style={{ fontFamily: S.body, fontWeight: 600 }}>{s}</span>
      : <React.Fragment key={k}>{s}</React.Fragment>))}
  </span>;
}

export function HitPill({ i, box, style }: { i: number; box?: Box; style?: React.CSSProperties }) {
  const b = box ?? hitPillBox(i);
  return <Pill box={b} style={style}>
    <span style={{ ...textBase(PILL_FS * (b.h / HIT_PILL_H), 400, S.display), color: '#fff' }}>{HITS[i].word}</span>
  </Pill>;
}

/** 缩略图卡：白卡里上面 16:9 缩略图，下面一行“编号 名字”。box 可变（S10 变形成名次行时用 between）。 */
export function HitCard({ i, box, labelOpacity = 1, style }: { i: number; box?: Box; labelOpacity?: number; style?: React.CSSProperties }) {
  const b = box ?? HIT_CARDS[i];
  const k = b.w / HIT_W;
  const h = HITS[i];
  const th = HIT_THUMB_H * k;
  return <Surface box={b} radius={18 * Math.min(1, k)} style={style}>
    <Img src={staticFile(h.thumb)} style={{ ...abs({ x: 0, y: 0, w: b.w, h: th }), objectFit: 'cover' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: th, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 * k, opacity: labelOpacity }}>
      <MonoText text={h.id} size={30 * k} color={S.ink} />
      <span style={{ ...textBase(30 * k, 900), color: S.ink }}>{h.name}</span>
    </div>
  </Surface>;
}
