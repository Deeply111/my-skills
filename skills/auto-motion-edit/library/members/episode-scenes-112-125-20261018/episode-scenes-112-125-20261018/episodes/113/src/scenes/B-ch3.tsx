// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// B 组第三章前半（S12–S13）：三条路 → 器灵 Soulmate → 四步。
import React from 'react';
import { S, cameraTransform, clamp, mix, p, quintic, settle } from '../kit/theme';
import { Box, Brand, Frame, Sfx, Spotlight, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, sinkStyle, viewAt } from '../components/episode-kit/ep';
import { MarkIcon } from '../components/episode-kit/g4';
import { ChapterDecode, HeaderStay, moveBox, slam, wd } from '../components/episode-kit/chap';
import { Seg, StepRail, zv } from '../components/e113';
import { CalendarGlyph, CloudGlyph, GpuGlyph } from './B-icons';

// ============ S12 三条路 ============
// 动作来源：T12q ChapterDecode（第 3 章过渡）；三张同尺寸卡一排、先放灰色空位再逐张填上（episode-assembly 第 6 节“一开始就按最终张数排好”）；
// 卡内要点 = 117 UseCard 勾叉逐行；价格 = T14 数字落定；“最划算”= 前两张压暗灰化 + 第三张阴影抬起 + T01f 章砸下。
const CW = 500, CH = 560, CGAP = 50, CY = 205;
const CARD = (i: number): Box => ({ x: 960 - (3 * CW + 2 * CGAP) / 2 + i * (CW + CGAP), y: CY, w: CW, h: CH });
const LIFT_S = 1.05, LIFT_Y = -24;
/** 第三张卡抬起后的屏幕框（S13 首帧从这里长出窗口） */
export const CARD3_LIFTED: Box = (() => { const b = CARD(2); return { x: b.x - (b.w * (LIFT_S - 1)) / 2, y: b.y + LIFT_Y - (b.h * (LIFT_S - 1)) / 2, w: b.w * LIFT_S, h: b.h * LIFT_S }; })();

type Row = { mark?: 'good' | 'bad'; text: string; at: number; big?: boolean };
function s12Times() {
  const c = (n: number) => cue('S12', n);
  return {
    C1: c(1), C2: c(2), C3: c(3), C4: c(4), C5: c(5), C6: c(6), C7: c(7), C8: c(8), C9: c(9), END: segSec('S12'),
    EASY: wd('S12', 3, '方便'), LEAK: wd('S12', 4, '泄露'), RENT: wd('S12', 6, '租一租'),
  };
}
function PathCard({ t, i, box, at, rows, dim = 0, lift = 0, stamp = 1e9 }: { t: number; i: number; box: Box; at: number; rows: Row[]; dim?: number; lift?: number; stamp?: number }) {
  const e = settle(t, at, 0.55);
  const filled = t >= at;
  const icons = [<GpuGlyph w={230} key="g" />, <CloudGlyph w={200} key="c" />, <CalendarGlyph w={130} key="k" />];
  const titles = ['买显卡', '官方接口', '租一台机器'];
  const sl = slam(t, stamp, 0.28, 1.7);
  return <>
    {/* 灰色空位 */}
    <div style={{ ...abs(box), borderRadius: 36, background: '#f2f2f4', ...center, opacity: 1 - clamp(e * 3) }}>
      <span style={{ ...textBase(150, 900), color: '#dcdce1' }}>{i + 1}</span>
    </div>
    {filled && <div style={{ ...abs(box), borderRadius: 36, background: '#fff', overflow: 'visible',
      boxShadow: lift > 0 ? `0 ${16 + 26 * lift}px ${25 + 30 * lift}px rgba(0,0,0,${0.13 + 0.12 * lift})` : S.shadow,
      opacity: clamp(e * 3) * mix(1, 0.42, dim), filter: dim > 0.01 ? `grayscale(${dim})` : undefined,
      transform: `translateY(${(1 - clamp(e)) * 70 + LIFT_Y * lift}px) scale(${mix(1, LIFT_S, lift)})` }}>
      <div style={{ position: 'absolute', left: 30, top: 28, width: 58, height: 58, borderRadius: 29, background: S.dark, ...center }}>
        <span style={{ ...textBase(32, 900), color: '#fff' }}>{i + 1}</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 60, height: 150, ...center }}>{icons[i]}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 222, textAlign: 'center', ...textBase(60, 900), color: S.ink }}>{titles[i]}</div>
      <div style={{ position: 'absolute', left: 50, right: 40, top: 318, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {rows.map((r, k) => {
          if (t < r.at) return null;
          const re = p(t, r.at, r.at + 0.3);
          return <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: re, transform: `translateX(${(1 - re) * 24}px)` }}>
            {r.mark && <MarkIcon mark={r.mark} r={20} t={t} at={r.at} />}
            <span style={{ ...textBase(r.big ? 46 : 36, 900), color: r.big ? S.accent : S.ink }}>{r.text}</span>
          </div>;
        })}
      </div>
      {t >= stamp && <div style={{ position: 'absolute', right: -34, top: -30, height: 96, padding: '0 34px', borderRadius: 48, background: S.dark, boxShadow: S.capsuleShadow, ...center,
        transform: `rotate(-8deg) scale(${sl.s})`, opacity: sl.o, zIndex: 5 }}>
        <span style={{ ...textBase(52, 900), color: S.accentDark }}>最划算</span>
      </div>}
    </div>}
  </>;
}
function PathsView({ t }: { t: number }) {
  const T = s12Times();
  const slotsIn = settle(t, 1.9, 0.5);
  const dim = p(t, T.C9 + 0.05, T.C9 + 0.4);
  const lift = p(t, T.C9 + 0.05, T.C9 + 0.45);
  const rows: Row[][] = [
    [{ text: '80GB 专业卡', at: T.C2 + 0.05 }, { text: '几万块起步', at: wd('S12', 2, '几万'), big: true }],
    [{ mark: 'good', text: '方便', at: T.EASY }, { mark: 'bad', text: '还是闭源', at: T.C4 + 0.1 }, { mark: 'bad', text: '信息可能泄露', at: T.LEAK }, { mark: 'bad', text: '按次付费', at: T.C5 + 0.05 }],
    [{ text: '要用时租一租', at: T.RENT }, { text: '用完就还', at: T.C7 + 0.05 }, { text: '¥69 / 天', at: T.C7 + 0.5, big: true }],
  ];
  const ats = [T.C1 + 0.05, T.C3 + 0.05, T.C6 + 0.05];
  // v4 主会话：讲到哪张卡镜头推到哪张（1.3 倍，0.6s 到位），“我觉得”时拉回全景再盖章（episode-assembly 6 节“一屏信息太密就逐块推近”）
  const ctr = (i: number) => ({ fx: CARD(i).x + CW / 2, fy: CY + CH / 2, s: 1.3 });
  const full = { fx: 960, fy: 540, s: 1 };
  const low = (i: number) => ({ fx: CARD(i).x + CW / 2, fy: CY + CH * 0.66, s: 1.65 });   // 推到卡片下半的要点行
  const cv = viewAt(t, full, [{ t: T.C1 - 0.05, to: ctr(0) }, { t: T.C3 - 0.05, to: ctr(1) }, { t: T.C4 - 0.05, to: low(1) }, { t: T.C5 + 0.6, to: ctr(1) },
    { t: T.C6 - 0.05, to: ctr(2) }, { t: T.C7 - 0.05, to: low(2) }, { t: T.C8 - 0.1, to: full }]);
  const cam = cameraTransform(cv.fx, cv.fy, cv.s, 1);
  return <div style={{ position: 'absolute', inset: 0, opacity: clamp(slotsIn * 3), transform: `translateY(${(1 - clamp(slotsIn)) * 50}px)` }}>
   <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: cam }}>
    {[0, 1, 2].map((i) => <PathCard key={i} t={t} i={i} box={CARD(i)} at={ats[i]} rows={rows[i]} dim={i < 2 ? dim : 0} lift={i === 2 ? lift : 0} stamp={i === 2 ? T.C9 + 0.25 : 1e9} />)}
    {t >= T.C6 && <div style={{ position: 'absolute', left: CARD(2).x, width: CW, top: CY + CH + 26, textAlign: 'center', opacity: p(t, T.C7 + 0.5, T.C7 + 0.8) * (1 - p(t, T.C9, T.C9 + 0.3)) }}>
      <span style={{ ...textBase(26, 600), color: S.muted }}>本次实测 DGX Spark 的日租价</span>
    </div>}
   </div>
  </div>;
}
export const S12: React.FC = () => {
  const t = useT();
  const T = s12Times();
  return <Frame brand={false}>
    <ChapterDecode t={t} prev={2} now={3} at={0} />
    <PathsView t={t} />
    <BlackPill t={t} cx={960} cy={140} text="刚开始想试一个开源模型" keyWord="开源模型" size={48} at={T.C8 + 0.1} out={T.C9 - 0.1} />
    {t >= 0.3 && t < 1.7 ? <Brand dark /> : <Brand />}
    <Sfx name="woosh" at={0.0} volume={0.4} />
    <Sfx name="pop" at={1.1} volume={0.35} />
    <Sfx name="slide" at={1.65} volume={0.3} />
    <Sfx name="pop" at={T.C1 + 0.05} volume={0.4} />
    <Sfx name="pop" at={wd('S12', 2, '几万')} volume={0.4} />
    <Sfx name="pop" at={T.C3 + 0.05} volume={0.4} />
    {[T.EASY, T.C4 + 0.1, T.LEAK, T.C5 + 0.05].map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.28} />)}
    <Sfx name="pop" at={T.C6 + 0.05} volume={0.4} />
    <Sfx name="pop" at={T.C7 + 0.5} volume={0.35} />
    <Sfx name="pop" at={T.C8 + 0.1} volume={0.35} />
    <Sfx name="whoosh-short" at={T.C9 + 0.05} volume={0.35} />
    <Sfx name="ding" at={T.C9 + 0.25} volume={0.4} keep />
  </Frame>;
};

// ============ S13 器灵 Soulmate → 四步 ============
// 动作来源：第三张卡长成真实网页窗（T05 卡片变形成浏览器窗口 + 108 大播放外壳，deploy.mp4 1.0s 冻结帧）；镜头 viewAt 0.6s 到位推近 logo、导航（CAM 2D）；
// INT02 Spotlight；T01f 黑胶囊说明；“就四步”= 窗口沉出 + e113 StepRail 四颗逐个砸下，段尾缩到顶部、第 1 步点亮（交给 S14）。
const WINP: Box = { x: 160, y: 150, w: 1600, h: 900 };
const LOGO: Box = { x: 64, y: 32, w: 270, h: 62 };
const NAV: Box = { x: 888, y: 38, w: 222, h: 50 };
export const S13: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S13', n);
  const C1 = c(1), C2 = c(2), END = segSec('S13');
  const S12END = segSec('S12') - 1 / 60;
  const others = quintic(t, 0.02, 0.45);
  const grow = quintic(t, 0.05, 0.6);
  const out = quintic(t, C2 - 0.05, C2 + 0.4);
  const box = moveBox(CARD3_LIFTED, WINP, grow);
  const v0 = zv(WINP, 960, 540, 1);
  const vw = viewAt(t, v0, [{ t: 0.55, to: { fx: 440, fy: 250, s: 1.9 } }, { t: C1 - 0.05, to: { fx: 1180, fy: 290, s: 1.6 } }]);
  const v = { ...vw, s: vw.s * (box.w / WINP.w) };
  const inB = (r: Box): Box => ({ x: (r.x - v.fx) * v.s + box.w / 2, y: (r.y - v.fy) * v.s + box.h / 2, w: r.w * v.s, h: r.h * v.s });
  const spotLogo = p(t, 0.9, 1.15) * (1 - p(t, C1 - 0.1, C1 + 0.05));
  const spotNav = p(t, C1 + 0.45, C1 + 0.7) * (1 - p(t, C2 - 0.15, C2));
  const appear = [C2 + 0.2, C2 + 0.45, C2 + 0.7, C2 + 0.95];
  const k = quintic(t, END - 0.8, END - 0.25);
  const hdr = 1 - p(t, END - 0.4, END - 0.1);
  const winOn = out < 1;
  return <Frame brand={false}>
    <HeaderStay t={t} ch={3} opacity={hdr} />
    {/* S12 末态：前两张卡沉出 */}
    {others < 1 && <div style={{ ...sinkStyle(others) }}>
      {[0, 1].map((i) => <div key={i} style={{ position: 'absolute', inset: 0 }}><PathCardStatic t={S12END} i={i} /></div>)}
    </div>}
    {/* 第三张卡 → 器灵页面 */}
    {winOn && <div style={{ ...sinkStyle(out) }}>
      {grow < 0.35 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - clamp(grow / 0.35) }}><PathCardStatic t={S12END} i={2} /></div>}
      <div style={{ position: 'absolute', inset: 0, opacity: clamp(grow * 3) }}>
        <Seg src="media/deploy.mp4" at={0} until={END + 1} from={1.0} freeze box={box} view={v} radius={mix(36, 28, grow)} shadow={S.shadow}>
          <Spotlight rects={spotLogo > 0 ? [inB(LOGO)] : spotNav > 0 ? [inB(NAV)] : []} amount={Math.max(spotLogo, spotNav)} dim={0.55} pad={10} radius={14} />
        </Seg>
      </div>
      <BlackPill t={t} cx={960} cy={820} text="器灵 Soulmate" keyWord="Soulmate" size={64} at={0.95} out={C1 - 0.1} />
      <BlackPill t={t} cx={960} cy={820} text="专门租算力、部署模型的平台" keyWord="租算力" size={56} at={C1 + 0.5} out={C2 - 0.15} />
    </div>}
    {t >= C2 + 0.2 && <StepRail t={t} k={k} cur={t >= END - 0.35 ? 1 : 0} appear={appear} litAt={END - 0.35} />}
    {t >= C2 + 0.1 && t < C2 + 1.5 && <div style={{ position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', opacity: p(t, C2 + 0.15, C2 + 0.4) * (1 - p(t, END - 0.95, END - 0.75)) }}>
      <span style={{ ...textBase(48, 900), color: S.ink }}>整个步骤就 <span style={{ color: S.accent }}>四步</span></span>
    </div>}
    {grow < 0.5 || out > 0.6 ? <Brand /> : null}
    <Sfx name="woosh" at={0.05} volume={0.4} />
    <Sfx name="whoosh-short" at={0.55} volume={0.3} />
    <Sfx name="pop" at={0.95} volume={0.4} />
    <Sfx name="whoosh-short" at={C1 - 0.05} volume={0.3} />
    <Sfx name="pop" at={C1 + 0.5} volume={0.35} />
    <Sfx name="whoosh-short" at={C2 - 0.05} volume={0.3} />
    {appear.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.35} />)}
    <Sfx name="slide" at={END - 0.8} volume={0.3} />
  </Frame>;
};
/** S12 末态单张卡（S13 首帧复用同一画法） */
function PathCardStatic({ t, i }: { t: number; i: number }) {
  const T = s12Times();
  const rows: Row[][] = [
    [{ text: '80GB 专业卡', at: -1 }, { text: '几万块起步', at: -1, big: true }],
    [{ mark: 'good', text: '方便', at: -1 }, { mark: 'bad', text: '还是闭源', at: -1 }, { mark: 'bad', text: '信息可能泄露', at: -1 }, { mark: 'bad', text: '按次付费', at: -1 }],
    [{ text: '要用时租一租', at: -1 }, { text: '用完就还', at: -1 }, { text: '¥69 / 天', at: -1, big: true }],
  ];
  return <PathCard t={t} i={i} box={CARD(i)} at={-5} rows={rows[i]} dim={i < 2 ? 1 : 0} lift={i === 2 ? 1 : 0} stamp={i === 2 ? -5 : 1e9} />;
}
