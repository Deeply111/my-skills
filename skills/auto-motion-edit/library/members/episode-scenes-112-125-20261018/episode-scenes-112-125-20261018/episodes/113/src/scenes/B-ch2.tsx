// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// B 组第二章（S09–S11）：什么叫部署、为什么普通电脑跑不动。
import React from 'react';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, Spotlight, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, FrostLayer, Shot, sinkStyle, viewAt } from '../components/episode-kit/ep';
import { MarkIcon, SourceTag } from '../components/episode-kit/g4';
import { ChapterMerge, HeaderStay, MarkPill, moveBox, sinkK, slam, wd } from '../components/episode-kit/chap';
import { Bar, FileGlyph, GpuGlyph, Laptop, ServerGlyph, TableGlyph } from './B-icons';

// ============ S09 部署 = 下载 → 放上机器 → 跑起来 ============
// 动作来源：T12s ChapterMerge（第 2 章过渡）；三张同尺寸步骤卡逐张点亮 = T20j 步骤点亮（121 StepChain 的卡片版）；
// 结论 = 白色毛玻璃（FrostLayer light）上放 T01f 黑胶囊“这就叫部署”（黑白交替：本章第一次用白磨砂）。
const SW = 480, SH = 440, SGAP = 80;
const POS = (n: number, i: number) => 960 - (n * SW + (n - 1) * SGAP) / 2 + i * (SW + SGAP);
const SY = 250;
export const S09: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S09', n);
  const C1 = c(1), C2 = c(2), END = segSec('S09');
  const A1 = Math.max(1.55, C1), A2 = C2 + 0.05, A3 = wd('S09', 2, '运行起来') - 0.3, DEF = wd('S09', 2, '这就叫');
  const lit = [A1, A2, A3];
  const k2 = quintic(t, A2 - 0.05, A2 + 0.45), k3 = quintic(t, A3 - 0.05, A3 + 0.45);
  const SX = (i: number) => mix(mix(POS(1, i), POS(2, i), k2), POS(3, i), k3);
  const sink = sinkK(t, END, 0.35);
  const dl = p(t, A1 + 0.3, A2 - 0.1);
  return <Frame brand={false}>
    <ChapterMerge t={t} prev={1} now={2} at={0} />
    <div style={{ ...sinkStyle(sink) }}>
      {[0, 1, 2].map((i) => {
        const at = lit[i];
        if (t < at) return null;
        const e = settle(t, at, 0.55);
        const box: Box = { x: SX(i), y: SY, w: SW, h: SH };
        const dark = i === 2;
        return <div key={i} style={{ ...abs(box), borderRadius: 36, background: dark ? S.dark : '#fff', boxShadow: dark ? S.capsuleShadow : S.shadow,
          opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 70}px)` }}>
          <div style={{ position: 'absolute', left: 32, top: 28, width: 66, height: 66, borderRadius: 33, background: dark ? '#fff' : S.dark, ...center }}>
            <span style={{ ...textBase(38, 900), color: dark ? S.ink : '#fff' }}>{i + 1}</span>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 76, height: 196, ...center }}>
            {i === 0 && <div style={{ position: 'relative', width: 190, height: 190, ...center }}><FileGlyph w={132} color={S.dark} ink="#fff" />
              <svg width={72} height={72} viewBox="0 0 24 24" style={{ position: 'absolute', right: -6, bottom: -4 }}><circle cx="12" cy="12" r="11" fill={S.accent} /><path d="M12 6v9M8 12l4 4 4-4" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></div>}
            {i === 1 && <ServerGlyph w={200} running={0} />}
            {i === 2 && <div style={{ width: 250, height: 196, borderRadius: 28, background: '#fff', ...center }}><ServerGlyph w={190} running={t >= A3 + 0.2 ? 1 : 0} /></div>}
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', ...textBase(58, 900), color: dark ? '#fff' : S.ink }}>{['下载模型', '放到机器上', '跑起来'][i]}</div>
          {i === 0 && <Bar x={70} y={382} w={SW - 140} h={16} v={dl} />}
          {i === 2 && t >= A3 + 0.2 && <div style={{ position: 'absolute', left: 0, right: 0, top: 372, ...center, gap: 10, opacity: p(t, A3 + 0.2, A3 + 0.45) }}>
            <span style={{ width: 16, height: 16, borderRadius: 8, background: '#ffffff' }} /><span style={{ ...textBase(36, 900), color: '#ffffff' }}>运行中</span></div>}
        </div>;
      })}
      {[0, 1].map((i) => t >= lit[i + 1] - 0.1 && <div key={i} style={{ position: 'absolute', left: SX(i) + SW + 18, top: SY + SH / 2 - 26, width: SGAP - 36, height: 52, ...center, opacity: p(t, lit[i + 1] - 0.1, lit[i + 1] + 0.15) }}>
        <svg width={54} height={40} viewBox="0 0 54 40"><path d="M4 20h40M30 6l14 14-14 14" stroke={S.dark} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>)}
      <FrostLayer t={t} at={DEF - 0.05} tone="light">
        <BlackPill t={t} cx={960} cy={470} text="这就叫 部署" keyWord="部署" size={110} at={DEF + 0.05} />
      </FrostLayer>
    </div>
    <Brand />
    <Sfx name="woosh" at={0.0} volume={0.4} />
    <Sfx name="pop" at={0.55} volume={0.45} />
    <Sfx name="whoosh-short" at={1.3} volume={0.3} />
    {lit.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.38} />)}
    <Sfx name="whoosh-short" at={DEF - 0.05} volume={0.35} />
    <Sfx name="pop" at={DEF + 0.05} volume={0.5} />
  </Frame>;
};

// ============ S10 电脑跑不动 / 270 亿参数 / 显存像桌子 ============
// 动作来源：电脑 + 卡住的进度 = 113 v1 b-CapacityFit 的“装不下”逻辑（本期改成真实比例笔记本）；117 UseCard 叉胶囊；
// “27B = 270 亿”= T14 数字落定滚动；显存 → 桌子 = 113 v1 b-MetaphorMorph（显卡卡与桌子并排、“就像”）；
// 参数块铺满桌面 = T13c CapacityFit 逐格填满，满了打勾“开工”。
const LAP: Box = { x: 560, y: 222, w: 800, h: 470 };
const GPU_C: Box = { x: 130, y: 300, w: 540, h: 440 };
const TABLE: Box = { x: 800, y: 300, w: 990, h: 500 };
const COLS = 9, ROWS = 3, BLK = 92, BGAP = 12;
/** S10 末态交给 S11 的 52GB 黑卡（S11 首帧同一几何） */
export const MODEL_CARD: Box = { x: 560, y: 250, w: 800, h: 440 };
export const S10: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S10', n);
  const C1 = c(1), C2 = c(2), C3 = c(3), C4 = c(4), END = segSec('S10');
  const N270 = wd('S10', 2, '270');
  const lapIn = settle(t, 0.05, 0.6), lapOut = quintic(t, C2 - 0.1, C2 + 0.35);
  const load = Math.min(0.22, p(t, 0.4, C1) * 0.22);
  const stuck = t >= C1;
  const numIn = t >= C2;
  const numUp = quintic(t, C3 - 0.1, C3 + 0.45);
  const cnt = p(t, N270, N270 + 0.8);
  const gpuIn = settle(t, C3 + 0.05, 0.6), tblIn = settle(t, C3 + 0.45, 0.6);
  const tabletop = TABLE.y + TABLE.h - 170;
  const gridW = COLS * BLK + (COLS - 1) * BGAP;
  const gx = TABLE.x + (TABLE.w - gridW) / 2;
  const fillDur = 1.6;
  const full = C4 + 0.2 + fillDur + 0.05;
  // 段尾：其余对象沉出，桌上参数块收拢成 S11 开头的“JEV-27B 完整版”黑卡（同一几何 MODEL_CARD）
  const GAT = END - 0.75;
  const sink = quintic(t, GAT, GAT + 0.45);
  const gat = quintic(t, GAT, END - 0.25);
  const cardE = p(t, END - 0.5, END - 0.12);
  // 数字胶囊位置：中央大 → 上方小
  const nCy = mix(470, 170, numUp), nSize = mix(150, 70, numUp);
  return <Frame brand={false}>
    <HeaderStay t={t} ch={2} />
    <div style={{ ...sinkStyle(sink), opacity: 1 - p(t, GAT, GAT + 0.3) }}>
      {/* 电脑 */}
      {lapOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(lapIn * 3) * (1 - lapOut), transform: `translateY(${(1 - clamp(lapIn)) * 60 + lapOut * 200}px) scale(${mix(1, 0.9, lapOut)})`, transformOrigin: '960px 500px' }}>
        <Laptop box={LAP} dim={stuck ? p(t, C1, C1 + 0.3) * 0.2 : 0}>
          <div style={{ position: 'absolute', left: 50, top: 60, ...textBase(46, 900), color: S.ink }}>加载 JEV-27B…</div>
          <Bar x={50} y={150} w={540} h={28} v={load} color={stuck ? '#b0b0b8' : S.dark} />
          <div style={{ position: 'absolute', left: 50, top: 200, ...textBase(40, 900), color: S.muted, fontVariantNumeric: 'tabular-nums' }}>{Math.round(load * 100)}%</div>
          {stuck && <div style={{ position: 'absolute', left: 0, right: 0, top: 284, textAlign: 'center', ...textBase(44, 900), color: '#19191c', opacity: p(t, C1 + 0.1, C1 + 0.35) }}>显存不足</div>}
        </Laptop>
        <BlackPill t={t} cx={960} cy={128} text="我的电脑 能跑吗？" keyWord="能跑吗" size={54} at={0.1} out={C2 - 0.2} />
        <MarkPill t={t} at={C1 + 0.05} cx={960} cy={800} mark="bad" text="基本跑不动" size={48} dark />
      </div>}
      {/* 27B = 270 亿参数 */}
      {numIn && (() => {
        const sl = slam(t, C2, 0.28, 1.4);
        const txt1 = '27B', H = nSize * 1.7;
        const w1 = textWidth(txt1, nSize) + H * 0.8;
        const rest = `= ${Math.round(270 * cnt)} 亿个参数`;
        const w2 = textWidth('= 270 亿个参数', nSize * 0.62) + 20;
        const tot = w1 + 30 + (t >= N270 ? w2 : 0);
        const x0 = 960 - tot / 2;
        return <>
          <div style={{ position: 'absolute', left: x0, top: nCy - H / 2, width: w1, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center, transform: `scale(${sl.s})`, opacity: sl.o, zIndex: 40 }}>
            <span style={{ ...textBase(nSize, 900), color: S.accentDark, lineHeight: 1 }}>{txt1}</span>
          </div>
          {t >= N270 && <div style={{ position: 'absolute', left: x0 + w1 + 30, top: nCy - nSize * 0.45, opacity: p(t, N270, N270 + 0.25), zIndex: 40 }}>
            <span style={{ ...textBase(nSize * 0.62, 900), color: S.ink, fontVariantNumeric: 'tabular-nums' }}>{rest}</span>
          </div>}
        </>;
      })()}
      {/* 显存 = 桌子 */}
      {t >= C3 + 0.05 && <div style={{ ...abs(GPU_C), borderRadius: 36, background: '#fff', boxShadow: S.shadow, opacity: clamp(gpuIn * 3), transform: `translateY(${(1 - clamp(gpuIn)) * 70}px)` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 56, ...center }}><GpuGlyph w={360} /></div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 268, textAlign: 'center', ...textBase(70, 900), color: S.ink }}>显存</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 362, textAlign: 'center', ...textBase(38, 900), color: S.muted }}>显卡上的工作空间</div>
      </div>}
      {t >= C3 + 0.3 && <div style={{ position: 'absolute', left: GPU_C.x + GPU_C.w + 20, top: 480, width: TABLE.x - GPU_C.x - GPU_C.w - 40, ...center, opacity: p(t, C3 + 0.3, C3 + 0.55) }}>
        <div style={{ height: 76, padding: '0 26px', borderRadius: 38, background: S.dark, ...center }}><span style={{ ...textBase(40, 900), color: '#fff' }}>就像</span></div>
      </div>}
      {t >= C3 + 0.45 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(tblIn * 3), transform: `translateY(${(1 - clamp(tblIn)) * 70}px)` }}>
        <TableGlyph box={TABLE} />
        <div style={{ position: 'absolute', left: TABLE.x, width: TABLE.w, top: TABLE.y + TABLE.h - 112, textAlign: 'center', ...textBase(44, 900), color: S.ink }}>一张桌子</div>
        <div style={{ position: 'absolute', left: TABLE.x, width: TABLE.w, top: TABLE.y - 6, textAlign: 'center', opacity: p(t, C4 + 0.1, C4 + 0.4) * (1 - p(t, full - 0.1, full + 0.1)) }}>
          <span style={{ ...textBase(40, 900), color: S.muted }}>模型参数先摆上桌</span>
        </div>
        {t >= full && <MarkPill t={t} at={full} cx={TABLE.x + TABLE.w / 2} cy={TABLE.y + TABLE.h + 40} mark="good" text="摆满了，开工" size={44} dark />}
      </div>}
    </div>
    {/* 参数块（不随沉出走：段尾收拢进 52GB 黑卡） */}
    {t >= C4 + 0.2 && Array.from({ length: COLS * ROWS }).map((_, k) => {
      const r = Math.floor(k / COLS), col = k % COLS;
      const at = C4 + 0.2 + (k / (COLS * ROWS)) * fillDur;
      if (t < at) return null;
      const e = p(t, at, at + 0.3);
      const x = gx + col * (BLK + BGAP), y = tabletop - (r + 1) * (BLK * 0.72 + BGAP);
      const tx = 960 + (x + BLK / 2 - (gx + gridW / 2)) * 0.28 - BLK / 2, ty = 470 + (y - 500) * 0.28 - BLK * 0.36;
      const gx2 = mix(x, tx, gat), gy2 = mix(y - (1 - e) * 120, ty, gat);
      return <div key={k} style={{ position: 'absolute', left: gx2, top: gy2, width: BLK, height: BLK * 0.72, borderRadius: 12, background: (k * 7) % 5 === 0 ? S.accent : '#3a3a40',
        opacity: clamp(e * 3) * (1 - cardE), transform: `scale(${mix(1, 0.4, gat)})`, zIndex: 5 }} />;
    })}
    {cardE > 0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(cardE * 2), transform: `scale(${mix(0.55, 1, cardE)})`, transformOrigin: '960px 470px', zIndex: 6 }}><ModelCard num={0} /></div>}
    <Brand />
    <Sfx name="pop" at={0.1} volume={0.4} />
    <Sfx name="pop" at={C1 + 0.05} volume={0.4} />
    <Sfx name="woosh" at={C2} volume={0.4} />
    <Sfx name="scroll" at={N270} volume={0.25} keep />
    <Sfx name="whoosh-short" at={C3 + 0.05} volume={0.35} />
    <Sfx name="pop" at={C3 + 0.45} volume={0.35} />
    {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} name="pop" at={C4 + 0.2 + i * 0.4} volume={0.22} />)}
    <Sfx name="pop" at={full} volume={0.45} />
    <Sfx name="woosh" at={GAT} volume={0.35} />
  </Frame>;
};

/** “JEV-27B 完整版 · NN GB”黑卡（S10 末态 = S11 首态） */
function ModelCard({ num }: { num: number }) {
  return <div style={{ ...abs(MODEL_CARD), borderRadius: 44, background: S.dark, boxShadow: S.capsuleShadow }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center', ...textBase(52, 900), color: '#c9c9cf' }}>JEV-27B 完整版</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 150, ...center, alignItems: 'baseline', gap: 20 }}>
      <span style={{ ...textBase(210, 900), color: S.accentDark, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{num}</span>
      <span style={{ ...textBase(92, 900), color: '#fff' }}>GB</span>
    </div>
  </div>;
}

// ============ S11 52GB / 80GB / 8–24GB ============
// 动作来源：数字卡 = T14 数字落定；HF 模型页截图 = 117 v2b PageView 推近（ep.tsx Shot/viewAt）+ INT02 Spotlight 局部压暗；
// 容量条 = T13c CapacityFit（52GB 横条依次放进 8 / 24 / 80GB 显存槽，溢出部分灰色，一半线 26GB）；
// 结论 = T01f 黑胶囊；段尾沉出（sinkStyle），只留章节头 → S12 ChapterDecode。
const HF_W = 3080, HF_H = 1590;
const HFW: Box = { x: 100, y: 190, w: 1720, h: 560 };
const PX = 15;             // 每 GB 像素
const TX = 560;            // 槽起点（80GB 槽到 1760）
const ROWY = [390, 540, 690];
const CAPS = [{ g: 8, name: '8GB', sub: '入门游戏卡' }, { g: 24, name: '24GB', sub: '高端游戏卡' }, { g: 80, name: '80GB', sub: '专业卡' }];
const MB_Y = 240, RH = 96;
export const S11: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S11', n);
  const C1 = c(1), C2 = c(2), C3 = c(3), C4 = c(4), C5 = c(5), END = segSec('S11');
  const W8 = wd('S11', 2, '8~24'), W24 = W8 + 0.6;
  const blockOut = quintic(t, C1 - 0.1, C1 + 0.35);   // 首帧 = S10 末态黑卡（不再入场）
  const hfIn = settle(t, C1, 0.6), hfOut = quintic(t, C2 - 0.15, C2 + 0.25);
  // 整块代码完整入画（左右各留 ≥24px，不截字）：源 x 64–2860 → 窗宽 1720；轻推 0.56→0.598
  const v = viewAt(t, { fx: 1462, fy: 470, s: 0.56 }, [{ t: C1 + 0.6, to: { fx: 1462, fy: 470, s: (HFW.w - 48) / 2796 } }]);
  const spot = p(t, C1 + 1.05, C1 + 1.3);
  const SPOT_SRC = { x: 1835, y: 446, w: 895, h: 66 };
  const spotBox = { x: (SPOT_SRC.x - v.fx) * v.s + HFW.w / 2, y: (SPOT_SRC.y - v.fy) * v.s + HFW.h / 2, w: SPOT_SRC.w * v.s, h: SPOT_SRC.h * v.s };
  const barsIn = t >= C2 - 0.05;
  const drops = [W8, W24, C4 + 0.15];
  const half = p(t, C3 + 0.05, C3 + 0.4);
  const sink = sinkK(t, END, 0.4);
  const row80 = settle(t, C4, 0.5);
  return <Frame brand={false}>
    <HeaderStay t={t} ch={2} />
    <div style={{ ...sinkStyle(sink) }}>
      {/* 52GB 数字卡 */}
      {blockOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - blockOut, transform: `translateY(${-blockOut * 120}px) scale(${mix(1, 0.85, blockOut)})`, transformOrigin: '960px 470px' }}>
        <ModelCard num={Math.round(52 * p(t, 0.15, 0.9))} />
      </div>}
      {/* HF Quick start */}
      {t >= C1 && hfOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(hfIn * 3) * (1 - hfOut), transform: `translateY(${(1 - clamp(hfIn)) * 80 + hfOut * 160}px)` }}>
        <Shot src="media/hf-quickstart.png" w={HF_W} h={HF_H} box={HFW} view={v} radius={28} />
        <div style={{ ...abs(HFW), borderRadius: 28, overflow: 'hidden', pointerEvents: 'none' }}><Spotlight rects={[spotBox]} amount={spot} dim={0.5} pad={10} radius={14} /></div>
        <BlackPill t={t} cx={960} cy={840} text="作者建议：80GB 以上显存" keyWord="80GB" size={56} at={C1 + 1.2} out={C2 - 0.2} />
        <SourceTag t={t} at={C1 + 0.2} out={C2 - 0.15} text="HuggingFace · autotrust/JEV-27B-VL" />
      </div>}
      {/* 容量条 */}
      {barsIn && <>
        {/* 模型条 */}
        {(() => { const e = settle(t, C2 - 0.05, 0.55); return <div style={{ position: 'absolute', left: TX, top: MB_Y - RH / 2, width: 52 * PX, height: RH, borderRadius: 20, background: S.dark, boxShadow: S.capsuleShadow,
          ...center, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * -40}px)` }}>
          <span style={{ ...textBase(44, 900), color: '#fff' }}>JEV-27B 完整版 · <span style={{ color: S.accentDark }}>52GB</span></span></div>; })()}
        <div style={{ position: 'absolute', left: 150, top: MB_Y - 26, ...textBase(44, 900), color: S.muted, opacity: p(t, C2, C2 + 0.3) }}>模型</div>
        {CAPS.map((cp, i) => {
          const ap = i < 2 ? settle(t, i === 0 ? W8 - 0.35 : W24 - 0.35, 0.45) : row80;
          const shown = i < 2 ? t >= (i === 0 ? W8 - 0.35 : W24 - 0.35) : t >= C4;
          if (!shown) return null;
          const y = ROWY[i];
          const d = drops[i];
          const dropE = quintic(t, d, d + 0.45);
          const fits = cp.g >= 52;
          const fitW = Math.min(52, cp.g) * PX, overW = Math.max(0, 52 - cp.g) * PX;
          return <div key={i} style={{ position: 'absolute', inset: 0, opacity: clamp(ap * 3), transform: `translateY(${(1 - clamp(ap)) * 40}px)` }}>
            <div style={{ position: 'absolute', left: 150, top: y - 50, ...textBase(52, 900), color: S.ink }}>{cp.name}</div>
            <div style={{ position: 'absolute', left: 150, top: y + 12, ...textBase(36, 900), color: S.muted }}>{cp.sub}</div>
            {/* 显存槽 */}
            <div style={{ position: 'absolute', left: TX, top: y - RH / 2, width: cp.g * PX, height: RH, borderRadius: 20, background: '#ececf0', boxShadow: 'inset 0 2px 6px #0001' }} />
            {/* 放进来的模型条 */}
            {t >= d && <>
              <div style={{ position: 'absolute', left: TX, top: mix(MB_Y, y, dropE) - RH / 2 + 8, width: fitW, height: RH - 16, borderRadius: 16, background: S.dark, opacity: clamp(dropE * 4) }} />
              {overW > 0 && <div style={{ position: 'absolute', left: TX + fitW, top: mix(MB_Y, y, dropE) - RH / 2 + 8, width: overW, height: RH - 16, borderRadius: '0 16px 16px 0',
                background: 'repeating-linear-gradient(135deg, #d0d0d6 0 14px, #e8e8ec 14px 28px)', opacity: clamp(dropE * 4) }} />}
              {dropE > 0.9 && (fits
                ? <div style={{ position: 'absolute', left: TX + 52 * PX + 24, top: y - 30, display: 'flex', alignItems: 'center', gap: 12 }}><MarkIcon mark="good" r={30} t={t} at={d + 0.4} /><span style={{ ...textBase(40, 900), color: S.ink }}>放得下</span></div>
                : <div style={{ position: 'absolute', left: TX + 52 * PX + 24, top: y - 30, display: 'flex', alignItems: 'center', gap: 12 }}><MarkIcon mark="bad" r={30} t={t} at={d + 0.4} /><span style={{ ...textBase(40, 900), color: S.ink }}>放不下</span></div>)}
            </>}
          </div>;
        })}
        {/* 一半线 26GB */}
        {half > 0 && <>
          <div style={{ position: 'absolute', left: TX + 26 * PX - 3, top: MB_Y - RH / 2 - 10, width: 6, height: (ROWY[1] + RH / 2 + 10 - (MB_Y - RH / 2 - 10)) * half, borderRadius: 3, background: S.accent }} />
          <div style={{ position: 'absolute', left: TX + 26 * PX - 130, top: MB_Y - RH / 2 - 62, width: 260, textAlign: 'center', opacity: half }}>
            <span style={{ ...textBase(38, 900), color: S.accent }}>一半 26GB</span></div>
        </>}
        <BlackPill t={t} cx={960} cy={846} text="24GB 连一半都放不下" keyWord="一半" size={50} at={C3 + 0.15} out={C4 - 0.1} />
        <BlackPill t={t} cx={960} cy={846} text="这次跑：完整版" keyWord="完整版" size={52} at={C5 + 0.05} />
      </>}
    </div>
    <Brand />
    <Sfx name="pop" at={0.1} volume={0.4} />
    <Sfx name="whoosh-short" at={C1} volume={0.35} />
    <Sfx name="whoosh-short" at={C1 + 0.7} volume={0.25} />
    <Sfx name="pop" at={C1 + 1.45} volume={0.4} />
    <Sfx name="woosh" at={C2 - 0.1} volume={0.35} />
    {drops.map((d, i) => <Sfx key={i} name="pop" at={d + 0.4} volume={0.38} />)}
    <Sfx name="slide" at={C3 + 0.05} volume={0.3} />
    <Sfx name="pop" at={C5 + 0.05} volume={0.45} />
  </Frame>;
};
