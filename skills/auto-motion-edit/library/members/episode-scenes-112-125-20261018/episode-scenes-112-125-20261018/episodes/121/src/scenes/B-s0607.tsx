// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// B 组：S06（Qwen-Image 2.1 Turbo）、S07（REA + 国内博主观点）。
import React from 'react';
import { S, clamp, mix, p, quintic, settle } from '../kit/theme';
import { Box, Brand, Frame, Sfx, Spotlight, abs, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, Label, Shot, sinkStyle, viewAt } from '../components/ep';
import { SourceTag } from '../components/g4';
import { ChapterDecode, ClipSchedule, HeaderStay, ImgCard, MarkPill, WIN, moveBox, sinkK, slam, wd } from '../components/chap';
import { so, Arrow, Dots, HGateBar, Stamp, VersionRoll, toLocal, vk, vkAt } from './B-parts';
import { textWidth } from '../kit/theme';

const QT = 'media/clips/qwen-turbo.mp4';
const REA_MINI = 'media/clips/rea-mini.mp4';
// qwen-turbo 片段内时刻（抽帧核对）：35 起“Seconds per image”表（RTX 5090：Turbo 2.0s / Base 4.5s）；123.0–126.0“19 SIX PEOPLE, SIX REFERENCES”六人一排对比；71–79 NORTHERN LIGHTS 海报；154–157 透明酒杯
const QT_TABLE = 36, QT_CROWD = 123.0, QT_POSTER = 72.0, QT_GLASS = 155.0;

// ================= S06 =================
// 动作来源：T12q 解码（ChapterDecode 02→03）；T01f 黑胶囊上移让位；T14 计数点逐个点亮（8 步）+ 产物图弹出；
// 108 大播放窗 + viewAt 推近（117 PageView 相机）+ INT02 蒙版聚焦（Spotlight 亮 2.0s / 4.5s）；T14 两根对比条 + 盖章 slam；
// T09n 跳切（海报 → 酒杯 → 六人一排）；117 UseCard 勾胶囊。
export const S06: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S06', n);
  const T = segSec('S06');

  // 名字胶囊 + 8 步
  const up = quintic(t, c(2) - 0.1, c(2) + 0.35);
  const introOut = quintic(t, c(3) + 0.05, c(3) + 0.45);
  const dotLit = Array.from({ length: 8 }, (_, i) => c(2) + 0.05 + i * 0.075);
  const DP = 128, DR = 46, PW = 300, PH = 400;
  const DX0 = 960 - (7 * DP + DR * 2 + 70 + PW) / 2;
  const pts = dotLit.map((_, i) => ({ x: DX0 + DR + i * DP, y: 590 }));
  const PB: Box = { x: DX0 + 7 * DP + DR * 2 + 70, y: 390, w: PW, h: PH };
  const pIn = settle(t, dotLit[7] + 0.05, 0.4);

  // 测速表窗 → 对比窗
  const W6: Box = { x: 110, y: 175, w: 1180, h: 664 };
  const WC: Box = { x: 290, y: 150, w: 1340, h: 754 };
  const wIn = settle(t, c(3) + 0.1, 0.55);
  const toWC = quintic(t, c(5) - 0.05, c(5) + 0.5);
  const wBox0 = moveBox(W6, WC, toWC);
  const wBox = { ...wBox0, y: wBox0.y + (1 - clamp(wIn)) * 900 };
  const v = vk(wBox, vkAt(t, { fx: 960, fy: 540, k: 1 }, [
    { t: c(3) + 1.1, to: { fx: 1480, fy: 540, k: 2.0 } },
    { t: c(5) - 0.05, to: { fx: 960, fy: 560, k: 1 }, dur: 0.5 },
  ]));
  const cells = [toLocal(wBox, v, { x: 1235, y: 415, w: 215, h: 115 }), toLocal(wBox, v, { x: 1585, y: 415, w: 215, h: 115 })];
  const barsAt = wd('S06', 3, '两秒') - 0.1;
  const barsOut = quintic(t, c(5) - 0.1, c(5) + 0.3);
  const crowdAt = wd('S06', 6, '六个人') - 0.15;
  const sink = sinkK(t, T, 0.4);

  const ex = quintic(t, 0.02, 0.45), cl = quintic(t, 1.6, 2.05);
  const videoMain = t > c(3) + 0.4;
  return <Frame brand={false}>
    <ChapterDecode t={t} prev={2} now={3} at={0} pool="图像模型出图速度对比开源千问版本测试" />
    <Sfx name="typing" at={0.2} volume={0.4} duration={60} />
    <Sfx name="slide" at={1.6} />
    <div style={sinkStyle(sink)}>
      {introOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: so(introOut), transform: `translateY(${-introOut * introOut * 900}px) scale(${mix(1, 0.92, introOut)})`, transformOrigin: '960px 450px' }}>
        <BlackPill t={t} cx={960} cy={mix(470, 290, up)} text="Qwen-Image 2.1 Turbo" keyWord="Turbo" size={92} at={c(1) + 0.05} />
        <Dots t={t} pts={pts} r={DR} litAt={dotLit} appear={c(2) - 0.15} numbers lastAccent />
        {pIn > 0 && <div style={{ opacity: clamp(pIn * 3), transform: `translateY(${(1 - clamp(pIn)) * 40}px) scale(${mix(0.85, 1, clamp(pIn))})`, transformOrigin: `${PB.x + PB.w / 2}px ${PB.y + PB.h / 2}px`, position: 'absolute', inset: 0 }}>
          <ImgCard src="media/stills/qwen-poster.png" box={PB} radius={18} />
          <Label t={t} at={dotLit[7] + 0.1} x={PB.x + PB.w / 2} y={PB.y + PB.h + 18} text="8 步出图" size={36} dark anchor="center" />
        </div>}
      </div>}
      <Sfx name="pop" at={c(1) + 0.05} />
      <Sfx name="slide" at={c(2) - 0.1} />
      <Sfx name="pop" at={dotLit[7] + 0.05} />

      {wIn > 0 && <>
        <ClipSchedule box={wBox} view={v} end={T + 0.1} cuts={[
          { at: c(3) + 0.1, src: QT, from: QT_TABLE },
          { at: c(5), src: QT, from: QT_POSTER },
          { at: c(6), src: QT, from: QT_GLASS },
          { at: crowdAt, src: QT, from: QT_CROWD, rate: 0.8 }, // 六人组只稳定 3.0s，剩余约 3.5s 用 0.8 倍速撑住（片内静止对比图，看不出慢放）
        ]} />
        {t < c(5) && <div style={{ ...abs(wBox), borderRadius: 24, overflow: 'hidden', zIndex: 5 }}>
          <Spotlight rects={cells} amount={p(t, c(3) + 1.75, c(3) + 2.05) * (1 - p(t, c(5) - 0.3, c(5) - 0.05))} radius={16} />
        </div>}
      </>}
      <Sfx name="whoosh-short" at={c(3) + 0.1} />
      <Sfx name="woosh" at={c(3) + 1.1} />

      {/* 两根条：Turbo 2 秒 / 基础版 4.5 秒 → 快一倍多 */}
      {t > barsAt && barsOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: so(barsOut), transform: `translateX(${barsOut * barsOut * 700}px)` }}>
        {[{ name: 'Turbo', v: 2.0, txt: '2 秒', dark: true }, { name: '基础版', v: 4.5, txt: '4.5 秒', dark: false }].map((b, i) => {
          const at = barsAt + i * 0.25;
          const e = settle(t, at, 0.45), g = p(t, at + 0.1, at + 0.7);
          const y = 300 + i * 190, W = 300 * b.v / 4.5;
          return <div key={i} style={{ position: 'absolute', left: 1350, top: y, opacity: clamp(e * 3), transform: `translateX(${(1 - clamp(e)) * 60}px)` }}>
            <div style={{ ...textBase(44, 900), color: S.ink }}>{b.name}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 14 }}>
              <div style={{ width: W * g, height: 54, borderRadius: 27, background: b.dark ? S.dark : '#c9c9cf' }} />
              <span style={{ ...textBase(48, 900), color: b.dark ? S.accent : S.muted, opacity: g, fontVariantNumeric: 'tabular-nums' }}>{b.txt}</span>
            </div>
          </div>;
        })}
        <Stamp t={t} at={c(4) + 0.2} cx={1590} cy={760} text="快一倍多" size={58} />
      </div>}
      <Sfx name="pop" at={barsAt} volume={0.4} />
      <Sfx name="pop" at={c(4) + 0.2} />

      {/* 对比：海报文字 / 透明酒杯 / 六人一排 */}
      {[{ s: 'Turbo', sx: 480 }, { s: '基础版', sx: 1440 }].map((l, i) => {
        const x = WC.x + WC.w / 2 + (l.sx - 960) * (WC.w / 1920);
        return <Label key={i} t={t} at={c(5) + 0.35 + i * 0.12} x={x} y={WC.y + 26} text={l.s} size={40} dark={i === 0} anchor="center" />;
      })}
      <MarkPill t={t} at={c(7) + 0.15} cx={960} cy={835} mark="good" text="几乎看不出差别" size={50} />
      <Sfx name="whoosh-short" at={c(6)} volume={0.35} />
      <Sfx name="whoosh-short" at={crowdAt} volume={0.35} />
      <Sfx name="pop" at={c(7) + 0.15} />
    </div>
    {!videoMain && (ex > 0.9 && cl < 0.1 ? <Brand dark /> : <Brand />)}
    <SourceTag t={t} at={c(3) + 0.3} out={T - 0.4} text="YouTube · 第三方实测" />
  </Frame>;
};

// ================= S07 =================
// 动作来源：ImgCard 官方卡落定后让位（景深）；T14 数字落定 + T12k 翻页手法（6.0→6.4 末位逐格上翻）+ release 小胶囊逐个堆叠；
// 117 PageView 截图推近 + T01f 黑胶囊按词弹出；T20l 卡片快扫（三张抖音帧扇形发出）；引语卡逐行出现（X019 逐项进入）；
// 108 大播放窗 + 相机推近；T14 进度条（竖向“门槛”水位下降）。
// 抖音帧：赛博自由老爹帧左下有真人头像小窗，只取右侧 Star 曲线区域（源像素 x≥330、y≤960 的裁切，头像在 x<324、y>756）；产品君帧里的是卡通头像。
const LB_CROP = { x: 330, y: 30, w: 1150, h: 930 };
const lbBase = (box: Box) => ({ fx: LB_CROP.x + LB_CROP.w / 2, fy: LB_CROP.y + LB_CROP.h / 2, s: Math.max(box.w / LB_CROP.w, box.h / LB_CROP.h) });
export const S07: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S07', n);
  const T = segSec('S07');

  // REA 卡 + 版本号
  const RC0: Box = { x: 410, y: 175, w: 1100, h: 577.5 }, RC1: Box = { x: 110, y: 250, w: 800, h: 420 };
  const rIn = settle(t, 0.05, 0.55);
  const rMove = quintic(t, c(1) - 0.1, c(1) + 0.45);
  const p1Out = quintic(t, c(2) - 0.15, c(2) + 0.3);
  const rBox = moveBox(RC0, RC1, rMove);
  const v0 = wd('S07', 1, '6.0'), v4 = wd('S07', 1, '6.4');
  const flips = [v4 - 0.62, v4 - 0.46, v4 - 0.3, v4 - 0.14];

  // hopper 截图
  const HB: Box = { x: 130, y: 175, w: 1120, h: 637.5 };
  const hIn = settle(t, c(2) - 0.1, 0.55), hOut = quintic(t, c(4) - 0.1, c(4) + 0.3);
  const hb = HB.w / 1662;
  const hv = viewAt(t, { fx: 831, fy: 473, s: hb }, [
    { t: c(2) + 0.45, to: { fx: 560, fy: 330, s: hb * 1.6 } },
    { t: c(3) + 0.1, to: { fx: 520, fy: 650, s: hb * 1.6 } },
  ]);

  // 扇形三张
  const FAN = [
    { src: 'media/stills/dy-cpj-116.jpg', at: c(4) + 0.05, cx: 590, rot: -7, crop: false },
    { src: 'media/stills/dy-lb-50.jpg', at: c(4) + 0.45, cx: 960, rot: 0, crop: true },
    { src: 'media/stills/dy-cpj-124.jpg', at: c(4) + 0.85, cx: 1330, rot: 7, crop: false },
  ];
  const FW = 680, FH = 382.5;
  const collapse = quintic(t, c(5) - 0.05, c(5) + 0.5);
  const LB: Box = { x: 110, y: 205, w: 820, h: 663 };
  const lbOut = quintic(t, c(7) - 0.1, c(7) + 0.3);
  const CP: Box = { x: 400, y: 140, w: 1120, h: 630 };
  const cpIn = settle(t, c(7) + 0.05, 0.5), cpOut = quintic(t, c(10) - 0.1, c(10) + 0.3);
  const cpB = CP.w / 1920;
  const cpv = viewAt(t, { fx: 960, fy: 540, s: cpB }, [
    { t: c(7) + 1.1, to: { fx: 1060, fy: 480, s: cpB * 1.35 } },
    { t: c(8) + 0.05, to: { fx: 960, fy: 790, s: cpB * 1.6 } },
    { t: c(9) - 0.05, to: { fx: 960, fy: 540, s: cpB }, dur: 0.01 },
    { t: c(9) + 0.5, to: { fx: 1080, fy: 560, s: cpB * 1.3 } },
  ]);

  // rea-mini + 门槛
  const RS: Box = { x: 450, y: 130, w: 1020, h: 573.75 };
  const mIn = settle(t, c(10) + 0.05, 0.55);
  const mUp = quintic(t, c(11) - 0.1, c(11) + 0.45);
  const mBox0 = moveBox(WIN, RS, mUp);
  const mBox = { ...mBox0, y: mBox0.y + (1 - clamp(mIn)) * 900 };
  const mv = vk(mBox, vkAt(t, { fx: 960, fy: 540, k: 1 }, [
    { t: c(10) + 0.6, to: { fx: 900, fy: 520, k: 1.45 } },
  ]));
  const dropAt = wd('S07', 11, '被') - 0.1;
  const level = mix(0.86, 0.16, quintic(t, dropAt, dropAt + 0.6));
  const sink = sinkK(t, T, 0.4);

  const videoMain = t > c(10) + 0.3;
  return <Frame brand={false}>
    <HeaderStay t={t} ch={3} />
    <div style={sinkStyle(sink)}>
      {/* REA 官方卡 + 6.0 → 6.4 */}
      {p1Out < 1 && <div style={{ position: 'absolute', inset: 0, opacity: so(p1Out), transform: `translateY(${-p1Out * p1Out * 900}px) scale(${mix(1, 0.92, p1Out)})`, transformOrigin: '960px 400px' }}>
        <div style={{ position: 'absolute', inset: 0, opacity: clamp(rIn * 3), transform: `translateY(${(1 - clamp(rIn)) * 80}px)` }}>
          <ImgCard src="media/stills/rea-card.png" box={rBox} pos="center top" />
        </div>
        <VersionRoll t={t} cx={1390} top={210} major="6." minors={[0, 1, 2, 3, 4]} stepAt={flips} appear={v0 - 0.1} />
        {['v6.1', 'v6.2', 'v6.3', 'v6.4'].map((s, i) => {
          const e = settle(t, flips[i] + 0.05, 0.35);
          if (t < flips[i] + 0.05) return null;
          const H = 64, w = 150;
          return <div key={s} style={{ position: 'absolute', left: 1390 - (4 * w + 3 * 16) / 2 + i * (w + 16), top: 540, width: w, height: H, borderRadius: H / 2, background: i === 3 ? S.dark : '#fff',
            boxShadow: i === 3 ? S.capsuleShadow : S.shadow, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * -40}px)` }}>
            <span style={{ ...textBase(32, 900), color: i === 3 ? '#fff' : S.ink }}>{s}</span>
          </div>;
        })}
        <Label t={t} at={v4 + 0.25} x={1390} y={660} text="一口气连更四版" size={40} dark anchor="center" />
      </div>}
      <Sfx name="whoosh-short" at={0.05} />
      <Sfx name="slide" at={c(1) - 0.1} />
      <Sfx name="pop" at={v0 - 0.1} volume={0.4} />
      {flips.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.22} />)}

      {/* hopper 截图 + 三项能力 */}
      {hIn > 0 && hOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(hIn * 3) * so(hOut), transform: `translateY(${(1 - clamp(hIn)) * 80 + hOut * hOut * 900}px)` }}>
        <Shot src="media/stills/rea-hopper.png" w={1662} h={946} box={HB} view={hv} bg="#1d1f22" />
      </div>}
      <BlackPill t={t} cx={1585} cy={330} text="Windows 软件" keyWord="Windows" size={52} at={wd('S07', 2, 'Windows')} out={c(4) - 0.1} />
      <BlackPill t={t} cx={1585} cy={480} text="安卓 App" keyWord="安卓" size={52} at={wd('S07', 2, '安卓')} out={c(4) - 0.1} />
      <BlackPill t={t} cx={1585} cy={630} text="崩溃记录" keyWord="崩溃" size={52} at={wd('S07', 3, '崩溃')} out={c(4) - 0.1} />
      <Sfx name="whoosh-short" at={c(2) - 0.1} />
      <Sfx name="pop" at={wd('S07', 2, 'Windows')} volume={0.4} />
      <Sfx name="pop" at={wd('S07', 2, '安卓')} volume={0.4} />
      <Sfx name="pop" at={wd('S07', 3, '崩溃')} volume={0.4} />

      {/* 抖音帧扇形快扫 → 留下老爹 Star 曲线 */}
      {t > c(4) && lbOut < 1 && FAN.map((f, i) => {
        const e = settle(t, f.at, 0.45);
        if (t < f.at) return null;
        const fanBox: Box = { x: f.cx - FW / 2 + (1 - clamp(e)) * 700, y: 470 - FH / 2, w: FW, h: FH };
        const rot = mix(14, f.rot, clamp(e));
        if (i === 1) {
          const b = moveBox(fanBox, LB, collapse);
          const base = lbBase(b);
          const lv = viewAt(t, base, [
            { t: c(5) + 0.7, to: { fx: 1255, fy: 330, s: base.s * 1.75 } },
            { t: c(6) + 0.1, to: base },
            { t: c(6) + 1.3, to: { fx: 1200, fy: 560, s: base.s * 1.35 } },
          ]);
          return <div key={i} style={{ position: 'absolute', inset: 0, zIndex: 20 + i, opacity: clamp(e * 3) * so(lbOut), transform: `translateY(${lbOut * lbOut * 900}px)` }}>
            <Shot src={f.src} w={1920} h={1080} box={b} view={lv} radius={22} shadow="0 18px 34px rgba(0,0,0,0.2)" style={{ transform: `rotate(${mix(rot, 0, collapse)}deg)` }} />
          </div>;
        }
        const fly = collapse;
        return <div key={i} style={{ position: 'absolute', inset: 0, zIndex: 20 + i, opacity: clamp(e * 3) * so(fly), transform: `translate(${(i === 0 ? -1 : 1) * fly * 900}px, ${fly * fly * 500}px)` }}>
          <ImgCard src={f.src} box={fanBox} radius={22} style={{ transform: `rotate(${rot}deg)` }} />
        </div>;
      })}
      {FAN.map((f, i) => <Sfx key={`f${i}`} name="whoosh-short" at={f.at} volume={0.35} />)}
      <Sfx name="slide" at={c(5) - 0.05} />
      {/* 以前 / 现在 上下对照：上行灰字被划掉，下行黑胶囊砸出 */}
      {t > c(5) + 0.2 && lbOut < 1 && (() => {
        const e1 = settle(t, c(5) + 0.25, 0.45), nowAt = wd('S07', 6, '现在');
        const strike = quintic(t, nowAt - 0.05, nowAt + 0.3);
        const TW = textWidth('只有顶级黑客才能做的事', 52);
        const sl = slam(t, nowAt + 0.15);
        return <div style={{ position: 'absolute', inset: 0, opacity: so(lbOut), transform: `translateY(${lbOut * lbOut * 900}px)`, zIndex: 52 }}>
          <div style={{ position: 'absolute', left: 1370 - TW / 2, top: 300, width: TW, opacity: clamp(e1 * 3), transform: `translateX(${(1 - clamp(e1)) * 60}px)` }}>
            <div style={{ ...textBase(32, 700), color: S.faint, marginBottom: 10 }}>以前</div>
            <div style={{ position: 'relative', ...textBase(52, 900), color: mix(0, 1, strike) > 0.5 ? '#a9a9b2' : S.muted, whiteSpace: 'nowrap' }}>
              只有顶级黑客才能做的事
              <div style={{ position: 'absolute', left: -8, top: '54%', height: 6, borderRadius: 3, width: (TW + 16) * strike, background: '#8d8d96' }} />
            </div>
          </div>
          {t > nowAt + 0.1 && <div style={{ position: 'absolute', left: 1370 - 310, top: 480, ...textBase(32, 700), color: S.muted, opacity: clamp((t - nowAt - 0.1) / 0.2) }}>现在</div>}
          {t > nowAt + 0.15 && <div style={{ position: 'absolute', inset: 0, opacity: sl.o, transform: `scale(${sl.s})`, transformOrigin: '1370px 580px' }}>
            <BlackPill t={t} cx={1370} cy={580} text="靠 AI Agent，你也能干" keyWord="你也能干" size={54} at={nowAt + 0.15} />
          </div>}
        </div>;
      })()}
      <Sfx name="whoosh-short" at={wd('S07', 6, '现在') - 0.05} volume={0.3} />
      <Sfx name="pop" at={wd('S07', 6, '现在') + 0.15} volume={0.45} />

      {/* 产品君：任何网站、软件 → 发给 Agent → 分析出怎么做的 */}
      {cpIn > 0 && cpOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(cpIn * 3) * so(cpOut), transform: `translateY(${(1 - clamp(cpIn)) * 80 + cpOut * cpOut * 900}px)` }}>
        <Shot src={t < c(9) - 0.05 ? 'media/stills/dy-cpj-119.jpg' : 'media/stills/dy-cpj-121.jpg'} w={1920} h={1080} box={CP} view={cpv} radius={22} shadow="0 18px 34px rgba(0,0,0,0.2)" />
      </div>}
      {/* 横向流程：三枚黑胶囊逐个砸出，中间细箭头 */}
      {cpIn > 0 && cpOut < 1 && (() => {
        const FS = 46, PH = FS * 1.85, AG = 96, FY = 872;
        const items = [{ s: '任何网站、软件', at: c(7) + 0.35 }, { s: '发给 Agent', k: 'Agent', at: c(8) + 0.05 }, { s: '分析出怎么做的', at: c(9) + 0.05 }];
        const ws = items.map((it) => textWidth(it.s, FS) + PH * 0.9);
        let x = 960 - (ws.reduce((a, b) => a + b, 0) + AG * 2) / 2;
        const cx = ws.map((w) => { const c0 = x + w / 2; x += w + AG; return c0; });
        return <div style={{ position: 'absolute', inset: 0, opacity: so(cpOut), transform: `translateY(${cpOut * cpOut * 900}px)`, zIndex: 56 }}>
          {items.map((it, i) => {
            if (t < it.at) return null;
            const sl = slam(t, it.at);
            return <div key={i} style={{ position: 'absolute', inset: 0, opacity: sl.o, transform: `scale(${sl.s})`, transformOrigin: `${cx[i]}px ${FY}px` }}>
              <BlackPill t={t} cx={cx[i]} cy={FY} text={it.s} keyWord={it.k} size={FS} at={it.at} />
            </div>;
          })}
          {[1, 2].map((i) => {
            const a0 = cx[i - 1] + ws[i - 1] / 2 + 16, a1 = cx[i] - ws[i] / 2 - 16;
            return <Arrow key={i} x0={a0} x1={a1} y={FY} k={quintic(t, items[i].at - 0.25, items[i].at)} sw={5} />;
          })}
        </div>;
      })()}
      <Sfx name="whoosh-short" at={c(7) + 0.05} />
      <Sfx name="pop" at={c(7) + 0.35} volume={0.4} />
      <Sfx name="pop" at={c(8) + 0.05} volume={0.4} />
      <Sfx name="pop" at={c(9) + 0.05} volume={0.4} />

      {/* rea-mini 第三方演示 + 门槛下降 */}
      {mIn > 0 && <ClipSchedule box={mBox} view={mv} end={T + 0.1} cuts={[
        { at: c(10) + 0.05, src: REA_MINI, from: 7.5 },
        { at: c(11), src: REA_MINI, from: 19.5 },
      ]} />}
      <Label t={t} at={c(10) + 0.5} out={c(11) - 0.2} x={960} y={WIN.y + WIN.h - 116} text="看懂一个软件" size={44} dark anchor="center" />
      <HGateBar t={t} cx={960} cy={812} w={RS.w} level={level} appear={c(11) + 0.1} label="门槛" lowWord="很低" lowAt={dropAt + 0.45} />
      <Sfx name="whoosh-short" at={c(10) + 0.05} />
      <Sfx name="slide" at={dropAt} />
    </div>
    {videoMain ? null : <Brand />}
    <SourceTag t={t} at={c(4) + 0.1} out={c(5)} text="抖音 · 产品君、赛博自由老爹" />
    <SourceTag t={t} at={c(5)} out={c(7)} text="抖音 · 赛博自由老爹" />
    <SourceTag t={t} at={c(7)} out={c(10)} text="抖音 · 产品君" />
    <SourceTag t={t} at={c(10) + 0.3} out={T - 0.4} text="第三方演示" />
  </Frame>;
};

