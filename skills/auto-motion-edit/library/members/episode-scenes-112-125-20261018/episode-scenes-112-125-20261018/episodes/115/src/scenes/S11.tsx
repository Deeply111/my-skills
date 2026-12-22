// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S11 收口（v3 去胶囊：标题、国家名、成品说明全部改为画布上的纯排版；“不是选品”改为选好的商品卡压灰退后）。动作来自 T06b-MythFlip（以为的答案退后、换成真实答案）、T05b-BeforeNow（一堆物料收进一句话）、T21a-MethodRecap（收成一句话胶囊停稳）；
// 物料叠回调 S01（同一对象），链接胶囊沿 mt.tsx LinkChip（T09l，网址自动打码）。场景为本期重写。
// v4（品牌意见）：结尾去掉美图设计室 logo 与名字，只留一句话；去掉紫色下划线；商品卡提前到问题句时浮出，开头不再只有一行字。
// 观众要看懂的变化：卡人的不是选品，是每个商品 × 每个国家的物料 → 4 叠物料收进一条链接 → 一次备齐 → 一句话收住。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Frame, Sfx, between, center, textBase, useT } from '../kit/ui';
import { FloatCard, LinkChip, Tag } from '../components/mt';
import { COUNTRIES, LANGS, STACKS, STACK_TAG_Y, img } from '../components/handoff';
import { LocStack } from './S01';
import { WEB_L, WebAndPhone } from './S10';
import { cue } from '../lib/shell';

const CHIP_Y0 = 470, CHIP_Y1 = 330;
// 备齐的成品：一行（高 260）
const OUT_H = 330, OUT_GAP = 44;
const OUTS = [
  { src: img('us-white'), w: 330, label: '英文套图' },
  { src: img('de-sell'), w: 330, label: '德语套图' },
  { src: 'media/tb-long.jpg', w: Math.round(OUT_H * 688 / 2064), label: '淘宝长图' },
  { src: 'media/promo-first.jpg', w: Math.round(OUT_H * 9 / 16), label: '带货视频' },
];
const OUT_TOTAL = OUTS.reduce((w, o) => w + o.w, 0) + OUT_GAP * (OUTS.length - 1);
// 纯排版标题：上浮淡入，out 时上移淡出；keyWord 用紫色，可选下划线
function Head({ t, at, out = 1e9, y, text, keyWord, size, under = -1 }: { t: number; at: number; out?: number; y: number; text: string; keyWord?: string; size: number; under?: number }) {
  const e = settle(t, at, 0.5), o = quintic(t, out, out + 0.35);
  if (t < at || o >= 1) return null;
  const ki = keyWord ? text.indexOf(keyWord) : -1;
  const pre = ki >= 0 ? text.slice(0, ki) : text;
  const kw = ki >= 0 ? keyWord! : '';
  const w = textWidth(text, size);
  const ux = 960 - w / 2 + textWidth(pre, size), uw = textWidth(kw, size);
  return <div style={{ position: 'absolute', left: 0, width: 1920, top: y - size * 0.7, height: size * 1.6, opacity: clamp(e * 3) * (1 - o),
    transform: `translateY(${(1 - clamp(e)) * 28 - o * 40}px)`, zIndex: 70 }}>
    <div style={{ position: 'absolute', left: 960 - w / 2, top: 0, ...textBase(size, 400, S.display), color: S.ink, whiteSpace: 'nowrap', lineHeight: 1.4 }}>
      {pre}<span style={{ color: S.accent }}>{kw}</span>{ki >= 0 ? text.slice(ki + kw.length) : ''}
    </div>
    {under >= 0 && kw && <div style={{ position: 'absolute', left: ux, top: size * 1.42, height: 10, borderRadius: 5, width: uw * p(t, under, under + 0.4), background: S.accent, opacity: 0.85 }} />}
  </div>;
}
const outBox = (i: number): Box => {
  let x = 960 - OUT_TOTAL / 2;
  for (let k = 0; k < i; k++) x += OUTS[k].w + OUT_GAP;
  return { x, y: 470, w: OUTS[i].w, h: OUT_H };
};

export function S11() {
  const t = useT();
  const c = (n: number) => cue('S11', n);
  const away = 0.05;
  const askAt = 0.45;
  const myth = c(1) + 0.05, dimAt = c(1) + 0.5;
  const answer = c(2);                       // 3.45
  const stacksBack = answer + 0.5;
  const linkAt = c(3) + 0.1;                 // 6.59
  const suck = linkAt + 0.35;
  const ready = c(4);                        // 8.41
  const outAt = (i: number) => ready + 0.15 + i * 0.14;
  const recap = c(5);                        // 10.29

  // —— S10 末态沉下 ——
  const sink = quintic(t, away, away + 0.6);
  // —— 物料叠：回来 → 被吸进链接 ——
  const back = (i: number) => quintic(t, stacksBack + i * 0.1, stacksBack + i * 0.1 + 0.55);
  const into = (i: number) => quintic(t, suck + i * 0.09, suck + i * 0.09 + 0.5);
  // —— 链接胶囊 ——
  const lk = settle(t, linkAt, 0.5);
  const lift = quintic(t, ready, ready + 0.5);
  const gather = quintic(t, recap, recap + 0.55);
  const chipY = mix(mix(CHIP_Y0, CHIP_Y1, lift), 540, gather);
  const chipS = mix(mix(1.25, 1, clamp(lk)), 0.2, gather);
  const pulse = 1 + 0.06 * Math.sin(Math.PI * clamp((t - suck - 0.3) / 0.5)) * (t > suck + 0.3 && t < suck + 0.8 ? 1 : 0);

  // —— “选品”：链接里那盏灯的商品卡，浮上来 → 压灰退后 → 让位给物料 ——
  const cardAt = askAt + 0.35;              // 问题句时商品卡就浮出（开头不空），“不是选品”时再标“选品”、压灰
  const pe = settle(t, cardAt, 0.5), le = settle(t, myth, 0.45), pd = p(t, dimAt, dimAt + 0.45), pOut = quintic(t, answer, answer + 0.5);
  const PROD: Box = { x: 960 - 170, y: 330, w: 340, h: 340 };

  return <Frame>
    {/* S10 末态：网页窗 + 手机 + 胶囊，一起沉下 */}
    {sink < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${sink * sink * 900}px) scale(${mix(1, 0.92, sink)})`, transformOrigin: '960px 700px' }}>
      <WebAndPhone />
    </div>}

    {/* 问题 → 真实答案（纯排版） */}
    <Head t={t} at={askAt} out={answer - 0.15} y={190} text="大促前，真正卡人的是？" keyWord="卡人" size={76} />
    {t >= cardAt && pOut < 1 && <>
      <FloatCard src="media/1688-main.jpg" box={{ ...PROD, y: PROD.y + (1 - clamp(pe)) * 60 + pOut * 420 }} lift={mix(clamp(pe), -1, pd)}
        style={{ opacity: clamp(pe * 3) * (1 - clamp((pOut - 0.5) / 0.5)), filter: `grayscale(${pd})` }} />
      {t >= myth && <div style={{ position: 'absolute', left: 0, width: 1920, top: PROD.y + PROD.h + 34 + pOut * 420 + (1 - clamp(le)) * 14, textAlign: 'center', opacity: clamp(le * 3) * (1 - pOut),
        ...textBase(52, 900), color: pd > 0.5 ? S.faint : S.ink, zIndex: 40 }}>
        <span style={{ position: 'relative' }}>选品<span style={{ position: 'absolute', left: '100%', bottom: 6, ...textBase(34, 700), color: S.faint, marginLeft: 18, opacity: pd, whiteSpace: 'nowrap' }}>早就选好了</span></span>
      </div>}
    </>}
    <Head t={t} at={answer + 0.05} out={linkAt - 0.15} y={150} text="给每个商品、每个国家，都备一套物料" keyWord="备一套物料" size={64} />

    {/* 4 叠物料回来（S01 同一对象），再被吸进链接 */}
    {t >= stacksBack && STACKS.map((b, i) => {
      const e = back(i), g = into(i);
      if (e <= 0 || g >= 1) return null;
      const target: Box = { x: 960 - 30, y: CHIP_Y0 - 30, w: 60, h: 60 };
      const box = between({ ...b, y: b.y + (1 - e) * 500 }, target, g);
      return <div key={i} style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3) * (1 - clamp((g - 0.7) / 0.3)) }}>
        <LocStack box={box} lang={LANGS[i]} k={mix(1, 0.3, g)} />
      </div>;
    })}
    {/* 国家名：纯文字，跟着各自那叠 */}
    {t >= stacksBack + 0.3 && COUNTRIES.map((cn, i) => {
      const e = settle(t, stacksBack + 0.3 + i * 0.1, 0.45), g = quintic(t, suck + i * 0.09, suck + i * 0.09 + 0.3);
      if (t < stacksBack + 0.3 + i * 0.1 || g >= 1) return null;
      return <div key={cn} style={{ position: 'absolute', left: STACKS[i].x - 40, width: STACKS[i].w + 80, top: STACK_TAG_Y - 26, textAlign: 'center', ...textBase(40, 900),
        color: S.ink, opacity: clamp(e * 3) * (1 - g), transform: `translateY(${(1 - clamp(e)) * 16}px)` }}>{cn}</div>;
    })}

    {/* 链接胶囊 */}
    {t >= linkAt && gather < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(lk * 3) * (1 - clamp((gather - 0.7) / 0.3)),
      transform: `translateY(${chipY - CHIP_Y0}px) scale(${chipS * pulse})`, transformOrigin: `960px ${CHIP_Y0}px`, zIndex: 40 }}>
      <LinkChip cx={960} cy={CHIP_Y0} size={40} />
    </div>}
    {t >= linkAt + 0.45 && (() => {
      const e = settle(t, linkAt + 0.45, 0.45), o = quintic(t, ready, ready + 0.3);
      return o < 1 && <div style={{ position: 'absolute', left: 0, width: 1920, top: CHIP_Y0 + 90, textAlign: 'center', ...textBase(44, 900), color: S.muted,
        opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 16}px)` }}>＋ 几句<span style={{ color: S.accent }}>大白话</span></div>;
    })()}

    {/* 一次备齐：成品从链接里扇出（不加说明、不打勾） */}
    {t >= ready && OUTS.map((o, i) => {
      const e = quintic(t, outAt(i), outAt(i) + 0.5);
      if (e <= 0) return null;
      const from: Box = { x: 960 - o.w * 0.15, y: CHIP_Y1, w: o.w * 0.3, h: OUT_H * 0.3 };
      const box = between(between(from, outBox(i), e), { x: 960 - 20, y: 500, w: 40, h: 40 }, gather);
      return <div key={i} style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 18, overflow: 'hidden', boxShadow: S.shadow,
        opacity: clamp(e * 3) * (1 - clamp((gather - 0.6) / 0.4)), zIndex: 30 }}>
        <Img src={staticFile(o.src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        {i === 3 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: 56, height: 56, marginLeft: -28, marginTop: -28, borderRadius: 28, background: 'rgba(255,255,255,0.9)', ...center }}>
          <svg width={24} height={24} viewBox="0 0 24 24"><path d="M8 5 L19 12 L8 19 Z" fill={S.ink} /></svg>
        </div>}
      </div>;
    })}

    {/* 收成一句话（纯排版，品牌意见：不出现品牌名） */}
    <Head t={t} at={recap + 0.35} y={520} text="一条链接，备齐大促物料" keyWord="备齐" size={96} />

    <Sfx name="whoosh-short" at={away} volume={0.35} />
    <Sfx name="pop" at={askAt} volume={0.4} />
    <Sfx name="pop" at={myth} volume={0.35} />
    <Sfx name="slide" at={dimAt} volume={0.35} />
    <Sfx name="pop" at={answer + 0.05} volume={0.4} />
    <Sfx name="woosh" at={stacksBack} volume={0.35} />
    <Sfx name="pop" at={linkAt} volume={0.45} />
    <Sfx name="woosh" at={suck} volume={0.4} />
    {OUTS.map((_, i) => <Sfx key={i} name="pop" at={outAt(i)} volume={0.28} />)}
    <Sfx name="woosh" at={recap} volume={0.4} />
    <Sfx name="pop" at={recap + 0.35} volume={0.45} />
  </Frame>;
}
