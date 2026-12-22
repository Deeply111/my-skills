// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S05：T09i PickRow 的“选中一行原位提起、其余退灰”动作（本期适配：不是截图列表，是模型选择器的三行）+ kit 光标点击。
// 首帧 = S04 末帧的居中圆角卡（H_S04_S05_CARD，卡里是 B01 人物动画）：画面向上滑出，卡长高成模型选择器，
//   “Sonnet 5.5 / Opus 5.5 / Haiku 5.5”三行依次落下 → 光标点到 Opus 5.5（click + 点击环），该行变黑底白字抬起，其余两行退灰
// → 末 0.42s：选中的黑行放大铺满成黑幕（交给 S06 开窗）。
import React from 'react';
import { OffthreadVideo, staticFile } from 'remotion';
import { S, accentOn, clamp, mix, p, q } from '../kit/theme';
import { Box, Brand, ClickRing, Cursor, Frame, Sfx, between, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { H_S04_S05_CARD, H_S05_S06_ROW } from '../components/handoff';
import { Check } from '../components/v2c-kit';
import { cursorAt } from '../components/v2b-kit';

const ID = 'S05';
const LIST: Box = { x: 600, y: 230, w: 720, h: 480 };
const HEAD_H = 100, ROW_H = 112;
const MODELS = ['Sonnet 5.5', 'Opus 5.5', 'Haiku 5.5'];
const PICK = 1;
const rowBox = (i: number): Box => ({ x: LIST.x + 24, y: LIST.y + HEAD_H + i * ROW_H + 2, w: LIST.w - 48, h: ROW_H - 4 });

export const S05: React.FC = () => {
  const t = useT();
  const END = segSec(ID);
  const CLICK = cue(ID, 0) + 1.25;             // “Opus 5.5”
  const EXP = END - 0.42;

  const shell = q(t, 0, 0.4);
  const card = between(H_S04_S05_CARD, LIST, shell);
  const imgOut = q(t, 0, 0.3);
  const pick = p(t, CLICK, CLICK + 0.22);
  const exp = q(t, EXP, END - 1 / 60);

  const cur = cursorAt(t, [{ t: 0, x: 1560, y: 930 }, { t: CLICK - 0.04, x: 1150, y: 488, dur: 0.6 }]);
  const press = clamp(1 - Math.abs(t - CLICK) / 0.1);
  const curOp = clamp((t - 0.5) / 0.15) * (1 - clamp((t - EXP) / 0.12));

  const pr = rowBox(PICK);
  const full: Box = { x: -160, y: -160, w: 2240, h: 1400 };   // 返修：放大到画外，圆角一直保持（落在画外），不突变成直角块
  const sel = between(pr, full, exp);

  return <Frame brand={false}>
    {/* 选择器外壳（同一张卡） */}
    <div style={{ position: 'absolute', left: card.x, top: card.y, width: card.w, height: card.h, borderRadius: S.radius, background: '#fff', boxShadow: S.shadow, overflow: 'hidden' }}>
      {/* S04 收成的卡里是 B01 人物动画：接着 S04 末尾的时间继续播（静音），向上滑出 */}
      {imgOut < 1 && <OffthreadVideo muted src={staticFile('broll/B01.mp4')} startFrom={Math.round(segSec('S04') * 60) - 1} style={{ position: 'absolute', left: 0, top: -imgOut * 420, width: H_S04_S05_CARD.w, height: H_S04_S05_CARD.h, objectFit: 'cover' }} />}
      {/* 表头：像下拉选择器 */}
      <div style={{ position: 'absolute', left: 40, right: 40, top: 0, height: HEAD_H, display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: p(t, 0.12, 0.4) }}>
        <span style={{ ...textBase(36, 500), color: S.muted }}>选择模型</span>
        <svg width={30} height={20} viewBox="0 0 30 20"><path d="M4 5 L15 15 L26 5" stroke={S.muted} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <div style={{ position: 'absolute', left: 24, right: 24, top: HEAD_H - 2, height: 2, background: '#eeeef0', opacity: p(t, 0.12, 0.4) }} />
    </div>
    {/* 三行：依次落下；选中行变黑抬起，其余退灰 */}
    {MODELS.map((m, i) => {
      const a = 0.18 + i * 0.09;
      const e = p(t, a, a + 0.35);
      const b = rowBox(i);
      const isP = i === PICK;
      if (isP && t >= EXP) return null;
      return <div key={m} style={{
        position: 'absolute', left: b.x, top: b.y - (isP ? 4 * pick : 0), width: b.w, height: b.h, borderRadius: 18,
        background: isP && pick > 0 ? `rgba(25,25,28,${pick})` : 'transparent', boxShadow: isP && pick > 0 ? S.capsuleShadow : 'none',
        display: 'flex', alignItems: 'center', paddingLeft: 40, boxSizing: 'border-box', opacity: e * (isP ? 1 : mix(1, 0.32, pick)),
        transform: `translateY(${(1 - e) * -24}px)`, zIndex: isP ? 5 : 1,
      }}>
        <span style={{ ...textBase(56, 900), color: isP && pick > 0.5 ? '#fff' : S.ink, lineHeight: 1 }}>{m}</span>
        {isP && pick > 0 && <div style={{ position: 'absolute', right: 34, top: (b.h - 52) / 2, opacity: pick }}><Check size={52} color={accentOn(true)} draw={pick} /></div>}
      </div>;
    })}
    {/* 选中的黑行：放大铺满成黑幕 */}
    {t >= EXP && <div style={{ position: 'absolute', left: sel.x, top: sel.y - 4 * (1 - exp), width: sel.w, height: sel.h, borderRadius: mix(18, 160, exp), background: S.dark, zIndex: 10, overflow: 'hidden', boxShadow: S.capsuleShadow }}>
      <div style={{ position: 'absolute', left: 40, top: (sel.h - pr.h) / 2, height: pr.h, display: 'flex', alignItems: 'center', opacity: 1 - clamp(exp * 1.6), transform: `scale(${mix(1, 1.6, exp)})`, transformOrigin: '0 50%' }}>
        <span style={{ ...textBase(56, 900), color: '#fff', lineHeight: 1 }}>{MODELS[PICK]}</span>
      </div>
    </div>}
    <ClickRing x={1150 + 6} y={488 + 4} t={t} at={CLICK} />
    {curOp > 0 && <Cursor x={cur.x} y={cur.y} press={press} style={{ opacity: curOp }} />}

    {/* 角标：白底浅色版；黑行铺满成黑幕时换深色背景版（与 S06 一致） */}
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - exp, zIndex: 100 }}><Brand /></div>
    <div style={{ position: 'absolute', inset: 0, opacity: exp, zIndex: 100 }}><Brand dark /></div>

    <Sfx name="slide" at={0} volume={0.35} />
    <Sfx name="click" at={CLICK} volume={0.5} />
    <Sfx name="woosh" at={EXP} volume={0.45} />
  </Frame>;
};
