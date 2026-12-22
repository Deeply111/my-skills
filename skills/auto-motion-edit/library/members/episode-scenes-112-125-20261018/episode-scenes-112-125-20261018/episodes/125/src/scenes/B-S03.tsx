// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S03 三个版本 + 0.81 秒 + 价格 + 2028（35.4s，15 句）
// 动作来源：c0 = S02 时间线整组沉出（sinkStyle）；c1–c8 = 三张同尺寸版本卡逐张加入、每步整组居中（118 S07 卡片加入规则 + 120 对比卡“小标题→画面→一行大字”），
// 当前卡阴影抬起（episode-assembly 5 节），数值 T14 数字落定，换算胶囊 BlackPill 117；
// c9 = 火箭版卡里的画面窗放大成 108 大播放窗（对象连续）+ 相机 viewAt 推近计时器 + StatCard（T14）；
// c10–c12 = 价格牌（ep.tsx PriceCard 外形，数字落定）逐张加入整排居中 + 黑胶囊；c13–c14 = 大数字落定 + 引语胶囊（BlackPill）。
// 交接：首 = S02 末帧（时间线停稳）；末 0.4s sinkK 沉出，只剩白底 + HeaderStay ch=1 + 浅色角标。
import React from 'react';
import { S, clamp, mix, p, q, quintic, settle, textWidth, typed } from '../kit/theme';
import { Box, Brand, Frame, Sfx, abs, between, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, sinkStyle, viewAt } from '../components/episode-kit/ep';
import { SourceTag } from '../components/episode-kit/g4';
import { Clip, ClipSchedule, HeaderStay, StatCard, sinkK, wd } from '../components/episode-kit/chap';
import { NodeImage, S02Timeline, nodeBox } from './B-common';

const CW = 500, CH = 620, CY = 160, STEP = 550;
const MED = (b: Box): Box => ({ x: b.x + 20, y: b.y + 20, w: b.w - 40, h: Math.round((b.w - 40) * 9 / 16) });
const DW: Box = { x: 360, y: 170, w: 1200, h: 675 };
const DW2: Box = { x: 150, y: 170, w: 1200, h: 675 };

type Ver = { name: string; en: string; value: string; tag: string; tag2?: string };
const VERS: Ver[] = [
  { name: '性能版', en: 'Performance', value: '1.6', tag: '两座 · 能上路' },
  { name: '推进版', en: 'Thrust', value: '0.9', tag: '车尾推进器 · 主打赛道' },
  { name: '火箭版', en: 'Rocket', value: '0.59', tag: '单座 · 四周推进器', tag2: '不能上公路' },
];

function VersionCard({ t, at, box, v, capAt, valAt, tag2At = 1e9, lift, media, kmhAt = 1e9 }: {
  t: number; at: number; box: Box; v: Ver; capAt: number; valAt: number; tag2At?: number; lift: number; media: React.ReactNode; kmhAt?: number;
}) {
  const km = p(t, kmhAt, kmhAt + 0.35);
  if (t < at) return null;
  const e = settle(t, at, 0.5);
  const cap = p(t, capAt, capAt + 0.35), val = settle(t, valAt, 0.45), t2 = p(t, tag2At, tag2At + 0.35);
  const mb = MED(box);
  const top = mb.y - box.y + mb.h;
  return <div style={{ ...abs(box), background: '#fff', borderRadius: 28, zIndex: 20 + lift,
    boxShadow: `0 ${16 + 20 * lift}px ${25 + 25 * lift}px rgba(0,0,0,${0.13 + 0.09 * lift})`,
    opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 60 - 16 * lift}px)` }}>
    <div style={{ position: 'absolute', left: 20, top: 20, width: mb.w, height: mb.h, borderRadius: 18, overflow: 'hidden', background: '#111' }}>{media}</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: top + 26, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 14 }}>
      <span style={{ ...textBase(58, 900), color: S.ink }}>{v.name}</span>
      <span style={{ ...textBase(30, 600), color: S.muted }}>{v.en}</span>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: top + 112, textAlign: 'center', opacity: cap }}>
      <span style={{ ...textBase(30, 600), color: S.muted }}>0–60 mph 加速</span>
      {km > 0 && <span style={{ ...textBase(30, 900), color: S.accent, opacity: km }}>（≈ 97 km/h）</span>}
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: top + 150, height: 124, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 10,
      opacity: clamp(val * 3), transform: `translateY(${(1 - clamp(val)) * 26}px)` }}>
      {t >= valAt && <>
        <span style={{ ...textBase(48, 900), color: S.muted }}>&lt;</span>
        <span style={{ ...textBase(116, 900), color: S.ink, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{v.value}</span>
        <span style={{ ...textBase(46, 900), color: S.ink }}>秒</span>
      </>}
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 26, display: 'flex', justifyContent: 'center', gap: 0 }}>
      <span style={{ ...textBase(30, 600), color: S.ink }}>{v.tag}</span>
      {v.tag2 && t2 > 0 && <span style={{ ...textBase(30, 900), color: S.accent, opacity: t2, marginLeft: 0 }}>{' · '}{v.tag2}</span>}
    </div>
  </div>;
}

function PriceBox({ t, at, box, caption, prefix, value, unit }: { t: number; at: number; box: Box; caption: string; prefix: string; value: string; unit: string }) {
  if (t < at) return null;
  const e = settle(t, at, 0.5);
  return <div style={{ ...abs(box), background: '#fff', borderRadius: 32, boxShadow: S.shadow, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 60}px)`, zIndex: 20 }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 44, textAlign: 'center' }}><span style={{ ...textBase(40, 600), color: S.muted }}>{caption}</span></div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 118, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 10 }}>
      <span style={{ ...textBase(64, 900), color: S.ink }}>{prefix}</span>
      <span style={{ ...textBase(124, 900), color: S.ink, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{value}</span>
      <span style={{ ...textBase(54, 900), color: S.ink }}>{unit}</span>
    </div>
  </div>;
}

export const S03: React.FC = () => {
  const t = useT();
  const END = segSec('S03'), S02END = segSec('S02');
  const c = (n: number) => cue('S03', n);
  const C1 = c(1), C2 = c(2), C3 = c(3), C4 = c(4), C5 = c(5), C6 = c(6), C7 = c(7), C8 = c(8), C9 = c(9), C10 = c(10), C11 = c(11), C12 = c(12), C13 = c(13), C14 = c(14);
  const V1 = wd('S03', 3, '1.6'), V2 = wd('S03', 5, '0.9'), V3 = wd('S03', 8, '0.59');
  const KMH = wd('S03', 3, '97') - 0.15;
  const ROAD = wd('S03', 8, '不能上公路');
  const S81 = wd('S03', 9, '0.81') - 0.05;
  const Y28 = wd('S03', 13, '2028') - 0.05, QUOTE = wd('S03', 13, '补了一句');
  const sinkE = sinkK(t, END);

  // c0：S02 时间线沉出
  const tlOut = quintic(t, 0.02, 0.45);

  // 卡片位置：每加一张整组重新居中
  const k2 = quintic(t, C4 - 0.05, C4 + 0.5), k3 = quintic(t, C6 - 0.05, C6 + 0.5);
  const cx = [mix(mix(960, 960 - STEP / 2, k2), 960 - STEP, k3), mix(960 + STEP / 2, 960, k3), 960 + STEP];
  const cbox = (i: number): Box => ({ x: cx[i] - CW / 2, y: CY, w: CW, h: CH });
  const lift = (a: number, b: number) => p(t, a, a + 0.35) * (1 - p(t, b, b + 0.35));
  // c9：火箭版画面窗放大成大播放窗，其余卡沉出
  const ex = quintic(t, C9 - 0.05, C9 + 0.5);
  const cardsOut = quintic(t, C9 - 0.05, C9 + 0.42);
  const mv = quintic(t, S81 - 0.3, S81 + 0.3);
  const dbox = between(between(MED(cbox(2)), DW, ex), DW2, mv);
  const dragOut = quintic(t, C10 + 0.05, C10 + 0.45);
  const v0 = { fx: 980, fy: 690, s: 1.3 };
  const view = viewAt(t, v0, [{ t: S81 - 0.35, to: { fx: 960, fy: 520, s: 1.45 }, dur: 0.6 }]);
  const viewK = { fx: view.fx, fy: view.fy, s: view.s * dbox.w / DW.w };
  const dragOn = t >= C9 - 0.05 && dragOut < 1;

  // 价格
  const PA = C10 + 0.35;
  const pk = quintic(t, C11 - 0.05, C11 + 0.5);
  const PW = 700, PH = 340, PG = 60, PY = 240;
  const p1x = mix(960, 960 - (PW + PG) / 2, pk), p2x = 960 + (PW + PG) / 2;
  const priceOut = quintic(t, C13 - 0.05, C13 + 0.4);
  // 2028
  const y28 = settle(t, Y28, 0.5);
  const EN = 'Actually, for real.';

  const cardsOn = t >= C1 && cardsOut < 1;
  const i3 = settle(t, 0.3, 0.5), i3o = quintic(t, C1 - 0.12, C1 + 0.3);
  const cam = viewAt(t, { fx: 960, fy: 540, s: 1 }, [
    { t: C2, to: { fx: 960, fy: 470, s: 1.1 } }, { t: C4 - 0.15, to: { fx: 960, fy: 540, s: 1 } },
    { t: C7, to: { fx: 1510, fy: 470, s: 1.15 } }, { t: C9 - 0.7, to: { fx: 960, fy: 540, s: 1 } },
  ]);
  return <Frame brand={false}>
    <HeaderStay t={t} ch={1} />

    {/* c0：接 S02 末帧，整组沉出 */}
    {tlOut < 1 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(tlOut) }}>
      <S02Timeline t={S02END} />
      <NodeImage box={nodeBox(2026)} label="新一代发布" />
    </div>}

    <div style={{ position: 'absolute', inset: 0, ...sinkStyle(sinkE) }}>
      {/* c0：“3 个版本”大字，卡片进来前让位 */}
      {t >= 0.3 && i3o < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: 470 - 140, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 24,
        opacity: clamp(i3 * 3) * (1 - i3o), transform: `translateY(${(1 - clamp(i3)) * 40 - i3o * 120}px) scale(${mix(1, 0.8, i3o)})`, transformOrigin: '960px 470px' }}>
        <span style={{ ...textBase(260, 900), color: S.accent, lineHeight: 1 }}>3</span>
        <span style={{ ...textBase(160, 900), color: S.ink, lineHeight: 1 }}>个版本</span>
      </div>}
      {/* 三张版本卡 */}
      {cardsOn && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(cardsOut) }}><div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(960px, 540px) scale(${cam.s}) translate(${-cam.fx}px, ${-cam.fy}px)` }}>
        <VersionCard t={t} at={C1 - 0.02} box={cbox(0)} v={VERS[0]} capAt={C2} valAt={V1} lift={lift(C1 + 0.3, C4 - 0.1)}
          kmhAt={KMH} media={<ClipSchedule cuts={[{ at: C1 - 0.02, src: 'media/clips/design.mp4', from: 0.2 }, { at: C4, src: 'media/clips/design.mp4', from: 3.0, freeze: true }]} end={C9 + 0.5} box={{ ...MED(cbox(0)), x: 0, y: 0 }} radius={0} />} />
        <VersionCard t={t} at={C4} box={cbox(1)} v={VERS[1]} capAt={C4 + 0.2} valAt={V2} lift={lift(C4 + 0.3, C6 - 0.1)}
          media={<ClipSchedule cuts={[{ at: C4, src: 'media/clips/design.mp4', from: 21.0, rate: 0.6 }, { at: C6, src: 'media/clips/design.mp4', from: 23.4, freeze: true }]} end={C9 + 0.5} box={{ ...MED(cbox(1)), x: 0, y: 0 }} radius={0} view={{ fx: 1180, fy: 520, s: 460 / 1920 * 1.15 }} />} />
        <VersionCard t={t} at={C6} box={cbox(2)} v={VERS[2]} capAt={C6 + 0.2} valAt={V3} tag2At={ROAD} lift={lift(C6 + 0.3, C9 - 0.1)}
          media={t < C9 - 0.05 ? <>
            <ClipSchedule cuts={[{ at: C6, src: 'media/clips/musk-flight.mp4', from: 0.9, rate: 0.5 }, { at: C7, src: 'media/clips/musk-flight.mp4', from: 7.4 }, { at: C8, src: 'media/clips/musk-flight.mp4', from: 0.9, rate: 0.5 }]} end={C9} box={{ ...MED(cbox(2)), x: 0, y: 0 }} radius={0} view={{ fx: 960, fy: 500, s: 460 / 1920 * 1.05 }} />
            {t >= C7 && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 80, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.75))', opacity: p(t, C7, C7 + 0.3) }}>
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 12, textAlign: 'center' }}><span style={{ ...textBase(32, 900), color: '#fff' }}>开头会飞的那台</span></div>
            </div>}
          </> : null} />
      </div></div>}
      {/* 换算胶囊 */}

      {/* c9：0.81 秒实测 */}
      {dragOn && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(dragOut), zIndex: 40 }}>
        <Clip src="media/clips/kn-drag.mp4" at={C9 - 0.05} until={C10 + 0.45} from={7.99} box={dbox} radius={mix(18, 24, ex)} view={viewK} />
        <StatCard t={t} at={S81 - 0.1} box={{ x: 1390, y: 380, w: 420, h: 250 }} value={0.81} decimals={2} unit="秒" caption="现场实测 0–60 mph" count={false} />
      </div>}

      {/* c10–c12：价格 */}
      {t >= C10 && priceOut < 1 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(priceOut) }}>
        <PriceBox t={t} at={PA} box={{ x: p1x - PW / 2, y: PY, w: PW, h: PH }} caption="美国 · 预订金" prefix="$" value="50,000" unit="起" />
        <PriceBox t={t} at={C11} box={{ x: p2x - PW / 2, y: PY, w: PW, h: PH }} caption="中国官网 · 性能版意向金" prefix="¥" value="33.2" unit="万" />
        {t >= C12 && <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', opacity: p(t, C12, C12 + 0.35), transform: `translateY(${(1 - p(t, C12, C12 + 0.35)) * 30}px)` }}>
          <span style={{ ...textBase(84, 900), color: S.ink }}>最终售价：</span><span style={{ ...textBase(84, 900), color: S.accent }}>还没公布</span>
        </div>}
        {t >= C12 + 0.3 && <div style={{ position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', opacity: p(t, C12 + 0.3, C12 + 0.6) }}>
          <span style={{ ...textBase(36, 600), color: S.muted }}>预订金 / 意向金，不是售价</span>
        </div>}
      </div>}

      {/* c13–c14：2028 + 这次是真的 */}
      {t >= Y28 && <>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 175, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 20,
          opacity: clamp(y28 * 3), transform: `scale(${mix(1.25, 1, clamp(y28))})`, transformOrigin: '960px 345px' }}>
          <span style={{ ...textBase(240, 900), color: S.ink, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>2028</span>
          <span style={{ ...textBase(84, 900), color: S.ink }}>年量产</span>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 465, textAlign: 'center' }}>
          {t >= QUOTE && <span style={{ ...textBase(54, 600), color: S.muted }}>“{typed(EN, t, QUOTE, QUOTE + 0.8)}{t >= QUOTE + 0.8 ? '”' : ''}</span>}
        </div>
        <BlackPill t={t} cx={960} cy={665} text="这次是真的" keyWord="真的" size={96} at={C14 + 0.02} />
      </>}
    </div>

    {/* 角标与来源 */}
    {!(t >= C9 - 0.05 && t < C10 + 0.45) && <Brand />}
    {t >= C1 && t < C9 - 0.1 && <SourceTag t={t} at={C1} out={C9 - 0.3} text={t < C6 ? 'Tesla 官方' : 'Tesla 官方 / 马斯克 X'} />}
    {dragOn && <SourceTag t={t} at={C9 + 0.2} out={C10 - 0.2} text="Tesla 发布会直播" />}

    <Sfx name="slide" at={0.02} volume={0.35} />
    <Sfx name="pop" at={0.3} volume={0.4} />
    <Sfx name="whoosh-short" at={C1} volume={0.35} />
    <Sfx name="pop" at={V1} volume={0.4} />
    <Sfx name="whoosh-short" at={KMH} volume={0.3} />
    <Sfx name="slide" at={C4 - 0.05} volume={0.35} />
    <Sfx name="pop" at={V2} volume={0.4} />
    <Sfx name="slide" at={C6 - 0.05} volume={0.35} />
    <Sfx name="pop" at={C7} volume={0.3} />
    <Sfx name="pop" at={V3} volume={0.4} />
    <Sfx name="pop" at={ROAD} volume={0.3} />
    <Sfx name="woosh" at={C9 - 0.05} volume={0.45} />
    <Sfx name="whoosh-short" at={S81 - 0.3} volume={0.3} />
    <Sfx name="pop" at={S81 - 0.1} volume={0.45} />
    <Sfx name="slide" at={C10 + 0.05} volume={0.35} />
    <Sfx name="pop" at={PA} volume={0.4} />
    <Sfx name="pop" at={C11} volume={0.4} />
    <Sfx name="pop" at={C12} volume={0.4} />
    <Sfx name="slide" at={C13 - 0.05} volume={0.35} />
    <Sfx name="pop" at={Y28} volume={0.45} />
    <Sfx name="typing" at={QUOTE} volume={0.3} duration={48} />
    <Sfx name="pop" at={C14 + 0.02} volume={0.45} />
    <Sfx name="slide" at={END - 0.4} volume={0.3} />
  </Frame>;
};
