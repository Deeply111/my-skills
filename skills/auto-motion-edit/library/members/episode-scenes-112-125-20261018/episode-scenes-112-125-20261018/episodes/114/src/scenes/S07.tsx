// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S07 方法一：按要做的事去搜（v2 第二轮：Fred“上面就搜索，下面出现也好”——去掉需求胶囊和结果数卡，整体简化）
// 首：S06 第一个胶囊变成的搜索框（670,325,580×150）→ 0.5s 内长成水平居中的大搜索框（图标+文字整组居中）
// → “不要搜 AI 这种大词”：框里打出 AI，框上移到顶部，下方结果窗压上来（7M 条，杂乱不相关）→ 结果整体压暗、AI 被划掉
// → 改写 video cutter（打字）→ 下方换成 video cutter 结果，可读大小直接往下滑
// → 改写 speech to text（打字）→ 下方换成 speech-to-text 结果，直接往下滑
// 末（交给 S08）：搜索框收走，结果窗回到居中并后退到 0.86、rotateX 后仰（0.5s），最后 0.25s 停住。woosh 留给 S08 开头。
import React from 'react';
import { S, clamp, mix, p, q, quintic, textWidth, typed } from '../kit/theme';
import { Box, Brand, Frame, Sfx, between, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { PagePlane, SearchIcon, WIN } from '../components/v2a-kit';
import { SEARCH } from '../components/v2a-handoff';

const ID = 'S07';
const PLACE = '按要做的事去搜';
const AI = { src: 'media/gh-search-ai.png', w: 3840, h: 2160 };
const VC = { src: 'media/v2a-search-vc.jpg', w: 3840, h: 3394 };
const STT = { src: 'media/v2a-search-stt.jpg', w: 3840, h: 3324 };

// 版式：搜索框与结果窗都水平居中（中心 x=960）
const RES: Box = { x: 80, y: 196, w: 1760, h: 860 };            // 结果窗，左右边距 80
const MIDBOX: Box = { x: 960 - 600, y: 400, w: 1200, h: 150 };   // 讲“按要做的事去搜”时：居中大框
const TOPBOX: Box = { x: 960 - 600, y: 46, w: 1200, h: 120 };    // 出结果后：顶部居中
// 结果列正好铺满结果窗宽：字约 19–20px，左右不切
const COL_L = 540, COL_R = 2960;   // 长图结果卡实测 x 562–2935，留 20px 余量
const Z = (RES.w / (COL_R - COL_L)) / (RES.w / 3840), FX = (COL_L + COL_R) / 2;
const FY0 = 150 + (RES.h / 2) / (RES.w / (COL_R - COL_L));        // 从结果数那一行开始（导航栏在窗外）

export const S07: React.FC = () => {
  const t = useT();
  const end = segSec(ID);
  const aiAt = cue(ID, 1), vcAt = cue(ID, 3), sttAt = cue(ID, 5);
  const upAt = aiAt + 0.45;                 // 打完 AI，框上移、结果窗压上来
  const badAt = aiAt + 1.45;                // 结果压暗、AI 划掉
  const recedeAt = end - 0.75;

  // —— 搜索框几何 ——
  const grow = q(t, 0.02, 0.5);
  const up = q(t, upAt, upAt + 0.5);
  let box = between(SEARCH, MIDBOX, grow);
  if (up > 0) box = between(MIDBOX, TOPBOX, up);
  const boxOut = 1 - q(t, recedeAt - 0.2, recedeAt + 0.1);
  const zH = box.h / 150;                   // 内容按框高等比

  // —— 框里的字 ——
  let text = PLACE, color: string = S.faint, weight = 500;
  if (t >= aiAt) { text = typed('AI', t, aiAt + 0.05, aiAt + 0.3); color = S.ink; weight = 600; }
  if (t >= vcAt) { text = typed('video cutter', t, vcAt + 0.05, vcAt + 0.75); color = S.ink; weight = 600; }
  if (t >= sttAt) { text = typed('speech to text', t, sttAt + 0.05, sttAt + 0.85); color = S.ink; weight = 600; }
  const full = t >= sttAt ? 'speech to text' : t >= vcAt ? 'video cutter' : t >= aiAt ? 'AI' : PLACE;
  const FS = mix(54, 60, grow);             // 首帧 54（接 S06 占位字），长大后 60
  const iconS = 64, gap = 26;
  const groupW = iconS + gap + textWidth(full, FS);
  // 首帧：图标在左（54px 处），字在约 144；长大后图标+字整组在框内居中
  const groupLeft = up > 0 ? (box.w - groupW * zH) / 2 : mix(SEARCH.h * 0.36, (box.w - groupW) / 2, grow);
  const strike = p(t, badAt, badAt + 0.3) * (t < vcAt ? 1 : 0);
  const caret = t >= aiAt && Math.floor(t * 2.4) % 2 === 0;

  // —— 结果窗 ——
  const rise = q(t, upAt, upAt + 0.5);
  const dimAI = q(t, badAt, badAt + 0.35);
  const vcIn = q(t, vcAt + 0.8, vcAt + 1.1), sttIn = q(t, sttAt + 0.9, sttAt + 1.2);
  const fyVC = mix(FY0, 1500, quintic(t, vcAt + 1.5, vcAt + 2.2));
  const fySTT = mix(FY0, 1450, quintic(t, sttAt + 1.4, sttAt + 1.95));
  const rec = q(t, recedeAt, recedeAt + 0.5);
  const winBox = between(RES, WIN, rec);
  const winY = mix(1120, winBox.y, rise);
  const cam = (fy: number) => ({ fx: FX, fy, z: Z * (RES.w / winBox.w) });
  const recS = mix(1, 0.86, rec), recTilt = mix(0, 9, rec);

  const textStyle = { ...textBase(FS * zH, weight), color };

  // —— 结果数胶囊：每次换词、新结果压上来时弹一下 ——
  const COUNTS = [{ at: upAt + 0.45, n: '约 700 万' }, { at: vcAt + 0.95, n: '983' }, { at: sttAt + 1.05, n: '约 9.4 万' }];
  const count = [...COUNTS].reverse().find((c) => t >= c.at) ?? COUNTS[0];
  const countPop = q(t, count.at, count.at + 0.25);
  const countOn = t >= COUNTS[0].at ? clamp((t - COUNTS[0].at) / 0.12) * (1 - q(t, recedeAt - 0.2, recedeAt + 0.05)) : 0;

  return <Frame brand={false}>
    {/* 结果窗：后退时回到主窗几何居中 */}
    <div style={{ position: 'absolute', inset: 0, perspective: 1300, perspectiveOrigin: '960px 540px' }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 540px', transform: `rotateX(${recTilt}deg) scale(${recS})` }}>
        {rise > 0.001 && <div style={{ position: 'absolute', left: winBox.x, top: winY, width: winBox.w, height: winBox.h, borderRadius: 24, overflow: 'hidden', background: '#fff',
          boxShadow: `0 ${mix(16, 30, rec)}px ${mix(25, 60, rec)}px 0 rgba(0,0,0,${mix(0.1333, 0.26, rec)})` }}>
          <PagePlane src={AI.src} srcW={AI.w} srcH={AI.h} cam={cam(FY0)} vw={winBox.w} vh={winBox.h} />
          <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: 0.58 * dimAI * (1 - vcIn) }} />
          {vcIn > 0 && <div style={{ position: 'absolute', inset: 0, clipPath: `inset(${100 * (1 - vcIn)}% 0 0 0)` }}>
            <PagePlane src={VC.src} srcW={VC.w} srcH={VC.h} cam={cam(fyVC)} vw={winBox.w} vh={winBox.h} />
          </div>}
          {sttIn > 0 && <div style={{ position: 'absolute', inset: 0, clipPath: `inset(${100 * (1 - sttIn)}% 0 0 0)` }}>
            <PagePlane src={STT.src} srcW={STT.w} srcH={STT.h} cam={cam(fySTT)} vw={winBox.w} vh={winBox.h} />
          </div>}
          {/* 结果数（Fred：AI 几百万个 → video cutter 900 多个 → speech to text 多少个）：截图里的真实数字，黑色大胶囊压在结果数那一行 */}
          {countOn > 0 && <div style={{ position: 'absolute', left: 0, top: 0, width: 640, height: 44, background: '#fff', opacity: countOn }} />}
          {countOn > 0 && <div style={{ position: 'absolute', left: 24, top: 18, height: 104, padding: '0 40px', borderRadius: 52, background: S.ink, color: '#fff',
            display: 'flex', alignItems: 'center', gap: 18, boxShadow: '0 12px 30px rgba(0,0,0,0.22)', opacity: countOn,
            transform: `scale(${mix(0.85, 1, countPop)})`, transformOrigin: 'left center' }}>
            <span style={{ ...textBase(60, 900), color: '#fff' }}>{count.n}</span>
            <span style={{ ...textBase(40, 700), color: 'rgba(255,255,255,0.78)' }}>个结果</span>
          </div>}
        </div>}
      </div>
    </div>

    {/* 搜索框：白底、同一圆角、软阴影；图标 + 文字整组居中 */}
    {boxOut > 0 && <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 30 * zH, background: '#fff', boxShadow: S.shadow, opacity: boxOut, zIndex: 20, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: groupLeft, top: 0, bottom: 0, display: 'flex', alignItems: 'center', gap: gap * zH }}>
        <div style={{ display: 'flex' }}><SearchIcon size={iconS * zH} /></div>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <span style={textStyle}>{text}</span>
          {caret && <span style={{ display: 'inline-block', width: 4, height: FS * zH, marginLeft: 4, background: S.ink }} />}
          {strike > 0 && <div style={{ position: 'absolute', left: -6, top: '50%', height: 7 * zH, borderRadius: 4, background: S.ink, width: (textWidth('AI', 60) + 12) * zH * strike }} />}
        </div>
      </div>
    </div>}

    {/* 角标：搜索框单独居中时是解释画面；结果窗压上来后网页为主，不加 */}
    {rise < 0.99 && <div style={{ opacity: 1 - rise }}><Brand /></div>}

    <Sfx name="typing" at={aiAt + 0.05} volume={0.4} duration={16} />
    <Sfx name="woosh" at={upAt} volume={0.4} />
    <Sfx name="slide" at={badAt} volume={0.35} />
    <Sfx name="typing" at={vcAt + 0.05} volume={0.4} duration={43} />
    <Sfx name="whoosh-short" at={vcAt + 0.8} volume={0.35} />
    <Sfx name="typing" at={sttAt + 0.05} volume={0.4} duration={49} />
    <Sfx name="whoosh-short" at={sttAt + 0.9} volume={0.35} />
    <Sfx name="pop" at={upAt + 0.45} volume={0.4} />
    <Sfx name="pop" at={vcAt + 0.95} volume={0.4} />
    <Sfx name="pop" at={sttAt + 1.05} volume={0.4} />
  </Frame>;
};
