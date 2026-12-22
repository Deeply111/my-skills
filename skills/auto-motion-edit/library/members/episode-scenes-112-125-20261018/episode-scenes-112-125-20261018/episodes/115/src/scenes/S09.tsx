// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S09 爆款复刻：动作来自 T12c-CaseTurn（道理胶囊缩小贴到案例卡上沿、案例卡以左边为轴翻入）、T09l-LinkCarry（地址拎起带进对话框）、
// T10a-ChatExtract（长回复的真实句条从原位拎起成要点）、T11d-AlternateFocus（两组画面轮流清晰、轮流退后）；kit Spotlight 局部压暗。场景为本期重写。
// 观众要看懂的变化：同行卖得好的链接 → 发给美图 → 它先拆出配色/构图/排版/卖点顺序 → 用我的南瓜灯重做一套：像，但不是照搬。
import React from 'react';
import { Sequence, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, ClickRing, Cursor, Frame, Sfx, Spotlight, between, center, textBase, useT } from '../kit/ui';
import { BIG, Brush, DotCanvas, FloatCard, LinkChip, RecWindow, Redact, Tag, fitRec, fullView, linkChipW, tagW } from '../components/mt';
import { sinkStyle, viewAt } from '../components/episode-kit/ep';
import { cue } from '../lib/shell';
import { Chain, ChainVideo, CHAIN, MythTile } from './S08';

const WIN: Box = { x: 310, y: 215, w: 1300, h: 731 };
// rec-peer.mp4（同行云朵灯 1688 页）0.8s 帧 Vision 实测（2560 源像素）
const PEER = {
  sales: { x: 2306, y: 333, w: 214, h: 50 },        // 全网销量4.7万（右侧被页面截断）
  rank: { x: 1558, y: 214, w: 395, h: 50 },         // 内置锂电池小夜灯榜 第1名
  badge: { x: 1376, y: 152, w: 118, h: 54 },        // 镇店之宝
  main: { x: 392, y: 384, w: 840, h: 860 },         // 主图
};
// rec-fk.mp4：1.5 文字进输入框，2.0 发送，2.5 气泡；静帧 b-fk-3.0 / b-fk-5.4 / b-fk-5.6（Vision 实测行框）
const FK = {
  input: { x: 23, y: 1155, w: 731, h: 257 },
  ref: { x: 126, y: 357, w: 226, h: 37 },
  url: { x: 128, y: 394, w: 582, h: 36 },           // 气泡里的链接第一行（b-fk-3.0 实测）           // 参考这个链接的风格
  mine: { x: 377, y: 357, w: 251, h: 37 },          // 用我的商品重新做一套
  done: { x: 33, y: 650, w: 550, h: 37 },           // 参考链接风格拆解完成……（5.4）
  color: { x: 33, y: 710, w: 699, h: 37 },          // 配色（5.4）
  layout: { x: 33, y: 241, w: 684, h: 37 },         // 构图（5.6）
  type: { x: 33, y: 371, w: 688, h: 37 },           // 排版（5.6）
  order: { x: 33, y: 501, w: 684, h: 38 },          // 卖点顺序（5.6）
  row: { x: 883, y: 565, w: 1300, h: 321 },         // 7.5 起画布上的 4 张（4K [1324,848,1950,481]）
};
const PEER_URL = 'detail.1688.com/offer/1016140912721.html';
// 品牌意见：录屏里的 1688 字样和完整网址打码（Redact，源像素）。b-fk-3.0 气泡里链接行；rec-fk 4.6–5.1s 同一行在 y≈320；同行页左上 1688 logo
const MASK_URL_STILL: Box[] = [{ x: 282, y: 390, w: 74, h: 40 }, { x: 512, y: 390, w: 122, h: 40 }];
const MASK_URL_REC: Box[] = MASK_URL_STILL.map((b) => ({ ...b, y: 316 }));
const MASK_PEER_LOGO: Box = { x: 58, y: 10, w: 148, h: 80 };
const BUBBLE_BG = 'rgba(221,232,250,0.86)', PAGE_BG = 'rgba(246,246,248,0.9)';
/** 本段打码：Redact 的毛玻璃再压一层与底色相近的实色，字完全读不出（mt.tsx 的 Redact 在气泡里还能认出 1688） */
const Mask = ({ r, bg }: { r: Box; bg: string }) => <><Redact r={r} /><div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 10, background: bg }} /></>;

// S09 末态 / S10 首态（交接共享）：画布上同行原图（沉下）与复刻主图（浮起）对照 + 两枚标签 + 结论胶囊
export const CMP_L: Box = { x: 330, y: 240, w: 560, h: 560 };
export const CMP_R: Box = { x: 1030, y: 240, w: 560, h: 560 };
export function CompareEnd() {
  return <>
    <DotCanvas>
      <FloatCard src="media/peer-main.jpg" box={CMP_L} lift={-1} />
      <FloatCard src="media/fk-main.jpg" box={CMP_R} lift={1} />
    </DotCanvas>
    <Tag t={99} at={-9} x={CMP_L.x + CMP_L.w / 2} y={180} text="同行爆款" size={40} dark={false} />
    <Tag t={99} at={-9} x={CMP_R.x + CMP_R.w / 2} y={180} text="我的南瓜灯" size={40} />
    <Tag t={99} at={-9} x={960} y={880} text="像，但不是照搬" keyWord="不是照搬" size={56} z={80} />
  </>;
}

// 道理胶囊（T12c）：居中大 → 缩小贴到窗口上沿左侧
function CasePill({ t, at, dock, out = 1e9 }: { t: number; at: number; dock: number; out?: number }) {
  const text = '进阶：爆款复刻', hl = '爆款复刻';
  const e = settle(t, at, 0.5);
  const o = quintic(t, out, out + 0.5);
  if (t < at || o >= 1) return null;
  const m = q(t, dock, dock + 0.6);
  const size = mix(104, 44, m), H = mix(104 * 1.85, 92, m);
  const w = textWidth(text, size) + H * 0.9;
  const smallW = textWidth(text, 44) + 92 * 0.9;
  const cx = mix(960, WIN.x + smallW / 2, m), cy = mix(470, WIN.y - 92 / 2 - 14, m);
  const i = text.indexOf(hl);
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow,
    ...center, opacity: clamp(e * 3) * (1 - o), transform: `translateY(${-o * 160}px) scale(${mix(0.85, 1, clamp(e))})`, zIndex: 70 }}>
    <span style={{ ...textBase(size, 400, S.display), color: '#fff' }}>{text.slice(0, i)}<span style={{ color: S.accentDark }}>{hl}</span></span>
  </div>;
}

export function S09() {
  const t = useT();
  const { fps } = useVideoConfig();
  const c = (n: number) => cue('S09', n);
  // —— 卡点 ——
  const sink = 0.12, pillAt = 0.3;
  const turn = c(1);                          // 2.08 “你看到同行……”：胶囊贴边、同行页翻入
  const goodLink = c(1) + 1.0;               // “卖得很好的链接”：销量、榜单压暗聚焦
  const cloud = c(2);                         // 4.0 “比如这款云朵灯”：推到主图
  const sendIt = c(2) + 1.35;                 // “直接把链接发给它”：地址拎起
  const swap = sendIt + 0.55;                 // 同行页退后，美图对话窗翻上来
  const FK0 = 1.1;                            // 美图窗出现时录屏所在秒
  const fkT = (tt: number) => FK0 + (tt - swap);
  const fkBubble = swap + (2.5 - FK0), fkStill3 = swap + (3.0 - FK0);
  const sayRef = c(3) + 0.05, sayMine = c(4) + 0.05;
  const notCopy = c(5);                        // 9.64 “不是把别人的图搬过来”：跳到拆解
  const analysisStill = notCopy + 0.8;         // 5.4 静帧
  const sayColor = 13.67, sayLayout = 14.17, sayType = 14.67, sayOrder = 15.17;
  const scroll56 = sayLayout - 0.25;           // 换 5.6 静帧（录屏里本来就是一跳）
  const regen = c(7);                          // 16.0 “再用我的南瓜灯重新生成”
  const regenRec = 7.4;
  const toCanvas = regen + 0.75;
  const alike = c(8), notSame = c(8) + 1.15;

  // —— 开头：S08 末态沉下 ——
  const sk = quintic(t, sink, sink + 0.55);

  // —— 窗口：同行页翻入（以左边为轴），推近；之后美图对话窗接管 ——
  const flip = quintic(t, turn, turn + 0.65);
  const swapE = quintic(t, swap, swap + 0.55);
  const outE = quintic(t, toCanvas, toCanvas + 0.55);
  const peerView = viewAt(t, fullView(WIN), [
    { t: goodLink - 0.3, to: fitRec(WIN, { x: 1290, y: 120, w: 1250, h: 300 }, 30) },
    { t: cloud - 0.1, to: fitRec(WIN, PEER.main, 10) },
  ]);
  const spot = p(t, goodLink + 0.2, goodLink + 0.5) * (1 - q(t, cloud - 0.2, cloud + 0.1));

  // 美图对话窗：输入框 → 气泡 → 拆解（5.4）→ 拆解（5.6）→ 画布 4 张
  const fkStill = t < notCopy ? 'media/b-fk-3.0.jpg' : t < analysisStill ? undefined : t < scroll56 ? 'media/b-fk-5.4.jpg' : t < regen ? 'media/b-fk-5.6.jpg' : undefined;
  // 录屏各段：Sequence 从该段开始计时，from = 该段开始时录屏所在秒
  const fkPhase = t < notCopy ? { at: swap, rec: FK0 } : t < regen ? { at: notCopy, rec: 4.6 } : { at: regen, rec: regenRec };
  const BUBBLE_VIEW = fitRec(WIN, { x: 20, y: 200, w: 760, h: 300 }, 20);
  const fkView = viewAt(t, BUBBLE_VIEW, [
    { t: notCopy, to: fitRec(WIN, { x: 20, y: 560, w: 760, h: 260 }, 20) },
    { t: scroll56 - 0.02, to: fitRec(WIN, { x: 20, y: 200, w: 760, h: 380 }, 20), dur: 0.03 },
    { t: regen, to: fitRec(WIN, FK.row, 20) },
  ]);
  const winShown = t >= turn && outE < 1;
  const flipStyle: React.CSSProperties = { transform: `perspective(2400px) rotateY(${mix(-88, 0, flip)}deg)`, transformOrigin: `${WIN.x}px 50%` };
  const peerBox: Box = between(WIN, { x: WIN.x + WIN.w * 0.1, y: 1120, w: WIN.w * 0.8, h: WIN.h * 0.8 }, clamp(swapE * 1.6));
  const fkIn = clamp((swapE - 0.3) / 0.7);
  const fkBox: Box = between({ ...WIN, y: WIN.y + 260 }, WIN, fkIn);
  const winOut = (b: Box): Box => between(b, { x: b.x + b.w * 0.15, y: 1150, w: b.w * 0.7, h: b.h * 0.7 }, outE);

  // 地址胶囊：在主图上方拎起 → 一条弧线直接落到已发送气泡里那行链接上（落点 = 窗口停稳后的屏幕位置），落定后原地化进链接、毛刷刷亮
  const chipUp = p(t, sendIt, sendIt + 0.35), chipFly = q(t, swap + 0.1, swap + 0.75);
  const landAt = swap + 0.75;
  const urlScreen = { x: WIN.x + WIN.w / 2 + (FK.url.x + FK.url.w / 2 - BUBBLE_VIEW.fx) * BUBBLE_VIEW.s, y: WIN.y + WIN.h / 2 + (FK.url.y + FK.url.h / 2 - BUBBLE_VIEW.fy) * BUBBLE_VIEW.s };
  const CHIP_W = linkChipW(PEER_URL, 34);
  const landS = (FK.url.w * BUBBLE_VIEW.s + 40) / CHIP_W;
  const chipX = mix(960, urlScreen.x, chipFly), chipY = mix(WIN.y + 120, urlScreen.y, chipFly) - Math.sin(Math.PI * chipFly) * 120;
  const chipGone = p(t, landAt + 0.05, landAt + 0.35);

  // 要点（T10a）：配色 / 构图 / 排版 / 卖点顺序 —— 从原文位置拎起，落成窗口下沿一排
  const pts = [{ text: '配色', at: sayColor }, { text: '构图', at: sayLayout }, { text: '排版', at: sayType }, { text: '卖点顺序', at: sayOrder }];
  const PS = 40, PG = 22;
  const shownW = pts.reduce((w, n, i) => w + (tagW(n.text, PS) + (i ? PG : 0)) * p(t, n.at + 0.15, n.at + 0.5), 0);
  let acc = 960 - shownW / 2;
  const ptsOut = toCanvas;

  // —— 画布对照（T11d）：同行原图 vs 我的复刻主图 ——
  const cv = p(t, toCanvas + 0.4, toCanvas + 0.9);
  const L = CMP_L, R = CMP_R;
  const both = p(t, alike, alike + 0.4);
  const flipFocus = p(t, notSame, notSame + 0.5);
  const leftLift = both * (1 - flipFocus) - flipFocus;
  const rightLift = both;
  const brand = !(winShown && flip > 0.98 && outE < 0.02);

  return <Frame brand={brand}>
    {/* 画布底（对照段） */}
    {t >= toCanvas && <DotCanvas style={{ opacity: cv }}>
      <FloatCard src="media/peer-main.jpg" box={{ ...L, y: L.y + (1 - cv) * 60 }} lift={leftLift} />
      <FloatCard src="media/fk-main.jpg" box={{ ...R, y: R.y + (1 - cv) * 60 }} lift={rightLift} />
    </DotCanvas>}
    {t >= toCanvas && <>
      <Tag t={t} at={toCanvas + 0.4} x={L.x + L.w / 2} y={180} text="同行爆款" size={40} dark={false} />
      <Tag t={t} at={toCanvas + 0.55} x={R.x + R.w / 2} y={180} text="我的南瓜灯" size={40} />
      <Tag t={t} at={notSame} x={960} y={880} text="像，但不是照搬" keyWord="不是照搬" size={56} z={80} />
    </>}

    {/* S08 末态：链路 + 两枚划掉的胶囊，沉下让位 */}
    {sk < 1 && <div style={sinkStyle(sk)}>
      <Chain t={99} />
      <ChainVideo box={CHAIN.video} />
      <MythTile t={99} i={0} at={-9} strike={-9} />
      <MythTile t={99} i={1} at={-9} strike={-9} />
    </div>}

    <CasePill t={t} at={pillAt} dock={turn} out={toCanvas} />
    {/* 胶囊在画布段退场 */}

    {/* 同行页（翻入、推近、压暗聚焦），之后退到左后 */}
    {winShown && swapE < 0.7 && <div style={{ position: 'absolute', inset: 0, ...flipStyle }}>
      <RecWindow src="media/rec-peer.mp4" from={0.5} box={winOut(peerBox)} view={peerView}>
        <Spotlight rects={[PEER.badge, PEER.rank, PEER.sales]} amount={spot} pad={8} radius={12} />
        <Mask r={MASK_PEER_LOGO} bg={PAGE_BG} />
      </RecWindow>
    </div>}
    {/* 卖得好的证据：数字上屏（原文） */}
    {t < cloud + 0.3 && <>
      <Tag t={t} at={goodLink + 0.35} out={cloud - 0.15} x={960} y={600} text="全网销量 4.7 万" keyWord="4.7 万" size={56} dark={false} z={80} />
      <Tag t={t} at={goodLink + 0.6} out={cloud - 0.15} x={960} y={720} text="小夜灯榜 第 1 名" keyWord="第 1 名" size={56} dark={false} z={80} />
    </>}
    {/* 美图对话窗 */}
    {winShown && t >= swap && <Sequence key={fkPhase.at} from={Math.round(fkPhase.at * fps)} layout="none"><RecWindow src="media/rec-fk.mp4" from={fkPhase.rec} box={winOut(fkBox)} view={fkView} still={fkStill}
      style={{ opacity: clamp(fkIn * 2.5) * (1 - clamp((outE - 0.7) / 0.3)), zIndex: 30 }}>
      {fkStill === 'media/b-fk-3.0.jpg' && MASK_URL_STILL.map((r, i) => <Mask key={i} r={r} bg={BUBBLE_BG} />)}
      {!fkStill && t < regen && t >= notCopy && MASK_URL_REC.map((r, i) => <Mask key={i} r={r} bg={BUBBLE_BG} />)}
      {fkStill === 'media/b-fk-3.0.jpg' && <>
        <Brush r={FK.ref} prog={p(t, sayRef, sayRef + 0.4)} />
        <Brush r={FK.mine} prog={p(t, sayMine, sayMine + 0.4)} />
      </>}
      {fkStill === 'media/b-fk-5.4.jpg' && <>
        <Spotlight rects={[FK.done, FK.color, { ...FK.color, y: FK.color.y + 37 }]} amount={p(t, analysisStill + 0.1, analysisStill + 0.4)} pad={8} />
        <Brush r={{ ...FK.color, w: 75 }} prog={p(t, sayColor, sayColor + 0.3)} />
      </>}
      {fkStill === 'media/b-fk-5.6.jpg' && <>
        <Brush r={{ ...FK.layout, w: 75 }} prog={p(t, sayLayout, sayLayout + 0.3)} />
        <Brush r={{ ...FK.type, w: 75 }} prog={p(t, sayType, sayType + 0.3)} />
        <Brush r={{ ...FK.order, w: 125 }} prog={p(t, sayOrder, sayOrder + 0.3)} />
      </>}
    </RecWindow></Sequence>}

    {/* 地址胶囊（T09l） */}
    {t >= sendIt && chipGone < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(chipUp * 3) * (1 - chipGone), zIndex: 90,
      transform: `translate(${chipX - 960}px, ${chipY - (WIN.y + 120)}px) scale(${mix(mix(0.8, 1, chipUp), landS, chipFly)})`, transformOrigin: `960px ${WIN.y + 120}px` }}>
      <LinkChip cx={960} cy={WIN.y + 120} size={34} text={PEER_URL} />
    </div>}

    {/* 拆解要点一排 */}
    {t < ptsOut + 0.4 && pts.map((n) => {
      const e = p(t, n.at + 0.15, n.at + 0.5);
      if (e <= 0) return null;
      const x = acc; acc += (tagW(n.text, PS) + PG) * e;
      return <Tag key={n.text} t={t} at={n.at + 0.15} out={ptsOut} x={x} y={880} anchor="left" text={n.text} size={PS} z={75} />;
    })}

    <Sfx name="whoosh-short" at={sink} volume={0.35} />
    <Sfx name="pop" at={pillAt} volume={0.45} />
    <Sfx name="woosh" at={turn} volume={0.45} />
    <Sfx name="pop" at={goodLink + 0.2} volume={0.3} />
    <Sfx name="pop" at={sendIt} volume={0.4} />
    <Sfx name="whoosh-short" at={swap} volume={0.45} />
    <Sfx name="pop" at={landAt} volume={0.4} />
    <Sfx name="whoosh-short" at={notCopy} volume={0.35} />
    {pts.map((n) => <Sfx key={n.text} name="pop" at={n.at + 0.15} volume={0.3} />)}
    <Sfx name="woosh" at={toCanvas} volume={0.4} />
    <Sfx name="pop" at={notSame} volume={0.45} />
  </Frame>;
}
