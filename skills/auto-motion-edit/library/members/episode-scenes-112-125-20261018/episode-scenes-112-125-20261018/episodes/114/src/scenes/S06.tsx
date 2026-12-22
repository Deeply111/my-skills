// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S06 第一步 · 找项目（v2，替换路线图）
// 首：S05 压成的水平黑线 → 线收拢加厚成大黑胶囊“使用者视角”→ 改写为“第一步 · 找项目”（Fred 喜欢的大字大胶囊）
// → “这里有三个方法”：胶囊上移变小，下面三个同尺寸黑色大胶囊（白圆序号 + 白粗字）依次弹出
// 末：第一个胶囊“按要做的事去搜”由黑转白、序号换成放大镜，变形成 S07 的搜索框（同位置同尺寸），其余退后。
import React from 'react';
import { S, clamp, mix, p, q } from '../kit/theme';
import { Box, Frame, Sfx, abs, between, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { DisplayText, SearchShell, dUnits, overshoot } from '../components/v2a-kit';
import { LINE, SEARCH } from '../components/v2a-handoff';

const ID = 'S06';
const T1 = '使用者视角', T2 = '第一步 · 找项目';
const BIG = 140;
const METHODS = ['按要做的事去搜', '让 AI 帮你找', 'Awesome 清单'];
const CW = 560, CH = 150, CG = 40, CY = 420;
const NUM = 78, NUM_L = 36, TXT_L = NUM_L + NUM + 24, TS = 52;
const cardBox = (i: number): Box => ({ x: 960 - (3 * CW + 2 * CG) / 2 + i * (CW + CG), y: CY, w: CW, h: CH });
export const S06_PLACEHOLDER = METHODS[0];

export const S06: React.FC = () => {
  const t = useT();
  const end = segSec(ID);
  const a1 = 0.02, a2 = cue(ID, 1), a3 = cue(ID, 2);
  const takeAt = end - 0.44;

  const w1 = dUnits(T1) * BIG + BIG * 1.4, w2 = dUnits(T2) * BIG + BIG * 1.4, H = BIG * 1.8;
  const grow = overshoot(t, a1, 0.5, 0.25, 0.04);
  const rewrite = q(t, a2 - 0.05, a2 + 0.4);
  const pillW = mix(w1, w2, rewrite);
  const center: Box = { x: 960 - pillW / 2, y: 470 - H / 2, w: pillW, h: H };
  let pill = between(LINE, center, clamp(grow, 0, 1.2));
  // 三个方法：胶囊上移缩小让位
  const up = q(t, a3 - 0.05, a3 + 0.45);
  const small = 0.55;
  const topBox: Box = { x: 960 - (w2 * small) / 2, y: 120, w: w2 * small, h: H * small };
  if (up > 0) pill = between(center, topBox, up);
  const textScale = pill.h / H;
  const take = q(t, takeAt, end - 0.02);
  const recede = take;

  return <Frame>
    {/* 大胶囊 */}
    <div style={{ ...abs(pill), borderRadius: Math.min(pill.w, pill.h) / 2, background: S.dark, boxShadow: grow > 0.3 ? S.capsuleShadow : undefined, overflow: 'hidden',
      opacity: 1 - recede, filter: recede > 0.01 ? `blur(${10 * recede}px)` : undefined }}>
      {[{ s: T1, k: 1 - rewrite, dy: -rewrite }, { s: T2, k: rewrite, dy: 1 - rewrite }].map((g, i) => g.k > 0.01 && <div key={i} style={{
        position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: g.k * clamp((t - a1 - 0.25) / 0.2),
        transform: `translateY(${g.dy * H * 0.5}px) scale(${textScale})`,
      }}><DisplayText text={g.s} size={BIG} hl={i === 1 ? '找项目' : undefined} /></div>)}
    </div>

    {/* 三个方法：黑色大胶囊，与上方“第一步 · 找项目”同一语言 */}
    {METHODS.map((m, i) => {
      const at = a3 + 0.08 + i * 0.06;
      const e = overshoot(t, at, 0.3, 0.15, 0.04);
      if (e <= 0) return null;
      const b0 = cardBox(i);
      const sc = clamp(e, 0, 1.2);
      const k = i === 0 ? take : 0;
      const bb = between(b0, SEARCH, k);
      const box: Box = { x: bb.x + (bb.w * (1 - sc)) / 2, y: bb.y + (bb.h * (1 - sc)) / 2, w: bb.w * sc, h: bb.h * sc };
      const z = box.h / CH;                                  // 内容随胶囊高度等比
      const white = q(k, 0.12, 0.6);                         // 黑 → 白
      const ch = Math.round(mix(25, 255, white)), cb = Math.round(mix(28, 255, white));
      const numOut = 1 - clamp(k / 0.35), iconIn = clamp((k - 0.55) / 0.3);
      const dispOut = 1 - clamp((k - 0.3) / 0.3), phIn = clamp((k - 0.35) / 0.3);
      const fade = i === 0 ? 1 : 1 - recede;
      const tx = mix(TXT_L, SEARCH.h * 0.95, k) * z;
      return <SearchShell key={i} box={box} iconOpacity={iconIn} style={{
        background: `rgb(${ch},${ch},${cb})`, borderRadius: mix(box.h / 2, 30 * (box.h / 150), k),
        boxShadow: k > 0.5 ? S.shadow : S.capsuleShadow, opacity: clamp(e * 3) * fade, zIndex: i === 0 ? 10 : 1,
        transform: i === 0 ? undefined : `scale(${mix(1, 0.9, recede)})`, filter: i !== 0 && recede > 0.01 ? `blur(${12 * recede}px)` : undefined,
      }}>
        {numOut > 0 && <div style={{ position: 'absolute', left: NUM_L * z, top: (CH - NUM) / 2 * z, width: NUM * z, height: NUM * z, borderRadius: NUM, background: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: numOut }}>
          <span style={{ ...textBase(44 * z, 900), color: S.ink, lineHeight: 1 }}>{i + 1}</span>
        </div>}
        {dispOut > 0 && <div style={{ position: 'absolute', left: tx, top: 0, bottom: 0, display: 'flex', alignItems: 'center', opacity: dispOut }}>
          <DisplayText text={m} size={TS * z} />
        </div>}
        {phIn > 0 && <div style={{ position: 'absolute', left: tx, top: 0, bottom: 0, display: 'flex', alignItems: 'center', opacity: phIn }}>
          <span style={{ ...textBase(54, 500), color: S.faint }}>{m}</span>
        </div>}
      </SearchShell>;
    })}

    <Sfx name="pop" at={a1 + 0.05} volume={0.45} />
    <Sfx name="whoosh-short" at={a2 - 0.05} volume={0.4} />
    <Sfx name="slide" at={a3} volume={0.4} />
    <Sfx name="pop" at={a3 + 0.2} volume={0.4} />
    <Sfx name="woosh" at={takeAt} volume={0.45} />
  </Frame>;
};
