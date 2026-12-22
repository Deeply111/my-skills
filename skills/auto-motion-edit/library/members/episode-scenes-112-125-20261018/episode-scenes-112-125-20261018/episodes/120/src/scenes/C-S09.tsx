// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S09 第五块·写作。动作来源：开头 = T12s MergeHalves（序号圆从左、章名胶囊从右加速对撞合体，接触压扁 3% 一次）→ 收成 ChapterHeader(5)（119 ToolIntro 飞到左上）；
// 访谈稿 → 三份改写稿 = 116 FileRow 白卡逐张倒出 + T15a“其余退淡、主角点亮”；啰嗦段落压缩 = T13c CapacityFit（内容收进更小的容器）；
// 达芬奇 = 108 大播放组件外壳 + T14a2 时间条压缩；拖动片段 = kit Cursor/ClickRing；结尾三勾 = 117 UseCard 打勾（C-common TipPill）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, ClickRing, Cursor, Frame, MacWindow, Sfx, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { Label } from '../components/ep';
import { ChapterHeader, ClipWindow, MODELS, SourceTag, VerdictChip } from '../components/g4';
import { TextLines, TipPill, sink, tipWidth } from './C-common';

const easeIn = (t: number, a: number, b: number) => { const v = clamp((t - a) / (b - a)); return v * v * v; };

/** T12s：序号圆 + 章名胶囊对撞合体，然后飞到左上 */
function Merge({ t }: { t: number }) {
  const H = 200, NUM = 98, hit = 0.55, flyA = 1.3, flyB = 1.85;
  const title = '写作', size = 120;
  const pillW = textWidth(title, size) + H * 0.62 + H / 2;
  const W = H + pillW - H / 2;
  const left = 960 - W / 2, top = 470 - H / 2;
  const go = easeIn(t, 0, hit);
  const circLeft = mix(-H * 0.6, left, go), pillLeft = mix(1920 - H * 0.4, left + H / 2, go);
  const sq = t >= hit ? 1 - 0.03 * Math.max(0, 1 - (t - hit) / 0.16) : 1;
  const lab = p(t, hit + 0.12, hit + 0.5) * (1 - p(t, flyA, flyA + 0.2));
  const f = quintic(t, flyA, flyB);
  // 飞到左上 ChapterHeader 位置（左缘 70、中心 y 92）并缩到高 92
  const k = mix(1, 92 / H, f);
  const dx = mix(0, 70 - left, f), dy = mix(0, 92 - 470, f);
  const fade = 1 - p(t, flyB - 0.12, flyB + 0.05);
  if (fade <= 0) return null;
  return <>
    <div style={{ position: 'absolute', inset: 0, transformOrigin: `${left}px 470px`, transform: `translate(${dx}px, ${dy}px) scale(${k}) scaleX(${sq})`, opacity: fade, zIndex: 65 }}>
      <div style={{ position: 'absolute', left: pillLeft, top, width: pillW, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: H * 0.31 }}>
        <span style={{ ...textBase(size, 400, S.display), color: '#fff' }}>{title}</span>
      </div>
      <div style={{ position: 'absolute', left: circLeft, top, width: H, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center }}>
        <span style={{ ...textBase(NUM, 900), color: S.accentDark, fontVariantNumeric: 'tabular-nums' }}>05</span>
      </div>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: top - 100, textAlign: 'center', ...textBase(52, 600), color: S.accent, letterSpacing: 4, opacity: lab, transform: `translateY(${(1 - lab) * 18}px)` }}>第五块</div>
  </>;
}

const DOC: Box = { x: 150, y: 250, w: 400, h: 520 };
const DRAFT = (i: number): Box => ({ x: 690 + i * 375, y: 250, w: 340, h: 520 });
const DRAFT_MODELS = ['opus', 'gpt', 'gemini'] as const;
const LINES_A = [0.92, 0.78, 0.88, 0.6, 0.85, 0.7, 0.9, 0.55];

function Draft({ t, i, at, lift, dim, scan }: { t: number; i: number; at: number; lift: number; dim: number; scan: number }) {
  if (t < at) return null;
  const e = settle(t, at, 0.5);
  const b = DRAFT(i), m = MODELS[DRAFT_MODELS[i]];
  return <div style={{ ...abs(b), borderRadius: 28, background: '#fff', boxShadow: lift > 0 ? `0 ${20 + 20 * lift}px ${36 + 20 * lift}px rgba(0,0,0,${0.12 + 0.1 * lift})` : S.shadow,
    opacity: clamp(e * 3) * mix(1, 0.4, dim), filter: dim > 0.01 ? `grayscale(${dim})` : undefined, transform: `translateY(${(1 - clamp(e)) * 60 - lift * 34}px) scale(${1 + lift * 0.04})`, overflow: 'hidden', zIndex: lift > 0 ? 20 : 10 }}>
    <div style={{ height: 96, borderBottom: '2px solid #ececf0', display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 28 }}>
      <Img src={staticFile(m.logo)} style={{ width: 46, height: 46, objectFit: 'contain' }} />
      <span style={{ ...textBase(34, 900), color: S.ink, whiteSpace: 'nowrap' }}>{m.short === 'GPT' ? 'GPT-6 Astra' : m.short === 'Claude' ? 'Claude Opus' : m.short}</span>
    </div>
    <div style={{ position: 'absolute', left: 28, top: 122, ...textBase(28, 600), color: S.muted }}>改写稿</div>
    <TextLines box={{ x: 28, y: 180, w: b.w - 56, h: 300 }} widths={LINES_A.map((w, j) => (w + i * 0.07 * (j % 2)) % 1 || 0.6)} h={16} gap={20} />
    {scan > 0 && scan < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: 110 + scan * 380, height: 6, background: S.accent, opacity: 0.85, boxShadow: `0 0 18px ${S.accent}` }} />}
  </div>;
}

/** 时间线条（达芬奇窗内底部）：1 小时 30 分 → 10 分钟，再放大成 5 个片段块，可拖一块、换一块 */
function EditStrip({ t, box, at, squeezeAt, zoomAt, dragAt, swapAt }: { t: number; box: Box; at: number; squeezeAt: number; zoomAt: number; dragAt: number; swapAt: number }) {
  const e = p(t, at, at + 0.35);
  if (e <= 0) return null;
  const sq = quintic(t, squeezeAt, squeezeAt + 0.7);
  const zm = quintic(t, zoomAt, zoomAt + 0.6);
  const trackX = 280, trackW = box.w - trackX - 40;
  const bw = mix(trackW, trackW * (10 / 90), sq);
  const wNow = mix(bw, trackW, zm);
  const label = sq < 0.5 ? '1 小时 30 分' : '10 分钟';
  const drag = quintic(t, dragAt + 0.25, dragAt + 0.95);
  const swap = p(t, swapAt + 0.1, swapAt + 0.35);
  const blocks = [0.18, 0.22, 0.2, 0.16, 0.24];
  const cols = ['#4a4a50', '#6c6c72', '#8a8a92', '#5b5b62', '#a3a3ab'];
  let acc = 0;
  return <div style={{ ...abs(box), borderRadius: 20, background: 'rgba(255,255,255,0.93)', boxShadow: '0 12px 28px rgba(0,0,0,0.22)', opacity: e, zIndex: 40 }}>
    <div style={{ position: 'absolute', left: 30, top: 0, height: box.h, width: trackX - 40, display: 'flex', alignItems: 'center', ...textBase(34, 900), color: sq > 0.5 ? S.accent : S.ink, whiteSpace: 'nowrap' }}>{label}</div>
    <div style={{ position: 'absolute', left: trackX, top: (box.h - 54) / 2, width: wNow, height: 54, borderRadius: 12, overflow: 'hidden', background: zm > 0.05 ? 'transparent' : '#3c3c42' }}>
      {zm > 0.05 && blocks.map((w, i) => {
        const x = acc; acc += w;
        const off = i === 2 ? drag * 0.16 : i === 3 ? -drag * 0.2 : 0;
        const col = i === 1 ? (swap > 0.5 ? '#8554E8' : cols[i]) : cols[i];
        return <div key={i} style={{ position: 'absolute', left: `${(x + off) * 100}%`, width: `calc(${w * 100}% - 6px)`, top: 0, bottom: 0, borderRadius: 10, background: col, opacity: zm, transform: i === 1 ? `scaleY(${1 - 0.15 * Math.sin(swap * Math.PI)})` : undefined }} />;
      })}
    </div>
  </div>;
}

export const S09: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S09', n);
  const seg = segSec('S09');
  const titleE = settle(t, c(1) + 0.05, 0.5);
  const titleUp = quintic(t, c(2) - 0.1, c(2) + 0.45);
  const titleOut = q(t, c(6) - 0.4, c(6) - 0.05);
  const groupOut = q(t, c(6) - 0.4, c(6) + 0.05);
  const finalAt = c(3) + 0.05;
  const lift = p(t, c(4) + 0.05, c(4) + 0.45);
  const paperAt = c(6) + 0.0;
  const tidy = quintic(t, c(7) + 0.05, c(7) + 0.75);
  const paperOut = q(t, c(8) - 0.35, c(8) + 0.05);
  const vAt = c(8) - 0.1;
  const vOut = q(t, c(12) - 0.3, c(12) + 0.1);
  const clipShown = false;
  const endSink = q(t, seg - 0.42, seg);
  const V: Box = { x: 300, y: 130, w: 1320, h: 720 };
  const tips = ['写文案', '整理资料', '做研究'];
  const tipGap = 50, tipSize = 54;
  const tipTotal = tips.reduce((s, x) => s + tipWidth(x, tipSize), 0) + tipGap * (tips.length - 1);

  return <Frame brand={false}>
    {!clipShown && <Brand />}
    <ChapterHeader t={t} ch={4} at={-5} out={0.0} />
    <Merge t={t} />
    <ChapterHeader t={t} ch={5} at={1.75} out={seg - 0.42} />

    {/* c1：写作进步明显 → 上移成小标题 */}
    {titleOut < 1 && t >= c(1) && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 470px', transform: `translateY(${mix(0, 150 - 470, titleUp)}px) scale(${mix(1, 0.62, titleUp)})`, opacity: 1 - titleOut }}>
      <TipPill t={t} at={c(1) + 0.05} cx={960 - 90 * (1 - titleUp)} cy={470} text="写作：进步比较明显" keyWord="进步比较明显" mark="good" size={66} dark />
      {/* 第二个变化：右侧一条上扬的折线（以前 → 现在） */}
      {titleUp < 1 && (() => {
        const g = p(t, c(1) + 1.1, c(1) + 1.9), o = 1 - titleUp;
        const x0 = 960 - 90 + 410, y0 = 470;
        return <svg width={260} height={200} style={{ position: 'absolute', left: x0, top: y0 - 120, opacity: clamp(g * 3) * o, overflow: 'visible' }}>
          <path d="M10 170 L90 140 L150 150 L240 30" stroke={S.accent} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="330" strokeDashoffset={330 * (1 - g)} />
          <path d="M200 26 L244 26 L244 70" stroke={S.accent} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={clamp((g - 0.8) * 5)} />
        </svg>;
      })()}
    </div>}

    {/* c2–c5：访谈稿 → 三份改写稿 → 和作者终稿比 */}
    {t >= c(2) - 0.1 && groupOut < 1 && <div style={{ position: 'absolute', inset: 0, ...(groupOut > 0 ? sink(groupOut) : {}) }}>
      {(() => {
        const e = settle(t, c(2) + 0.05, 0.55);
        const swap = quintic(t, finalAt, finalAt + 0.55);
        return <>
          {swap < 1 && <div style={{ ...abs(DOC), borderRadius: 28, background: '#fff', boxShadow: S.shadow, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 60 + swap * 700}px)` }}>
            <div style={{ position: 'absolute', left: 32, top: 30, ...textBase(42, 900), color: S.ink }}>访谈稿</div>
            {[0, 1, 2, 3].map((j) => <React.Fragment key={j}>
              <div style={{ position: 'absolute', left: 32, top: 116 + j * 96, ...textBase(26, 900), color: j % 2 ? S.accent : S.muted }}>{j % 2 ? 'A' : 'Q'}</div>
              <TextLines box={{ x: 74, y: 122 + j * 96, w: 290, h: 60 }} widths={[0.95, 0.7]} h={14} gap={18} />
            </React.Fragment>)}
          </div>}
          {swap > 0 && <div style={{ ...abs(DOC), borderRadius: 28, background: S.dark, boxShadow: S.capsuleShadow, transform: `translateY(${(1 - swap) * -700}px)` }}>
            <div style={{ position: 'absolute', left: 32, top: 30, ...textBase(42, 900), color: '#fff' }}>作者终稿</div>
            <div style={{ position: 'absolute', left: 32, top: 92, ...textBase(26, 600), color: '#a3a3ab' }}>本人亲手改过</div>
            <TextLines box={{ x: 32, y: 160, w: 336, h: 300 }} widths={[0.9, 0.75, 0.95, 0.6, 0.85, 0.7, 0.8]} h={16} gap={20} color="#4a4a52" />
          </div>}
          <svg width={140} height={60} style={{ position: 'absolute', left: 560, top: 480, opacity: p(t, c(2) + 0.35, c(2) + 0.6) }}>
            <path d="M8 30 L118 30 M100 14 L120 30 L100 46" stroke={S.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {[0, 1, 2].map((i) => {
            const sAt = finalAt + 0.65 + i * 0.42;
            return <Draft key={i} t={t} i={i} at={c(2) + 0.55 + i * 0.22} lift={i === 2 ? lift : 0} dim={i === 2 ? 0 : lift}
              scan={clamp((t - sAt) / 0.38)} />;
          })}
          <TipPill t={t} at={c(5) + 0.05} cx={DRAFT(2).x + DRAFT(2).w / 2} cy={168} text="最像本人" mark="good" size={46} dark />
        </>;
      })()}
    </div>}

    {/* c6–c7：又啰嗦又长 → 好了不少 */}
    {t >= paperAt - 0.05 && paperOut < 1 && <div style={{ position: 'absolute', inset: 0, ...(paperOut > 0 ? sink(paperOut) : {}) }}>
      {(() => {
        const e = settle(t, paperAt, 0.55);
        const H = mix(640, 330, tidy), B: Box = { x: 460, y: mix(150, 300, tidy), w: 1000, h: H };
        const nLines = 12;
        return <div style={{ ...abs(B), borderRadius: 32, background: '#fff', boxShadow: S.shadow, overflow: 'hidden', opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 70}px)` }}>
          <div style={{ position: 'absolute', left: 44, top: 34, display: 'flex', alignItems: 'center', gap: 16 }}>
            <Img src={staticFile(MODELS.gemini.logo)} style={{ width: 48, height: 48, objectFit: 'contain' }} />
            <span style={{ ...textBase(40, 900), color: tidy > 0.5 ? S.accent : S.muted }}>{tidy > 0.5 ? '现在' : '以前'}</span>
            <span style={{ ...textBase(32, 600), color: S.faint, opacity: 1 - tidy }}>{tidy > 0.5 ? '' : '又啰嗦又长'}</span>
          </div>
          {Array.from({ length: nLines }).map((_, i) => {
            const keep = i < 2;
            const gone = keep ? 0 : clamp(tidy * 1.6 - (nLines - i) * 0.04);
            const y = 120 + i * 40;
            const grow = p(t, paperAt + 0.25 + i * 0.08, paperAt + 0.45 + i * 0.08);   // 一行行越写越长
            return <div key={i} style={{ position: 'absolute', left: 44, top: keep ? mix(y, 150 + i * 70, tidy) : y, height: keep ? mix(16, 30, tidy) : 16, borderRadius: 10,
              width: (keep ? mix(860 - (i % 3) * 120, i ? 620 : 860, tidy) : 860 - ((i * 37) % 5) * 70) * (tidy > 0 ? 1 : grow), background: keep ? (tidy > 0.5 ? S.ink : '#d6d6dc') : '#d6d6dc', opacity: (1 - gone) * (tidy > 0 ? 1 : clamp(grow * 3)), transform: `translateX(${gone * 60}px)` }} />;
          })}
        </div>;
      })()}
    </div>}

    {/* c8–c11：接上达芬奇剪访谈 */}
    {t >= vAt && vOut < 1 && <div style={{ position: 'absolute', inset: 0, ...(vOut > 0 ? sink(vOut) : {}) }}>
      {(() => {
        const e = settle(t, vAt, 0.6);
        const dragAt = c(10) + 0.4, swapAt = c(11);
        const strip: Box = { x: 40, y: V.h - 120, w: V.w - 80, h: 90 };
        // 光标：从窗外移到第 3 块，按下拖动，再去点第 2 块
        const trackX = V.x + strip.x + 280, trackW = strip.w - 280 - 40, by = V.y + strip.y + 45;
        const zx = (f: number) => trackX + trackW * f;
        const curA = quintic(t, dragAt - 0.4, dragAt + 0.2), curB = quintic(t, dragAt + 0.25, dragAt + 0.95), curC = quintic(t, swapAt - 0.45, swapAt + 0.05);
        const cx = mix(mix(mix(1500, zx(0.5), curA), zx(0.67), curB), zx(0.29), curC);
        const cy = mix(mix(980, by, curA), by, curB);
        const press = (t > dragAt + 0.2 && t < dragAt + 0.95) || (t > swapAt && t < swapAt + 0.15) ? 1 : 0;
        return <>
          <div style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 80}px)` }}>
            <div style={{ ...abs(V) }}>
              <MacWindow box={{ x: 0, y: 0, w: V.w, h: V.h }} title="DaVinci Resolve · 访谈剪辑" bar={70}>
                {(() => {
                  const sq = p(t, c(9) + 0.55, c(9) + 1.1);
                  const M: Box = { x: 330, y: 40, w: 660, h: 371 };
                  return <div style={{ ...abs(M), borderRadius: 18, background: '#0f0f11', ...center, flexDirection: 'column', gap: 18 }}>
                    <svg width={90} height={90} viewBox="0 0 24 24"><path d="M8 5 L19 12 L8 19 Z" fill="#fff" opacity={0.85} /></svg>
                    <span style={{ ...textBase(40, 900), color: sq > 0.5 ? S.accentDark : '#fff' }}>{sq > 0.5 ? '粗剪 · 10 分钟' : '访谈原片 · 1 小时 30 分'}</span>
                  </div>;
                })()}
              </MacWindow>
              <EditStrip t={t} box={strip} at={c(8) + 0.4} squeezeAt={c(9) + 0.55} zoomAt={c(10) - 0.15} dragAt={dragAt} swapAt={swapAt} />
            </div>
          </div>
          <Label t={t} at={c(9) + 0.05} x={V.x + 40} y={V.y + 100} text="提示词 1" size={34} dark />
          <Label t={t} at={c(9) + 0.4} x={V.x + 40} y={V.y + 190} text="提示词 2" size={34} dark />
          <Label t={t} at={c(10) + 0.05} x={V.x + V.w - 40} y={V.y + 100} anchor="right" text="人再过一遍" size={38} />
          {t > dragAt - 0.45 && t < swapAt + 0.9 && <Cursor x={cx - 8} y={cy - 6} press={press} />}
          <ClickRing x={zx(0.5)} y={by} t={t} at={dragAt + 0.2} />
          <ClickRing x={zx(0.29)} y={by} t={t} at={swapAt} />
        </>;
      })()}
      <SourceTag t={t} at={vAt} text="YouTube · Theoretically Media（界面为示意）" />
    </div>}

    {/* c12–c13：可以用的三件事 */}
    {t >= c(12) - 0.1 && <div style={{ position: 'absolute', inset: 0, ...(endSink > 0 ? sink(endSink) : {}) }}>
      {tips.map((s, i) => {
        const x0 = 960 - tipTotal / 2 + tips.slice(0, i).reduce((a, x) => a + tipWidth(x, tipSize) + tipGap, 0);
        return <TipPill key={s} t={t} at={c(12) + 0.1 + i * 0.6} cx={x0 + tipWidth(s, tipSize) / 2} cy={430} text={s} mark="good" size={tipSize} />;
      })}
      <VerdictChip t={t} at={c(13) + 0.05} cx={960} cy={640} ch={5} size={50} />
    </div>}

    <Sfx name="woosh" at={0.06} />
    <Sfx name="pop" at={0.55} />
    <Sfx name="whoosh-short" at={1.3} />
    <Sfx name="pop" at={c(1) + 0.05} />
    <Sfx name="slide" at={c(1) + 1.1} volume={0.35} />
    <Sfx name="whoosh-short" at={c(2) + 0.05} />
    <Sfx name="pop" at={c(2) + 0.55} />
    <Sfx name="pop" at={c(2) + 0.77} />
    <Sfx name="pop" at={c(2) + 0.99} />
    <Sfx name="woosh" at={finalAt} />
    <Sfx name="slide" at={finalAt + 0.65} volume={0.35} />
    <Sfx name="ding" at={c(5) + 0.05} keep duration={90} />
    <Sfx name="woosh" at={paperAt} />
    <Sfx name="slide" at={c(7) + 0.05} volume={0.4} />
    <Sfx name="woosh" at={vAt} />
    <Sfx name="pop" at={c(9) + 0.05} />
    <Sfx name="pop" at={c(9) + 0.4} />
    <Sfx name="click" at={c(10) + 0.6} />
    <Sfx name="click" at={c(11)} />
    <Sfx name="pop" at={c(12) + 0.1} />
    <Sfx name="pop" at={c(12) + 0.7} />
    <Sfx name="pop" at={c(12) + 1.3} />
    <Sfx name="pop" at={c(13) + 0.05} />
  </Frame>;
};
