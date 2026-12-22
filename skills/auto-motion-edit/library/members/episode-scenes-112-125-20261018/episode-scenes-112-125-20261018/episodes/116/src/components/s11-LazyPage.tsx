// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S11/S12 共用：“偷懒写大字”的那一页 + T01h CautionTag 的“注意”方章盖下、黑胶囊向右长出澄清句（本期适配：去掉 Frame/Handoff/音效，状态由外面传进来）。
// S11 末态 = S12 首态：两段都用 LazyPage 画，几何取 handoff.ts 的 LAZY_PAGE。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, accentOn, clamp, mix } from '../kit/theme';
import { Surface, textBase } from '../kit/ui';
import { LAZY_PAGE } from './handoff';

export const LAZY_TEXT = '优化了 Skill';
export const CAUTION_TEXT = '不能偷懒写大字页';
export const CAUTION_HL = '不能';

// T01h 终态几何：方章压住胶囊左端
const FS = 70;
const PILL_H = 130, ST = 146, OV = ST * 0.32;
const PILL_W = FS * 8 + 110 + OV;
const GROUP_W = ST - OV + PILL_W;
const LEFT = 960 - GROUP_W / 2;
const CY = LAZY_PAGE.y + LAZY_PAGE.h - 10;      // 压在页底边上
const PILL_X = LEFT + ST - OV;

/** shown：已打出的大字；codex：左上 Codex 小签 0–1；slam：方章 springAt 值（0 未出现）；ext：胶囊长出 0–1 */
export function LazyPage({ shown, codex, slam, ext, cursor = false }: { shown: string; codex: number; slam: number; ext: number; cursor?: boolean }) {
  const P = LAZY_PAGE;
  const hlEnd = CAUTION_TEXT.indexOf(CAUTION_HL) + CAUTION_HL.length;
  return <>
    <Surface box={P} shadow="0 30px 60px 0 rgba(0,0,0,0.18)">
      {codex > 0 && <div style={{ position: 'absolute', left: 34, top: 28, display: 'flex', alignItems: 'center', gap: 12, opacity: clamp(codex), transform: `translateY(${(1 - clamp(codex)) * -14}px)` }}>
        <Img src={staticFile('media/x6-logo-codex.png')} style={{ width: 52, height: 52, objectFit: 'contain' }} />
        <span style={{ ...textBase(32, 600), color: S.muted }}>以前 Codex 交的画面</span>
      </div>}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ ...textBase(140, 900), color: S.ink }}>{shown}</span>
        {cursor && <span style={{ display: 'inline-block', width: 8, height: 150, background: S.ink, marginLeft: 8 }} />}
      </div>
    </Surface>
    {ext > 0 && <div style={{ position: 'absolute', left: PILL_X, top: CY - PILL_H / 2, width: PILL_W, height: PILL_H, borderRadius: PILL_H / 2, background: S.dark, boxShadow: S.capsuleShadow,
      clipPath: `inset(-40px ${100 * (1 - clamp(ext))}% -40px 0 round ${PILL_H / 2}px)`, display: 'flex', alignItems: 'center', paddingLeft: OV + 40 }}>
      <span style={{ ...textBase(FS, 900), color: '#fff' }}>
        <span style={{ color: accentOn(true) }}>{CAUTION_HL}</span>{CAUTION_TEXT.slice(hlEnd)}
      </span>
    </div>}
    {slam > 0 && <div style={{
      position: 'absolute', left: LEFT, top: CY - ST / 2, width: ST, height: ST, borderRadius: 26, background: '#fff', border: `9px solid ${S.dark}`, boxSizing: 'border-box',
      boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2,
      transform: `rotate(${mix(-24, -8, slam)}deg) scale(${mix(1.8, 1, slam)})`, opacity: clamp(slam * 8),
    }}>
      <span style={{ ...textBase(50, 400, S.display), color: S.dark, lineHeight: 1 }}>注意</span>
    </div>}
  </>;
}
