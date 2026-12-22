// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S08 第五章 为什么只能飞几秒（40.1s，17 句）。
// 动作来源：
//  · 开头 T12s ChapterMerge（chap.tsx，序号圆与章名胶囊对撞合拢 → 飞到左上，prev 4 → now 5）；
//  · “喷嘴朝下” = 108 大播放组件外壳（Clip，kn-flight2 悬停喷气）+ CAM01 推近到喷流（viewAt 0.6s 到位）+ 窗下大字；
//  · 10 个喷嘴 = 本期示意（F-common CarSide）+ INT02 依次点亮（点位逐个亮起、扩散环）+ T14 数字落定（大号 10）；
//    朝下 / 朝侧面 = 气流长出 + 图例大字两栏（118 S07 逐个加入每步整组居中）；
//  · 推力 > 重量 = 同一辆示意车上两根力箭头（对象连续）+ 镜头推近，推力箭头变长 → 车离地上升；
//  · “只飞几秒” = 108 大播放组件（musk-flight 翻身-悬停-落地）+ 窗上大字问句，悬停时镜头平移换焦；
//  · 气罐 = Shot 静图推近（117 PageView）+ 三栏大数字（T14 数字落定：2 个 / 600 升 / 250 公斤）；
//  · 算账卡（全片唯一一次）= 本期场景件：白卡逐行打出（typed）+ T14 数字落定（6–9 秒，ding keep）+ 结果落定时镜头推近；
//  · “飞行汽车”划掉 = 121 期“上一行灰字被划掉”；能跳/能翻/能停几秒 = 三张同尺寸画面卡 + 下方大字（F-common KickCards，交给 S09）。
import React from 'react';
import { S, clamp, mix, p, q, quintic, settle, textWidth, typed } from '../kit/theme';
import { Box, Brand, Frame, Sfx, abs, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { ChapterMerge, Clip, wd } from '../components/episode-kit/chap';
import { Shot, sinkStyle, viewAt } from '../components/episode-kit/ep';
import { SourceTag } from '../components/episode-kit/g4';
import { CarSide, ForceArrow, KICK_ATS, KickCards, NOZ_ALL, SchemaTag, rowX } from './F-common';

const ID = 'S08';
const HOVER_BOX: Box = { x: 390, y: 150, w: 1140, h: 641 };
const FLIGHT_BOX: Box = { x: 400, y: 236, w: 1120, h: 630 };
const CAR_X = 510, CAR_Y = 372, CAR_S = 0.9;
const GROUND_Y = CAR_Y + 277 * CAR_S;

const sinkWrap = (k: number, children: React.ReactNode) => <div style={k > 0 ? sinkStyle(k) : { position: 'absolute', inset: 0 }}>{children}</div>;

/** 小方向图标（下 / 左右） */
export const DirIcon = ({ kind, size = 56, color = S.ink }: { kind: 'down' | 'side'; size?: number; color?: string }) =>
  <svg width={size} height={size} viewBox="0 0 56 56" style={{ display: 'block' }}>
    {kind === 'down'
      ? <path d="M28 6 L28 42 M14 30 L28 46 L42 30" stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      : <path d="M6 28 L50 28 M16 16 L4 28 L16 40 M40 16 L52 28 L40 40" stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>;

export const S08: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue(ID, n);
  const seg = segSec(ID);

  // ---------- 时间 ----------
  const hovAt = 1.72, hovOut = c(2) - 0.15;
  const jetAt = wd(ID, 1, '喷嘴') - 0.1;
  const carAt = c(2) - 0.05;
  const litAt = (i: number) => carAt + 0.35 + i * 0.15;
  const tenAt = wd(ID, 2, '10') - 0.05;
  const downAt = c(3) + 0.1, sideAt = wd(ID, 3, '朝侧面') - 0.05;
  const forceAt = c(5) + 0.1, moreAt = wd(ID, 5, '大于') - 0.05;
  const liftAt = c(6) + 0.05;
  const carOut = q(t, c(7) - 0.35, c(7) + 0.05);
  const flyAt = c(7) - 0.1, whyAt = wd(ID, 7, '为什么') - 0.1, flyOut = c(8) - 0.3;
  const tankAt = c(8) - 0.05, tankOut = c(10) - 0.3;
  const tankK = [wd(ID, 8, '两个气罐') - 0.05, wd(ID, 8, '600') - 0.1, wd(ID, 9, '250') - 0.1];
  const ledAt = c(10) - 0.05, ledOut = c(14) - 0.1;
  const rowAt = [wd(ID, 10, '两吨') - 0.1, c(11), c(12) + 0.1, c(13) + 0.05];
  const resAt = wd(ID, 13, '六到九秒') - 0.1;
  const kick0 = KICK_ATS()[0];
  const strikeTxtAt = c(14) + 0.7, strikeAt = wd(ID, 15, '飞行汽车') + 0.35, strikeOut = kick0 - 0.35;

  const videoOn = (t >= hovAt && t < hovOut + 0.4) || (t >= flyAt && t < flyOut + 0.4) || t >= kick0;

  // ---------- 示意车 ----------
  const carE = settle(t, carAt, 0.5);
  const lit = NOZ_ALL.map((_, i) => p(t, litAt(i), litAt(i) + 0.3));
  const nLit = lit.filter((k) => k > 0.05).length;
  const down = p(t, downAt, downAt + 0.5) * (1 - p(t, forceAt, forceAt + 0.4) * 0.35);
  const side = p(t, sideAt, sideAt + 0.5) * (1 - p(t, forceAt, forceAt + 0.4));
  const lift = quintic(t, liftAt, liftAt + 0.9);
  const carDy = -lift * 120;
  const forceK = p(t, forceAt, forceAt + 0.4);
  const thrustL = mix(110, 190, quintic(t, moreAt, moreAt + 0.6));
  const roofY = CAR_Y + 60 * CAR_S + carDy, bodyBot = CAR_Y + 215 * CAR_S + carDy;
  const camK = quintic(t, forceAt - 0.1, forceAt + 0.5);
  const tenE = settle(t, carAt + 0.3, 0.45), tenOut = q(t, forceAt - 0.35, forceAt - 0.05);
  const legK = [settle(t, downAt, 0.5), settle(t, sideAt, 0.5)];
  const legOut = q(t, forceAt - 0.35, forceAt - 0.05);
  const LEG_W = [400, 470];
  const legX = rowX(LEG_W, legK.map((k) => clamp(k)), 90);
  const fE = settle(t, moreAt + 0.05, 0.45), offE = settle(t, liftAt + 0.2, 0.45);

  // ---------- 相机 ----------
  const flyView = viewAt(t, { fx: 960, fy: 470, s: 1.0 }, [{ t: flyAt + 2.35, to: { fx: 620, fy: 500, s: 1.3 } }]);
  const hovView = viewAt(t, { fx: 960, fy: 540, s: 1.0 }, [{ t: jetAt, to: { fx: 1000, fy: 610, s: 1.5 } }]);

  // ---------- 气罐 ----------
  const TK_IMG: Box = { x: 960 - 400, y: 150, w: 800, h: 450 };   // 图 150–600 + 数字 615–835，整组中心 ≈ 490
  const tkView = viewAt(t, { fx: 1920, fy: 1500, s: TK_IMG.w / 3500 }, [{ t: tankK[0], to: { fx: 1500, fy: 1350, s: TK_IMG.w / 2300 } }]);
  const tkE = tankK.map((a) => settle(t, a, 0.5));
  const TK_W = [380, 400, 470];
  const tkX = rowX(TK_W, tkE.map((k) => clamp(k)), 0);
  const cnt = (v: number, a: number) => Math.round(v * p(t, a + 0.05, a + 0.8));

  // ---------- 算账卡 ----------
  const nRows = [ledAt + 0.35, rowAt[1], rowAt[3]].reduce((a, at) => a + settle(t, at, 0.45), 0);
  const ROW_H = 106, LED_W = 1180;
  const ledE = settle(t, ledAt, 0.55);
  const rows: { label: string; val: string; at: number; valAt: number }[] = [
    { label: '车重', val: '约 2 吨', at: ledAt + 0.35, valAt: rowAt[0] + 0.1 },
    { label: '托在空中，每秒要喷掉', val: '30–40 公斤空气', at: rowAt[1], valAt: rowAt[2] },
    { label: '气罐里一共', val: '250 公斤 ÷ 30–40 公斤/秒', at: rowAt[3], valAt: rowAt[3] + 0.2 },
  ];
  const resE = settle(t, resAt, 0.5);
  const ledH = 132 + nRows * ROW_H + clamp(resE) * 200 + 34;
  const LED: Box = { x: 960 - LED_W / 2, y: 476 - ledH / 2, w: LED_W, h: ledH };
  const dimRows = 1 - 0.55 * p(t, resAt + 0.1, resAt + 0.5);

  // ---------- 飞行汽车划掉 ----------
  const sk = p(t, strikeAt, strikeAt + 0.4);
  const stE = settle(t, strikeTxtAt, 0.5);

  return <Frame brand={false}>
    {!videoOn && <Brand />}
    <ChapterMerge t={t} prev={4} now={5} at={0} />

    {/* c1 喷嘴朝下：发布会悬停画面（四股向下喷气），说到“喷嘴”推近到喷流 */}
    {t >= hovAt && t < hovOut + 0.45 && sinkWrap(quintic(t, hovOut, hovOut + 0.4), (() => {
      const e = settle(t, hovAt, 0.5), te = settle(t, jetAt + 0.1, 0.45);
      return <div style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 90}px)` }}>
        <Clip src="media/clips/kn-flight2.mp4" at={hovAt} until={hovOut + 0.45} from={45.85} box={HOVER_BOX} radius={28} view={{ ...hovView, s: hovView.s * HOVER_BOX.w / 1920 }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: HOVER_BOX.y + HOVER_BOX.h + 22, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, opacity: clamp(te * 3), transform: `translateY(${(1 - clamp(te)) * 20}px)` }}>
          <span style={{ ...textBase(68, 900), color: S.ink }}>喷嘴</span>
          <DirIcon kind="down" size={60} color={S.accent} />
          <span style={{ ...textBase(68, 900), color: S.accent }}>朝下</span>
        </div>
        <SourceTag t={t} at={hovAt + 0.1} text="Tesla 发布会直播" />
      </div>;
    })())}

    {/* c2–c6 示意车：10 个喷嘴 → 朝下 / 朝侧面 → 推力 > 重量 → 离地 */}
    {t >= carAt && carOut < 1 && sinkWrap(carOut, <div style={{ position: 'absolute', inset: 0, opacity: clamp(carE * 3), transform: `translateY(${(1 - clamp(carE)) * 70}px)` }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 470px', transform: `scale(${mix(1, 1.07, camK)})` }}>
        <div style={{ position: 'absolute', left: 380, top: GROUND_Y, width: 1160, height: 6, borderRadius: 3, background: '#e2e2e7' }} />
        <div style={{ position: 'absolute', left: CAR_X + 70 + lift * 70, top: GROUND_Y - 12, width: 760 - lift * 140, height: 26, borderRadius: '50%', background: `rgba(0,0,0,${0.2 * (1 - lift * 0.6)})`, filter: `blur(${7 + lift * 6}px)` }} />
        <CarSide t={t} x={CAR_X} y={CAR_Y + carDy} scale={CAR_S} lit={lit} down={down} side={side} />
        {t >= carAt + 0.3 && tenOut < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: 168, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 14,
          opacity: clamp(tenE * 3) * (1 - tenOut), transform: `translateY(${(1 - clamp(tenE)) * 30 - tenOut * 40}px)` }}>
          <span style={{ ...textBase(150, 900), color: t >= tenAt ? S.accent : S.ink, lineHeight: 1, fontVariantNumeric: 'tabular-nums', display: 'inline-block', minWidth: textWidth('10', 150) * 1.12, textAlign: 'right',
            transform: `scale(${t >= tenAt ? mix(1.12, 1, p(t, tenAt, tenAt + 0.35)) : 1})`, transformOrigin: '100% 80%' }}>{nLit}</span>
          <span style={{ ...textBase(60, 900), color: S.ink }}>个喷嘴</span>
        </div>}
        {legOut < 1 && [0, 1].map((i) => {
          if (legK[i] <= 0) return null;
          const k = clamp(legK[i]);
          return <div key={i} style={{ position: 'absolute', left: legX[i], top: 690, width: LEG_W[i], display: 'flex', alignItems: 'center', gap: 22, opacity: clamp(k * 3) * (1 - legOut), transform: `translateY(${(1 - k) * 30}px)` }}>
            <div style={{ width: 92, height: 92, borderRadius: 46, background: '#f3f3f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><DirIcon kind={i === 0 ? 'down' : 'side'} size={52} color={S.accent} /></div>
            <div>
              <div style={{ ...textBase(60, 900), color: S.ink, lineHeight: 1.1 }}>{i === 0 ? '朝下' : '朝侧面'}</div>
              <div style={{ ...textBase(34, 600), color: S.muted, marginTop: 6 }}>{i === 0 ? '把车顶起来' : '负责转向和翻滚'}</div>
            </div>
          </div>;
        })}
        {forceK > 0 && <>
          <ForceArrow x={960} y0={roofY - 4} y1={roofY - 4 - thrustL * forceK} color={S.accent} w={26} />
          <ForceArrow x={960} y0={bodyBot + 4} y1={bodyBot + 4 + 110 * forceK} color={S.faint} w={26} />
          <div style={{ position: 'absolute', left: 1010, top: roofY - 4 - thrustL * forceK - 6, ...textBase(44, 900), color: S.accent, opacity: forceK }}>推力</div>
          <div style={{ position: 'absolute', left: 1010, top: bodyBot + 110 * forceK - 50, ...textBase(44, 900), color: S.muted, opacity: forceK }}>重量</div>
        </>}
        {fE > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: 712, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, opacity: clamp(fE * 3), transform: `translateY(${(1 - clamp(fE)) * 24}px)` }}>
          <span style={{ ...textBase(84, 900), color: S.accent }}>推力</span>
          <span style={{ ...textBase(84, 900), color: S.ink }}>&gt;</span>
          <span style={{ ...textBase(84, 900), color: S.muted }}>重量</span>
          {offE > 0 && <span style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: clamp(offE * 3), marginLeft: 10 }}>
            <span style={{ ...textBase(64, 900), color: S.faint }}>→</span>
            <span style={{ ...textBase(84, 900), color: S.ink }}>离地</span>
          </span>}
        </div>}
      </div>
      <SchemaTag x={1700} y={820} opacity={carE} />
    </div>)}

    {/* c7 每次只飞几秒：马斯克 X 飞行片（翻身 → 悬停平移推近 → 落地） */}
    {t >= flyAt && t < flyOut + 0.45 && sinkWrap(quintic(t, flyOut, flyOut + 0.4), (() => {
      const e = settle(t, flyAt, 0.5);
      const a = settle(t, wd(ID, 7, '只飞') - 0.1, 0.45), b = settle(t, whyAt, 0.45);
      return <div style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 90}px)` }}>
        <Clip src="media/clips/musk-flight.mp4" at={flyAt} until={flyOut + 0.45} from={7.3} box={FLIGHT_BOX} radius={28} view={{ ...flyView, s: flyView.s * FLIGHT_BOX.w / 1440 }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 140, height: 90, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: clamp(a * 3) }}>
          <span style={{ ...textBase(72, 900), color: S.ink, display: 'flex', alignItems: 'center' }}>
            <span style={{ display: 'inline-block', width: textWidth('为什么', 72) * clamp(b), overflow: 'hidden' }}>为什么</span>每次只飞<span style={{ color: S.accent }}>几秒</span>{b > 0.5 ? '？' : ''}
          </span>
        </div>
        <SourceTag t={t} at={flyAt + 0.1} text="马斯克 X" />
      </div>;
    })())}

    {/* c8–c9 两个气罐 · 600 升 · 约 250 公斤空气 */}
    {t >= tankAt && t < tankOut + 0.45 && sinkWrap(quintic(t, tankOut, tankOut + 0.4), (() => {
      const e = settle(t, tankAt, 0.5);
      return <>
        <div style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 80}px)` }}>
          <Shot src="media/stills/copv.jpg" w={3840} h={2880} box={TK_IMG} view={tkView} radius={28} />
          <div style={{ position: 'absolute', left: TK_IMG.x + 22, top: TK_IMG.y + TK_IMG.h - 58, height: 38, paddingInline: 14, borderRadius: 19, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center' }}>
            <span style={{ ...textBase(22, 600), color: '#fff' }}>Tesla 官方图 · 座椅后的碳纤维高压气罐</span>
          </div>
        </div>
        {[0, 1, 2].map((i) => {
          if (t < tankK[i]) return null;
          const k = clamp(tkE[i]);
          const v = i === 0 ? '2' : i === 1 ? String(cnt(600, tankK[1])) : String(cnt(250, tankK[2]));
          const unit = ['个气罐', '升', '公斤'][i], cap = ['碳纤维缠绕', '两罐合计', '压缩空气（约）'][i];
          return <div key={i} style={{ position: 'absolute', left: tkX[i], top: 615, width: TK_W[i], height: 220, opacity: clamp(k * 3), transform: `translateY(${(1 - k) * 30}px)`,
            borderLeft: i > 0 ? '3px solid #ececf0' : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              {i === 2 && <span style={{ ...textBase(56, 900), color: S.ink }}>≈</span>}
              <span style={{ ...textBase(120, 900), color: i === 2 ? S.accent : S.ink, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
              <span style={{ ...textBase(48, 900), color: S.ink }}>{unit}</span>
            </div>
            <div style={{ ...textBase(32, 600), color: S.muted, marginTop: 14, height: 38 }}>{cap}</div>
          </div>;
        })}
      </>;
    })())}

    {/* c10–c13 算账卡（全片唯一一次） */}
    {t >= ledAt && t < ledOut + 0.45 && sinkWrap(quintic(t, ledOut, ledOut + 0.4), <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ ...abs(LED), background: '#fff', borderRadius: 36, boxShadow: '0 24px 48px rgba(0,0,0,0.12), 0 4px 10px rgba(0,0,0,0.06)', opacity: clamp(ledE * 3), transform: `translateY(${(1 - clamp(ledE)) * 70}px)`, zIndex: 30 }}>
        <div style={{ position: 'absolute', left: 64, top: 46, display: 'flex', alignItems: 'center', gap: 22 }}>
          <span style={{ ...textBase(52, 900), color: S.ink }}>粗算一下</span>
          <span style={{ height: 44, paddingInline: 18, borderRadius: 22, background: '#f1f1f4', display: 'flex', alignItems: 'center', ...textBase(26, 600), color: S.muted }}>粗略估算</span>
        </div>
        {rows.map((r, i) => {
          const e = p(t, r.at, r.at + 0.35);
          if (e <= 0) return null;
          const top = 132 + i * ROW_H;
          return <div key={i} style={{ position: 'absolute', left: 64, right: 64, top, height: ROW_H, borderTop: '3px solid #efeff3', display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: e * dimRows, transform: `translateY(${(1 - e) * 16}px)` }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <span style={{ width: 44, height: 44, borderRadius: 22, background: S.dark, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', ...textBase(24, 900) }}>{i + 1}</span>
              <span style={{ ...textBase(42, 600), color: S.muted }}>{r.label}</span>
            </span>
            <span style={{ ...textBase(56, 900), color: S.ink }}>{typed(r.val, t, r.valAt, r.valAt + r.val.length * 0.045)}</span>
          </div>;
        })}
        {resE > 0 && <div style={{ position: 'absolute', left: 64, right: 64, top: 132 + 3 * ROW_H, height: 200, borderTop: `5px solid ${S.dark}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: clamp(resE * 3) }}>
          <span style={{ ...textBase(52, 900), color: S.ink }}>满打满算，只够悬停</span>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 16, transform: `scale(${mix(1.25, 1, clamp(resE))})`, transformOrigin: '100% 60%' }}>
            <span style={{ ...textBase(56, 900), color: S.ink }}>≈</span>
            <span style={{ ...textBase(150, 900), color: S.accent, lineHeight: 1 }}>6–9</span>
            <span style={{ ...textBase(64, 900), color: S.ink }}>秒</span>
          </span>
        </div>}
      </div>
    </div>)}

    {/* c14–c15 “飞行汽车”灰字被划掉 */}
    {t >= strikeTxtAt && t < strikeOut + 0.45 && (() => {
      const o = quintic(t, strikeOut, strikeOut + 0.4);
      const TS = 160, tw = textWidth('飞行汽车', TS);
      return <div style={{ position: 'absolute', inset: 0, opacity: clamp(stE * 3) * (1 - o), transform: `translateY(${(1 - clamp(stE)) * 40 - o * 300}px)` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', ...textBase(52, 900), color: S.muted }}>能当交通工具的</div>
        <div style={{ position: 'absolute', left: 960 - tw / 2, top: 330, width: tw, height: TS * 1.16 }}>
          <span style={{ ...textBase(TS, 400, S.display), color: sk > 0 ? '#b4b4bb' : S.ink }}>飞行汽车</span>
          <div style={{ position: 'absolute', left: -20, top: TS * 0.6, height: 14, borderRadius: 7, width: (tw + 40) * sk, background: S.dark }} />
        </div>
      </div>;
    })()}

    {/* c16 能跳、能翻、能在空中停几秒：三张画面卡 + 大字（交给 S09） */}
    {t >= kick0 - 0.05 && <KickCards t={t} mode="s08" until={seg + 0.1} />}
    <SourceTag t={t} at={kick0 + 0.1} text="Tesla 发布会直播 / 马斯克 X" />

    <Sfx name="woosh" at={0.02} />
    <Sfx name="pop" at={0.55} />
    <Sfx name="whoosh-short" at={hovAt} />
    <Sfx name="woosh" at={jetAt} volume={0.35} />
    <Sfx name="woosh" at={hovOut} />
    <Sfx name="pop" at={litAt(0)} volume={0.35} />
    <Sfx name="pop" at={tenAt} />
    <Sfx name="whoosh-short" at={downAt} />
    <Sfx name="whoosh-short" at={sideAt} />
    <Sfx name="slide" at={forceAt} volume={0.4} />
    <Sfx name="pop" at={moreAt + 0.05} />
    <Sfx name="woosh" at={liftAt} />
    <Sfx name="whoosh-short" at={flyAt} />
    <Sfx name="pop" at={whyAt} />
    <Sfx name="woosh" at={tankAt} />
    <Sfx name="pop" at={tankK[1]} />
    <Sfx name="pop" at={tankK[2]} />
    <Sfx name="woosh" at={ledAt} />
    <Sfx name="typing" at={rowAt[0] + 0.25} volume={0.4} duration={20} />
    <Sfx name="typing" at={rowAt[2]} volume={0.4} duration={40} />
    <Sfx name="typing" at={rowAt[3] + 0.2} volume={0.4} duration={60} />
    <Sfx name="ding" at={resAt} keep />
    <Sfx name="slide" at={ledOut} volume={0.4} />
    <Sfx name="pop" at={strikeTxtAt} />
    <Sfx name="whoosh-short" at={strikeAt} />
    {KICK_ATS().map((a, i) => <Sfx key={i} name={i === 0 ? 'whoosh-short' : 'pop'} at={a} />)}
  </Frame>;
};
