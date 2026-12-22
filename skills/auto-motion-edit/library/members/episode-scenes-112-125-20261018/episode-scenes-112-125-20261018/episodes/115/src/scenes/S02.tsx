// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S02 只用一条链接：动作来自 T20b-PainContrast（一刀斜切，旧做法裂开飞走、露出结果）、T20l-Coverflow（作品逐个到位）、T18a-ToolCard（Logo 方卡展开成名片）；场景为本期重写。
// 观众要看懂的变化：4 叠物料被一刀切走 → 只剩一条商品链接 → 画布上依次浮起英文套图、德语套图、带货视频 → 给我 3 分钟从头做一遍。
// v4（品牌意见 + 激动语气重配）：去掉美图设计室名片，改成 3 分钟计时圆盘 + 纯文字；时间全部按新 timing 的 cue 取（本段不走 warp）。
import React from 'react';
import { S, clamp, mix, p, q, quintic, settle, textWidth, wipe } from '../kit/theme';
import { Frame, Sfx, center, textBase, useT } from '../kit/ui';
import { DotCanvas, FloatCard, LinkChip } from '../components/mt';
import { DE, EN, TIMER, TIMER_TEXT, img, rowBox, videoCardBox } from '../components/handoff';
import { StacksEnd } from './S01';
import { cue, segSec } from '../lib/shell';

const CUT_L = 770, CUT_R = 310;   // 刀口：左下 (0,770) → 右上 (1920,310)

/** S02 末态 / S03 首态：3 分钟计时圆盘（白盘 + 墨色进度环 + “3:00”），ring = 环画出的进度（S03 调用同一函数画首帧） */
export function TimerDisc({ t, at, ring }: { t: number; at: number; ring: number }) {
  if (t < at) return null;
  const e = settle(t, at, 0.5);
  const { cx, cy, r } = TIMER, R = r - 26, C = 2 * Math.PI * R;
  return <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: r, background: '#fff',
    boxShadow: '0 30px 60px rgba(0,0,0,0.16)', opacity: clamp(e * 3), transform: `scale(${mix(0.6, 1, clamp(e))})`, zIndex: 90 }}>
    <svg width={r * 2} height={r * 2} style={{ position: 'absolute', inset: 0 }}>
      <circle cx={r} cy={r} r={R} stroke="#ececef" strokeWidth={16} fill="none" />
      <circle cx={r} cy={r} r={R} stroke={S.ink} strokeWidth={16} fill="none" strokeLinecap="round"
        strokeDasharray={`${C * clamp(ring)} ${C}`} transform={`rotate(-90 ${r} ${r})`} />
    </svg>
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ ...textBase(96, 900), color: S.ink, fontVariantNumeric: 'tabular-nums' }}>3:00</span>
    </div>
  </div>;
}
/** 计时圆盘下的一行大字（纯排版，不套胶囊） */
export function TimerLine({ t, at }: { t: number; at: number }) {
  if (t < at) return null;
  const e = settle(t, at, 0.45);
  const { cx, cy, size } = TIMER_TEXT;
  return <div style={{ position: 'absolute', left: 0, width: 1920, top: cy - size * 0.6, textAlign: 'center', zIndex: 91,
    opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 24}px)` }}>
    <span style={{ ...textBase(size, 900), color: S.ink }}>给我 <span style={{ color: S.accent }}>3 分钟</span>，从头带你做一遍</span>
  </div>;
}

export function S02() {
  const t = useT();
  const c = (n: number) => cue('S02', n);
  // 新口播 4 句：①只甩给 AI 一条商品链接 ②加了几句大白话…这样一套英文的 ③这样一套德语的，还有这样一条带货视频 ④给我三分钟，我用这个工具从头带你做一遍
  const cutAt = 0.2, chipAt = c(0) + 1.3, wordsAt = c(1) + 0.15, enAt = c(1) + 1.45, deAt = c(2) + 0.1, vidAt = c(2) + 1.2;
  const brandAt = c(3), timerAt = c(3) + 0.05, ringA = c(3) + 0.2, ringB = c(3) + 1.0, lineAt = c(3) + 1.05;

  // —— 斜切：S01 的 4 叠被一刀切开飞走 ——
  const k = wipe(t, cutAt, cutAt + 0.75);
  const dx = 150 * k, dy = 720 * k;
  const piece = (clip: string, sx: number, sy: number, rot: number) => <div style={{ position: 'absolute', inset: 0, clipPath: clip, background: '#fff',
    transform: `translate(${sx}px, ${sy}px) rotate(${rot}deg)`, transformOrigin: '960px 540px', opacity: 1 - clamp((k - 0.55) / 0.45), filter: k > 0 ? `blur(${k * 6}px)` : undefined, zIndex: 95 }}>
    <StacksEnd />
  </div>;

  // —— 链接胶囊：落定在中央，说到“英文”时缩到顶部 ——
  const chipIn = settle(t, chipAt, 0.5);
  const up = quintic(t, enAt - 0.35, enAt + 0.25);
  const chipY = mix(470, 102, up), chipS = mix(1, 0.68, up);
  const words = settle(t, wordsAt, 0.45);

  // —— 画布：两行 + 视频卡；视频卡出现前两行居中，出现时让位 ——
  const shift = quintic(t, vidAt - 0.3, vidAt + 0.3);
  const rowLabelY = (row: 0 | 1) => (row === 0 ? 172 : 536);
  const cardLift = (at: number) => liftCurve(t, at);
  const brand = p(t, brandAt, brandAt + 0.4);
  const clear = q(t, segSec('S02') - 0.9, segSec('S02') - 0.25);   // 段尾磨砂下的卡片淡掉，交给 S03 首帧（空画布 + 磨砂）

  return <Frame>
    <DotCanvas>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - clear }}>
      {/* 链接 + 几句大白话 */}
      {t >= chipAt && <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(0, ${chipY - 470}px)` }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${chipS * mix(0.8, 1, clamp(chipIn))})`, transformOrigin: '960px 470px', opacity: clamp(chipIn * 3) }}>
          <LinkChip cx={960} cy={470} size={44} />
          {t >= wordsAt && <div style={{ position: 'absolute', left: 960 - 160, top: 560, width: 320, height: 76, borderRadius: 38, background: '#fff', boxShadow: S.shadow, ...center,
            opacity: clamp(words * 3) * (1 - up), transform: `translateY(${(1 - clamp(words)) * 16}px)` }}>
            <span style={{ ...textBase(36, 900), color: S.ink }}>＋ 几句<span style={{ color: S.accent }}>大白话</span></span>
          </div>}
        </div>
      </div>}

      {/* 英文一行、德语一行（同一批卡全片同身份） */}
      {EN.map((key, i) => {
        const at = enAt + i * 0.12;
        const e = settle(t, at, 0.5);
        if (t < at) return null;
        const b = rowBox(0, i, shift);
        return <FloatCard key={key} src={img(key)} box={{ ...b, y: b.y + (1 - clamp(e)) * 90 }} lift={cardLift(at)} style={{ opacity: clamp(e * 3) }} />;
      })}
      {DE.map((key, i) => {
        const at = deAt + i * 0.12;
        const e = settle(t, at, 0.5);
        if (t < at) return null;
        const b = rowBox(1, i, shift);
        return <FloatCard key={key} src={img(key)} box={{ ...b, y: b.y + (1 - clamp(e)) * 90 }} lift={cardLift(at)} style={{ opacity: clamp(e * 3) }} />;
      })}
      {/* 竖版带货视频卡 */}
      {t >= vidAt && (() => {
        const e = settle(t, vidAt, 0.5), b = videoCardBox();
        return <FloatCard src="media/promo15.mp4" video box={{ ...b, y: b.y + (1 - clamp(e)) * 120 }} lift={cardLift(vidAt)} style={{ opacity: clamp(e * 3) }} />;
      })()}
      {/* 行标签：贴在每组左上 */}
      <RowLabel t={t} at={enAt + 0.3} x={rowBox(0, 0, shift).x} y={rowLabelY(0)} text="英文 · 美国站" />
      <RowLabel t={t} at={deAt + 0.3} x={rowBox(1, 0, shift).x} y={rowLabelY(1)} text="德语 · 德国站" />
      <RowLabel t={t} at={vidAt + 0.3} x={videoCardBox().x} y={rowLabelY(0)} text="带货视频" />
      </div>
    </DotCanvas>

    {/* 给我三分钟：白磨砂盖住画布，计时圆盘弹出、墨色环走一圈，下面一行大字 */}
    {brand > 0 && <div style={{ position: 'absolute', inset: 0, background: `rgba(250,250,252,${0.6 * brand})`, backdropFilter: `blur(${18 * brand}px)`, WebkitBackdropFilter: `blur(${18 * brand}px)`, zIndex: 80 }} />}
    <TimerDisc t={t} at={timerAt} ring={quintic(t, ringA, ringB)} />
    <TimerLine t={t} at={lineAt} />

    {/* 斜切的旧物料压在最上层 */}
    {t < cutAt ? <div style={{ position: 'absolute', inset: 0, background: '#fff', zIndex: 95 }}><StacksEnd /></div> : k < 1 && <>
      {piece(`polygon(0 0, 1920px 0, 1920px ${CUT_R}px, 0 ${CUT_L}px)`, -dx, -dy, -4 * k)}
      {piece(`polygon(0 ${CUT_L}px, 1920px ${CUT_R}px, 1920px 1080px, 0 1080px)`, dx, dy, 4 * k)}
    </>}

    <Sfx name="woosh" at={cutAt} volume={0.6} />
    <Sfx name="pop" at={chipAt} volume={0.45} />
    <Sfx name="pop" at={wordsAt} volume={0.3} />
    <Sfx name="whoosh-short" at={enAt} volume={0.4} />
    <Sfx name="whoosh-short" at={deAt} volume={0.4} />
    <Sfx name="whoosh-short" at={vidAt} volume={0.4} />
    <Sfx name="pop" at={timerAt} volume={0.5} />
    <Sfx name="slide" at={ringA} volume={0.3} />
    <Sfx name="pop" at={lineAt} volume={0.4} />
  </Frame>;
}

/** 卡片入场：先浮起 0.7s 再落回画布 */
const liftCurve = (t: number, at: number) => p(t, at, at + 0.3) * (1 - q(t, at + 0.75, at + 1.2));

function RowLabel({ t, at, x, y, text }: { t: number; at: number; x: number; y: number; text: string }) {
  const e = settle(t, at, 0.45);
  if (t < at) return null;
  const size = 28, H = 50, w = textWidth(text, size) + 36;
  return <div style={{ position: 'absolute', left: x, top: y - H / 2, width: w, height: H, borderRadius: H / 2, background: S.dark, ...center, zIndex: 40,
    opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 10}px)` }}>
    <span style={{ ...textBase(size, 900), color: '#fff' }}>{text}</span>
  </div>;
}
