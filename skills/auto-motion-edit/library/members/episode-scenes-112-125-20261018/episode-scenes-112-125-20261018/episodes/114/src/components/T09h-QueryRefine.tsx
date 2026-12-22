// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// T09h-QueryRefine：搜索词改写
// 观众要看懂的变化：一个大词搜出一堆杂乱结果 → 改成具体的词，结果变精准
// 关系：同一条浮起的搜索条、同一张结果卡、同一个结果数。
//   “AI” → 结果数在卡片中央滚到很大，后面的真实结果越滚越乱（重影散开、失焦）；
//   → “AI”被划掉收起、逐字打成“video cutter”；结果数原位滚落到小值；
//   → 这个数字缩进搜索条右端，真实结果自上而下擦出、清晰可读。
// 返修（Fred：“开始字超出模块了”）：所有文字按真实宽度排——结果数用定宽字形，按滚动全程的最大宽度定字号，
//   卡片和搜索条都按内容算宽；数字缩进搜索条时按“当前宽度”插值锚点，全程不出卡片、不出搜索条。
//   截图裁到前两条结果、放大到标题约 24px 可读；关键内容全部在 y ≤ 900 内（避开字幕）。
// 素材：GitHub 仓库搜索真实截图（gh-search-ai.png / gh-search-video-cutter.png，2026-10-12 抓取；结果数随时间变化）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, cueAt, mix, p, q, textWidth, typed, wipe } from '../kit/theme';
import { Box, Frame, Handoff, HandoffProps, Sfx, Surface, textBase, useT } from '../kit/ui';

export type QueryRefineProps = HandoffProps & {
  badQuery: string;
  goodQuery: string;
  badCount: number;       // 大词的结果数（页面上写 7M）
  goodCount: number;      // 具体词的结果数（页面上写 983）
  unit: string;           // 结果数后面的单位
  badImage: string;       // 大词搜索结果截图
  resultImage: string;    // 具体词搜索结果截图
  imageSize: { w: number; h: number };
  crop: Box;              // 结果列表在截图里的像素框（两张图共用；上下边落在卡片间的留白）
  cues?: number[];        // [0]=结果数开始滚；[1]=划掉大词；[2]=结果变精准
};

export const queryRefineDefaults: QueryRefineProps = {
  badQuery: 'AI',
  goodQuery: 'video cutter',
  badCount: 7_000_000,
  goodCount: 983,
  unit: '个结果',
  badImage: 'media/gh-search-ai.png',
  resultImage: 'media/gh-search-video-cutter.png',
  imageSize: { w: 3840, h: 2160 },
  crop: { x: 630, y: 248, w: 2340, h: 636 },
};

// 结果数：≥100 万写 x.xM，≥1 万写 x.xk，其余带千分位
export const formatCount = (n: number) => {
  const trim = (v: number) => String(Math.round(v * 10) / 10).replace(/\.0$/, '');
  if (n >= 1e6) return `${trim(n / 1e6)}M`;
  if (n >= 1e4) return `${trim(n / 1e3)}k`;
  return Math.round(n).toLocaleString('en-US');
};

// 定宽字形：数字滚动时不左右跳，宽度可精确算出
const glyph = (ch: string) => (/\d/.test(ch) ? 0.62 : /[.,]/.test(ch) ? 0.3 : ch === 'M' ? 0.9 : /[A-Za-z]/.test(ch) ? 0.64 : 1);
const numW = (s: string, size: number) => Array.from(s).reduce((w, ch) => w + glyph(ch) * size, 0);
function Num({ text, size, color }: { text: string; size: number; color: string }) {
  return <span style={{ ...textBase(size, 900), lineHeight: 1, display: 'inline-flex', color }}>
    {Array.from(text).map((ch, i) => <span key={i} style={{ display: 'inline-block', width: glyph(ch) * size, textAlign: 'center' }}>{ch}</span>)}
  </span>;
}

const CARD_W = 1640;          // 截图卡宽（裁切宽 2340 → 0.70 倍，标题约 24px）
const BAR_H = 128;
const GAP = 40;               // 搜索条与卡片间距

export function QueryRefine(props: Partial<QueryRefineProps>) {
  const c = { ...queryRefineDefaults, ...props };
  const t = useT();

  // —— 时间线 ——
  const c0 = cueAt(c.cues, 0, 0.55);
  const upEnd = c0 + 1.1;
  const c1 = cueAt(c.cues, 1, Math.max(upEnd + 0.55, 2.2));
  const strike = p(t, c1, c1 + 0.3);
  const collapse = q(t, c1 + 0.36, c1 + 0.6);
  const typeStart = c1 + 0.55;
  const nChars = Math.max(1, Array.from(c.goodQuery).length);
  const typeEnd = typeStart + nChars * clamp(0.95 / nChars, 0.03, 0.055);   // 长词打快一点，保证结尾留足阅读
  const c2 = cueAt(c.cues, 2, typeEnd + 0.15);
  const downEnd = c2 + 0.7;
  const moveAt = c2 + 0.78, moveEnd = moveAt + 0.6;

  // —— 几何：卡片按截图裁切等比；搜索条与卡片同宽；整组在 y≤900 内上下居中 ——
  const k = CARD_W / c.crop.w;
  const cardH = Math.min(500, c.crop.h * k);
  const groupH = BAR_H + GAP + cardH;
  const top = Math.max(150, (900 + 130 - groupH) / 2);
  const X = (1920 - CARD_W) / 2;
  const BAR: Box = { x: X, y: top, w: CARD_W, h: BAR_H };
  const CARD: Box = { x: X, y: top + BAR_H + GAP, w: CARD_W, h: cardH };

  // —— 结果数：按滚动全程的最宽读数定字号（不会出卡片） ——
  const rollUp = p(t, c0, upEnd);
  const rollDown = q(t, c2, downEnd);
  const logMix = (v: number) => Math.exp(mix(Math.log(Math.max(1, c.badCount)), Math.log(Math.max(1, c.goodCount)), v));
  const valueAt = (tt: number) => (tt < c2 ? c.badCount * p(tt, c0, upEnd) : logMix(q(tt, c2, downEnd)));
  const samples = Array.from({ length: 121 }, (_, i) => i / 120);
  const widestNum = Math.max(...samples.map((s) => numW(formatCount(c.badCount * s), 1)), ...samples.map((s) => numW(formatCount(logMix(s)), 1)));
  const UNIT_R = 0.46, SEP = 0.18;                 // 单位字号与间距（× 数字字号）
  const groupUnits = (nu: number) => nu + SEP + textWidth(c.unit, UNIT_R);
  const BIG = Math.min(230, cardH * 0.46, (CARD_W - 240) / groupUnits(widestNum));
  const SMALL = Math.min(62, BAR_H * 0.5);
  const chipW = groupUnits(numW(formatCount(c.goodCount), 1)) * SMALL;

  // —— 搜索条里的词：给右端的结果数留位 ——
  const PADL = 60;
  const qAvail = CARD_W - PADL - 56 - chipW - 60;
  const qSize = Math.min(72, qAvail / Math.max(1, textWidth(c.badQuery, 1), textWidth(c.goodQuery, 1)));
  const badW = textWidth(c.badQuery, qSize);
  const typedGood = typed(c.goodQuery, t, typeStart, typeEnd);

  const value = valueAt(t);
  const label = formatCount(value);
  const move = q(t, moveAt, moveEnd);
  const sc = mix(1, SMALL / BIG, move);
  const curW = groupUnits(numW(label, 1)) * BIG * sc;     // 当前实际宽度
  const cardCx = CARD.x + CARD.w / 2, cardCy = CARD.y + CARD.h / 2;
  const chipRight = BAR.x + BAR.w - 56, barCy = BAR.y + BAR.h / 2;
  const gx = mix(cardCx - curW / 2, chipRight - curW, move);   // 居中 → 右对齐，按当前宽度插值
  const gy = mix(cardCy, barCy, move) - (BIG * sc) / 2;
  const countBlur = t < c2 ? 6 * (1 - rollUp) ** 2 : 6 * Math.sin(Math.PI * clamp(rollDown));
  const countIn = p(t, c0, c0 + 0.3);

  // —— 结果卡：杂乱程度跟着数字一起涨；精准结果自上而下擦出 ——
  const cardIn = p(t, 0.12, 0.6);
  const badOut = q(t, moveAt - 0.05, moveAt + 0.4);
  const mess = rollUp * (1 - badOut);
  const goodIn = wipe(t, moveAt, moveAt + 0.7);
  const imgStyle = (extra?: React.CSSProperties): React.CSSProperties => ({
    position: 'absolute', left: -c.crop.x * k, top: -c.crop.y * k, width: c.imageSize.w * k, height: c.imageSize.h * k, display: 'block', maxWidth: 'none', ...extra,
  });
  const barIn = p(t, 0, 0.45);

  return <Frame>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      {/* 结果卡片 */}
      <Surface box={{ ...CARD, y: CARD.y + (1 - cardIn) * 40 }} style={{ opacity: cardIn }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - badOut, filter: `blur(${1 + 3.5 * mess}px)` }}>
          <Img src={staticFile(c.badImage)} style={imgStyle()} />
          <Img src={staticFile(c.badImage)} style={imgStyle({ transform: `translate(${-38 * mess}px, ${46 * mess}px)`, opacity: 0.5 * mess })} />
          <Img src={staticFile(c.badImage)} style={imgStyle({ transform: `translate(${44 * mess}px, ${-52 * mess}px)`, opacity: 0.42 * mess })} />
          <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: 0.12 + 0.36 * mess }} />
        </div>
        <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 ${100 * (1 - goodIn)}% 0)` }}>
          <Img src={staticFile(c.resultImage)} style={imgStyle()} />
        </div>
      </Surface>

      {/* 搜索条：浮起的白胶囊 */}
      <Surface box={{ ...BAR, y: BAR.y + (1 - barIn) * 40 }} radius={BAR_H / 2} style={{ opacity: barIn, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: PADL, top: 0, height: BAR_H, display: 'flex', alignItems: 'center' }}>
          <span style={{ position: 'relative', display: 'inline-block', width: badW * (1 - collapse), overflow: 'hidden', color: strike > 0.5 ? S.faint : S.ink }}>
            <span style={{ position: 'relative', display: 'inline-block' }}>
              <span style={{ ...textBase(qSize, 900), display: 'block' }}>{c.badQuery}</span>
              <span style={{ position: 'absolute', left: 0, top: '54%', height: Math.max(6, qSize * 0.09), width: badW * strike, background: S.ink, borderRadius: 4 }} />
            </span>
          </span>
          <span style={{ ...textBase(qSize, 900), color: S.accent, marginLeft: collapse > 0 ? 4 : 0 }}>{typedGood}</span>
        </div>
      </Surface>

      {/* 结果数：同一个数字对象，先在卡片中央滚动，再缩进搜索条右端 */}
      {countIn > 0 && <div style={{
        position: 'absolute', left: gx, top: gy + (1 - countIn) * 24, transformOrigin: '0 0', transform: `scale(${sc})`,
        display: 'flex', alignItems: 'baseline', opacity: countIn, whiteSpace: 'nowrap', zIndex: 30,
        filter: countBlur > 0.2 ? `blur(${countBlur}px)` : undefined,
      }}>
        <span style={{ filter: 'drop-shadow(0 0 18px #fff) drop-shadow(0 0 30px #fff)' }}><Num text={label} size={BIG} color={S.ink} /></span>
        <span style={{ ...textBase(BIG * UNIT_R, 900), lineHeight: 1, color: S.muted, marginLeft: BIG * SEP }}>{c.unit}</span>
      </div>}
    </Handoff>
    <Sfx name="whoosh-short" at={0} />
    <Sfx name="scroll" at={c0} duration={Math.round((upEnd - c0) * 60)} />
    <Sfx name="typing" at={typeStart} duration={Math.round((typeEnd - typeStart) * 60) + 6} volume={0.4} />
    <Sfx name="scroll" at={c2} duration={Math.round((downEnd - c2) * 60)} />
    <Sfx name="ding" at={moveEnd} />
  </Frame>;
}
