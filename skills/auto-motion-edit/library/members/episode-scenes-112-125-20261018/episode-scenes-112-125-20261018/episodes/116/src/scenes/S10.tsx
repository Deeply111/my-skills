// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S10：T15g RankReveal 的“名次行从最后一名往上翻”动作（本期适配：行里是真实缩略图 + 批次标签）。
// 观众要看懂的变化：五个说法检索到的都是新组件（批次标签）→ 以前前五名全是同一批老组件 → 现在批次交错
//   （真实检索“数据”的前五名）→ 成片条：五格同一张图（重复）→ 换成五张不同的图（从名次行里飞下来）。
// 首帧 = S09 末态（五颗胶囊 + 五张缩略图卡）。末态（交给 S11）：“现在”名次表（RANK_TOP_END）+ 下方成片条五格。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { cue } from '../lib/shell';
import { S, clamp, mix, p, q, springAt } from '../kit/theme';
import { Box, Frame, Pill, Sfx, Surface, abs, between, textBase, useT } from '../kit/ui';
import { HIT_CARDS, HIT_THUMB_H, RANK_HDR_W, RANK_TOP_CENTER, RANK_TOP_END, RANK_X0, rankRow, stripCell, STRIP_H, STRIP_Y } from '../components/handoff';
import { HITS, HitCard, HitPill, hitPillBox } from '../components/s09-Hits';
import { BatchTag, NOW5, OLD5, OLD_THUMB, R_THUMB, RankFace, RankHeader, RankItem, StripCell, StripLabel, TAG_H, rowThumbAbs, tagW } from '../components/s10-Rank';

const ID = 'S10';
const c = (n: number) => cue(ID, n);
const HIT_ITEMS: RankItem[] = HITS.map((h) => ({ id: h.id, name: h.name, thumb: h.thumb, batch: h.batch }));

/** 一行的翻面：f 0→0.5 旧面向上翻走，0.5→1 新面从下翻上来（T15g 以底边为轴翻起） */
function Flip({ f, a, b }: { f: number; a: React.ReactNode; b: React.ReactNode }) {
  const first = f < 0.5;
  const ang = first ? f * 2 * 90 : (1 - (f - 0.5) * 2) * -90;
  return <div style={{ position: 'absolute', inset: 0, transformOrigin: '50% 50%', transform: `perspective(1500px) rotateX(${ang.toFixed(2)}deg)` }}>{first ? a : b}</div>;
}

export const S10: React.FC = () => {
  const t = useT();

  // ---- 时间 ----
  const tagAt = (i: number) => c(0) + 0.45 + i * 0.16;          // 批次标签落下
  const morphAt = c(1) - 0.2;                                     // 3.15 卡 → 名次行
  const mk = q(t, morphAt, morphAt + 0.65);
  const pillOut = q(t, morphAt - 0.05, morphAt + 0.3);
  const hdrIn = springAt(t, c(1) + 0.25, 0.55);
  const oldAt = (i: number) => c(1) + 0.55 + (4 - i) * 0.11;      // 最后一名先翻
  const hdrFlip = q(t, c(2), c(2) + 0.3);
  const nowAt = (i: number) => c(2) + 0.2 + (4 - i) * 0.14;
  const upAt = c(3);                                              // 8.28 重复
  const up = q(t, upAt, upAt + 0.5);
  const top = mix(RANK_TOP_CENTER, RANK_TOP_END, up);
  const cellAt = (i: number) => upAt + 0.3 + i * 0.07;
  const flyAt = (i: number) => upAt + 1.1 + i * 0.11;

  return <Frame>
    {/* 表头胶囊 “以前 → 现在” */}
    {t >= c(1) + 0.25 && <RankHeader top={top} a="以前" b="现在" flip={hdrFlip} scale={mix(0.5, 1, clamp(hdrIn)) * (hdrIn > 1 ? hdrIn : 1)}
      caption="检索：数据" captionOpacity={p(t, c(2) + 0.3, c(2) + 0.6)} />}

    {HITS.map((_, i) => {
      const card = HIT_CARDS[i];
      const row = rankRow(i, top);
      // 卡 → 行
      if (mk < 1) {
        const b = between(card, row, mk);
        const thumb = between({ x: 0, y: 0, w: card.w, h: HIT_THUMB_H }, R_THUMB, mk);
        const tw = tagW(HITS[i].batch);
        const tag0: Box = { x: card.x + card.w / 2 - tw / 2, y: card.y + card.h + 18, w: tw, h: TAG_H };
        const tag1: Box = { x: row.x + row.w - 26 - tw, y: row.y + (row.h - TAG_H) / 2, w: tw, h: TAG_H };
        const tg = springAt(t, tagAt(i), 0.5);
        return <React.Fragment key={i}>
          {pillOut < 1 && <HitPill i={i} box={hitPillBox(i)} style={{ transform: `scale(${1 - pillOut})`, transformOrigin: '50% 100%' }} />}
          {mk <= 0 ? <HitCard i={i} /> : <Surface box={b}>
            <Img src={staticFile(HITS[i].thumb)} style={{ ...abs(thumb), objectFit: 'cover', borderRadius: mix(0, 10, mk) }} />
          </Surface>}
          {t >= tagAt(i) && <BatchTag text={HITS[i].batch} box={between(tag0, tag1, mk)}
            style={{ transform: `scale(${mix(0.4, 1, clamp(tg)) * (tg > 1 ? tg : 1)})`, opacity: clamp((t - tagAt(i)) / 0.06), zIndex: 3 }} />}
        </React.Fragment>;
      }
      // 名次行：新组件 → 以前（老组件）→ 现在（批次交错）
      const f1 = q(t, oldAt(i), oldAt(i) + 0.42);
      const f2 = q(t, nowAt(i), nowAt(i) + 0.42);
      const local: Box = { x: 0, y: 0, w: row.w, h: row.h };
      const face = (it: RankItem, hideThumb = false) => <RankFace item={it} rank={i} box={local} hideThumb={hideThumb} />;
      return <div key={i} style={{ ...abs(row) }}>
        {f2 > 0 ? <Flip f={f2} a={face(OLD5[i])} b={face(NOW5[i], false)} /> : <Flip f={f1} a={face(HIT_ITEMS[i])} b={face(OLD5[i])} />}
      </div>;
    })}

    {/* 成片条：先是五格同一张旧图（重复），再由名次行的缩略图飞下来换成五张不同的 */}
    {t >= upAt + 0.3 && <>
      <StripLabel style={{ transform: `scale(${mix(0.5, 1, clamp(springAt(t, upAt + 0.3, 0.5)))})` }} />
      {NOW5.map((it, i) => {
        const pop = springAt(t, cellAt(i), 0.5);
        const fly = q(t, flyAt(i), flyAt(i) + 0.5);
        const cell = stripCell(i);
        return <React.Fragment key={i}>
          <StripCell src={OLD_THUMB['018']} box={cell} style={{ transform: `scale(${mix(0.5, 1, clamp(pop))})`, opacity: clamp((t - cellAt(i)) / 0.06) }} />
          {t >= flyAt(i) && <StripCell src={it.thumb} box={between(rowThumbAbs(rankRow(i, top)), cell, fly)} style={{ zIndex: 6 }} />}
        </React.Fragment>;
      })}
    </>}

    {[0, 2, 4].map((i) => <Sfx key={i} name="pop" at={tagAt(i)} volume={0.35} />)}
    <Sfx name="woosh" at={morphAt} volume={0.45} />
    <Sfx name="whoosh-short" at={oldAt(4)} volume={0.35} />
    <Sfx name="whoosh-short" at={nowAt(4)} volume={0.4} />
    <Sfx name="slide" at={upAt} volume={0.4} />
    <Sfx name="pop" at={cellAt(0)} volume={0.35} />
    <Sfx name="woosh" at={flyAt(0)} volume={0.4} />
  </Frame>;
};
