// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// C 组：S04 机器人驾驶座（6.7s，末尾硬切 INSERT）、S05 第二章 轮胎的极限（40.8s）。
// 10-16 主会话更新：画面上不漂小黑胶囊标签；说明文字直接排在画布上（窗口下方大字，MiSans Heavy，紫色只点关键词），
// 真实素材上用 Spotlight 压暗 + 相机推近；只有段末“两招”用两张干净的大字卡。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, Spotlight, abs, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { sinkStyle, viewAt, type View } from '../components/episode-kit/ep';
import { SourceTag } from '../components/episode-kit/g4';
import { INSERT_CARD, INSERT_LAST_IMAGE } from '../components/handoff';
import { ChapterFlip, Clip, HeaderStay, RED, sinkK, wd } from '../components/episode-kit/chap';
import { GBars, gbarsGeom, type GBar } from './C-gbars';

/** 本组大播放窗：留出左上章节头；窗下 y≈812 排一行大字说明（字幕区之上） */
const WBOX: Box = { x: 240, y: 150, w: 1440, h: 610 };
const CAP_Y = 818;
/** 源像素矩形 → 窗口内坐标（Spotlight 画在窗口里） */
const toWin = (v: View, r: Box): Box => ({ x: WBOX.w / 2 + (r.x - v.fx) * v.s, y: WBOX.h / 2 + (r.y - v.fy) * v.s, w: r.w * v.s, h: r.h * v.s });

type Part = { s: string; c?: string; strikeAt?: number };
/** 窗下一行大字（不套胶囊）：0.4s 上浮进，0.25s 退；strikeAt = 该段被划掉的时刻 */
function Caption({ t, at, out = 1e9, parts, size = 64, y = CAP_Y }: { t: number; at: number; out?: number; parts: Part[]; size?: number; y?: number }) {
  const e = p(t, at, at + 0.4), o = q(t, out, out + 0.25);
  if (e <= 0 || o >= 1) return null;
  return <div style={{ position: 'absolute', left: 0, right: 0, top: y - size * 0.58, textAlign: 'center', opacity: e * (1 - o), transform: `translateY(${(1 - e) * 26 - o * 14}px)`, zIndex: 55 }}>
    {parts.map((pt, i) => <span key={i} style={{ ...textBase(size, 900), color: pt.c ?? S.ink, position: 'relative', display: 'inline-block' }}>
      {pt.s}
      {pt.strikeAt != null && t > pt.strikeAt && <span style={{ position: 'absolute', left: -6, top: '52%', height: Math.max(6, size * 0.09), borderRadius: 4, background: S.ink,
        width: `calc(${p(t, pt.strikeAt, pt.strikeAt + 0.3) * 100}% + 12px)` }} />}
    </span>)}
  </div>;
}
/** 与视频同一相机的源像素叠加层（示意箭头、标注随镜头一起推拉） */
function SrcLayer({ v, children }: { v: View; children: React.ReactNode }) {
  return <div style={{ ...abs(WBOX), overflow: 'hidden', borderRadius: 24, pointerEvents: 'none', zIndex: 20 }}>
    <div style={{ position: 'absolute', left: WBOX.w / 2 - v.fx * v.s, top: WBOX.h / 2 - v.fy * v.s, width: 1920, height: 1080, transform: `scale(${v.s})`, transformOrigin: '0 0' }}>{children}</div>
  </div>;
}
/** 窗内白字（深色素材上，带柔和投影）；size 为屏幕字号，按相机缩放换算 */
function WinText({ x, y, text, size, s, opacity = 1, anchor = 'center', color = '#fff' }: { x: number; y: number; text: string; size: number; s: number; opacity?: number; anchor?: 'left' | 'center'; color?: string }) {
  const fs = size / s, w = textWidth(text, fs) * 1.04 + 4;
  return <div style={{ position: 'absolute', left: anchor === 'center' ? x - w / 2 : x, top: y - fs * 0.58, width: w, textAlign: anchor, opacity, ...textBase(fs, 900), color, textShadow: `0 ${3 / s}px ${12 / s}px rgba(0,0,0,0.75)` }}>{text}</div>;
}
/** 水平力箭头（dir=-1 朝左），圆头杆 + 实心箭头，带柔和投影 */
function HArrow({ x, y, len, th, color, dir, opacity = 1 }: { x: number; y: number; len: number; th: number; color: string; dir: 1 | -1; opacity?: number }) {
  if (len <= 2) return null;
  const head = th * 2.2, hw = th * 2.6;
  const shaft = Math.max(0, len - head);
  const left = dir > 0 ? x : x - len;
  return <svg width={len} height={hw} style={{ position: 'absolute', left, top: y - hw / 2, overflow: 'visible', opacity, filter: `drop-shadow(0 ${th * 0.3}px ${th * 0.6}px rgba(0,0,0,0.55))` }}>
    {dir > 0
      ? <><rect x={0} y={hw / 2 - th / 2} width={shaft + 1} height={th} rx={th / 2} fill={color} /><path d={`M${shaft},0 L${len},${hw / 2} L${shaft},${hw} Z`} fill={color} /></>
      : <><rect x={head - 1} y={hw / 2 - th / 2} width={shaft + 1} height={th} rx={th / 2} fill={color} /><path d={`M${head},0 L0,${hw / 2} L${head},${hw} Z`} fill={color} /></>}
  </svg>;
}
/** 窗口右下角“示意”小字（箭头是画上去的） */
const SchemaTag = ({ opacity }: { opacity: number }) => <div style={{ position: 'absolute', left: WBOX.x + WBOX.w - 118, top: WBOX.y + 22, padding: '4px 16px', borderRadius: 18,
  background: 'rgba(0,0,0,0.55)', ...textBase(24, 600), color: 'rgba(255,255,255,0.85)', opacity, zIndex: 40 }}>示意</div>;

const winEnter = (e: number): React.CSSProperties => ({ position: 'absolute', inset: 0, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 140}px)` });

// =====================================================================
// S04 机器人（3 句）
// 动作来源：108 大播放窗（Clip，按源像素取景）+ CAM01 相机 quintic 0.6s 推近驾驶座 + INT02 Spotlight 压暗只留机器人
//          + T09n 跳切（换到官方坡道飞出画面）+ 窗下大字说明（本期 10-16 规则：不用小胶囊）+ SourceTag。
// 交接：首帧 = 白底 + HeaderStay 1（+ 浅底角标，窗口进来后关角标）；末帧硬切 INSERT（最后 1 秒无运动中的组件）。
// =====================================================================
export const S04: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S04', n);
  const IN = 0.04;
  const PUSH = c(1) + 0.05;
  const ROBOT = wd('S04', 1, '机器人') - 0.12;
  const CUT = c(2);
  const winIn = settle(t, IN, 0.6);
  const v = viewAt(t, { fx: 900, fy: 570, s: 1.3 }, [{ t: PUSH, to: { fx: 865, fy: 535, s: 2.4 } }]);
  const spot = p(t, ROBOT, ROBOT + 0.35) * (1 - p(t, CUT - 0.1, CUT));
  const vR = viewAt(t, { fx: 960, fy: 470, s: 1.12 }, [{ t: CUT + 0.9, to: { fx: 860, fy: 500, s: 1.35 }, dur: 0.8 }]);

  return <Frame brand={false}>
    <HeaderStay t={t} ch={1} />
    {t < IN + 0.25 && <Brand />}
    <div style={winEnter(winIn)}>
      <Clip src="media/clips/kn-reveal.mp4" at={0} until={CUT} from={16.6} box={WBOX} view={v}>
        <Spotlight rects={[toWin(v, { x: 765, y: 455, w: 195, h: 165 })]} amount={spot} dim={0.6} radius={36} feather={18} pad={16} />
      </Clip>
      <Clip src="media/clips/tesla-ramp.mp4" at={CUT} until={segSec('S04') + 0.1} from={18.3} box={WBOX} view={vR} />
    </div>
    <Caption t={t} at={ROBOT} out={CUT - 0.2} parts={[{ s: '驾驶座上：' }, { s: '机器人', c: S.accent }]} />
    <Caption t={t} at={CUT + 0.1} parts={[{ s: '程序控制', c: S.accent }, { s: '，演示车上没人' }]} />
    {t < CUT && <SourceTag t={t} at={IN} text="Tesla 发布会直播" />}
    {t >= CUT && <SourceTag t={t} at={-1} text="Tesla 官方" />}

    <Sfx name="whoosh-short" at={IN} volume={0.4} />
    <Sfx name="woosh" at={PUSH} volume={0.4} />
    <Sfx name="pop" at={ROBOT} volume={0.45} />
    <Sfx name="whoosh-short" at={CUT} volume={0.4} />
  </Frame>;
};

// =====================================================================
// S05 第二章 轮胎的极限（19 句）
// 动作来源：T12k ChapterFlip（首帧 = INSERT 末帧 insert-last-roadster.png + 浅底角标，海报图在最上层 zIndex 72、0.04–0.36s 原地淡出，照 121 A-S02）；
//   c0–1 画布大字问题（T14 式字阶，settle 上浮）；
//   c2–6 108 大播放窗放真实车侧影（kn-reveal 慢放）+ 同相机叠加示意力箭头（CAM01 推近后轮 → 拉远 → 再推近），打滑时画滑移线和烟，标“示意”；
//   c7–8 T09n 同窗跳切到工程师现场 + INT02 Spotlight（工程师 → 后轮）；
//   c8–13 GBars（本组新建柱状图：T14 数字落定 + 逐根加入整组居中）+ 右侧画布大数字（T14 数字滚动落定）；
//   c14–16 108 大播放窗 + T09n 跳切（kn-ramp 烧胎烟雾）+ 窗下大字，“电机”划掉（以前/现在 划线式）；
//   c17–18 柱状图回场 + 两张大字卡“第一招/第二招”；段尾 sinkK 沉出。
// 交接：首 = INSERT_LAST_IMAGE + 浅底角标，fromBox = INSERT_CARD；末 0.4s 全部内容（含 GBars）沉出，只剩白底 + HeaderStay 2 + 浅底角标。
// =====================================================================
const REAR_W = { x: 1140, y: 612, r: 74 };   // kn-reveal 车侧影后轮（源像素；车头朝左）
const GROUND = 688;

export const S05: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S05', n);
  const END = segSec('S05');
  const FLIP = 0.7, TITLE = 1.1, COLLAPSE = 2.45;
  const HDR = COLLAPSE + 0.5;

  // ---- c0–1 问题 ----
  const ASK = COLLAPSE + 0.28;
  // ---- c2–6 示意（真实车 + 力箭头）----
  const DIA_IN = c(2) + 0.25;
  const PUSH_G = wd('S05', 3, '往后蹬地') - 0.1;
  const PUSH_B = c(4) + 0.1;
  const HARD = wd('S05', 5, '蹬得越狠') - 0.1, FAST = wd('S05', 5, '冲得越快') - 0.05;
  const SLIP = c(6) + 0.3;
  const EV_IN = c(7) - 0.05;
  const askOut = quintic(t, DIA_IN - 0.05, DIA_IN + 0.37);
  const winIn = settle(t, DIA_IN, 0.6);
  const gL = p(t, PUSH_G + 0.15, PUSH_G + 0.6), bL = p(t, PUSH_B + 0.2, PUSH_B + 0.65), hard = p(t, HARD, HARD + 0.45);
  const slip = p(t, SLIP + 0.1, SLIP + 0.6);
  const vD = viewAt(t, { fx: 860, fy: 560, s: 1.4 }, [
    { t: PUSH_G, to: { fx: 1150, fy: 640, s: 2.2 } },
    { t: PUSH_B, to: { fx: 880, fy: 560, s: 1.3 } },
    { t: HARD, to: { fx: 900, fy: 565, s: 1.36 } },
    { t: SLIP, to: { fx: 1170, fy: 630, s: 2.0 } },
  ]);
  const thick = mix(15, 23, hard);
  const gLen = gL * mix(120, 190, hard) * mix(1, 1.2, slip);
  const bLen = bL * mix(260, 420, p(t, FAST, FAST + 0.45)) * mix(1, 0.5, slip);

  // ---- c7–8 工程师 + 轮胎（同窗跳切）----
  const TIRE = wd('S05', 8, '轮胎') - 0.05;
  const G126 = wd('S05', 8, '1.26') - 0.05;
  const WIN_OUT = G126 - 0.2;
  const winOut = quintic(t, WIN_OUT, WIN_OUT + 0.42);
  const vE = viewAt(t, { fx: 960, fy: 500, s: 0.8 }, [{ t: TIRE, to: { fx: 1040, fy: 770, s: 2.0 } }]);
  const engSpot = p(t, EV_IN + 0.3, EV_IN + 0.6) * (1 - p(t, TIRE, TIRE + 0.3));
  const tireSpot = p(t, TIRE + 0.4, TIRE + 0.75);

  // ---- c8–13 柱状图 ----
  const GNOTE = c(9), RANGE = c(10), SEC22 = c(11) + 0.05, SEC081 = c(12) + 0.05;
  const G34 = wd('S05', 13, '3.4') - 0.05, X3 = G34 + 0.95;
  const BURN = c(14) + 0.55, BACK = c(17) + 0.05;
  const BARS: GBar[] = [
    { label: '轮胎抓地极限', sub: '工程师现场给的数', value: 1.26, at: G126 + 0.1 },
    { label: '跑进 0.81 秒', sub: '需要的加速度', value: 3.4, color: RED, at: G34 },
  ];
  const CW = 820, CH = 720, CY = 165;
  const sideK = quintic(t, RANGE, RANGE + 0.6);
  const midK = quintic(t, G34 - 0.45, G34 + 0.15);
  const backK = quintic(t, BACK, BACK + 0.6);
  // 整组居中：单图 960；图 + 右侧数字 680；图 + “将近 3 倍” 805；图 + 两招卡 635
  const chartCx = t >= BACK ? mix(805, 615, backK) : mix(mix(960, 680, sideK), 805, midK);
  const RX = chartCx + 450;
  const chartBox: Box = { x: chartCx - CW / 2, y: CY, w: CW, h: CH };
  const chartOut = quintic(t, BURN, BURN + 0.42);
  const chartBack = settle(t, BACK, 0.6);
  const chartOn = t >= G126 - 0.1 && (t < BURN + 0.45 || t >= BACK);
  const chartStyle: React.CSSProperties = t >= BACK ? winEnter(chartBack) : sinkStyle(chartOut, `${chartCx}px 600px`);
  const numsK = quintic(t, G34 - 0.5, G34 - 0.08);
  const geo = gbarsGeom(t, chartBox, BARS);

  // ---- c14–16 烧胎 ----
  const bIn = settle(t, BURN + 0.4, 0.6), bOut = quintic(t, BACK - 0.1, BACK + 0.32);
  const POWER = wd('S05', 14, '马力') - 0.1;
  const MOTOR = wd('S05', 16, '电机'), TIRE2 = wd('S05', 16, '是轮胎');

  // ---- c17–18 两招 ----
  const ASK2 = c(17) + 0.45, TWO = c(18) - 0.05;

  const sinkE = sinkK(t, END);
  const videoOn = (t >= DIA_IN && t < WIN_OUT + 0.45) || (t >= BURN + 0.4 && t < BACK + 0.35);

  // 右侧大数字（T14 滚动落定）
  const BigNum = ({ at, y, value, dec, pre, unit, cap, col }: { at: number; y: number; value: number; dec: number; pre: string; unit: string; cap: string; col: string }) => {
    if (t < at) return null;
    const e = settle(t, at, 0.5), k = p(t, at + 0.05, at + 0.8);
    return <div style={{ position: 'absolute', left: RX, width: 560, top: y, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 40}px)` }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
        {pre && <span style={{ ...textBase(48, 900), color: S.muted }}>{pre}</span>}
        <span style={{ ...textBase(150, 900), color: col, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{(k >= 1 ? value : value * k).toFixed(dec)}</span>
        <span style={{ ...textBase(56, 900), color: S.ink }}>{unit}</span>
      </div>
      <div style={{ ...textBase(32, 600), color: S.muted, marginTop: 10 }}>{cap}</div>
    </div>;
  };
  const Move = ({ at, y, n }: { at: number; y: number; n: string }) => {
    if (t < at) return null;
    const e = settle(t, at, 0.5);
    return <div style={{ position: 'absolute', left: chartCx + 460, top: y, width: 640, height: 200, borderRadius: 34, background: '#fff', boxShadow: '0 22px 40px rgba(0,0,0,0.14)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingInline: 60, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 60}px)` }}>
      <span style={{ ...textBase(120, 900), color: S.ink }}>{n}</span>
      <span style={{ ...textBase(120, 900), color: '#e4e4ea' }}>？</span>
    </div>;
  };

  return <Frame brand={false}>
    {/* 首帧 = INSERT 末帧：黑卡撑开 → 00→02 翻页 → 章名 → 收成左上章节头 */}
    <ChapterFlip t={t} ch={2} fromBox={INSERT_CARD} flipAt={FLIP} titleAt={TITLE} collapseAt={COLLAPSE} />
    {t < 0.4 && <Img src={staticFile(INSERT_LAST_IMAGE)} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, zIndex: 72, opacity: 1 - p(t, 0.04, 0.36) }} />}
    {t >= HDR && <HeaderStay t={t} ch={2} />}

    <div style={{ position: 'absolute', inset: 0, ...sinkStyle(sinkE) }}>
      {/* c0–1：画布大字问题 */}
      {t >= ASK && t < DIA_IN + 0.45 && (() => {
        const e = settle(t, ASK, 0.55), e2 = settle(t, ASK + 0.22, 0.55);
        return <div style={{ position: 'absolute', inset: 0, ...sinkStyle(askOut) }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 50}px)` }}>
            <span style={{ ...textBase(150, 900), color: S.ink }}>跑进 <span style={{ color: S.accent }}>1 秒</span></span>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', opacity: clamp(e2 * 3), transform: `translateY(${(1 - clamp(e2)) * 40}px)` }}>
            <span style={{ ...textBase(72, 900), color: S.ink }}>为什么非得上火箭技术？</span>
          </div>
        </div>;
      })()}

      {/* c2–8：同一个大窗：真实车侧影 + 示意力箭头 → 跳切工程师现场 → 推近轮胎 */}
      {t >= DIA_IN && t < WIN_OUT + 0.45 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(winOut) }}>
        <div style={winEnter(winIn)}>
          <Clip src="media/clips/kn-reveal.mp4" at={DIA_IN} until={EV_IN} from={8.0} rate={0.65} box={WBOX} view={vD} />
          {t < EV_IN && <SrcLayer v={vD}>
            {/* 打滑：滑移线 + 烟 */}
            {slip > 0 && <>
              {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: REAR_W.x + 10, top: GROUND - 2 + i * 7, width: slip * (150 + i * 50), height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.75)', opacity: 0.9 - i * 0.22 }} />)}
              {Array.from({ length: 9 }, (_, i) => {
                const k = clamp((t - SLIP - 0.1 - i * 0.12) / 1.4);
                const r = 10 + 30 * k + (i % 3) * 5;
                const dx = 20 + (i % 4) * 26 + 90 * k, dy = 8 + 46 * k * (0.6 + (i % 3) * 0.25);
                return k > 0 && <div key={`s${i}`} style={{ position: 'absolute', left: REAR_W.x + dx - r, top: GROUND - dy - r, width: r * 2, height: r * 2, borderRadius: r,
                  background: 'radial-gradient(circle, rgba(240,242,246,0.75) 0%, rgba(240,242,246,0.35) 55%, rgba(240,242,246,0) 75%)', opacity: 1 - k * 0.5 }} />;
              })}
            </>}
            {/* 灰箭头：轮胎往后蹬地（车头朝左，向后 = 向右） */}
            <HArrow x={REAR_W.x - 10} y={GROUND + 16} len={gLen} th={thick} color="#c9c9d0" dir={1} />
            {gL > 0 && <WinText x={REAR_W.x + 95} y={GROUND + 60} text="轮胎往后蹬地" size={56} s={vD.s} opacity={gL} color="#e6e6ea" />}
            {/* 白箭头：地面把车往前推（向左） */}
            <HArrow x={1010} y={432} len={bLen} th={thick * 1.1} color="#fff" dir={-1} opacity={mix(1, 0.5, slip)} />
            {bL > 0 && <WinText x={1010 - 190} y={380} text="地面把车往前推" size={58} s={vD.s} opacity={bL * mix(1, 0.5, slip)} />}
          </SrcLayer>}
          <Clip src="media/clips/kn-stagecar.mp4" at={EV_IN} until={WIN_OUT + 0.45} from={42.4} box={WBOX} view={vE}>
            <Spotlight rects={[toWin(vE, { x: 165, y: 300, w: 120, h: 310 })]} amount={engSpot} dim={0.6} radius={30} feather={16} pad={14} />
            <Spotlight rects={[toWin(vE, { x: 925, y: 668, w: 215, h: 225 })]} amount={tireSpot} dim={0.55} radius={110} feather={20} pad={8} />
            {engSpot > 0.01 && <div style={{ position: 'absolute', left: toWin(vE, { x: 300, y: 330, w: 0, h: 0 }).x, top: toWin(vE, { x: 300, y: 330, w: 0, h: 0 }).y, opacity: engSpot,
              transform: `translateX(${(1 - engSpot) * -16}px)` }}>
              <div style={{ ...textBase(48, 900), color: '#fff', textShadow: '0 3px 12px rgba(0,0,0,0.7)' }}>Tesla 工程师</div>
              <div style={{ ...textBase(30, 600), color: 'rgba(255,255,255,0.8)', marginTop: 6 }}>发布会现场</div>
            </div>}
          </Clip>
        </div>
        {t < EV_IN && <SchemaTag opacity={clamp(winIn * 3)} />}
      </div>}
      {/* 窗下说明（c3–8） */}
      <Caption t={t} at={PUSH_G} out={HARD - 0.3} parts={[{ s: '轮胎往后蹬地，' }, { s: '地面把车往前推', c: bL > 0 ? S.accent : S.faint }]} />
      <Caption t={t} at={HARD} out={c(6) - 0.05} parts={[{ s: '蹬得越狠，' }, { s: '冲得越快', c: S.accent }]} />
      <Caption t={t} at={c(6) + 0.2} out={EV_IN - 0.25} parts={[{ s: '蹬得太狠，就会' }, { s: '打滑', c: S.accent }]} />
      <Caption t={t} at={TIRE + 0.15} out={WIN_OUT - 0.1} parts={[{ s: '轮胎的' }, { s: '抓地极限', c: S.accent }, { s: '是多少？' }]} />

      {/* c8–13 / c17–18：G 值柱状图 */}
      {chartOn && <div style={chartStyle}>
        <GBars t={t} box={chartBox} bars={BARS} />
        {t >= GNOTE && t < c(12) + 0.3 && (() => {
          const e = p(t, GNOTE, GNOTE + 0.4), o = q(t, c(12) - 0.1, c(12) + 0.2);
          return <div style={{ position: 'absolute', left: chartCx - 300, width: 600, top: CY - 12, textAlign: 'center', opacity: e * (1 - o), transform: `translateY(${(1 - e) * 16}px)` }}>
            <span style={{ ...textBase(44, 900), color: S.ink }}>1 G</span>
            <span style={{ ...textBase(38, 600), color: S.muted }}> = 一倍重力加速度</span>
          </div>;
        })()}
        {/* 将近 3 倍：1.26 的高度虚线 + 右侧括号 */}
        {t >= X3 && (() => {
          const a = geo[0], b = geo[1];
          const e = p(t, X3, X3 + 0.45);
          const bx = b.cx + b.w / 2 + 26;
          const lab = t >= BACK ? 0 : clamp(e * 2);
          return <>
            <div style={{ position: 'absolute', left: a.cx - a.w / 2, top: a.top - 2, width: (bx - (a.cx - a.w / 2)) * e, height: 0, borderTop: `4px dashed ${S.faint}` }} />
            <div style={{ position: 'absolute', left: bx, top: mix(a.top, b.top, e), width: 16, height: (a.top - b.top) * e, borderTop: `4px solid ${S.dark}`, borderRight: `4px solid ${S.dark}`, borderBottom: `4px solid ${S.dark}`, borderRadius: '0 12px 12px 0' }} />
            {lab > 0 && <div style={{ position: 'absolute', left: bx + 44, top: (a.top + b.top) / 2 - 64, opacity: lab, transform: `translateX(${(1 - e) * 20}px)` }}>
              <div style={{ ...textBase(38, 600), color: S.muted }}>是轮胎极限的</div>
              <div style={{ ...textBase(96, 900), color: S.ink }}>将近 <span style={{ color: S.accent }}>3</span> 倍</div>
            </div>}
          </>;
        })()}
      </div>}
      {/* 右侧画布大数字（c10–12） */}
      {t >= RANGE && t < G34 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(numsK, '1330px 600px') }}>
        {(() => { const e = p(t, RANGE + 0.3, RANGE + 0.7); return <div style={{ position: 'absolute', left: RX, top: 214, opacity: e, transform: `translateY(${(1 - e) * 16}px)` }}>
          <span style={{ ...textBase(40, 900), color: S.ink }}>0 → 60 mph</span><span style={{ ...textBase(32, 600), color: S.muted }}>　≈ 97 km/h</span>
        </div>; })()}
        <BigNum at={SEC22} y={300} value={2.2} dec={1} pre="至少" unit="秒" cap="按 1.26G 算，最快也要两秒多" col={S.ink} />
        <BigNum at={SEC081} y={560} value={0.81} dec={2} pre="" unit="秒" cap="Roadster 现场实测" col={S.accent} />
      </div>}

      {/* c14–16：烧胎 */}
      {t >= BURN && t < BACK + 0.35 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(bOut) }}>
        <div style={winEnter(bIn)}>
          <Clip src="media/clips/kn-ramp.mp4" at={BURN} until={c(15)} from={115.6} box={WBOX} view={viewAt(t, { fx: 900, fy: 640, s: 1.12 }, [{ t: BURN + 0.7, to: { fx: 930, fy: 660, s: 1.35 }, dur: 0.8 }])} />
          <Clip src="media/clips/kn-ramp.mp4" at={c(15)} until={BACK + 0.35} from={136.2} box={WBOX} view={viewAt(t, { fx: 820, fy: 560, s: 1.0 }, [{ t: c(16), to: { fx: 760, fy: 600, s: 1.25 }, dur: 0.7 }])} />
        </div>
      </div>}
      <Caption t={t} at={POWER} out={c(15) - 0.2} parts={[{ s: '马力再大，也' }, { s: '没用', c: S.accent }]} />
      <Caption t={t} at={c(15) + 0.05} out={c(16) - 0.2} parts={[{ s: '轮胎只会原地' }, { s: '打滑', c: S.accent }]} />
      <Caption t={t} at={c(16) + 0.05} out={BACK - 0.05} size={72} parts={[{ s: '卡住它的不是' }, { s: '电机', c: S.faint, strikeAt: MOTOR + 0.25 }, { s: '，是' }, { s: '轮胎', c: TIRE2 < t ? S.accent : S.faint }]} />

      {/* c17–18：特斯拉怎么办 → 两招 */}
      {t >= ASK2 && (() => { const e = settle(t, ASK2, 0.5); return <div style={{ position: 'absolute', left: chartCx + 460, width: 640, top: 210, textAlign: 'left', paddingLeft: 8, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 30}px)` }}>
        <span style={{ ...textBase(72, 900), color: S.ink }}>特斯拉怎么办？</span>
      </div>; })()}
      <Move at={TWO} y={330} n="第一招" />
      <Move at={TWO + 0.22} y={562} n="第二招" />
    </div>

    {videoOn && <SourceTag t={t} at={-1} text="Tesla 发布会直播" />}
    {/* 角标：首帧 = INSERT 末帧的浅底版，随海报图 0.04–0.36s 交叉换成深底版（黑卡上），收成章节头后回浅底版 */}
    {t < 0.4 && <div style={{ position: 'absolute', inset: 0, zIndex: 900, opacity: 1 - p(t, 0.04, 0.36) }}><Brand /></div>}
    {t < COLLAPSE + 0.1 && <div style={{ position: 'absolute', inset: 0, zIndex: 900, opacity: p(t, 0.04, 0.36) }}><Brand dark /></div>}
    {t >= COLLAPSE + 0.1 && !videoOn && <Brand />}

    {/* 音效 */}
    <Sfx name="woosh" at={0.02} volume={0.45} />
    <Sfx name="pop" at={FLIP} volume={0.35} />
    <Sfx name="slide" at={COLLAPSE} volume={0.35} />
    <Sfx name="pop" at={ASK} volume={0.4} />
    <Sfx name="whoosh-short" at={DIA_IN} volume={0.35} />
    <Sfx name="woosh" at={PUSH_G} volume={0.35} />
    <Sfx name="woosh" at={PUSH_B} volume={0.35} />
    <Sfx name="pop" at={HARD} volume={0.4} />
    <Sfx name="whoosh-short" at={SLIP} volume={0.4} />
    <Sfx name="whoosh-short" at={EV_IN} volume={0.4} />
    <Sfx name="woosh" at={TIRE} volume={0.4} />
    <Sfx name="pop" at={G126 + 0.1} volume={0.45} />
    <Sfx name="slide" at={RANGE} volume={0.35} />
    <Sfx name="pop" at={SEC22} volume={0.4} />
    <Sfx name="pop" at={SEC081} volume={0.4} />
    <Sfx name="pop" at={G34} volume={0.45} />
    <Sfx name="whoosh-short" at={BURN} volume={0.4} />
    <Sfx name="whoosh-short" at={c(15)} volume={0.35} />
    <Sfx name="pop" at={MOTOR + 0.25} volume={0.4} />
    <Sfx name="slide" at={BACK} volume={0.35} />
    <Sfx name="pop" at={TWO} volume={0.45} />
    <Sfx name="pop" at={TWO + 0.22} volume={0.4} />
    <Sfx name="slide" at={END - 0.4} volume={0.3} />
  </Frame>;
};
