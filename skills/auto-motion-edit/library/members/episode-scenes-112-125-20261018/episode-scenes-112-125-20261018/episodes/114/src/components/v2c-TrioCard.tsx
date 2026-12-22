// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// v2c-TrioCard：S19 三个必备文件卡（深色文件形态，右上折角）。S20 开头复用它做变形起点。
// 卡片永远按大尺寸（760×500）排版，外部用 scale 缩放，字随卡一起缩，不重排。
import React from 'react';
import { S, clamp } from '../kit/theme';
import { textBase } from '../kit/ui';

export const CARD_W = 760, CARD_H = 500;
export type TrioItem = { name: string; lines: [string, string]; hl: [string, string] };
export const TRIO: TrioItem[] = [
  { name: 'README.md', lines: ['这是做什么的', '怎么用 + 效果图'], hl: ['做什么', '效果图'] },
  { name: 'LICENSE', lines: ['别人能不能用', '能不能改'], hl: ['能不能用', '能不能改'] },
  { name: '.gitignore', lines: ['密码、密钥', '不要传上去'], hl: ['密码、密钥', '不要'] },
];

const FOLD = 96;
const shape = `polygon(0 0, ${CARD_W - FOLD}px 0, ${CARD_W}px ${FOLD}px, ${CARD_W}px ${CARD_H}px, 0 ${CARD_H}px)`;

function Marked({ text, hl }: { text: string; hl: string }) {
  const k = text.indexOf(hl);
  if (k < 0) return <>{text}</>;
  return <>{text.slice(0, k)}<span style={{ color: S.accentDark }}>{hl}</span>{text.slice(k + hl.length)}</>;
}

/** reveal：两行用途各自出现进度（0..1）；nameOnly：只显示文件名（变形期间） */
export function TrioCard({ item, reveal, x, y, scale, opacity = 1, shadow = 1, children }: {
  item: TrioItem; reveal: [number, number]; x: number; y: number; scale: number; opacity?: number; shadow?: number; children?: React.ReactNode;
}) {
  return <div style={{ position: 'absolute', left: x, top: y, width: CARD_W, height: CARD_H, transformOrigin: '0 0', transform: `scale(${scale})`, opacity,
    filter: `drop-shadow(30px 22px 25px rgba(0,0,0,${0.33 * shadow}))` }}>
    <div style={{ position: 'absolute', inset: 0, background: S.dark, clipPath: shape, borderRadius: 36 }}>
      <div style={{ position: 'absolute', left: CARD_W - FOLD, top: 0, width: FOLD, height: FOLD, background: '#3a3a40', clipPath: 'polygon(0 0, 0 100%, 100% 100%)', borderBottomLeftRadius: 16 }} />
      <div style={{ position: 'absolute', left: 60, top: 56, ...textBase(54, 600, S.mono), color: '#a3a3ab' }}>{item.name}</div>
      {item.lines.map((l, i) => {
        const v = clamp(reveal[i]);
        return <div key={i} style={{ position: 'absolute', left: 60, top: 196 + i * 116, ...textBase(84, 900), color: '#fff', opacity: v,
          transform: `translateY(${(1 - v) * 24}px)`, clipPath: `inset(-20px ${100 * (1 - v)}% -20px 0)` }}>
          <Marked text={l} hl={item.hl[i]} />
        </div>;
      })}
      {children}
    </div>
  </div>;
}
