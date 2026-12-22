// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S11：T15h BenchmarkTable 的“逐格落下（黑圆章对勾 / 淡灰叉）”动作 + T01h CautionTag 的“注意”方章盖下（本期适配，见 s11-LazyPage）。
// 观众要看懂的变化：名次前三抬起成候选卡 → 换成本期 S03 那一段的真实前三 → 三行评审表逐行落下“用 / 不用 + 理由”
//   → 以前 Codex 偷懒交的纯大字页压到前景、自己打出大字 → “注意”章盖下：不能偷懒写大字页。
// 首帧 = S10 末态（“现在”名次表 + 成片条）。末态（交给 S12）：盖了章的大字页（LAZY_PAGE）+ 黑胶囊，其余已退干净。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { cue } from '../lib/shell';
import { S, clamp, mix, p, q, springAt, textWidth, typed } from '../kit/theme';
import { Box, Frame, Pill, Sfx, Surface, abs, between, textBase, useT } from '../kit/ui';
import { RANK_TOP_END, rankRow, stripCell } from '../components/handoff';
import { NEW_THUMB, NOW5, R_THUMB, RankFace, RankHeader, StripCell, StripLabel } from '../components/s10-Rank';
import { MonoText } from '../components/s09-Hits';
import { LAZY_TEXT, LazyPage } from '../components/s11-LazyPage';

const ID = 'S11';
const c = (n: number) => cue(ID, n);

// 本期 S03“吃力在哪里呢”这一段的前三名与真实取舍
const PICKS = [
  { id: 'T12i', name: '问题大字落定', thumb: NEW_THUMB('fred-wave3-40', 'T12i-QuestionBeat'), use: true, why: '口播就是一个问题' },
  { id: 'T21b', name: '问题被答案接上', thumb: NEW_THUMB('fred-wave3-40', 'T21b-QAResolve'), use: false, why: '没有现成的问答对' },
  { id: 'T14e', name: '三个关键数字', thumb: NEW_THUMB('fred-wave3-40', 'T14e-StatTriplet'), use: false, why: '口播里没有具体数字' },
];

// 候选卡（3 张同尺寸）
const CARD_W = 440, CARD_TH = 248, CARD_H = CARD_TH + 74, CARD_GAP = 60, CARD_Y = 330;
const cardBox = (i: number): Box => ({ x: 960 - (3 * CARD_W + 2 * CARD_GAP) / 2 + i * (CARD_W + CARD_GAP), y: CARD_Y, w: CARD_W, h: CARD_H });
// 评审表
const TX = 200, TW = 1520, ROW_H = 150, ROW_GAP = 22, TY = 290;
const tRow = (i: number): Box => ({ x: TX, y: TY + i * (ROW_H + ROW_GAP), w: TW, h: ROW_H });
const TH_W = 208, TH_H = 117;
const COL_USE = 760, COL_WHY = 920;      // 相对表行左边
const HEAD = [{ x: 0, w: 520, text: '前三名' }, { x: COL_USE - 30, w: 160, text: '用不用' }, { x: COL_WHY, w: 600, text: '为什么' }];

function CheckStamp({ d, pop, draw }: { d: number; pop: number; draw: number }) {
  return <div style={{ width: d, height: d, borderRadius: d / 2, background: S.dark, transform: `scale(${pop})`, boxShadow: '0 6px 12px #0003', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <svg width={d * 0.62} height={d * 0.62} viewBox="0 0 24 24"><path d="M4 12.6 L9.8 18.2 L20.2 5.8" pathLength={1} fill="none" stroke="#fff" strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - draw} /></svg>
  </div>;
}
function Cross({ d, draw }: { d: number; draw: number }) {
  return <svg width={d * 0.6} height={d * 0.6} viewBox="0 0 24 24" style={{ overflow: 'visible' }}>
    <path d="M5 5 L19 19" pathLength={1} stroke={S.faint} strokeWidth={4.2} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - clamp(draw * 2)} />
    <path d="M19 5 L5 19" pathLength={1} stroke={S.faint} strokeWidth={4.2} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - clamp(draw * 2 - 1)} />
  </svg>;
}

export const S11: React.FC = () => {
  const t = useT();

  // ---- 时间 ----
  const liftAt = c(0);                                  // 0.34 前三抬起
  const lf = q(t, liftAt, liftAt + 0.6);
  const restOut = q(t, liftAt, liftAt + 0.45);
  const chipAt = liftAt + 0.95;                         // “每一段”——段落签
  const flipAt = (i: number) => chipAt + 0.3 + i * 0.16;
  const tableAt = c(1) - 0.05;                          // 3.21 卡 → 评审表
  const tb = q(t, tableAt, tableAt + 0.6);
  const decideAt = (i: number) => c(1) + 0.6 + i * 0.95;
  const lazyAt = c(2);                                  // 7.30 以前 Codex 偷懒
  const recede = q(t, lazyAt, lazyAt + 0.55);
  const pageIn = p(t, lazyAt + 0.1, lazyAt + 0.6);
  const typeA = c(3) + 0.05, typeB = typeA + 0.75;      // 9.40 自己写一个大字
  const stampAt = c(4);                                  // 10.46 然后去呈现了 → 注意章
  const slam = springAt(t, stampAt, 0.55);
  const ext = p(t, stampAt + 0.22, stampAt + 0.7);

  const matW = 1 - recede;

  return <Frame>
    {/* —— 材料层：名次表 / 候选卡 / 评审表（偷懒页进来时整体退后、退干净） —— */}
    {matW > 0 && <div style={{ position: 'absolute', inset: 0, opacity: matW, transform: `scale(${mix(1, 0.92, recede)})`, filter: recede > 0.01 ? `blur(${recede * 14}px)` : undefined, transformOrigin: '960px 480px' }}>
      {/* S10 末态里不抬起的部分：表头、第 4–5 行、成片条 → 退后 */}
      {restOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - restOut, transform: `scale(${mix(1, 0.95, restOut)})`, transformOrigin: '960px 540px' }}>
        <RankHeader top={RANK_TOP_END} a="以前" b="现在" flip={1} caption="检索：数据" captionOpacity={1} />
        {[3, 4].map((i) => <RankFace key={i} item={NOW5[i]} rank={i} box={rankRow(i, RANK_TOP_END)} />)}
        <StripLabel />
        {NOW5.map((it, i) => <StripCell key={i} src={it.thumb} box={stripCell(i)} />)}
      </div>}

      {/* 前三行 → 候选卡 → 评审表左列 */}
      {[0, 1, 2].map((i) => {
        const row = rankRow(i, RANK_TOP_END);
        if (lf <= 0) return <RankFace key={i} item={NOW5[i]} rank={i} box={row} />;
        const card = cardBox(i);
        const tr = tRow(i);
        const leftCell: Box = { x: tr.x, y: tr.y, w: 520, h: tr.h };
        const box = tb > 0 ? between(card, leftCell, tb) : between(row, card, lf);
        const thumb0 = tb > 0 ? between({ x: 0, y: 0, w: CARD_W, h: CARD_TH }, { x: 20, y: (ROW_H - TH_H) / 2, w: TH_W, h: TH_H }, tb) : between(R_THUMB, { x: 0, y: 0, w: CARD_W, h: CARD_TH }, lf);
        const fl = q(t, flipAt(i), flipAt(i) + 0.4);
        const item = fl < 0.5 ? { id: NOW5[i].id, name: NOW5[i].name, thumb: NOW5[i].thumb } : PICKS[i];
        const sx = Math.abs(Math.cos(fl * Math.PI));
        const labelO = tb > 0 ? 1 - clamp(tb * 3) : clamp((lf - 0.6) / 0.4);
        return <div key={i} style={{ position: 'absolute', inset: 0, transformOrigin: `${box.x + box.w / 2}px ${box.y + box.h / 2}px`, transform: `scaleX(${Math.max(0.02, sx)})` }}>
          <Surface box={box} shadow={tb > 0 ? 'none' : S.shadow}>
            <Img src={staticFile(item.thumb)} style={{ ...abs(thumb0), objectFit: 'cover', borderRadius: tb > 0 ? 10 : 0 }} />
            <div style={{ position: 'absolute', left: 0, right: 0, top: CARD_TH, height: CARD_H - CARD_TH, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: labelO }}>
              {(() => { const fs = Math.min(34, (CARD_W - 50) / (textWidth(item.id, 1) * 1.04 + textWidth(item.name, 1) + 0.5)); return <><MonoText text={item.id} size={fs * 0.94} color={S.muted} /><span style={{ ...textBase(fs, 900), color: S.ink }}>{item.name}</span></>; })()}
            </div>
            {tb > 0 && <div style={{ position: 'absolute', left: 20 + TH_W + 22, top: 0, height: ROW_H, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8, opacity: clamp((tb - 0.6) / 0.4) }}>
              <MonoText text={item.id} size={30} color={S.muted} /><span style={{ ...textBase(Math.min(34, 240 / textWidth(item.name, 1)), 900), color: S.ink, lineHeight: 1.3 }}>{item.name}</span>
            </div>}
          </Surface>
          {/* 名次号：候选卡左上黑圆 */}
          {tb < 1 && <div style={{ position: 'absolute', left: box.x - 22, top: box.y - 22, width: 64, height: 64, borderRadius: 32, background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: clamp((lf - 0.5) / 0.3) * (1 - tb), ...textBase(38, 900), color: '#fff' }}>{i + 1}</div>}
        </div>;
      })}

      {/* 段落签：每一段都要挑 */}
      {t >= chipAt && tb < 1 && <Pill box={{ x: 960 - 330, y: 200, w: 660, h: 86 }} style={{ transform: `scale(${mix(0.5, 1, clamp(springAt(t, chipAt, 0.5)))})`, opacity: 1 - tb }}>
        <MonoText text="S03" size={38} color={S.accentDark} /><span style={{ ...textBase(40, 900), color: '#fff', marginLeft: 18 }}>“吃力在哪里呢”这一段</span>
      </Pill>}

      {/* 评审表：白行卡（左列就是上面变形过来的卡）+ 表头黑胶囊 + 逐行落下 */}
      {tb > 0 && <>
        {HEAD.map((h, k) => <Pill key={k} box={{ x: TX + h.x + (k === 0 ? 0 : 0), y: TY - 92, w: h.w, h: 66 }} style={{ opacity: tb, transform: `translateY(${(1 - tb) * -20}px)` }}>
          <span style={{ ...textBase(32, 900), color: '#fff' }}>{h.text}</span>
        </Pill>)}
        {PICKS.map((pk, i) => {
          const tr = tRow(i);
          const a = decideAt(i);
          const pop = springAt(t, a, 0.5);
          const draw = p(t, a + 0.1, a + 0.4);
          const why = p(t, a + 0.2, a + 0.6);
          return <Surface key={i} box={tr} style={{ opacity: tb, zIndex: -1 }}>
            {t >= a && <div style={{ position: 'absolute', left: COL_USE, top: 0, width: 100, height: ROW_H, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {pk.use ? <CheckStamp d={76} pop={mix(0.3, 1, pop)} draw={draw} /> : <Cross d={76} draw={draw} />}
            </div>}
            {t >= a && <div style={{ position: 'absolute', left: COL_WHY, top: 0, height: ROW_H, display: 'flex', alignItems: 'center', clipPath: `inset(-20% ${100 * (1 - why)}% -20% 0)` }}>
              <span style={{ ...textBase(48, 900), color: pk.use ? S.ink : S.muted }}>{pk.use ? '用：' : '不用：'}{pk.why}</span>
            </div>}
          </Surface>;
        })}
      </>}
    </div>}

    {/* —— 偷懒的大字页（以前 Codex 交的）→ 注意章 —— */}
    {t >= lazyAt + 0.1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(pageIn * 1.5), transform: `scale(${mix(1.1, 1, pageIn)})`, transformOrigin: '960px 440px' }}>
      <LazyPage shown={typed(LAZY_TEXT, t, typeA, typeB)} codex={p(t, lazyAt + 0.55, lazyAt + 0.9)} slam={slam} ext={ext}
        cursor={t < typeB + 0.3 && Math.floor(t * 2.4) % 2 === 0} />
    </div>}

    <Sfx name="woosh" at={liftAt} volume={0.4} />
    <Sfx name="whoosh-short" at={flipAt(0)} volume={0.35} />
    <Sfx name="slide" at={tableAt} volume={0.4} />
    {PICKS.map((_, i) => <Sfx key={i} name="pop" at={decideAt(i)} volume={0.4} />)}
    <Sfx name="woosh" at={lazyAt} volume={0.45} />
    <Sfx name="typing" at={typeA} duration={Math.round((typeB - typeA) * 60)} volume={0.4} />
    <Sfx name="whoosh-short" at={stampAt - 0.05} volume={0.45} />
    <Sfx name="pop" at={stampAt + 0.15} volume={0.45} />
  </Frame>;
};
