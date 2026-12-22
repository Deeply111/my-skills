// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// A 组：S01 开头（29.7s，14 句）—— 全片最重要的一段
// 动作来源：
//  c0      = 108 大播放组件铺满（角标关）+ 121 A-S01 中央大字黑胶囊砸下（slam，无过冲）；musk-flight 近景倒飞喷气，第 0 帧就是真实画面
//  c1–c3   = T09n 跳切（近景 → 远景）+ CAM01 相机关键帧（quintic 0.5–0.6s 到位：先盯车 → 拉开露出车队 → 翻身推近 → 拉回看落地）
//            + 细线托架标出车队（毛刷式从中间展开，下方画布大字，不用小胶囊）
//  c4–c7   = 全屏画面收成竖屏信息流卡（对象连续：同一画面缩进卡里）+ 卡内上滑换片（T09n 跳切做成信息流上滑）
//            + 关键句大黑胶囊“又是 AI 做的吧？”+ 卡片让位后画布大数字计数（T14 数字落定，逐条跳到 10）
//  c8      = “AI 做的吧”划掉（PriceCard 划线写法）→ 信息流卡撑满全屏（对象连续）→ FrostLayer 黑毛玻璃（全片第 1 处“毛玻璃 + 一句胶囊”）
//            + 查证小卡（ImgCard 外形，卡内播 kn-ramp 直播画面）+ 白胶囊“居然是真的！”砸下（ding keep）
//  c9–c11  = 查证小卡里的直播画面放大成全屏（对象连续）→ 马斯克台上 1.1s → 观众席推近 + 画布大字 → 引语白卡（英文原话 + 中文）
//  c12–c13 = 全屏飞行画面 + 问题胶囊砸下 → 画布大字公式“F = ma”接替
//  末 0.62s = 交接表 S01→S02：全屏画面收成 OPEN_CARD 黑卡（#000、圆角 36、无字），卡内 0.3s 压黑，最后 ≥0.2s 停住
// 交接：首 = 无（片头）；末 = 白底 + OPEN_CARD 黑卡，角标关（与 B-S02 首帧一致）。
import React, { CSSProperties } from 'react';
import { Freeze, Sequence, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { Check, FrostLayer, viewAt, type View } from '../components/episode-kit/ep';
import { ClipWindow, SourceTag } from '../components/episode-kit/g4';
import { RED, moveBox, slam, wd } from '../components/episode-kit/chap';
import { OPEN_CARD, OPEN_CARD_RADIUS } from '../components/handoff';

const FULL: Box = { x: 0, y: 0, w: 1920, h: 1080 };
/** 竖屏信息流卡（9:16） */
const PHONE_W = 506, PHONE_H = 900, PHONE_Y = 14;
/** 查证小卡里的视频框 */
const CHK: Box = { x: 960 - 380, y: 106, w: 760, h: 428 };
const CLIP = (n: string) => `media/clips/${n}.mp4`;
/** musk-flight 1.15–2.15s 车在源画面里的位置（每 0.1s） */
const TRACK: [number, number][] = [[1440, 460], [1280, 420], [1160, 400], [1040, 380], [900, 360], [760, 340], [620, 340], [480, 360], [340, 360], [240, 340], [140, 380]];
const SHADOW_TXT = '0 4px 18px rgba(0,0,0,0.75), 0 1px 3px rgba(0,0,0,0.6)';

/** 按框“铺满”倍数再推近 z 倍取景（fx, fy 为源像素中心） */
const zv = (box: Box, fx: number, fy: number, z = 1): View => ({ fx, fy, s: Math.max(box.w / 1920, box.h / 1080) * z });

/** 一段片段（108 大播放外壳 + T09n 跳切）：场景秒 at→until 播 src 的 from 秒起；box / view 每帧可变 */
function Seg({ src, at, until, from, rate = 1, box, view, freeze = false, radius = 0, shadow = 'none', style, children }: {
  src: string; at: number; until: number; from: number; rate?: number; box: Box; view?: View; freeze?: boolean; radius?: number; shadow?: string;
  style?: CSSProperties; children?: React.ReactNode;
}) {
  const { fps } = useVideoConfig();
  const a = Math.round(at * fps), d = Math.max(1, Math.round(until * fps) - a);
  const w = <ClipWindow src={src} box={box} from={from} rate={rate} view={view} radius={radius} shadow={shadow} style={style}>{children}</ClipWindow>;
  return <Sequence from={a} durationInFrames={d} layout="none">{freeze ? <Freeze frame={0}>{w}</Freeze> : w}</Sequence>;
}

/** 关键句大胶囊砸下（121 A-S01 TopPill 写法，slam 无过冲）；dark=黑底白字，否则白底黑字；strikeWord = 划掉的词 */
function SlamPill({ t, at, out = 1e9, cx = 960, cy, text, keyWord, size = 100, dark = true, strikeWord, strikeAt = 1e9, z = 70 }: {
  t: number; at: number; out?: number; cx?: number; cy: number; text: string; keyWord?: string; size?: number; dark?: boolean;
  strikeWord?: string; strikeAt?: number; z?: number;
}) {
  if (t < at || t > out + 0.2) return null;
  const sl = slam(t, at, 0.28, 1.5), o = q(t, out, out + 0.18);
  const H = size * 1.85, tw = textWidth(text, size), w = tw + H * 0.9;
  const ki = keyWord ? text.indexOf(keyWord) : -1;
  const fg = dark ? '#fff' : S.ink, acc = dark ? S.accentDark : S.accent;
  const si = strikeWord ? text.indexOf(strikeWord) : -1;
  const sk = p(t, strikeAt, strikeAt + 0.3);
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - H / 2, width: w, height: H, borderRadius: H / 2, background: dark ? S.dark : '#fff',
    boxShadow: S.capsuleShadow, ...center, transform: `scale(${sl.s * mix(1, 0.82, o)})`, opacity: sl.o * (1 - o), zIndex: z }}>
    <span style={{ ...textBase(size, 400, S.display), color: fg, lineHeight: 1, position: 'relative' }}>
      {ki >= 0 ? <>{text.slice(0, ki)}<span style={{ color: acc }}>{keyWord}</span>{text.slice(ki + keyWord!.length)}</> : text}
      {si >= 0 && sk > 0 && <span style={{ position: 'absolute', left: textWidth(text.slice(0, si), size) - 10, top: '50%', marginTop: -6, height: 12, borderRadius: 6,
        width: (textWidth(strikeWord!, size) + 20) * sk, background: dark ? '#ffffff' : S.ink }} />}
    </span>
  </div>;
}

/** 画布大字（压在真实画面上：白字 + 柔和投影，无底板）；从下 24px 落定 */
function BigText({ t, at, out = 1e9, cx = 960, top, size, weight = 900, children, z = 60 }: {
  t: number; at: number; out?: number; cx?: number; top: number; size: number; weight?: number; children: React.ReactNode; z?: number;
}) {
  const e = settle(t, at, 0.5), o = q(t, out, out + 0.2);
  if (t < at || o >= 1) return null;
  return <div style={{ position: 'absolute', left: cx - 900, width: 1800, top, textAlign: 'center', zIndex: z, opacity: clamp(e * 3) * (1 - o),
    transform: `translateY(${(1 - clamp(e)) * 24}px)` }}>
    <span style={{ ...textBase(size, weight), color: '#fff', textShadow: SHADOW_TXT }}>{children}</span>
  </div>;
}

/** 细线托架：从中点向两边刷开 + 下方画布大字（标出画面里的对象） */
function Bracket({ t, at, out, x1, x2, y, text }: { t: number; at: number; out: number; x1: number; x2: number; y: number; text: string }) {
  const e = p(t, at, at + 0.4), o = q(t, out, out + 0.2);
  if (e <= 0 || o >= 1) return null;
  const cx = (x1 + x2) / 2, half = (x2 - x1) / 2 * e;
  const line: CSSProperties = { position: 'absolute', background: '#fff', boxShadow: '0 2px 8px #000a', borderRadius: 3 };
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - o, zIndex: 55 }}>
    <div style={{ ...line, left: cx - half, top: y, width: half * 2, height: 5 }} />
    <div style={{ ...line, left: cx - half, top: y - 24, width: 5, height: 29, opacity: e }} />
    <div style={{ ...line, left: cx + half - 5, top: y - 24, width: 5, height: 29, opacity: e }} />
    <BigText t={t} at={at + 0.12} cx={cx} top={y + 18} size={64}>{text}</BigText>
  </div>;
}

/** 信息流里的一条：src、起播秒、竖屏取景中心 fx、来源 */
type Item = { at: number; src: string; from: number; fx: number; fy?: number; tag: string; pan?: { at: number; fx: number } };

export const S01: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S01', n);
  const END = segSec('S01');

  // ---- 卡点 ----
  const C1 = c(1), C2 = c(2), C4 = c(4), C5 = c(5), C6 = c(6), C7 = c(7), C8 = c(8), C9 = c(9), C10 = c(10), C11 = c(11), C12 = c(12), C13 = c(13);
  const TESLA = wd('S01', 2, '特斯拉');
  const FLIP = wd('S01', 3, '翻') - 0.3, LAND = wd('S01', 3, '落地') - 0.55;
  const EXP = wd('S01', 8, '一查') + 0.05;            // 信息流卡撑满
  const FROST = EXP + 0.42;                              // 毛玻璃 + 查证小卡
  const JUST = wd('S01', 8, '居然');                     // “居然是真的！”
  const MUSK = C9 + 0.5;                                 // 马斯克台上（≤1.2s）
  const WHY = wd('S01', 12, '凭什么') - 0.25;
  const FMA = wd('S01', 13, '初中物理');
  const COL = END - 0.62;                                // 收成 OPEN_CARD

  // ---- 开头近景跟拍（源像素轨迹按 0.1s 抽帧量出；src 2.2s 片内硬切） ----
  const OPEN_FROM = 1.15, OPEN_CUT = 2.2 - OPEN_FROM;
  const openView: View = (() => {
    if (t >= OPEN_CUT) return { fx: 900, fy: 340, s: 1.6 };
    const s = mix(1.55, 1.75, p(t, 0, 0.45));
    const k = clamp(t / 0.1, 0, TRACK.length - 1), i = Math.min(TRACK.length - 2, Math.floor(k)), f = k - i;
    const cx = mix(TRACK[i][0], TRACK[i + 1][0], f), cy = mix(TRACK[i][1], TRACK[i + 1][1], f);
    const lo = 960 / s, hi = 1920 - 960 / s, vlo = 540 / s, vhi = 1080 - 540 / s;
    return { fx: clamp(mix(960, cx, 0.85), lo, hi), fy: clamp(cy + mix(60, 0, clamp(t / 0.5)), vlo, vhi), s };
  })();

  // ---- 远景相机（源像素取景，CAM01：0.5–0.6s 到位） ----
  const WFROM = 5.45;                                     // 远景从 musk-flight 5.45s 起（车刚从烟里冒出），1x 播放
  const cam = viewAt(t, { fx: 1410, fy: 600, s: 1.9 }, [
    { t: C2 - 0.05, to: { fx: 960, fy: 600, s: 1.4 } },
    { t: FLIP, to: { fx: 600, fy: 420, s: 2.1 }, dur: 0.5 },
    { t: LAND, to: { fx: 700, fy: 560, s: 1.45 }, dur: 0.6 },
  ]);

  // ---- 信息流卡：缩小 → 上滑换片 →（c7 让位给计数大字）→ 撑满 ----
  const shrink = quintic(t, C4, C4 + 0.6);
  const aside = quintic(t, C7 - 0.05, C7 + 0.55) * (1 - quintic(t, EXP - 0.3, EXP + 0.1));
  const phoneCx = mix(960, 680, aside);   // c7 起与右侧计数大字并排，整组（427–1493）居中
  const PHONE: Box = { x: phoneCx - PHONE_W / 2, y: PHONE_Y, w: PHONE_W, h: PHONE_H };
  const grow = quintic(t, EXP, EXP + 0.5);
  const fbox = moveBox(moveBox(FULL, PHONE, shrink), FULL, grow);
  const frad = mix(mix(0, 44, shrink), 0, grow);
  const SW = 0.3;  // 上滑时长
  const feed: Item[] = [
    { at: C4 + 0.75, src: 'kn-flight2', from: 42.6, fx: 1000, tag: 'Tesla 发布会直播', pan: { at: C5 + 0.4, fx: 700 } },
    { at: C6, src: 'tesla-ramp', from: 5.0, fx: 990, tag: 'Tesla 官方' },
    { at: C7, src: 'musk-flight', from: 8.2, fx: 860, tag: '马斯克 X' },
    { at: C7 + 0.45, src: 'kn-flight2', from: 27.7, fx: 980, tag: 'Tesla 发布会直播' },
    { at: C7 + 0.9, src: 'kn-ramp', from: 145.4, fx: 960, tag: 'Tesla 发布会直播' },
    { at: C7 + 1.35, src: 'kn-ramp', from: 140.9, fx: 1000, tag: 'Tesla 发布会直播' },
  ];
  const FEED_END = MUSK;
  const slide = (i: number) => { // i = feed 下标；-1 = 远景
    const nx = i + 1 < feed.length ? feed[i + 1].at : 1e9;
    const inK = i < 0 ? 1 : quintic(t, feed[i].at, feed[i].at + SW), outK = quintic(t, nx, nx + SW);
    return ((1 - inK) - outK) * fbox.h;
  };
  // 计数：刷到第几条（c7 起每次上滑 +2，落到 10）
  const count = t < feed[1].at ? 1 : t < feed[2].at ? 2 : 2 + 2 * feed.slice(2).filter((f) => t >= f.at + 0.12).length;

  // 远景在卡里的取景：缩小时从相机视角过渡到竖屏裁切
  const inner: Box = { x: 0, y: 0, w: fbox.w, h: fbox.h };
  const ph0 = zv(inner, 1000, 560, 1.15);
  const wideView: View = shrink <= 0 ? cam : { fx: mix(cam.fx, ph0.fx, shrink), fy: mix(cam.fy, ph0.fy, shrink), s: mix(cam.s, ph0.s, shrink) };
  const feedView = (f: Item): View => { const v = zv(inner, f.pan ? mix(f.fx, f.pan.fx, quintic(t, f.pan.at, f.pan.at + 0.6)) : f.fx, f.fy ?? 540); return { ...v, fx: mix(v.fx, 960, grow), fy: mix(v.fy, 540, grow) }; };

  // ---- 查证小卡：在毛玻璃上入场，c9 放大成全屏 ----
  const ck = settle(t, FROST + 0.05, 0.6);
  const cg = quintic(t, C9, C9 + 0.5);
  const cbox = moveBox(CHK, FULL, cg);
  const cardFrameO = 1 - q(t, C9, C9 + 0.22);

  // ---- 收尾：全屏 → OPEN_CARD ----
  const col = quintic(t, COL, COL + 0.42);
  const ebox = moveBox(FULL, OPEN_CARD, col);
  const erad = mix(0, OPEN_CARD_RADIUS, col);
  const black = p(t, COL + 0.02, COL + 0.3);
  const ein: Box = { x: 0, y: 0, w: ebox.w, h: ebox.h };

  // ---- 来源小字（跟跳切换） ----
  const tags: [number, number, string][] = [
    [0, feed[0].at, '马斯克 X'],
    ...feed.map((f, i) => [f.at, i + 1 < feed.length ? feed[i + 1].at : C9, f.tag] as [number, number, string]),
    [C9, C13, 'Tesla 发布会直播'],
    [C13, COL, 'Tesla 官方'],
  ];

  // 计数大字
  const cnt = settle(t, C7 + 0.15, 0.55) * (1 - q(t, EXP - 0.3, EXP - 0.05));
  // 引语卡
  const qe = settle(t, C11 + 0.05, 0.6), qcn = p(t, C11 + 0.45, C11 + 0.85);
  const QB: Box = { x: 960 - 740, y: 136, w: 1480, h: 262 };
  // 公式
  const fe = slam(t, FMA, 0.3, 1.4);

  return <Frame brand={false}>
    {/* ===== c0–c8：主画面（近景 → 远景 → 信息流卡 → 撑满） ===== */}
    {t < FEED_END && <div style={{ ...abs(fbox), borderRadius: frad, overflow: 'hidden', background: '#000', zIndex: 10,
      boxShadow: shrink > 0 && grow < 1 ? `0 ${30 * shrink}px ${60 * shrink}px rgba(0,0,0,${0.3 * shrink})` : undefined }}>
      {/* c0 近景：车翻成倒置、四股喷气（musk-flight 1.15s 起）；镜头约 1.6 倍跟拍，0.45s 内 1.55→1.75 推进；1.05s 片内切到 Semi 视角 */}
      <Seg src={CLIP('musk-flight')} at={0} until={C1} from={OPEN_FROM} box={inner} view={openView} />
      {/* c1–c4 远景：从右侧升起 → 车队上空翻身 → 喷气落地 */}
      <Seg src={CLIP('musk-flight')} at={C1} until={feed[0].at + SW + 0.05} from={WFROM} box={{ ...inner, y: slide(-1) }} view={wideView} />
      {/* c4–c8 信息流上滑 */}
      {feed.map((f, i) => <Seg key={i} src={CLIP(f.src)} at={f.at} until={i + 1 < feed.length ? feed[i + 1].at + SW + 0.05 : FEED_END} from={f.from}
        box={{ ...inner, y: slide(i) }} view={feedView(f)} />)}
      {/* 卡底进度条（信息流质感） */}
      {shrink > 0.5 && grow < 0.4 && <div style={{ position: 'absolute', left: 0, bottom: 0, height: 6, width: '100%', background: 'rgba(255,255,255,0.25)', opacity: clamp((shrink - 0.5) * 4) * (1 - clamp(grow * 3)) }}>
        <div style={{ height: 6, width: `${(((t - C4) % 1.6) / 1.6) * 100}%`, background: '#fff' }} />
      </div>}
    </div>}

    {/* c0 大字（关键句，大黑胶囊砸下） */}
    <SlamPill t={t} at={0.04} out={C1 - 0.22} cy={818} text="美国人真的能飞！" keyWord="真的能飞" size={96} />
    {/* c2 车队托架 */}
    <Bracket t={t} at={TESLA} out={FLIP - 0.1} x1={400} x2={1510} y={744} text="一排特斯拉" />

    {/* c5–c8 信息流卡上的关键句 */}
    <SlamPill t={t} at={C5 + 0.05} out={EXP - 0.02} cx={phoneCx} cy={740} text="又是 AI 做的吧？" keyWord="AI" size={84} strikeWord="AI 做的吧" strikeAt={C8 + 0.02} />
    {/* c7 计数：卡片让位，右侧画布大数字 */}
    {cnt > 0.001 && <div style={{ position: 'absolute', left: 1263 - 350, width: 700, top: 200, textAlign: 'center', zIndex: 40, opacity: clamp(cnt * 3), transform: `translateY(${(1 - clamp(cnt)) * 40}px)` }}>
      <div style={{ ...textBase(60, 900), color: S.muted }}>一天能刷到</div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 16, marginTop: 6 }}>
        <span style={{ ...textBase(260, 900), lineHeight: 1, color: S.ink, fontVariantNumeric: 'tabular-nums', display: 'inline-block', width: textWidth('10', 260) * 1.05, textAlign: 'right' }}>{count}</span>
        <span style={{ ...textBase(96, 900), color: S.ink }}>条</span>
      </div>
    </div>}

    {/* ===== c8：毛玻璃（全片第 1 处）+ 查证小卡 + “居然是真的！” ===== */}
    <FrostLayer t={t} at={FROST} out={C9 - 0.02} />
    {t >= FROST + 0.05 && t < MUSK + 0.05 && <div style={{ position: 'absolute', inset: 0, zIndex: 90, opacity: clamp(ck * 3), transform: `translateY(${(1 - clamp(ck)) * 60 * (1 - cg)}px)` }}>
      {/* 白卡外框 + 说明行（c9 放大时先退） */}
      {cardFrameO > 0 && <div style={{ position: 'absolute', left: CHK.x - 16, top: CHK.y - 16, width: CHK.w + 32, height: CHK.h + 32 + 92, borderRadius: 34, background: '#fff',
        boxShadow: '0 24px 50px rgba(0,0,0,0.35)', opacity: cardFrameO }}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 108, ...center, gap: 18 }}>
          <div style={{ position: 'relative', width: 52, height: 52 }}><Check x={26} y={26} r={26} t={t} at={FROST + 0.35} dark /></div>
          <span style={{ ...textBase(40, 900), color: S.ink }}>Tesla 官方直播 <span style={{ color: S.faint }}>·</span> 2026.10.16</span>
        </div>
      </div>}
      <Seg src={CLIP('kn-ramp')} at={FROST} until={MUSK + 0.05} from={0.4} box={cbox} radius={mix(18, 0, cg)} />
    </div>}
    <SlamPill t={t} at={JUST} out={C9 - 0.05} cy={782} text="居然是真的！" keyWord="真的" size={104} dark={false} z={95} />

    {/* ===== c9–c11：马斯克台上 → 观众席 → 引语 ===== */}
    <Seg src={CLIP('kn-flight2')} at={MUSK} until={C10} from={1.0} box={FULL} view={zv(FULL, 960, 470, 1.08)} style={{ zIndex: 20 }} />
    <Seg src={CLIP('kn-flight2')} at={C10} until={C11} from={5.1} box={FULL}
      view={zv(FULL, 960, mix(540, 640, quintic(t, C10 + 0.15, C10 + 0.75)), mix(1, 1.18, quintic(t, C10 + 0.15, C10 + 0.75)))} style={{ zIndex: 20 }} />
    <BigText t={t} at={C10 + 0.3} out={C11 - 0.12} top={250} size={96}>现场观众</BigText>
    <Seg src={CLIP('kn-flight2')} at={C11} until={C12} from={8.4} box={FULL}
      view={zv(FULL, 960, mix(560, 640, quintic(t, C11 + 1.4, C11 + 2.0)), mix(1.02, 1.16, quintic(t, C11 + 1.4, C11 + 2.0)))} style={{ zIndex: 20 }} />
    {t >= C11 && t < C12 && <div style={{ ...abs(QB), background: '#fff', borderRadius: 30, boxShadow: '0 22px 46px rgba(0,0,0,0.4)', zIndex: 60,
      opacity: clamp(qe * 3), transform: `translateY(${(1 - clamp(qe)) * -40}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', ...textBase(40, 600), color: S.muted }}>
        “We need an audience to prove that it's not AI or CGI.”
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 122, textAlign: 'center', opacity: qcn, transform: `translateY(${(1 - qcn) * 16}px)` }}>
        <span style={{ ...textBase(64, 900), color: S.ink }}>请现场观众来证明：<span style={{ color: S.accent }}>不是 AI</span>，也不是特效</span>
      </div>
    </div>}

    {/* ===== c12–c13：飞行画面 + 问题 → 公式；末尾收成 OPEN_CARD ===== */}
    {t >= C12 && <div style={{ ...abs(ebox), borderRadius: erad, overflow: 'hidden', background: '#000', zIndex: 30 }}>
      <Seg src={CLIP('kn-flight2')} at={C12} until={C13} from={44.3} box={ein} view={zv(ein, 900, 520, 1.12)} />
      <Seg src={CLIP('tesla-ramp')} at={C13} until={END + 1} from={18.5} box={ein} view={zv(ein, 980, 560, 1.1)} />
      {/* 公式落定前，下半屏压暗给大字让出对比 */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.62) 78%)', opacity: p(t, FMA - 0.3, FMA + 0.1) }} />
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: black }} />
    </div>}
    {t >= C12 && <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0',
      transform: `translate(${ebox.x}px, ${ebox.y}px) scale(${ebox.w / 1920}, ${ebox.h / 1080})`, opacity: 1 - q(t, COL, COL + 0.2), zIndex: 70 }}>
      <SlamPill t={t} at={WHY} out={FMA - 0.12} cy={790} text="它凭什么能飞？" keyWord="凭什么" size={104} dark={false} />
      {t >= FMA && <div style={{ position: 'absolute', left: 0, right: 0, top: 655, textAlign: 'center', opacity: fe.o, transform: `scale(${fe.s})`, transformOrigin: '960px 770px' }}>
        <div style={{ ...textBase(56, 900), color: 'rgba(255,255,255,0.86)', textShadow: SHADOW_TXT, letterSpacing: 6 }}>初中物理</div>
        <div style={{ ...textBase(168, 900), lineHeight: 1.05, color: '#fff', textShadow: SHADOW_TXT, letterSpacing: 4 }}>F = <span style={{ color: S.accentDark }}>m</span>a</div>
      </div>}
    </div>}

    {/* 来源（跟跳切换）；角标：信息流卡在白底上时开浅底版 */}
    {tags.map(([a, b, s], i) => t >= a && t < b && <SourceTag key={i} t={t} at={-1} text={s} />)}
    {t >= C4 + 0.35 && t < EXP + 0.1 && <Brand />}

    {/* ===== 音效 ===== */}
    <Sfx name="woosh" at={0.02} volume={0.5} />
    <Sfx name="whoosh-short" at={C1} volume={0.4} />
    <Sfx name="whoosh-short" at={C2 - 0.05} volume={0.3} />
    <Sfx name="pop" at={TESLA + 0.1} volume={0.4} />
    <Sfx name="woosh" at={FLIP} volume={0.4} />
    <Sfx name="slide" at={C4} volume={0.45} />
    <Sfx name="pop" at={C5 + 0.05} volume={0.5} />
    {feed.map((f, i) => <Sfx key={i} name="whoosh-short" at={f.at} volume={i === 0 ? 0.35 : 0.28} />)}
    <Sfx name="slide" at={C7 - 0.05} volume={0.3} />
    <Sfx name="pop" at={C8 + 0.02} volume={0.4} />
    <Sfx name="woosh" at={EXP} volume={0.45} />
    <Sfx name="ding" at={JUST} volume={0.5} keep />
    <Sfx name="woosh" at={C9} volume={0.4} />
    <Sfx name="whoosh-short" at={C10} volume={0.3} />
    <Sfx name="pop" at={C11 + 0.05} volume={0.4} />
    <Sfx name="whoosh-short" at={C12} volume={0.35} />
    <Sfx name="pop" at={WHY} volume={0.5} />
    <Sfx name="whoosh-short" at={C13} volume={0.3} />
    <Sfx name="pop" at={FMA} volume={0.5} />
    <Sfx name="woosh" at={COL} volume={0.45} />
  </Frame>;
};
