// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// C 组 S14–S21：四步实操（器灵真实录屏推近）→ 第 4 章实测结果 → 建议 → 收尾胶囊。
// 素材：deploy.mp4 / test.mp4 / results.mp4（1920 宽代理，坐标为源像素）。deploy 76–103 秒禁用；test 每帧遮“完全访问”（FULL_ACCESS）。
// 交接：S14 首帧 = 白底 + 顶部小号四步轨（第 1 步亮）→ 录屏窗从 REC 长出；S14–S17 同一个 REC 窗换素材、轨上点亮下一步；
// S16 末 = 窗内白玻璃 + 服务地址卡 → S17 首帧同态；S17 末 = 白底（窗与轨沉出）；S18 首 = ChapterZoom 进第 4 章；
// S18 末 = W4 窗 → S19 同窗换素材；S19 末 = W4 窗 + 结论胶囊 → S20 开头沉出；S20 末 = 两张选择卡 → S21 开头沉出；S21 末 = 一枚黑胶囊停稳接封底。
import React from 'react';
import { S, clamp, mix, p, q, quintic, settle, textWidth, typed } from '../kit/theme';
import { Box, Brand, ClickRing, Frame, Sfx, abs, between, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, View, fit, sinkStyle, viewAt } from '../components/episode-kit/ep';
import { CodexBox, CodexTag } from '../components/episode-kit/ckit';
import { ChapterZoom, HeaderStay, MarkPill, moveBox, sinkK, wd } from '../components/episode-kit/chap';
import { FULL_ACCESS, REC, Seg, StepRail } from '../components/e113';
import { Chain, ChoiceCard, clampV, CloudIcon, SERVICE_BOX, ServerIcon, ServiceCard, SlamPill, SpeedCard, WinGlass, WinSpot, growStyle, toScreen, toScreenPt } from './C-common';

const R = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h });
const mixV = (a: View, b: View, e: number): View => ({ fx: mix(a.fx, b.fx, e), fy: mix(a.fy, b.fy, e), s: mix(a.s, b.s, e) });
const BASE = REC.w / 1920;
const V0: View = { fx: 960, fy: 540, s: BASE };
/** 第 4 章大窗（左上留章节头） */
const W4: Box = { x: 180, y: 168, w: 1560, h: 877.5 };
const W4BASE = W4.w / 1920;

// ================= S14 第一步：选模型 =================
// 动作来源：118 S04 PageView 推近（viewAt 关键帧相机）+ INT02 Spotlight + INT03 浮起输入框打字（搜索胶囊为叠加层）+ e113 StepRail。
// 素材：deploy 0.7 秒冻结（灵魂选择页，JEV-27B-VL 第 1 张卡已“已选为灵魂”）→ 3.1 秒起播 0.75–2.3 秒（右栏量化选择）。
const S14_NAV = R(886, 38, 112, 50), S14_SEARCH = R(362, 160, 804, 50), S14_CARD = R(346, 327, 600, 386), S14_BTN = R(822, 348, 104, 42);
export const S14: React.FC = () => {
  const t = useT();
  const c1 = cue('S14', 1), END = segSec('S14');
  const SEARCH = wd('S14', 1, '搜索'), FOUND = wd('S14', 1, '找到它');
  const winIn = settle(t, 0, 0.55);
  const PLAY = SEARCH + 0.75;
  const v = viewAt(t, V0, [
    { t: 0.3, to: clampV(REC, fit(REC, R(340, 20, 1000, 230))) },
    { t: PLAY - 0.05, to: clampV(REC, fit(REC, R(330, 312, 640, 420))) },
  ]);
  const navSpot = p(t, 0.75, 1.0) * (1 - p(t, SEARCH - 0.2, SEARCH));
  const cardSpot = p(t, PLAY + 0.4, PLAY + 0.7);
  // 浮起搜索胶囊（叠加层，不冒充真实输入框）：在真实搜索框上方浮出，打 JEV，回车后落进页面
  const sb = toScreen(REC, v, S14_SEARCH);
  const sIn = settle(t, SEARCH - 0.15, 0.4), sOut = quintic(t, PLAY - 0.1, PLAY + 0.3);
  const word = typed('JEV', t, SEARCH + 0.1, SEARCH + 0.5);
  const enter = SEARCH + 0.62;
  const btn = toScreenPt(REC, v, S14_BTN.x + S14_BTN.w / 2, S14_BTN.y + S14_BTN.h / 2);
  return <Frame brand={false}>
    <div style={growStyle(REC, winIn)}>
      <Seg src="media/deploy.mp4" at={0} until={PLAY} from={0.7} freeze box={REC} view={v} />
      <Seg src="media/deploy.mp4" at={PLAY} until={END + 0.1} from={0.75} box={REC} view={v} />
      <WinSpot box={REC} view={v} rects={[S14_NAV]} amount={navSpot} />
      <WinSpot box={REC} view={v} rects={[S14_CARD]} amount={cardSpot} />
    </div>
    {sIn > 0 && sOut < 1 && (() => {
      const H = 104, w = 640, cx = sb.x + Math.min(sb.w, 900) / 2 + 40, cy = sb.y + sb.h / 2 - 70;
      return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: '#fff', zIndex: 70,
        boxShadow: '0 24px 44px rgba(0,0,0,0.22), 0 0 0 1.5px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: 22, paddingLeft: 36,
        opacity: clamp(sIn * 3) * (1 - sOut), transform: `translateY(${(1 - clamp(sIn)) * 30 + sOut * 60}px) scale(${mix(1, 0.6, sOut)})` }}>
        <svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke={S.ink} strokeWidth={2.4} strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 L20 20" /></svg>
        <span style={{ ...textBase(52, 900), color: S.ink }}>{word}</span>
        <span style={{ display: 'inline-block', width: 3, height: 50, marginLeft: -16, background: Math.floor(t * 2.4) % 2 ? S.ink : 'transparent' }} />
        <div style={{ marginLeft: 'auto', marginRight: 22, height: 64, padding: '0 26px', borderRadius: 32, background: S.dark, ...center, transform: `scale(${1 - 0.1 * p(t, enter, enter + 0.08) * (1 - p(t, enter + 0.1, enter + 0.25))})` }}>
          <span style={{ ...textBase(30, 900), color: '#fff' }}>搜索</span>
        </div>
      </div>;
    })()}
    <ClickRing x={btn.x} y={btn.y} t={t} at={FOUND + 0.15} />
    <StepRail t={t} k={1} cur={1} litAt={-1} />
    <Sfx name="whoosh-short" at={0.02} volume={0.35} />
    <Sfx name="pop" at={0.8} volume={0.3} />
    <Sfx name="typing" at={SEARCH + 0.1} volume={0.35} duration={26} />
    <Sfx name="click" at={enter} volume={0.5} />
    <Sfx name="whoosh-short" at={PLAY - 0.05} volume={0.3} />
    <Sfx name="pop" at={FOUND} volume={0.4} />
  </Frame>;
};

// ================= S15 第二步：选机器 =================
// 动作来源：118 S04 窗内跳切 + PageView 推近 + Spotlight + 点击环（CAM01/T09a），e113 StepRail 点亮第 2 步。
// 素材：deploy 18.6–21.05（肉身选择列表，NVIDIA DGX Spark 行 ¥69，21.0 点“查看档期并租用”）→ 24.3–26.1（DGX Spark 弹窗，24.5 点 ysy5，25.5 已选打勾）。
const S15_ROW = R(340, 225, 1240, 262), S15_TITLE = R(362, 244, 200, 34), S15_PRICE = R(1376, 270, 70, 40), S15_BTN = R(1382, 380, 168, 36);
const S15_MODAL = R(170, 70, 990, 530), S15_MTITLE = R(184, 116, 274, 50), S15_YSY5 = R(636, 410, 206, 140);
export const S15: React.FC = () => {
  const t = useT();
  const c1 = cue('S15', 1), END = segSec('S15');
  const CUT = 2.55;
  // 列表推近 1.6 倍：先看名字与配置（左），再平移到 ¥69 与“查看档期并租用”（右）
  const vA: View = { fx: 700, fy: 340, s: 1.6 }, vB: View = { fx: 1200, fy: 340, s: 1.6 };
  const vList = viewAt(t, vA, [{ t: c1 - 0.3, to: vB }]);
  const vModal = fit(REC, S15_MODAL);
  const listSpot = p(t, 0.45, 0.75);
  const btnSpot = p(t, c1 + 0.25, c1 + 0.5);
  const mSpot = p(t, CUT + 0.25, CUT + 0.5), ySpot = p(t, CUT + 1.0, CUT + 1.3);
  const bt = toScreenPt(REC, vList, 1466, 398), ys = toScreenPt(REC, vModal, 780, 512);
  return <Frame brand={false}>
    <Seg src="media/deploy.mp4" at={0} until={CUT} from={18.6} box={REC} view={vList} />
    <Seg src="media/deploy.mp4" at={CUT} until={END + 0.1} from={24.3} box={REC} view={vModal} />
    {t < CUT && <WinSpot box={REC} view={vList} rects={t < c1 + 0.25 ? [S15_TITLE, S15_PRICE] : [S15_PRICE, S15_BTN]} amount={Math.max(listSpot, btnSpot)} />}
    {t >= CUT && <WinSpot box={REC} view={vModal} rects={ySpot > 0 ? [S15_MTITLE, S15_YSY5] : [S15_MTITLE]} amount={mSpot} />}
    <ClickRing x={bt.x} y={bt.y} t={t} at={2.38} />
    <ClickRing x={ys.x} y={ys.y} t={t} at={CUT + 0.2} />
    <BlackPill t={t} cx={1250} cy={285} text="128 GB 统一内存" keyWord="128 GB" size={44} at={CUT + 1.1} />
    <StepRail t={t} k={1} cur={2} litAt={0.05} />
    <Sfx name="pop" at={0.05} volume={0.35} />
    <Sfx name="click" at={2.38} volume={0.5} />
    <Sfx name="whoosh-short" at={CUT} volume={0.3} />
    <Sfx name="click" at={CUT + 0.2} volume={0.5} />
    <Sfx name="pop" at={CUT + 1.1} volume={0.35} />
  </Frame>;
};

// ================= S16 第三步：部署 =================
// 动作来源：窗内黑玻璃 + 胶囊砸下再划掉（118 glass.tsx + T01f 黑胶囊 + T05 划掉）→ PageView 推近 + 点击环（“交给 AI 管家部署”）→
// 窗内跳切（INT03 输入框发送、T09d2 状态逐行完成，1.8 倍快进）→ 窗内白玻璃上的服务地址卡（116 s08 白卡 + CodeBlock）。
// 素材：deploy 65.6 冻结 → 65.6–66.68（右栏按钮，66.62 点击）→ 68.25–68.77（AI 管家输入框，68.62 点发送）→ 70.15–74.6 ×1.8（请求气泡 + 状态“正在看机器上已有的服务和空位 / 正在准备运行环境”）→ 74.6 冻结。
// 遮挡：68.25–68.77 上方历史失败记录一行（源 y 556–622）白块盖住。
const PANEL: Box = { x: 960 - 350, y: 165, w: 700, h: 860 };
const S16_BTN = R(1602, 812, 280, 50), S16_INPUT = R(380, 820, 960, 160), S16_SEND = R(1346, 924, 80, 46), S16_CHAT = R(400, 400, 1040, 230);
export const S16: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S16', n), END = segSec('S16');
  const C2 = c(2), C3 = c(3), C4 = c(4);
  const T_BTN = C2 + 1.08, T_IN = T_BTN, T_CHAT = C2 + 1.6;   // 6.71 起输入框，7.23 起对话
  const vFull = V0;
  // 右栏单独取景：窗口收成竖条只框住右栏（源 x 1580–1910，栏内文字不截断），按钮跟着页面滚动居中（66.25–66.45 秒按钮从 y 964 滚到 836）
  const btnY = mix(964, 836, quintic(t, C2 + 0.65, C2 + 0.85));
  const vBtn: View = clampV(PANEL, { fx: 1745, fy: btnY, s: PANEL.w / 330 });
  const vIn: View = { fx: 900, fy: 776, s: 1.46 };
  const vChat: View = { fx: 900, fy: 520, s: 1.5 };
  const m1 = quintic(t, C2 - 0.05, C2 + 0.45), m2 = quintic(t, T_IN - 0.02, T_IN + 0.3);
  const box = t < T_IN - 0.02 ? between(REC, PANEL, m1) : between(PANEL, REC, m2);
  const v = clampV(box, t < C2 - 0.05 ? vFull : t < T_IN - 0.02 ? mixV(vFull, vBtn, m1) : t < T_CHAT ? mixV(vBtn, vIn, m2) : vChat);
  const glass = p(t, 0.15, 0.5) * (1 - q(t, C2 - 0.1, C2 + 0.25));
  const T1 = wd('S16', 1, '装环境'), T2 = wd('S16', 1, '下模型'), T3 = wd('S16', 1, '配参数');
  const STRIKE = C2 - 0.45;
  const light = p(t, C4, C4 + 0.35);
  const card = settle(t, C4 + 0.15, 0.55);
  const bp = toScreenPt(PANEL, vBtn, 1742, btnY), sp = toScreenPt(REC, vIn, 1386, 947);
  return <Frame brand={false}>
    <Seg src="media/deploy.mp4" at={0} until={C2} from={65.6} freeze box={box} view={v} />
    <Seg src="media/deploy.mp4" at={C2} until={T_IN} from={65.6} box={box} view={v} />
    <Seg src="media/deploy.mp4" at={T_IN} until={T_CHAT} from={68.25} box={box} view={v} covers={[R(318, 552, 1010, 74)]} />
    <Seg src="media/deploy.mp4" at={T_CHAT} until={C4} from={70.15} rate={1.8} box={REC} view={v} />
    <Seg src="media/deploy.mp4" at={C4} until={END + 0.1} from={74.6} freeze box={REC} view={vChat} />
    <WinSpot box={PANEL} view={vBtn} rects={[R(1600, btnY - 26, 284, 52)]} amount={t >= C2 + 0.45 && t < T_IN - 0.02 ? p(t, C2 + 0.5, C2 + 0.75) : 0} />
    <WinSpot box={REC} view={vIn} rects={[S16_INPUT, S16_SEND]} amount={t >= T_IN + 0.3 && t < T_CHAT ? p(t, T_IN + 0.3, T_IN + 0.4) : 0} dim={0.35} />
    <WinSpot box={REC} view={vChat} rects={[S16_CHAT]} amount={t >= T_CHAT && t < C4 ? p(t, T_CHAT + 0.15, T_CHAT + 0.4) : 0} dim={0.35} />
    <ClickRing x={bp.x} y={bp.y} t={t} at={C2 + 1.02} />
    <ClickRing x={sp.x} y={sp.y} t={t} at={T_IN + 0.37} />
    {/* 以前：黑玻璃 + 三件麻烦事 */}
    <WinGlass box={REC} g={glass}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', ...textBase(76, 400, S.display), color: '#fff', opacity: p(t, 0.3, 0.6) }}>
        以前，这一步<span style={{ color: S.accentDark }}>最麻烦</span>
      </div>
      <SlamPill t={t} at={T1} cx={960 - 330} cy={560} text="装环境" size={64} strike={STRIKE} z={60} />
      <SlamPill t={t} at={T2} cx={960} cy={560} text="下模型" size={64} strike={STRIKE + 0.08} z={60} />
      <SlamPill t={t} at={T3} cx={960 + 330} cy={560} text="配参数" size={64} strike={STRIKE + 0.16} z={60} />
    </WinGlass>
    {/* 部署好：白玻璃 + 服务地址卡（交给 S17） */}
    <WinGlass box={REC} g={light} tone="light">
      {card > 0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(card * 3), transform: `translateY(${(1 - clamp(card)) * 60}px)` }}><ServiceCard /></div>}
    </WinGlass>
    <StepRail t={t} k={1} cur={3} litAt={0.1} />
    <Sfx name="pop" at={0.1} volume={0.35} />
    <Sfx name="whoosh-short" at={0.2} volume={0.3} />
    {[T1, T2, T3].map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.42} />)}
    <Sfx name="slide" at={STRIKE} volume={0.3} />
    <Sfx name="whoosh-short" at={C2} volume={0.3} />
    <Sfx name="click" at={C2 + 1.02} volume={0.5} />
    <Sfx name="click" at={T_IN + 0.37} volume={0.5} />
    <Sfx name="message" at={T_CHAT + 0.05} volume={0.3} />
    <Sfx name="woosh" at={C4} volume={0.35} />
    <Sfx name="pop" at={C4 + 0.2} volume={0.4} />
  </Frame>;
};

// ================= S17 第四步：连接 =================
// 动作来源：T09l 复制地址交给 AI（地址卡抬起 → 复制 → 已复制）+ INT03 Codex 输入框粘贴发送（ckit CodexBox 真实比例）+
// 输入框长成真实 Codex 窗（114 S14 末态继续变形）+ 118 PageView 推近 + Spotlight + 117 勾叉胶囊。
// 素材：deploy 74.6 冻结（白玻璃下，接 S16）→ test.mp4 5.0 冻结（Codex 回复“当前服务已连通，报告模型为 autotrust/JEV-27B-VL”，源 y≈532）。“完全访问”遮住。
const CBOX: Box = { x: 960 - 500, y: 470 - 97, w: 1000, h: 194 };
const S17_LINE = R(640, 516, 990, 34);
export const S17: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S17', n), END = segSec('S17');
  const C1 = c(1), C2 = c(2);
  const COPY = 0.95;
  const lift = p(t, 0.3, 0.6);
  const toBox = quintic(t, C1 - 0.05, C1 + 0.45);         // 地址卡飞向 Codex 输入框并消失
  const winOut = quintic(t, C1 - 0.1, C1 + 0.35);         // 部署窗口沉出
  const boxIn = settle(t, C1 + 0.15, 0.5);
  const MSG1 = '请对已经部署的开源 JEV 做一次真实批量测试，';
  const MSG2 = '服务入口：http://127.0.0.1:8000/v1/decide';
  const T_TYPE = C1 + 0.4, T_SEND = C2 - 0.32;
  const shown = typed(MSG1, t, T_TYPE, T_TYPE + 0.55) + (t > T_TYPE + 0.55 ? typed(MSG2, t, T_TYPE + 0.55, T_SEND - 0.15) : '');
  const send = p(t, T_SEND, T_SEND + 0.08) * (1 - p(t, T_SEND + 0.12, T_SEND + 0.3));
  const grow = quintic(t, C2 - 0.05, C2 + 0.5);
  const recBox = moveBox(CBOX, REC, grow);
  const vRep = fit(REC, R(600, 300, 1100, 520));
  const lineSpot = p(t, C2 + 0.7, C2 + 1.0);
  const sinkE = sinkK(t, END, 0.42);
  const cp = toScreenPt(REC, V0, 0, 0);
  void cp;
  const copyBtn = { x: SERVICE_BOX.x + SERVICE_BOX.w - 40 - 18 - 70, y: SERVICE_BOX.y + 176 + 46 - 14 };
  const card: Box = moveBox(SERVICE_BOX, { x: CBOX.x + 40, y: CBOX.y + 20, w: 420, h: 121 }, toBox);
  const showCodexUI = t >= C1 + 0.1 && t < C2 + 0.15;
  return <Frame brand={false}>
    <div style={{ position: 'absolute', inset: 0, ...sinkStyle(sinkE) }}>
      {/* 接 S16：窗内白玻璃 + 地址卡 */}
      {t < C1 + 0.4 && <div style={{ position: 'absolute', inset: 0, ...(winOut > 0 ? sinkStyle(winOut) : {}) }}>
        <Seg src="media/deploy.mp4" at={0} until={C1 + 0.4} from={74.6} freeze box={REC} view={{ fx: 900, fy: 520, s: 1.5 }} />
        <WinGlass box={REC} g={1} tone="light" />
      </div>}
      {toBox < 1 && <div style={{ position: 'absolute', inset: 0, zIndex: 70, opacity: 1 - p(t, C1 + 0.3, C1 + 0.45) }}>
        <ServiceCard box={card} copied={t >= COPY + 0.1 ? 1 : 0} lift={lift * (1 - toBox)} />
      </div>}
      <ClickRing x={copyBtn.x + 50} y={copyBtn.y + 14} t={t} at={COPY} />
      {/* Codex 输入框 */}
      {showCodexUI && <div style={{ position: 'absolute', inset: 0, opacity: clamp(boxIn * 3), transform: `translateY(${(1 - clamp(boxIn)) * 40}px)`, zIndex: 50 }}>
        <div style={{ opacity: 1 - p(t, C2 - 0.05, C2 + 0.1) }}><CodexTag x={CBOX.x} y={CBOX.y - 76} size={52} /></div>
        {grow < 0.02 && <CodexBox box={CBOX} text={shown} t={t} send={send} caret={t < T_SEND} />}
      </div>}
      {/* 输入框长成真实 Codex 窗 */}
      {t >= C2 - 0.05 && <>
        <Seg src="media/test.mp4" at={C2 - 0.05} until={END + 0.1} from={5.0} freeze box={recBox} view={{ fx: vRep.fx, fy: vRep.fy, s: vRep.s * recBox.w / REC.w }} covers={[FULL_ACCESS]} radius={mix(40, 24, grow)} />
        <WinSpot box={REC} view={vRep} rects={[S17_LINE]} amount={lineSpot * (grow > 0.99 ? 1 : 0)} dim={0.45} />
        <MarkPill t={t} at={C2 + 1.25} cx={960} cy={222} mark="good" text="已连上自己部署的 JEV" size={42} dark />
      </>}
    </div>
    {t > C1 + 0.3 && t < C2 + 0.2 && <Brand />}
    <StepRail t={t} k={1} cur={4} litAt={0.17} out={END - 0.42} />
    <Sfx name="pop" at={0.17} volume={0.35} />
    <Sfx name="click" at={COPY} volume={0.5} />
    <Sfx name="woosh" at={C1 - 0.05} volume={0.35} />
    <Sfx name="typing" at={T_TYPE} volume={0.35} duration={70} />
    <Sfx name="click" at={T_SEND} volume={0.5} />
    <Sfx name="woosh" at={C2 - 0.05} volume={0.35} />
    <Sfx name="pop" at={C2 + 1.25} volume={0.4} />
    <Sfx name="whoosh-short" at={END - 0.42} volume={0.3} />
  </Frame>;
};

// ================= S18 第 4 章：又跑了一遍 =================
// 动作来源：T12o ChapterZoom（chap.tsx，穿过序号 → 左上章节头；B 组 S09 已用 ChapterMerge）+ 108 大播放窗（W4）+ PageView 推近 + Spotlight + 117 勾叉胶囊。
// 素材：test.mp4 8.6 冻结（“电商正式测试完成：200 条、600 个判断全部成功，墙钟用时 248.92 秒”，源 y≈764）→ 13.0 冻结（“简历已完成 240/600 次请求，全部返回 HTTP 200”）。
const S18_LINE = R(640, 750, 1060, 34);
export const S18: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S18', n), END = segSec('S18');
  const C1 = c(1), C2 = c(2);
  const winIn = settle(t, C1 - 0.1, 0.55);
  const v = fit(W4, R(620, 470, 1120, 520));
  const spot = p(t, C1 + 0.6, C1 + 0.9);
  return <Frame>
    <div style={{ position: 'absolute', inset: 0, clipPath: t < 2.2 ? 'path(evenodd, "M0 0 H1920 V1080 H0 Z M40 30 H700 V160 H40 Z")' : undefined }}>
      <ChapterZoom t={t} prev={3} now={4} at={0} />
    </div>
    {t >= 2.2 && <HeaderStay t={t} ch={4} />}
    {t >= C1 - 0.1 && <div style={growStyle(W4, winIn)}>
      <Seg src="media/test.mp4" at={C1 - 0.1} until={END + 0.1} from={8.6} freeze box={W4} view={v} covers={[FULL_ACCESS]} />
      <WinSpot box={W4} view={v} rects={[S18_LINE]} amount={spot} dim={0.4} />
    </div>}
    <MarkPill t={t} at={wd('S18', 1, '客服') - 0.05} cx={960 - 250} cy={770} mark="good" text="电商客服 200 条" size={44} dark />
    <MarkPill t={t} at={wd('S18', 1, '简历') - 0.05} cx={960 + 250} cy={770} mark="good" text="简历筛选 200 条" size={44} dark />
    <Sfx name="woosh" at={0.0} volume={0.4} />
    <Sfx name="pop" at={0.55} volume={0.45} />
    <Sfx name="whoosh-short" at={C1 - 0.1} volume={0.3} />
    <Sfx name="pop" at={wd('S18', 1, '客服') - 0.05} volume={0.4} />
    <Sfx name="pop" at={wd('S18', 1, '简历') - 0.05} volume={0.4} />
  </Frame>;
};

// ================= S19 结果：速度与准确率 =================
// 动作来源：108 大播放窗窗内跳切 + PageView 推近 + Spotlight；速度 = 窗内黑玻璃 + T14 同尺寸对比卡（数字取实测记录）；准确率 = 推近页面原文百分比 + INT02 Spotlight。
// 素材：results.mp4 7.3–9.7（电商客服三方回放，计数在跑）→ test.mp4 16.0 冻结（汇总表：电商 200/200 4分08.92秒、简历 200/200 12分41.27秒）→
// results 12.9 冻结（客服：开源 83.33% / 官方 80.67%）→ results 6.2 冻结（简历：开源 90.67% / 官方 88.33%）。
const S19_TABLE = R(640, 300, 1270, 270), S19_TIME = R(1096, 330, 140, 36);
const ACC_ROW = R(20, 870, 1270, 150), ACC_OPEN = R(40, 902, 190, 70), ACC_OFF = R(670, 902, 190, 70);
export const S19: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S19', n), END = segSec('S19');
  const C1 = c(1), C2 = c(2), C3 = c(3);
  const vRace: View = { fx: 960, fy: 540, s: W4BASE };
  const vTab = fit(W4, S19_TABLE);
  const vAcc = clampV(W4, fit(W4, ACC_ROW));
  const CV = wd('S19', 3, '准确率') + 0.85 > C3 + 2.0 ? C3 + 1.6 : C3 + 1.6;     // 客服 → 简历 跳切
  const glass = p(t, C1 + 0.8, C1 + 1.1) * (1 - q(t, C3 - 0.15, C3 + 0.15));
  const OFF = C1 + 0.95, OPEN = C1 + 1.15, SLOW = wd('S19', 1, '慢不少'), LUNA = C2 + 0.05, FAST = wd('S19', 2, '快一倍');
  const CW = 440, GAP = 50, X0 = 960 - (3 * CW + 2 * GAP) / 2;
  const card = (i: number): Box => ({ x: X0 + i * (CW + GAP), y: 330, w: CW, h: 330 });
  return <Frame brand={false}>
    <HeaderStay t={t} ch={4} />
    <Seg src="media/test.mp4" at={0} until={0.02} from={8.6} freeze box={W4} view={fit(W4, R(620, 470, 1120, 520))} covers={[FULL_ACCESS]} />
    <Seg src="media/results.mp4" at={0.02} until={C1} from={7.3} box={W4} view={vRace} />
    <Seg src="media/test.mp4" at={C1} until={C3} from={16.0} freeze box={W4} view={vTab} covers={[FULL_ACCESS]} />
    <Seg src="media/results.mp4" at={C3} until={CV} from={12.9} freeze box={W4} view={vAcc} />
    <Seg src="media/results.mp4" at={CV} until={END + 0.1} from={6.2} freeze box={W4} view={vAcc} />
    <WinSpot box={W4} view={vTab} rects={[S19_TIME]} amount={t >= C1 && t < C3 ? p(t, C1 + 0.25, C1 + 0.5) : 0} dim={0.4} />
    <WinSpot box={W4} view={vAcc} rects={[ACC_OPEN, ACC_OFF]} amount={t >= C3 ? p(t, C3 + 0.35, C3 + 0.6) : 0} dim={0.45} />
    {/* 速度：窗内黑玻璃 + 三张同尺寸卡（实测记录） */}
    <WinGlass box={W4} g={glass}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center', ...textBase(48, 900), color: '#fff', opacity: p(t, OFF - 0.1, OFF + 0.2) }}>跑完一批要多久</div>
      <SpeedCard t={t} at={OFF} box={card(0)} name="官方 JEV" value="50" unit="秒" n="200 条" dim={p(t, LUNA, LUNA + 0.3) * 0.6} />
      <SpeedCard t={t} at={OPEN} box={card(1)} name="开源 JEV" value="4分09" unit="秒" n="200 条" accent lift={p(t, FAST, FAST + 0.3)} />
      <SpeedCard t={t} at={LUNA} box={card(2)} name="Luna" value="8" unit="分钟" n="只跑了 100 条" />
      <SlamPill t={t} at={SLOW} cx={card(0).x + CW + GAP / 2} cy={card(0).y - 2} text="慢不少" size={38} dark={false} z={70} out={LUNA - 0.1} />
      <SlamPill t={t} at={FAST} cx={card(1).x + CW + GAP / 2} cy={card(1).y - 2} text="快一倍以上" size={38} dark={false} z={70} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', ...textBase(30, 600), color: 'rgba(255,255,255,0.82)', opacity: p(t, OPEN, OPEN + 0.3) }}>实测记录 · 执行方式不同（并发、请求方式、部署环境）</div>
    </WinGlass>
    {/* 准确率 */}
    <BlackPill t={t} cx={960} cy={300} text="准确率：开源 JEV 更高" keyWord="更高" size={60} at={C3 + 0.5} />
    {t >= C3 && <div style={{ position: 'absolute', left: 960 - 260, top: 380, width: 520, height: 60, borderRadius: 30, background: 'rgba(255,255,255,0.92)', boxShadow: '0 8px 18px #0002', ...center, zIndex: 60, opacity: p(t, C3 + 0.7, C3 + 1.0) }}>
      <span style={{ ...textBase(28, 600), color: S.muted }}>历史 AI 评审参考 · 非人工标准答案</span>
    </div>}
    {t >= C3 && <BlackPill t={t} cx={960} cy={735} text={t < CV ? '电商客服  83.33% > 80.67%' : '简历筛选  90.67% > 88.33%'} keyWord={t < CV ? '83.33%' : '90.67%'} size={44} at={C3 + 0.75} dark />}
    <Sfx name="whoosh-short" at={0.02} volume={0.3} />
    <Sfx name="whoosh-short" at={C1} volume={0.3} />
    <Sfx name="pop" at={OFF} volume={0.4} />
    <Sfx name="pop" at={OPEN} volume={0.4} />
    <Sfx name="pop" at={SLOW} volume={0.35} />
    <Sfx name="pop" at={LUNA} volume={0.4} />
    <Sfx name="pop" at={FAST} volume={0.45} />
    <Sfx name="whoosh-short" at={C3} volume={0.3} />
    <Sfx name="pop" at={C3 + 0.5} volume={0.45} />
    <Sfx name="whoosh-short" at={CV} volume={0.25} />
  </Frame>;
};

// ================= S20 建议：两条路 =================
// 动作来源：116 UseCard 白卡 + 图标（同尺寸两张并排）+ T01f 条件黑胶囊砸下 + 117 勾叉胶囊 + 压暗/阴影抬起（episode-assembly 第 5 节）+
// “主体先居中、旁边对象出现时 0.6s 让位”（episode-assembly 第 6 节）。
// 交接：开头 0.42 秒 S19 窗与胶囊沉出；先单列居中（官方接口），说到“掌握在自己手里”左列让到左半并压暗、右列进场；
// 末态 = 左列压暗（cx 600）、右列抬起（cx 1320）+ 两枚同尺寸勾选胶囊在卡下沿 → S21 首帧同态。
const CARD_W = 640, CARD_H = 400, CARD_Y = 330, COL_LX = 600, COL_RX = 1320;
const PILL_Y = 250, MARK_Y = CARD_Y + CARD_H;
const cardAt = (cx: number): Box => ({ x: cx - CARD_W / 2, y: CARD_Y, w: CARD_W, h: CARD_H });
/** S20 末态的两列（S21 首帧复用） */
function S20Columns({ t, slide, leftDim, rightIn, rightLift, pR1, pR2, cardR, markL, markR, hideRightCard = 0 }: {
  t: number; slide: number; leftDim: number; rightIn: number; rightLift: number; pR1: number; pR2: number; cardR: number; markL: number; markR: number; hideRightCard?: number;
}) {
  const lx = mix(960, COL_LX, slide);
  return <>
    <div style={{ position: 'absolute', inset: 0, opacity: mix(1, 0.45, leftDim), filter: leftDim > 0.01 ? `grayscale(${leftDim})` : undefined }}>
      <SlamPill t={t} at={-10} cx={lx} cy={PILL_Y} text="只是偶尔用一用" size={52} dark />
      <ChoiceCard t={10} at={0} box={cardAt(lx)} icon={<CloudIcon size={150} />} title="官方接口" sub="直接调 · 按次付费" />
      <MarkPill t={10} at={markL} cx={lx} cy={MARK_Y} mark="good" text="最省事" size={40} dark />
    </div>
    {rightIn > 0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(rightIn * 2) }}>
      <SlamPill t={t} at={pR1} cx={COL_RX} cy={PILL_Y - 44} text="想把模型握在自己手里" size={40} dark />
      <SlamPill t={t} at={pR2} cx={COL_RX} cy={PILL_Y + 38} text="想亲手比一比开源和官方" size={40} dark />
      {hideRightCard < 1 && <ChoiceCard t={t} at={cardR} box={cardAt(COL_RX)} icon={<ServerIcon size={140} />} title="租一台机器" sub="¥69/天 · 用完就还" lift={rightLift} />}
      {hideRightCard < 1 && <MarkPill t={t} at={markR} cx={COL_RX} cy={MARK_Y} mark="good" text="自己部署一个开源版" size={40} dark />}
    </div>}
  </>;
}
export const S20: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S20', n);
  const sinkIn = quintic(t, 0, 0.42);
  const slide = quintic(t, c(2) - 0.1, c(2) + 0.5);
  const leftDim = p(t, c(2) - 0.1, c(2) + 0.4);
  const rightIn = p(t, c(2) + 0.2, c(2) + 0.35);
  const rightLift = p(t, c(4), c(4) + 0.35);
  const P0 = Math.max(0.42, c(0) + 0.35), CARD_L = c(1) + 0.05, MARK_L = wd('S20', 1, '最省事');
  return <Frame brand={t >= 0.45}>
    <HeaderStay t={t} ch={4} />
    {sinkIn < 1 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(sinkIn) }}>
      <Seg src="media/results.mp4" at={0} until={0.45} from={6.2} freeze box={W4} view={clampV(W4, fit(W4, ACC_ROW))} />
      {/* 与 S19 末态一致：同一局部压暗 + 说明小字（接缝不跳亮） */}
      <WinSpot box={W4} view={clampV(W4, fit(W4, ACC_ROW))} rects={[ACC_OPEN, ACC_OFF]} amount={1} dim={0.45} />
      <div style={{ position: 'absolute', left: 960 - 260, top: 380, width: 520, height: 60, borderRadius: 30, background: 'rgba(255,255,255,0.92)', boxShadow: '0 8px 18px #0002', ...center, zIndex: 60 }}>
        <span style={{ ...textBase(28, 600), color: S.muted }}>历史 AI 评审参考 · 非人工标准答案</span>
      </div>
      <BlackPill t={t + 10} cx={960} cy={735} text="简历筛选  90.67% > 88.33%" keyWord="90.67%" size={44} at={0} />
      <BlackPill t={t + 10} cx={960} cy={300} text="准确率：开源 JEV 更高" keyWord="更高" size={60} at={0} />
    </div>}
    {/* 单列居中阶段：胶囊、官方接口卡、勾选依次进场（不从中间滑到左边，开场就在中轴） */}
    <div style={{ position: 'absolute', inset: 0, opacity: mix(1, 0.45, leftDim), filter: leftDim > 0.01 ? `grayscale(${leftDim})` : undefined }}>
      <SlamPill t={t} at={P0} cx={mix(960, COL_LX, slide)} cy={PILL_Y} text="只是偶尔用一用" size={52} dark />
      <ChoiceCard t={t} at={CARD_L} box={cardAt(mix(960, COL_LX, slide))} icon={<CloudIcon size={150} />} title="官方接口" sub="直接调 · 按次付费" />
      <MarkPill t={t} at={MARK_L} cx={mix(960, COL_LX, slide)} cy={MARK_Y} mark="good" text="最省事" size={40} dark />
    </div>
    {rightIn > 0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(rightIn * 2) }}>
      <SlamPill t={t} at={c(2) + 0.25} cx={COL_RX} cy={PILL_Y - 44} text="想把模型握在自己手里" size={40} dark />
      <SlamPill t={t} at={c(3) + 0.2} cx={COL_RX} cy={PILL_Y + 38} text="想亲手比一比开源和官方" size={40} dark />
      <ChoiceCard t={t} at={c(2) + 0.3} box={cardAt(COL_RX)} icon={<ServerIcon size={140} />} title="租一台机器" sub="¥69/天 · 用完就还" lift={rightLift} />
      <MarkPill t={t} at={c(4) + 0.1} cx={COL_RX} cy={MARK_Y} mark="good" text="自己部署一个开源版" size={40} dark />
    </div>}
    <Sfx name="whoosh-short" at={0} volume={0.3} />
    <Sfx name="pop" at={P0} volume={0.4} />
    <Sfx name="pop" at={CARD_L} volume={0.4} />
    <Sfx name="pop" at={MARK_L} volume={0.35} />
    <Sfx name="slide" at={c(2) - 0.1} volume={0.3} />
    <Sfx name="pop" at={c(2) + 0.25} volume={0.4} />
    <Sfx name="pop" at={c(3) + 0.2} volume={0.4} />
    <Sfx name="pop" at={c(2) + 0.3} volume={0.4} />
    <Sfx name="pop" at={c(4) + 0.1} volume={0.45} />
  </Frame>;
};

// ================= S21 收尾 =================
// 动作来源：右卡收成第一颗胶囊（同一对象接走，114 S14 末态继续变形）+ 121 StepChain 黑胶囊横向流程（逐个砸出、整排居中）+
// 120/121 结尾“卡片和胶囊往中间收成一枚黑胶囊”（episode-assembly 6.1）。首帧 = S20 末态。
const CH_SIZE = 60, CH_H = CH_SIZE * 1.85;
const FIRST_W = textWidth('先租一两天', CH_SIZE) * 1.03 + CH_H * 0.9;
const FIRST_BOX: Box = { x: 960 - FIRST_W / 2, y: 470 - CH_H / 2, w: FIRST_W, h: CH_H };
export const S21: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S21', n);
  const G = c(2) + 0.05;
  const gather = quintic(t, G, G + 0.45);
  const M0 = 0.05, M1 = 0.5;                       // 右卡 → 第一颗胶囊
  const morph = quintic(t, M0, M1);
  const restOut = quintic(t, 0.02, 0.4);            // 其余（左列、右侧条件胶囊、勾选）沉出
  const lit = [-1, wd('S21', 1, '跑明白'), wd('S21', 1, '再决定')];
  const mb = between(cardAt(COL_RX), FIRST_BOX, morph);
  return <Frame>
    {gather < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - gather }}><HeaderStay t={t} ch={4} /></div>}
    {restOut < 1 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(restOut) }}>
      <S20Columns t={10} slide={1} leftDim={1} rightIn={1} rightLift={1} pR1={0} pR2={0} cardR={0} markL={0} markR={0} hideRightCard={1} />
      <MarkPill t={10} at={0} cx={COL_RX} cy={MARK_Y} mark="good" text="自己部署一个开源版" size={40} dark />
    </div>}
    {/* 右卡收成第一颗黑胶囊：白卡 → 黑底、圆角变全圆、内容换成“先租一两天” */}
    {t < M1 + 0.02 && <div style={{ ...abs(mb), borderRadius: mix(36, CH_H / 2, morph), background: `rgb(${Math.round(mix(255, 0x19, clamp(morph * 2 - 1)))},${Math.round(mix(255, 0x19, clamp(morph * 2 - 1)))},${Math.round(mix(255, 0x1c, clamp(morph * 2 - 1)))})`,
      boxShadow: S.capsuleShadow, transform: `translateY(${-18 * (1 - morph)}px)`, overflow: 'hidden', zIndex: 55 }}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: 1 - p(t, M0, M0 + 0.2) }}>
        <ServerIcon size={140} /><span style={{ ...textBase(64, 900), color: S.ink }}>租一台机器</span><span style={{ ...textBase(36, 600), color: S.muted }}>¥69/天 · 用完就还</span>
      </div>
      <div style={{ position: 'absolute', inset: 0, ...center, opacity: p(t, M1 - 0.2, M1) }}><span style={{ ...textBase(CH_SIZE, 900), color: '#fff' }}>先租一两天</span></div>
    </div>}
    {t >= M1 && gather < 1 && <Chain t={t} cx={960} cy={470} items={['先租一两天', '跑明白', '再决定买不买显卡']} lit={lit} size={CH_SIZE} keyIdx={-1} gather={gather} />}
    <BlackPill t={t} cx={960} cy={470} text="以上就是本期所有内容" keyWord="本期" size={84} at={G + 0.2} />
    <Sfx name="woosh" at={M0} volume={0.35} />
    {lit.slice(1).map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.42} />)}
    <Sfx name="woosh" at={G} volume={0.35} />
    <Sfx name="pop" at={G + 0.2} volume={0.5} />
  </Frame>;
};
