// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S04：T12i QuestionBeat（问题大字逐字砸下落定、问号最后回弹弹出；本期适配：容器是 INSERT 末帧的大黑卡收成的胶囊）。
// 首帧 = INSERT 末帧（public/media/insert-last.png 铺满 + 深色角标，与 Insert109 最后一帧一致）→ 0.5s 内大黑卡（INSERT_LAST_CARD）收成大黑胶囊 H_S04_PILL，
// 卡里的海报画面随卡缩小并退成纯黑、卡外人物退掉、角标换浅色版 → “终端到底是什么”逐字砸下（“终端”紫）→ 问号弹出
// → 末 0.33s：胶囊铺满成黑幕（角标换回深色版），交给 S05 的 BrollSlot 从 H_S04_PILL 开窗。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, accentOn, clamp, mix, p, q, springAt } from '../kit/theme';
import { Box, Brand, Frame, Sfx, between, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { H_S04_PILL, INSERT_LAST_CARD } from '../components/handoff';

const ID = 'S04';
const WORDS = Array.from('终端到底是什么');
const HOT = 2;                 // 前两个字“终端”染紫
const FSZ = 150, MARK_W = 0.92;
const overshoot = (t: number, a: number, rise: number, settle: number, amount: number) =>
  p(t, a, a + rise) * (1 + amount) - amount * q(t, a + rise, a + rise + settle);

export const S04: React.FC = () => {
  const t = useT();
  const END = segSec(ID);
  const g = q(t, 0.02, 0.5);
  const FILL = END - 0.34, fill = q(t, FILL, END - 1 / 60);
  const FULL: Box = { x: -40, y: -40, w: 2000, h: 1160 };
  const pill0 = between(INSERT_LAST_CARD, H_S04_PILL, g);
  const pill = between(pill0, FULL, fill);
  const radius = fill > 0 ? mix(H_S04_PILL.h / 2, 0, fill) : mix(2, H_S04_PILL.h / 2, g);

  const SLAM = Math.max(0.5, cue(ID, 1) - 0.25);
  const step = 0.045;
  const MARK = Math.min(SLAM + WORDS.length * step + 0.42, FILL - 0.35);
  const mark = springAt(t, MARK, 0.5);
  const textOut = clamp(fill * 3);

  const lineW = (WORDS.length + MARK_W) * FSZ;
  const LH = FSZ * 1.14;
  const tx = 960 - lineW / 2, ty = H_S04_PILL.y + H_S04_PILL.h / 2 - LH / 2;
  const brandDark = Math.max(1 - clamp(t / 0.3), q(t, FILL, FILL + 0.25));

  return <Frame brand={false}>
    {/* 首帧 = INSERT 末帧整张；卡外的人物部分 0.18s 内退掉 */}
    {t < 0.2 && <Img src={staticFile('media/insert-last.png')} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - clamp(t / 0.18) }} />}
    {/* 大黑卡 → 胶囊 → 黑幕 */}
    <div style={{ position: 'absolute', left: pill.x, top: pill.y, width: pill.w, height: pill.h, borderRadius: radius, background: S.dark, boxShadow: g > 0.05 && fill < 0.3 ? S.capsuleShadow : 'none', overflow: 'hidden', opacity: t < 1 / 60 ? 0 : 1 }}>
      {t < 0.32 && (() => {
        const k = Math.max(pill.w / INSERT_LAST_CARD.w, pill.h / INSERT_LAST_CARD.h);
        const cx = INSERT_LAST_CARD.x + INSERT_LAST_CARD.w / 2, cy = INSERT_LAST_CARD.y + INSERT_LAST_CARD.h / 2;
        return <Img src={staticFile('media/insert-last.png')} style={{ position: 'absolute', left: pill.w / 2 - cx * k, top: pill.h / 2 - cy * k, width: 1920 * k, height: 1080 * k, maxWidth: 'none', opacity: 1 - p(t, 0, 0.3) }} />;
      })()}
    </div>

    {/* 问题大字：逐字从上方砸进槽位，问号最后回弹 */}
    {t >= SLAM && <div style={{ position: 'absolute', left: tx, top: ty, width: lineW + FSZ * 0.4, height: LH + FSZ * 0.14, overflow: 'hidden', opacity: 1 - textOut }}>
      <div style={{ display: 'flex', alignItems: 'flex-start' }}>
        {WORDS.map((ch, i) => {
          const a = SLAM + i * step;
          const d = overshoot(t, a, 0.24, 0.16, 0.07);
          return <span key={i} style={{ ...textBase(FSZ, 400, S.display), lineHeight: 1.14, display: 'inline-block', color: i < HOT ? accentOn(true) : '#fff',
            opacity: t >= a ? 1 : 0, transform: `translateY(${(1 - d) * -LH * 0.85}px) scale(${mix(1.18, 1, clamp(d))})`, transformOrigin: '50% 100%' }}>{ch}</span>;
        })}
        <span style={{ ...textBase(FSZ, 400, S.display), lineHeight: 1.14, display: 'inline-block', width: MARK_W * FSZ, textAlign: 'center', color: accentOn(true),
          opacity: clamp((t - MARK) / 0.08), transform: `translateY(${(1 - mark) * FSZ * 0.22}px) scale(${Math.max(0, mark)}) rotate(${(1 - mark) * -28}deg)`, transformOrigin: '50% 78%' }}>？</span>
      </div>
    </div>}

    <div style={{ position: 'absolute', inset: 0, zIndex: 950, opacity: brandDark }}><Brand dark /></div>
    <div style={{ position: 'absolute', inset: 0, zIndex: 950, opacity: 1 - brandDark }}><Brand /></div>

    <Sfx name="woosh" at={0.02} volume={0.4} />
    <Sfx name="whoosh-short" at={SLAM} volume={0.35} />
    <Sfx name="pop" at={MARK} volume={0.45} />
  </Frame>;
};
