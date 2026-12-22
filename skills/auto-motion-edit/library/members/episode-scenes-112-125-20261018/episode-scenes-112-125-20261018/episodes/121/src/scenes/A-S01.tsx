// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S01 开头（产品君式快报开场，17.5s）—— v3（Fred 10-14：贴纸重做、快切更密、结果卡重排；议会镜头改回真实发言画面）
// 动作来源：0 帧全屏实拍 = 108 大播放组件铺满（角标关）+ T09n 跳切（c0–c4 每 0.5–0.9s 一切，本周高光多素材）；
// 左上台标 = ep.tsx ToolHeader 外形（黑胶囊 + 白圆闪电位，缩小版）；中央大字黑胶囊 = T01f 黑胶囊砸下（slam，无过冲）并换字；
// c2 = FrostFocus 黑毛玻璃 + 一句胶囊（全片 2 处之一）；c3–4 = 全屏实拍 + Label；
// c5–6 = 108 大播放组件铺满：议员本人发言实拍（静音，Fred 10-14 特许，推近裁掉烧录字幕）+ 顶部黑胶囊 + 底部说明小字；
// c7 = 发言画面整屏收成第三张卡（冻结 39.0s）（对象连续）+ 三张等大结果卡一排居中 + 黑胶囊卡名 + T01f 日期章砸下。
// 交接：末态 = 三张结果卡一排 + 日期章（直切 INSERT）。
import React from 'react';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { FrostFocus, Label, viewAt } from '../components/ep';
import { SourceTag } from '../components/g4';
import { moveBox, slam, wd } from '../components/chap';
import { FULL, Seg, srcOn, zv } from './A-common';

const CW = 540, CH = 304, CGAP = 40;
const CARD = (i: number): Box => ({ x: 960 - (3 * CW + 2 * CGAP) / 2 + i * (CW + CGAP), y: 400, w: CW, h: CH });
const CAPS = ['接住飞来的箱子', '自己拧螺母', '失声议员重新开口'];
// 议员发言镜头（Fred 10-14 特许：只限这位议员说话的镜头）：el-parl 37.85s 起；烧录英文字幕在源 y≈820–880，取景下沿 810 把它裁到画外
const SP_FROM = 37.85, SP_CARD = 39.0, SPX = 860, SPY = 410, SPZ = 1.35;

/** 左上节目台标：黑胶囊 + 白圆闪电 + “一周 AI 大事”（ToolHeader 外形缩小版） */
function WeekBadge({ t, at, out }: { t: number; at: number; out: number }) {
  const e = settle(t, at, 0.5), o = q(t, out, out + 0.3);
  if (t < at || o >= 1) return null;
  const H = 66, D = 46, size = 30, txt = '一周 AI 大事';
  const w = 10 + D + 14 + textWidth(txt, size) * 1.03 + 26;
  return <div style={{ position: 'absolute', left: 70, top: 46, width: w, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow,
    display: 'flex', alignItems: 'center', paddingLeft: 10, gap: 14, transformOrigin: '0 50%',
    transform: `translateY(${-o * 30}px) scale(${mix(0.7, 1, clamp(e))})`, opacity: clamp(e * 3) * (1 - o), zIndex: 96 }}>
    <div style={{ width: D, height: D, borderRadius: D / 2, background: '#fff', ...center, flex: 'none' }}>
      <svg width={26} height={26} viewBox="0 0 24 24"><path d="M13.5 2 L5 13.4 H11 L10 22 L19 10.2 H13 Z" fill={S.accent} /></svg>
    </div>
    <span style={{ ...textBase(size, 900), color: '#fff' }}>一周 <span style={{ color: S.accentDark }}>AI</span> 大事</span>
  </div>;
}

/** 中央大字黑胶囊（砸下 / 快速收走） */
function TopPill({ t, at, out, text, keyWord, size = 92, cy = 250 }: { t: number; at: number; out: number; text: string; keyWord: string; size?: number; cy?: number }) {
  if (t < at || t > out + 0.16) return null;
  const sl = slam(t, at, 0.28, 1.5), o = q(t, out, out + 0.15);
  const H = size * 1.85, w = textWidth(text, size) + H * 0.9;
  const ki = text.indexOf(keyWord);
  return <div style={{ position: 'absolute', left: 960 - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow,
    ...center, transform: `scale(${sl.s * mix(1, 0.8, o)})`, opacity: sl.o * (1 - o), zIndex: 70 }}>
    <span style={{ ...textBase(size, 400, S.display), color: '#fff', lineHeight: 1 }}>
      {text.slice(0, ki)}<span style={{ color: S.accentDark }}>{keyWord}</span>{text.slice(ki + keyWord.length)}
    </span>
  </div>;
}

// c0–c4 快切表（素材区间都已看过联系表：无人脸）
type Shot = { src: string; from: number; view?: { fx: number; fy: number; s: number } };
const R5 = { fx: 640, fy: 590, s: 1.6 };

export const S01: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S01', n);
  const END = segSec('S01');
  const C1 = c(1), C2 = c(2), C3 = c(3), C4 = c(4), C5 = c(5), C6 = c(6), C7 = c(7);
  const SH = C7 - 0.08;                        // 发言画面开始收成卡
  const STAMP = wd('S01', 7, '这周');

  const cuts: (Shot & { at: number; tag: string })[] = [
    { at: 0, src: 'media/clips/reflex-5m.mp4', from: 1.25, view: R5, tag: 'Reflex 论文演示' },
    { at: 0.9, src: 'media/clips/g4-cornhole.mp4', from: 84.0, tag: 'Google DeepMind' },
    { at: 1.5, src: 'media/clips/pi-loader.mp4', from: 5.0, tag: 'Physical Intelligence' },
    { at: 2.1, src: 'media/clips/comfy-vfx.mp4', from: 24.0, tag: 'NVIDIA' },
    { at: C1, src: 'media/clips/sgs-nut.mp4', from: 9, view: { fx: 1200, fy: 540, s: 1.35 }, tag: 'SGS 论文演示' },
    { at: C1 + 0.62, src: 'media/clips/g4-spot.mp4', from: 9.0, tag: 'Google DeepMind' },
    { at: C1 + 1.24, src: 'media/clips/pi-weave.mp4', from: 40.0, tag: 'Physical Intelligence' },
    { at: C2, src: 'media/clips/comfy-vfx.mp4', from: 18.4, tag: 'NVIDIA' },
    { at: C2 + 0.68, src: 'media/clips/pi-almond.mp4', from: 18, tag: 'Physical Intelligence' },
    { at: C2 + 1.36, src: 'media/clips/g4-spot.mp4', from: 57.0, tag: 'Google DeepMind' },
    { at: C3, src: 'media/clips/reflex-carry.mp4', from: 1.3, tag: 'Reflex 论文演示' },
    { at: C3 + 1.15, src: 'media/clips/reflex-teaser.mp4', from: 6.3, tag: 'Reflex 论文演示' },
    { at: C3 + 1.95, src: 'media/clips/reflex-5m.mp4', from: 2.0, view: { fx: 650, fy: 640, s: 2.0 }, tag: 'Reflex 论文演示' },
    { at: C4, src: 'media/clips/sgs-nut.mp4', from: 12, view: { fx: 1100, fy: 560, s: 1.2 }, tag: 'SGS 论文演示' },
    { at: C4 + 0.85, src: 'media/clips/sgs-gear.mp4', from: 3.2, view: { fx: 1000, fy: 500, s: 1.25 }, tag: 'SGS 论文演示' },
  ];
  const carryView = viewAt(t, { fx: 1150, fy: 560, s: 1.5 }, []);

  // 议员发言镜头（c5–c6 全屏，c7 收成第三张卡）
  const shrink = quintic(t, SH, SH + 0.55);
  const spBox = moveBox(FULL, CARD(2), shrink);
  const SP_RATE = Math.min(1, (42.4 - SP_FROM) / (SH - C5));
  const capE = p(t, C5 + 0.1, C5 + 0.45) * (1 - q(t, SH - 0.15, SH + 0.1));
  const subE = p(t, C6 + 0.2, C6 + 0.55) * (1 - q(t, SH - 0.15, SH + 0.1));

  return <Frame brand={false}>
    {/* c0–c4：全屏快切 */}
    {cuts.map((k, i) => <Seg key={i} src={k.src} at={k.at} until={i + 1 < cuts.length ? cuts[i + 1].at : C5} from={k.from} box={FULL} radius={0} shadow="none"
      view={k.src.includes('reflex-carry') ? carryView : k.view} />)}

    {/* c5–c6：议员本人发言（静音），c7 收成第三张卡 */}
    <Seg src="media/clips/el-parl.mp4" at={C5} until={SH} from={SP_FROM} rate={SP_RATE} box={FULL} radius={0} shadow="none" view={zv(FULL, SPX, SPY, SPZ)} />
    {t >= SH && <div style={{ position: 'absolute', inset: 0, zIndex: 3 }}>
      <Seg src="media/clips/el-parl.mp4" at={SH} until={END + 1} from={SP_CARD} freeze box={spBox} view={zv(spBox, SPX, SPY, SPZ)} radius={mix(0, 24, shrink)} />
    </div>}
    {capE > 0 && (() => {
      const size = 64, H = 118, w = textWidth('失声议员 重新开口', size) + H * 0.9;
      return <div style={{ position: 'absolute', left: 960 - w / 2, top: 64, width: w, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center,
        opacity: capE, transform: `translateY(${(1 - capE) * -20}px)`, zIndex: 60 }}>
        <span style={{ ...textBase(size, 400, S.display), color: '#fff', lineHeight: 1 }}>失声议员 <span style={{ color: S.accentDark }}>重新开口</span></span>
      </div>;
    })()}
    {subE > 0 && <div style={{ position: 'absolute', left: 120, top: 806, height: 68, padding: '0 28px', borderRadius: 34, background: 'rgba(255,255,255,0.92)', boxShadow: '0 10px 22px #0003',
      ...center, opacity: subE, transform: `translateY(${(1 - subE) * 14}px)`, zIndex: 60 }}>
      <span style={{ ...textBase(34, 600), color: S.ink }}>用 AI 重建的自己的声音 · 英国上议院</span>
    </div>}

    {/* c7：白底三张结果卡 */}
    {t >= SH && <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: clamp(shrink * 4), zIndex: 1 }} />}
    {t >= SH && [0, 1].map((i) => {
      const e = settle(t, SH + 0.12 + i * 0.1, 0.55);
      const b = CARD(i);
      return <div key={i} style={{ position: 'absolute', inset: 0, zIndex: 2, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 90}px)` }}>
        {i === 0
          ? <Seg src="media/clips/reflex-5m.mp4" at={SH} until={END + 1} from={2.6} freeze box={b} view={zv(b, 650, 680, 2.6)} />
          : <Seg src="media/clips/sgs-nut.mp4" at={SH} until={END + 1} from={12} freeze box={b} view={zv(b, 1180, 600, 1.7)} />}
      </div>;
    })}
    {t >= SH && CAPS.map((s, i) => {
      const e = p(t, SH + 0.35 + i * 0.08, SH + 0.7 + i * 0.08), b = CARD(i);
      const size = 34, H = 66, w = textWidth(s, size) * 1.03 + H * 0.9;
      return <div key={i} style={{ position: 'absolute', left: b.x + b.w / 2 - w / 2, top: b.y + b.h + 24, width: w, height: H, borderRadius: H / 2, background: S.dark,
        boxShadow: S.capsuleShadow, ...center, zIndex: 4, opacity: e, transform: `translateY(${(1 - e) * 14}px)` }}>
        <span style={{ ...textBase(size, 900), color: '#fff' }}>{s}</span>
      </div>;
    })}
    {t >= STAMP && (() => {
      const sl = slam(t, STAMP, 0.26, 1.7);
      const size = 96, H = 170, w = textWidth('10.8 – 10.14', size) * 1.03 + H * 0.9;
      return <div style={{ position: 'absolute', left: 960 - w / 2, top: 262 - H / 2, width: w, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow,
        ...center, transform: `rotate(-3deg) scale(${sl.s})`, opacity: sl.o, zIndex: 6 }}>
        <span style={{ ...textBase(size, 900), color: '#fff', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>10.8 <span style={{ color: S.accentDark }}>–</span> 10.14</span>
      </div>;
    })()}

    {/* 台标 + 大字胶囊 */}
    <WeekBadge t={t} at={0.04} out={C7 - 0.1} />
    <TopPill t={t} at={0.14} out={C1 - 0.12} text="几分钟看完本周 AI 大事" keyWord="AI 大事" />
    <TopPill t={t} at={C1 + 0.02} out={C2 - 0.08} text="这周最大的感受" keyWord="感受" size={104} />
    <FrostFocus t={t} at={C2} out={C3 - 0.28} text="AI 开始自己动手了" keyWord="自己动手" size={104} />

    {/* c3–c4 标签 */}
    <Label t={t} at={C3 + 0.25} out={C4 - 0.15} x={120} y={770} text="接住飞来的箱子" size={56} />
    <Label t={t} at={C4 + 0.12} out={C5 - 0.1} x={120} y={770} text="自己拧螺母、装齿轮" size={56} />

    {/* 来源（跳切时跟着换） */}
    {cuts.map((k, i) => srcOn(t, k.at, i + 1 < cuts.length ? cuts[i + 1].at : C5) && <SourceTag key={i} t={t} at={-1} text={k.tag} />)}
    {srcOn(t, C5, SH + 0.2) && <SourceTag t={t} at={-1} text="ElevenLabs / UK Parliament" />}

    {t >= SH + 0.3 && <Brand />}

    <Sfx name="woosh" at={0.02} volume={0.45} />
    <Sfx name="pop" at={0.14} volume={0.5} />
    {cuts.map((k, i) => i > 0 && i % 2 === 1 && k.at !== C1 && k.at !== C3 && k.at !== C4 ? <Sfx key={`w${i}`} name="whoosh-short" at={k.at} volume={0.25} /> : null)}
    <Sfx name="whoosh-short" at={C1} volume={0.35} />
    <Sfx name="slide" at={C2} volume={0.4} />
    <Sfx name="whoosh-short" at={C3} volume={0.35} />
    <Sfx name="whoosh-short" at={C4} volume={0.3} />
    <Sfx name="woosh" at={C5} volume={0.4} />
    <Sfx name="pop" at={C6 + 0.2} volume={0.35} />
    <Sfx name="woosh" at={SH} volume={0.45} />
    <Sfx name="pop" at={STAMP} volume={0.55} />
  </Frame>;
};
