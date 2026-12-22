// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S01：kit Pill + springAt 砸下落定（只借 T12i“大字砸下、过冲回正”的节奏）+ 发布会式 logo 揭示（s01-ClaudeMark：Claude 官方星芒标，Fred 提供）。
// 观众要看懂的变化：三个“一定”一个比一个重地砸下 → 三颗胶囊收向中心，在收拢点上 Claude 星芒旋转放射出来（带一圈光晕扩散），
//   旁边 “Claude Code” 字标逐字揭开 → 模型名 “Opus 5.5” 大黑胶囊从 logo 下方落定（5.5 紫字）
//   → “太强了”：胶囊下方弹出“太强了”，大胶囊鼓一下 → 末 0.6s logo 行和“太强了”收进大胶囊，大胶囊压扁成一条黑线（交给 S02 仓库卡）。
// 首帧就在砸（第 0 帧第一个“一定”已在落下途中），0.4 秒内落定。
import React from 'react';
import { S, accentOn, clamp, mix, p, q, springAt, textWidth } from '../kit/theme';
import { Frame, Sfx, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { H_S01_S02_LINE, OPUS_PILL } from '../components/handoff';
import { CLAUDE_ORANGE, ClaudeMark } from '../components/s01-ClaudeMark';

const ID = 'S01';

const YD_FS = 104, YD_H = 150;
const YD_W = textWidth('一定', YD_FS) + 120;
const TQ_FS = 92, TQ_H = 136;
const TQ_W = textWidth('太强了', TQ_FS) + 130;
// logo 行：星芒 + “Claude Code” 字标（MiSans Heavy），整行居中，在大胶囊上方
const LOGO = 150, WORD_FS = 100, WORD = 'Claude Code';
const WORD_W = WORD.length * WORD_FS * 0.6;
const ROW_W = LOGO + 34 + WORD_W;
const ROW_CY = OPUS_PILL.y - 110;
const LOGO_CX = 960 - ROW_W / 2 + LOGO / 2;

const slam = (t: number, at: number, dur = 0.5) => {
  const s = springAt(t, at, dur);
  return { scale: mix(1.75, 1, s), vis: clamp((t - at) / 0.06), s };
};
const shake = (t: number, at: number, amp: number) => {
  const d = t - at;
  if (d < 0.12 || d > 0.6) return 0;
  return amp * Math.exp(-(d - 0.12) * 9) * Math.sin((d - 0.12) * 70);
};

export const S01: React.FC = () => {
  const t = useT();
  const END = segSec(ID);
  const c1 = cue(ID, 1);
  const YD = [-0.06, 0.3, 0.64];
  const PULL = 0.98;                 // 三颗“一定”收向中心
  const LOGO_AT = 1.12;              // 星芒放射
  const WORD_A = 1.3, WORD_B = 1.78; // 字标逐字揭开
  const OPUS = 1.7;                  // “Opus 5.5”从 logo 下方落定
  const STRONG = c1 + 1.12;
  const GATHER = END - 0.62;
  const FLAT = END - 0.3;

  const cx = 960, cy = OPUS_PILL.y + OPUS_PILL.h / 2;
  const pull = q(t, PULL, PULL + 0.26);
  const gather = q(t, GATHER, GATHER + 0.3);
  const flat = q(t, FLAT, END - 1 / 60);   // 末帧完全压成 8px 线（= S02 首帧）

  const logoIn = springAt(t, LOGO_AT, 0.7);
  const grow = p(t, LOGO_AT, LOGO_AT + 0.45);
  const glow = clamp((t - LOGO_AT) / 1.0);
  const opus = springAt(t, OPUS, 0.6);
  const bump = p(t, STRONG + 0.05, STRONG + 0.2) - q(t, STRONG + 0.2, STRONG + 0.5);
  const sk = YD.reduce((s, a) => s + shake(t, a, 7), 0) + shake(t, OPUS, 10) + shake(t, STRONG, 5);
  const pillH = mix(OPUS_PILL.h, H_S01_S02_LINE.h, flat);
  const wordChars = Array.from(WORD);
  const nWord = Math.floor(clamp((t - WORD_A) / (WORD_B - WORD_A)) * wordChars.length + 0.0001);
  // logo 行收进大胶囊
  const rowY = mix(ROW_CY, cy, gather);
  const rowS = mix(1, 0.3, gather);

  return <Frame>
    <div style={{ position: 'absolute', inset: 0, transform: `translate(${sk * 0.6}px, ${sk}px)` }}>
      {/* 三个“一定”：并排砸下，随后收向 logo 的位置（画面收向中心） */}
      {YD.map((a, i) => {
        if (t < a || pull >= 1) return null;
        const s = slam(t, a, 0.46);
        const x0 = cx + (i - 1) * (YD_W + 40);
        const x = mix(x0, LOGO_CX, pull), y = mix(cy, ROW_CY, pull);
        return <div key={i} style={{
          position: 'absolute', left: x - YD_W / 2, top: y - YD_H / 2, width: YD_W, height: YD_H, borderRadius: YD_H / 2,
          background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'center',
          transform: `scale(${s.scale * mix(1, 0.12, pull)})`, opacity: s.vis * (1 - clamp((pull - 0.6) / 0.4)), zIndex: 2,
        }}>
          <span style={{ ...textBase(YD_FS, 400, S.display), color: '#fff', lineHeight: 1 }}>一定</span>
        </div>;
      })}

      {/* 光晕：从星芒中心扩散一圈 */}
      {t >= LOGO_AT && glow < 1 && <div style={{
        position: 'absolute', left: LOGO_CX - 260, top: ROW_CY - 260, width: 520, height: 520, borderRadius: 260,
        background: `radial-gradient(circle, ${CLAUDE_ORANGE}AA 0%, ${CLAUDE_ORANGE}55 35%, ${CLAUDE_ORANGE}00 70%)`,
        transform: `scale(${mix(0.3, 2.8, p(t, LOGO_AT, LOGO_AT + 0.9))})`, opacity: 1 - glow * glow,
      }} />}

      {/* logo 行：星芒旋转放射 + “Claude Code” 逐字揭开 */}
      {t >= LOGO_AT && <div style={{ position: 'absolute', left: 960 - ROW_W / 2, top: rowY - LOGO / 2, width: ROW_W, height: LOGO, display: 'flex', alignItems: 'center', gap: 34,
        transformOrigin: `${ROW_W / 2}px ${LOGO / 2}px`, transform: `scale(${rowS})`, opacity: 1 - gather, zIndex: 4 }}>
        <div style={{ transform: `rotate(${mix(-120, 0, clamp(logoIn))}deg) scale(${mix(0.3, 1, clamp(logoIn)) * (1 + 0.06 * (logoIn - clamp(logoIn)))})` }}>
          <ClaudeMark size={LOGO} grow={grow} />
        </div>
        <span style={{ ...textBase(WORD_FS, 900), color: S.ink, lineHeight: 1, whiteSpace: 'pre' }}>
          {wordChars.map((ch, i) => <span key={i} style={{ display: 'inline-block', opacity: i < nWord ? 1 : 0, transform: `translateY(${i < nWord ? 0 : 14}px)` }}>{ch}</span>)}
        </span>
      </div>}

      {/* “太强了”：从大胶囊底下弹出来 */}
      {t >= STRONG && (() => {
        const s = springAt(t, STRONG, 0.55);
        const y = mix(cy, OPUS_PILL.y + OPUS_PILL.h + 40 + TQ_H / 2, clamp(s));
        const yy = mix(y, cy, gather);
        return <div style={{
          position: 'absolute', left: cx - TQ_W / 2, top: yy - TQ_H / 2, width: TQ_W, height: TQ_H, borderRadius: TQ_H / 2,
          background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'center',
          transform: `scale(${mix(0.5, 1, clamp(s)) * mix(1, 0.2, gather)})`, opacity: clamp((t - STRONG) / 0.08) * (1 - gather), zIndex: 1,
        }}>
          <span style={{ ...textBase(TQ_FS, 400, S.display), color: '#fff', lineHeight: 1 }}>太强了</span>
        </div>;
      })()}

      {/* 大胶囊“Opus 5.5”：从 logo 下方落定；最后压扁成黑线 */}
      {t >= OPUS && <div style={{
        position: 'absolute', left: OPUS_PILL.x, top: mix(ROW_CY, cy, clamp(opus)) + (opus - clamp(opus)) * 40 - pillH / 2, width: OPUS_PILL.w, height: pillH, borderRadius: Math.min(OPUS_PILL.w, pillH) / 2,
        background: S.dark, boxShadow: flat > 0.6 ? 'none' : S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'center',
        transform: `scale(${flat > 0 ? 1 : mix(0.6, 1, clamp(opus)) * (1 + 0.05 * bump)})`, opacity: clamp((t - OPUS) / 0.08), overflow: 'hidden', zIndex: 3,
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 36, transform: `scaleY(${1 - flat})`, opacity: 1 - clamp(flat * 2.2) }}>
          <span style={{ ...textBase(158, 900), color: '#fff', lineHeight: 1 }}>Opus</span>
          <span style={{ ...textBase(158, 900), color: accentOn(true), lineHeight: 1 }}>5.5</span>
        </div>
      </div>}
    </div>

    {YD.map((a, i) => <Sfx key={i} name="pop" at={Math.max(0, a + 0.02)} volume={0.45} />)}
    <Sfx name="woosh" at={PULL} volume={0.45} />
    <Sfx name="whoosh-short" at={OPUS} volume={0.45} />
    <Sfx name="pop" at={STRONG} volume={0.45} />
    <Sfx name="whoosh-short" at={GATHER} volume={0.4} />
  </Frame>;
};
