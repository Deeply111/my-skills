// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// B 组：S06（第三块 照图复刻）、S07（第四块 长任务）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Pill, Sfx, abs, textBase, useT, Cursor, ClickRing, Spotlight } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, CodeCard, Label, Shot, sinkStyle, viewAt } from '../components/ep';
import { BIG, MarkIcon, SourceTag, VerdictChip } from '../components/g4';
import { Clip, ClipSchedule, HeaderStay, StatCard, headerBox, headerCenter, moveBox, sinkK } from './B-parts';

const REB = 'media/clips/y06-rebuild.mp4';
const FG_B = 'media/clips/y06-fieldguide-b.mp4';
const FG_C = 'media/clips/y06-fieldguide-c.mp4';
const HOME_G = 'media/clips/y01-home-gemini.mp4';
// y06-rebuild 片段内时刻（联系表核对）：4.0 一张长截图；18–30 第 1→6 轮（每轮约 2s，右下有 mean pixel error）；32.5 原页面 vs 复刻、相似度 0.98
const REB_TALL = 3.6, REB_R1 = 18.0, REB_SIDE = 32.5;

const rand = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ================= S06 第三块：照图复刻 =================
// 动作来源：T12q 解码定格（左上标题长成整屏黑窗 → 乱码逐字锁定“照图复刻”、序号 02→03 → 黑窗收回左上成新标题）；T01f 黑胶囊问答；
// 108 大播放窗 + T09n 跳切（长截图 → 六轮对比加速 → 原图/复刻并排）+ T14 轮次数字落定；117 UseCard 两栏勾叉结论。
export const S06: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S06', n);
  const T = segSec('S06');

  // —— 黑窗解码 ——
  const FULL: Box = { x: 0, y: 0, w: 1920, h: 1080 };
  const ex = quintic(t, 0.02, 0.45), cl = quintic(t, 1.6, 2.05);
  const box = moveBox(moveBox(headerBox(2), FULL, ex), headerBox(3), cl);
  const rad = mix(mix(46, 0, ex), 46, cl);
  const inner = p(t, 0.25, 0.45) * (1 - p(t, 1.6, 1.75));
  const title = Array.from('照图复刻');
  const pool = Array.from('照图复刻截图网页像素对比参照前端还原模型代码');
  const lockAt = (i: number) => 0.55 + i * 0.12;
  const step = Math.floor(t * 20);
  const NS = 168, NUM = 120;
  const tw = textWidth('照图复刻', NS);
  const cnt = 2 + (t >= lockAt(3) ? 1 : 0);
  const hdr3 = p(t, 1.92, 2.05);

  // —— 问答胶囊 / 窗口 ——
  const winIn = settle(t, c(3) - 0.1, 0.6);
  const winOut = quintic(t, c(7) - 0.1, c(7) + 0.45);
  const wBox: Box = { ...BIG, y: BIG.y + (1 - clamp(winIn)) * 1000 };
  const rate = 2.0;
  const roundsAt = c(4) + 0.1;
  const clipNow = REB_R1 + (t - roundsAt) * rate;
  const round = Math.max(1, Math.min(6, Math.floor((clipNow - REB_R1) / 2) + 1));
  const sideAt = roundsAt + (12.4 / rate) + 0.2;
  const videoMain = winIn > 0.5 && winOut < 0.5;
  const base = { fx: 960, fy: 540, s: BIG.w / 1920 };
  const rv = viewAt(t, base, [{ t: c(4) + 0.4, to: { fx: 1180, fy: 640, s: base.s * 1.45 } }, { t: c(5) + 0.9, to: { fx: 820, fy: 470, s: base.s * 1.3 } }, { t: sideAt - 0.05, to: base }]);

  // —— 两栏结论 ——
  const colIn = (i: number) => settle(t, c(7) + 0.15 + i * 0.15, 0.55);
  const CARD = (i: number): Box => ({ x: i === 0 ? 210 : 1010, y: 170, w: 700, h: 600 });
  const sink = sinkK(t, T, 0.4);

  return <Frame brand={false}>
    {t < 0.08 && <HeaderStay t={t} ch={2} />}
    {cl < 1 && <div style={{ ...abs(box), borderRadius: rad, background: S.dark, overflow: 'hidden', zIndex: 75, boxShadow: cl > 0 ? S.capsuleShadow : undefined }}>
      <div style={{ position: 'absolute', left: -box.x, top: -box.y, width: 1920, height: 1080, opacity: inner }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', ...textBase(NUM, 900), lineHeight: 1, color: S.accentDark, fontVariantNumeric: 'tabular-nums' }}>{String(cnt).padStart(2, '0')}</div>
        <div style={{ position: 'absolute', left: 960 - tw / 2, top: 390, display: 'flex' }}>
          {title.map((ch, i) => {
            const locked = t >= lockAt(i);
            const k = clamp((t - lockAt(i)) / 0.18);
            const shown = locked ? ch : t < 0.2 + i * 0.03 ? '' : pool[Math.floor(rand(i * 97 + step * 13) * pool.length)];
            return <div key={i} style={{ width: NS, height: NS * 1.16, textAlign: 'center' }}>
              <span style={{ ...textBase(NS, 400, S.display), color: locked ? '#fff' : S.faint, display: 'inline-block', transform: `scale(${locked ? 1 + 0.06 * (1 - k) : 0.92})` }}>{shown}</span>
            </div>;
          })}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 620, textAlign: 'center', ...textBase(56, 600), color: '#fff', letterSpacing: 4, opacity: p(t, lockAt(3), lockAt(3) + 0.3) }}>第三块</div>
      </div>
    </div>}
    <HeaderStay t={t} ch={3} opacity={hdr3} />
    <Sfx name="typing" at={0.2} volume={0.4} duration={60} />
    <Sfx name="pop" at={lockAt(3)} volume={0.4} />
    <Sfx name="slide" at={1.6} />

    <div style={sinkStyle(sink)}>
      <BlackPill t={t} cx={960} cy={470} text="有没有做得好的？" size={88} at={c(1) + 0.05} out={c(2) + 0.1} />
      <BlackPill t={t} cx={960} cy={470} text="给它一个明确参照" keyWord="明确参照" size={96} at={c(2) + 0.35} out={c(3) - 0.15} />
      <Sfx name="pop" at={c(1) + 0.05} />
      <Sfx name="pop" at={c(2) + 0.35} />

      {winIn > 0 && winOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - winOut, transform: `scale(${mix(1, 0.86, winOut)})`, transformOrigin: '960px 480px' }}>
        <ClipSchedule box={wBox} view={rv} end={c(7) + 0.5} cuts={[
          { at: c(3) - 0.1, src: REB, from: REB_TALL },
          { at: roundsAt, src: REB, from: REB_R1, rate },
          { at: sideAt, src: REB, from: REB_SIDE },
        ]} />
        <Label t={t} at={c(3) + 0.35} out={roundsAt} x={960} y={110} text="一张很长的网页截图" dark anchor="center" />
        {t > roundsAt && t < sideAt && <RoundPill t={t} at={roundsAt} round={round} />}
        <Label t={t} at={c(5) + 0.1} out={sideAt} x={960} y={110} text="一个像素一个像素地对比" dark anchor="center" />
        <Label t={t} at={sideAt + 0.25} x={960} y={110} text="改了六轮：几乎一样" dark anchor="center" />
      </div>}
      <Sfx name="whoosh-short" at={c(3) - 0.1} />
      <Sfx name="ding" keep at={sideAt + 0.25} />

      {/* 两栏：自由发挥审美 ✗ / 给张图照着做 ✓ */}
      {[0, 1].map((i) => {
        const e = colIn(i);
        if (e <= 0) return null;
        const b = CARD(i);
        const bb = { ...b, y: b.y + (1 - clamp(e)) * 80 };
        const markAt = i === 0 ? c(8) + 0.05 : c(8) + 1.55;
        const dim = i === 0 ? quintic(t, markAt, markAt + 0.5) : 0;
        const lift = i === 1 ? quintic(t, markAt, markAt + 0.5) : 0;
        const tv = i === 0 ? viewAt(t, { fx: 960, fy: 540, s: 640 / 1920 }, [{ t: c(7) + 1.3, to: { fx: 760, fy: 420, s: 640 / 1920 * 1.7 } }]) : viewAt(t, { fx: 960, fy: 540, s: 640 / 1920 }, [{ t: c(8) + 0.9, to: { fx: 1300, fy: 560, s: 640 / 1920 * 1.5 } }]);
        return <div key={i} style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3) * mix(1, 0.55, dim), filter: dim > 0.01 ? `grayscale(${dim})` : undefined,
          transform: `translateY(${-lift * 24}px) scale(${mix(1, 0.95, dim) * mix(1, 1.04, lift)})`, transformOrigin: `${bb.x + bb.w / 2}px ${bb.y + bb.h / 2}px` }}>
          <div style={{ ...abs(bb), background: '#fff', borderRadius: 30, boxShadow: S.shadow }} />
          <Clip freeze src={i === 0 ? HOME_G : REB} at={c(7) + 0.15} until={T + 0.1} from={i === 0 ? 4 : REB_SIDE + 1} view={tv} box={{ x: bb.x + 30, y: bb.y + 30, w: 640, h: 360 }} radius={16} />
          <div style={{ position: 'absolute', left: bb.x, width: bb.w, top: bb.y + 420, textAlign: 'center', ...textBase(52, 900), color: S.ink }}>{i === 0 ? '自由发挥审美' : '给张图照着做'}</div>
          <div style={{ position: 'absolute', left: bb.x + bb.w / 2 - 38, top: bb.y + 500 }}><MarkIcon mark={i === 0 ? 'bad' : 'good'} r={38} t={t} at={markAt} /></div>
        </div>;
      })}
      <Sfx name="whoosh-short" at={c(7) + 0.15} />
      <Sfx name="pop" at={c(8) + 0.05} />
      <Sfx name="pop" at={c(8) + 1.55} />
      <VerdictChip t={t} at={c(8) + 2.5} cx={960} cy={850} ch={3} size={46} />
    </div>
    {!videoMain && (ex > 0.9 && cl < 0.1 ? <Brand dark /> : <Brand />)}
    <SourceTag t={t} at={c(3) + 0.2} out={c(7)} text="YouTube · Prompt Engineering" />
    <SourceTag t={t} at={c(7) + 0.4} out={T - 0.4} text="YouTube · Peter Yang、Prompt Engineering" />
  </Frame>;
};

function RoundPill({ t, at, round }: { t: number; at: number; round: number }) {
  const e = settle(t, at, 0.4);
  const H = 120, w = 380;
  return <div style={{ position: 'absolute', left: 170, top: 700, width: w, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18,
    opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 30}px)`, zIndex: 70 }}>
    <span style={{ ...textBase(52, 900), color: '#fff' }}>第</span>
    <span style={{ ...textBase(84, 900), color: S.accentDark, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{round}</span>
    <span style={{ ...textBase(52, 900), color: '#fff' }}>轮</span>
  </div>;
}

// ================= S07 第四块：长任务 =================
// 动作来源：T12o 穿过序号（巨大 04 → 镜头穿过 0 的空心 → 本章黑胶囊 → 收成左上标题）；官方博客截图推近（117 PageView）；
// T20o 数字狂跳（0 → 1,000,000 token）；108 播放窗 + T09n 跳切 + T14 数字卡逐张落定；开关点不动（真实开关动作）+ CodeCard 逐行打出。
export const S07: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S07', n);
  const T = segSec('S07');

  // —— 穿过 04 ——
  const NUMS = 640, DW = NUMS * 0.66, ZEND = 22;
  const groupW = DW * 2, top = 540 - NUMS / 2 + 40;
  const hx = 960 - groupW / 2 + DW * 0.5, hy = top + NUMS * 0.5;
  const numIn = p(t, 0.05, 0.42);
  const zAt = 0.7;
  const ez = quintic(t, zAt, zAt + 0.95);
  const z = Math.exp(mix(Math.log(1), Math.log(ZEND), ez));
  const sx = mix(hx, 960, ez), sy = mix(hy, 540, ez);
  const PH = 230, PS = 132, PNS = 104;
  const PW = Math.max(760, textWidth('04', PNS) + 44 + textWidth('长任务', PS) + PH * 0.9);
  const pillIn = p(t, zAt + 0.35, zAt + 0.7);
  const toHdr = quintic(t, 1.75, 2.2);
  const h4 = headerCenter(4);
  const pillScale = mix(1, 92 / PH, toHdr);
  const pillOp = 1 - p(t, 2.12, 2.22);
  const hdr4 = p(t, 2.1, 2.22);
  const h3out = q(t, 0.02, 0.3);

  // —— 博客截图 ——
  const BLOG: Box = { x: 310, y: 160, w: 1300, h: 731.25 };
  const bIn = settle(t, c(1) - 0.05, 0.55);
  const bOut = quintic(t, c(2) - 0.1, c(2) + 0.4);
  const bv = viewAt(t, { fx: 960, fy: 540, s: BLOG.w / 1920 }, [{ t: c(1) + 0.6, to: { fx: 925, fy: 270, s: 1.05 } }]);

  // —— 数字狂跳 ——
  const numStart = c(2) + 0.1, landAt = c(3) + 1.0;
  const count = p(t, numStart, landAt);
  const val = count >= 1 ? 1000000 : Math.round(1000000 * count);
  const nOut = quintic(t, c(4) - 0.15, c(4) + 0.35);
  const NSZ = 300, NUMW = textWidth('1,000,000', 300) * 1.06;

  // —— 图鉴 ——
  const W7: Box = { x: 80, y: 190, w: 1160, h: 652.5 };
  const wIn = settle(t, c(4) + 0.05, 0.55);
  const wOut = quintic(t, c(10) - 0.15, c(10) + 0.35);
  const wBox = { ...W7, y: W7.y + (1 - clamp(wIn)) * 900 };
  const SX = 1280, SW = 560, SH = 150, SG = 18, SY0 = 190;
  const card = (i: number): Box => ({ x: SX, y: SY0 + i * (SH + SG), w: SW, h: SH });
  const real = c(9) + 0.1;
  const fb = { fx: 960, fy: 540, s: W7.w / 1920 };
  const fv = viewAt(t, fb, [{ t: c(7) + 0.15, to: { fx: 1240, fy: 300, s: fb.s * 1.8 } }, { t: c(8) + 1.0, to: fb }]);
  const gather = quintic(t, c(9) - 0.05, c(9) + 0.55);
  const gridBox = (i: number): Box => ({ x: 960 - 640 - 15 + (i % 2) * 670, y: 260 + Math.floor(i / 2) * 230, w: 640, h: 200 });
  const cardB = (i: number) => moveBox(card(i), gridBox(i), gather);

  // —— 开关 / API ——
  const aIn = settle(t, c(10) + 0.2, 0.55);
  const sink = sinkK(t, T, 0.4);

  return <Frame brand={false}>
    <HeaderStay t={t} ch={3} opacity={1 - h3out} />
    {t < 2.25 && <div style={{ position: 'absolute', inset: 0, transform: `translate(${sx}px, ${sy}px) scale(${z}) translate(${-hx}px, ${-hy}px)`, transformOrigin: '0 0' }}>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: top - 70, textAlign: 'center', ...textBase(54, 600), color: S.accent, letterSpacing: 4, opacity: p(t, 0.18, 0.55) * (1 - p(t, zAt, zAt + 0.3)) }}>第四块</div>
      <div style={{ position: 'absolute', left: 960 - groupW / 2, top, display: 'flex', opacity: numIn, transform: `scale(${mix(0.86, 1, numIn)})`, transformOrigin: `${groupW / 2}px ${NUMS / 2}px` }}>
        {['0', '4'].map((d, i) => <div key={i} style={{ width: DW, height: NUMS, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ ...textBase(NUMS, 900), lineHeight: 1, color: S.ink }}>{d}</span></div>)}
      </div>
    </div>}
    {pillIn > 0 && pillOp > 0 && (() => {
      // 镜头推到底时胶囊 1:1 在中心；之后缩到左上标题位置
      const cx = mix(960, h4.x, toHdr), cy = mix(540, h4.y, toHdr);
      const s0 = z / ZEND;
      const s = toHdr > 0 ? pillScale : s0;
      const px = toHdr > 0 ? cx : sx, py = toHdr > 0 ? cy : sy;
      return <div style={{ position: 'absolute', left: px, top: py, transform: `scale(${s})`, transformOrigin: '0 0', opacity: pillIn * pillOp, zIndex: 70 }}>
        <Pill box={{ x: -PW / 2, y: -PH / 2, w: PW, h: PH }}>
          <span style={{ ...textBase(PNS, 900), color: S.accentDark, marginRight: 44 }}>04</span>
          <span style={{ ...textBase(PS, 400, S.display), color: '#fff' }}>长任务</span>
        </Pill>
      </div>;
    })()}
    <HeaderStay t={t} ch={4} opacity={hdr4} />
    <Sfx name="woosh" at={zAt} />
    <Sfx name="pop" at={zAt + 0.85} volume={0.4} />

    <div style={sinkStyle(sink)}>
      {/* 谷歌官方博客 */}
      {bIn > 0 && bOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(bIn * 3) * (1 - bOut), transform: `translateY(${(1 - clamp(bIn)) * 80 - bOut * 120}px) scale(${mix(1, 0.9, bOut)})`, transformOrigin: '960px 500px' }}>
        <Shot src="media/web/google-blog.png" w={1920} h={1080} box={BLOG} view={bv} />
        <Label t={t} at={c(1) + 0.75} out={c(2)} x={960} y={BLOG.y + BLOG.h - 130} text="谷歌主打：长任务" dark anchor="center" />
      </div>}
      <Sfx name="whoosh-short" at={c(1) - 0.05} />

      {/* 0 → 1,000,000 token */}
      {t > numStart - 0.1 && nOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: p(t, numStart - 0.1, numStart + 0.1) * (1 - nOut), transform: `translateY(${-nOut * 200}px) scale(${mix(1, 0.7, nOut)})`, transformOrigin: '960px 300px' }}>
        <div style={{ position: 'absolute', left: 960 - NUMW / 2, width: NUMW, top: 300, textAlign: 'right', ...textBase(NSZ, 900), lineHeight: 1, color: S.ink, fontVariantNumeric: 'tabular-nums',
          transform: `scale(${t >= landAt ? 1 + 0.035 * (1 - clamp((t - landAt) / 0.2)) : 1})` }}>{val.toLocaleString('en-US')}</div>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 660, textAlign: 'center', ...textBase(56, 600), color: S.muted, opacity: p(t, landAt - 0.3, landAt + 0.2) }}>token · 一次回答最多能输出</div>
      </div>}
      <Sfx name="pop" at={landAt} />

      {/* 图鉴：520 种 / 互相引用 / 3 小时 22 分 / 写满 100 万 token */}
      {wIn > 0 && wOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - wOut, transform: `translateY(${wOut * 300}px) scale(${mix(1, 0.92, wOut)})`, transformOrigin: '960px 500px' }}>
        <div style={{ opacity: mix(1, 0.18, gather) }}><ClipSchedule box={wBox} view={fv} end={c(10) + 0.4} cuts={[
          { at: c(4) + 0.05, src: FG_B, from: 2.0 },
          { at: c(4) + 1.45, src: FG_B, from: 8.5 },
          { at: c(5) + 0.1, src: FG_C, from: 12.0 },
          { at: c(6) + 0.05, src: FG_C, from: 0.2 },
          { at: c(7) + 0.05, src: FG_B, from: 36.0 },
          { at: c(8) + 0.1, src: FG_B, from: 42.5 },
        ]} /></div>
        <Label t={t} at={c(4) + 0.4} out={c(5)} x={wBox.x + wBox.w / 2} y={wBox.y - 92 + 20} text="一口气写一本图鉴" dark anchor="center" />
        <StatCard t={t} at={c(5) + 0.15} box={cardB(0)} value={520} unit="种" caption="虚构生物，每种都有插图" done={real} />
        <StatCard t={t} at={c(6) + 0.1} box={cardB(1)} value={1500} unit="+ 处" caption="互相引用" done={real + 0.1} />
        <StatCard t={t} at={c(7) + 0.1} box={cardB(2)} value={3} unit="小时 22 分" caption="一次回答连续跑完" count={false} done={real + 0.2} />
        <StatCard t={t} at={c(8) + 0.15} box={cardB(3)} value={100} unit="万 token" caption="写满，前后基本没乱" done={real + 0.3} />
        <Label t={t} at={real + 0.35} x={960} y={160} text="能力是真的" dark anchor="center" />
      </div>}
      <Sfx name="whoosh-short" at={c(4) + 0.05} />
      {[c(5) + 0.15, c(6) + 0.1, c(7) + 0.1, c(8) + 0.15].map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.35} />)}

      {/* 普通人用不到 / 默认开不了 / 要 API 专门设置 */}
      {aIn > 0 && <ApiPart t={t} c={c} aIn={aIn} />}
    </div>
    <div style={{ opacity: 1 - q(t, zAt + 0.05, zAt + 0.2) + q(t, zAt + 0.75, zAt + 0.95) }}><Brand /></div>
    <SourceTag t={t} at={c(1)} out={c(2)} text="blog.google · 2026-10-13" />
    <SourceTag t={t} at={c(4) + 0.3} out={c(10)} text="YouTube · Prompt Engineering" />
  </Frame>;
};

function ApiPart({ t, c, aIn }: { t: number; c: (n: number) => number; aIn: number }) {
  const APP: Box = { x: 250, y: 190, w: 640, h: 600 };
  const CODE: Box = { x: 1000, y: 230, w: 700, h: 420 };
  const clickAt = c(11) + 0.55;
  const shake = t > clickAt && t < clickAt + 0.45 ? Math.sin((t - clickAt) * 60) * 10 * (1 - (t - clickAt) / 0.45) : 0;
  const lockIn = p(t, clickAt + 0.1, clickAt + 0.35);
  const curIn = p(t, c(11) - 0.1, c(11) + 0.45);
  const curX = mix(760, 720, curIn), curY = mix(820, 548, curIn);
  const codeIn = settle(t, c(12) + 0.05, 0.5);
  const onAt = c(12) + 1.25;
  const on = p(t, onAt, onAt + 0.3);
  const e = clamp(aIn);
  const shift = mix(960 - (APP.x + APP.w / 2), 0, quintic(t, c(12) - 0.1, c(12) + 0.45));
  return <div style={{ position: 'absolute', inset: 0 }}><div style={{ position: 'absolute', inset: 0, transform: `translateX(${shift}px)` }}>
    <div style={{ ...abs({ ...APP, y: APP.y + (1 - e) * 80 }), opacity: clamp(aIn * 3), background: '#fff', borderRadius: 36, boxShadow: S.shadow }}>
      <div style={{ position: 'absolute', left: 40, top: 34, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Img src={staticFile('media/logo-gemini.png')} style={{ width: 56, height: 56 }} />
        <span style={{ ...textBase(40, 900), color: S.ink }}>Gemini App</span>
      </div>
      <div style={{ position: 'absolute', right: 40, top: 130, maxWidth: 420, padding: '18px 26px', borderRadius: 28, background: '#f1f1f4', ...textBase(32, 500), whiteSpace: 'normal', lineHeight: 1.35, color: S.ink }}>帮我写一封请假邮件</div>
      <div style={{ position: 'absolute', left: 40, top: 250, width: 470, padding: '18px 26px', borderRadius: 28, background: '#fff', boxShadow: '0 0 0 1.5px #e6e6ea', ...textBase(32, 500), whiteSpace: 'normal', lineHeight: 1.35, color: S.muted }}>好的，下面是一封简洁的请假邮件……</div>
      <div style={{ position: 'absolute', left: 40, right: 40, top: 430, height: 110, borderRadius: 24, background: '#f6f6f8', display: 'flex', alignItems: 'center', padding: '0 30px', transform: `translateX(${shake}px)` }}>
        <span style={{ ...textBase(34, 900), color: S.ink, flex: 1 }}>百万 token 输出</span>
        {lockIn > 0 && <svg width={40} height={40} viewBox="0 0 24 24" style={{ marginRight: 16, opacity: lockIn }}><rect x="5" y="10.5" width="14" height="10" rx="2.2" fill={S.muted} /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke={S.muted} strokeWidth="2.4" fill="none" /></svg>}
        <Toggle on={0} dim />
      </div>
    </div>
    <Label t={t} at={c(10) + 0.6} out={c(11)} x={APP.x + APP.w / 2} y={APP.y + APP.h + 24} text="日常聊天用不到" dark anchor="center" />
    <Label t={t} at={clickAt + 0.2} x={APP.x + APP.w / 2} y={APP.y + APP.h + 24} text="默认开不了" dark anchor="center" />
    {curIn > 0 && t < c(12) + 0.3 && <Cursor x={curX} y={curY} press={p(t, clickAt - 0.05, clickAt) * (1 - p(t, clickAt + 0.1, clickAt + 0.2))} />}
    <ClickRing x={curX + 6} y={curY + 4} t={t} at={clickAt} />
    </div>
    <Sfx name="click" at={clickAt} />
    {codeIn > 0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(codeIn * 3), transform: `translateX(${(1 - clamp(codeIn)) * 80}px)` }}>
      <CodeCard box={CODE} t={t} at={c(12) + 0.25} perLine={0.22} title="Gemini API"
        lines={['client.interactions.create(', '  model="gemini-4-argon",', '  background=True,', ')  # 服务器自动续写到 100 万 token']} />
      <div style={{ position: 'absolute', left: CODE.x + 40, top: CODE.y + CODE.h + 30, width: CODE.w - 80, height: 100, borderRadius: 24, background: '#fff', boxShadow: S.shadow, display: 'flex', alignItems: 'center', padding: '0 30px', opacity: p(t, onAt - 0.3, onAt) }}>
        <span style={{ ...textBase(34, 900), color: S.ink, flex: 1 }}>百万 token 输出</span>
        <Toggle on={on} />
      </div>
      <Label t={t} at={c(12) + 0.35} x={CODE.x + CODE.w / 2} y={CODE.y - 96} text="要通过 API 专门设置" dark anchor="center" />
    </div>}
    <Sfx name="whoosh-short" at={c(12) + 0.05} />
    <Sfx name="click" at={onAt} />
  </div>;
}

function Toggle({ on, dim = false }: { on: number; dim?: boolean }) {
  return <div style={{ width: 96, height: 56, borderRadius: 28, background: on > 0.5 ? S.dark : dim ? '#dcdce0' : '#c9c9cf', position: 'relative', opacity: dim ? 0.7 : 1 }}>
    <div style={{ position: 'absolute', top: 6, left: mix(6, 46, on), width: 44, height: 44, borderRadius: 22, background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }} />
  </div>;
}
