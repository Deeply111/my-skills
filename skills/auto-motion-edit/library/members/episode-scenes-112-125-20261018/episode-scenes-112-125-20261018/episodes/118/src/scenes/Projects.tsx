// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S08–S12（ArtCraft、diagram-design、Moli、Hyperframes、收尾）。动作来源：
//   段首 = 119 ToolIntro（117 S12 段标题胶囊回弹→飞左上）+ 117 v2b PageView（GitHub 首屏截图按源像素推近 About 区 stars）+ INT02 局部蒙版（Spotlight）+ T14 数字落定（StarGain）；
//   S08 = INT03 输入框打字（CodexBox）+ T01f 黑胶囊 + 108 大播放窗（BIG）窗内跳切与推近 + CAM01 光标点击（Cursor/ClickRing）+ 取景框四角（T09a 镜头框）；
//   S09 = T18f LogoGrid 卡片连线（Skill 接到 Codex/Claude）+ T17c 文字行→节点（逐行变成图）+ BIG 窗内推近 + T14 数字落定 + 116 FileRowCard 落进卡片（图落进 PPT 页）；
//   S10 = MacWindow 浏览器卡 + 117 v2b PageView 左右推近（人看画面 / AI 读结构）+ T09l 抬起飞入（文字块飞进 AI 卡）+ INT02 蒙版 + 自上而下擦出（画面画出来）+ INT03 Codex 输入框；
//   S11 = CodeCard 逐行出现 → 渲染成视频帧 + BIG 窗内跳切 + 卡片翻面（T05 状态翻转）+ 等号对比（T05h 双卡对比）；
//   S12 = 呼应 S01 的五张 ProjectTile（T18f）逐张抬起出角色胶囊 + T12h 选中一张其余变暗 + INT03 Codex 输入框打字发送。
// 交接：S07→S08 白底（上一段负责收走）；S08/S09/S10 段尾整组沉出 + 标题左滑出；S11 末态 = 左右两张卡 + 等号，S12 首 0.45s 由 S12 画同一末态沉出。
import React from 'react';
import { Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, quintic, springAt, textWidth, typed } from '../kit/theme';
import { Box, Brand, ClickRing, Cursor, Frame, Sfx, Spotlight, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, Check, CodeCard, Label, TOOLS, ToolIntro, View, fit, sinkStyle, viewAt } from '../components/ep';
import { ProjectTile, StarGain } from '../components/ep118';
import { BIG, CODEX_BOX, rowTile } from '../components/handoff';
import { CodexBox, CodexLogo, CodexTag } from '../components/ckit';

// ================= 共用小件 =================
/** 源像素坐标 → 屏幕坐标（box 内，view 取景） */
const toScreen = (box: Box, v: View, sx: number, sy: number) => ({ x: box.x + box.w / 2 + (sx - v.fx) * v.s, y: box.y + box.h / 2 + (sy - v.fy) * v.s });

/** 一段视频（或静图）按源像素取景，from/to 为段内秒；srcStart 源时间；rate 播放速度 */
function VShot({ src, w, h, box, view, from = -1, to = 1e4, srcStart = 0, rate = 1, radius = 24, shadow = 'none', bg = '#000', children, image }: {
  src: string; w: number; h: number; box: Box; view: View; from?: number; to?: number; srcStart?: number; rate?: number; radius?: number; shadow?: string; bg?: string;
  children?: React.ReactNode; image?: boolean;
}) {
  const { fps } = useVideoConfig();
  const left = box.w / 2 - view.fx * view.s, top = box.h / 2 - view.fy * view.s;
  const inner: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: w, height: h, maxWidth: 'none' };
  const body = <div style={{ ...abs(box), borderRadius: radius, overflow: 'hidden', boxShadow: shadow, background: bg }}>
    <div style={{ position: 'absolute', left, top, width: w, height: h, transform: `scale(${view.s})`, transformOrigin: '0 0' }}>
      {image ? <Img src={staticFile(src)} style={inner} />
        : <OffthreadVideo muted src={staticFile(src)} startFrom={Math.round(srcStart * fps)} playbackRate={rate} style={inner} />}
      {children}
    </div>
  </div>;
  if (image) return body;
  const a = Math.max(0, from);
  return <Sequence from={Math.round(a * fps)} durationInFrames={Math.max(1, Math.round((to - a) * fps))} layout="none">{body}</Sequence>;
}

/** GitHub 仓库首屏（3840×1884，裁掉全局导航，2.5 px/css）：升起 → 推近 About 区 stars → 局部蒙版；本周涨星黑胶囊落定 */
const GH_W = 3840, GH_H = 1884;
const REPO: Box = { x: 240, y: 160, w: 1440, h: 707 };
function RepoStars({ t, img, starCssY, starCssW, at, out, value }: { t: number; img: string; starCssY: number; starCssW: number; at: number; out: number; value: number }) {
  const e = springAt(t, at, 0.6);
  const sk = q(t, out, out + 0.4);
  if (t < at || sk >= 1) return null;
  const sx = 1104 * 2.5, sy = (starCssY - 110) * 2.5, sw = (starCssW + 4) * 2.5, sh = 16.4 * 2.5;
  const v0 = fit(REPO, { x: 0, y: 0, w: GH_W, h: GH_H });
  const vStar: View = { fx: sx + sw / 2 + 120, fy: sy + sh / 2, s: 0.95 };
  const v = viewAt(t, v0, [{ t: at + 0.45, to: vStar }]);
  const spot = q(t, at + 0.95, at + 1.2);
  return <div style={{ ...sinkStyle(sk), opacity: clamp(e * 3) }}>
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - clamp(e)) * 140}px)` }}>
      <VShot src={img} image w={GH_W} h={GH_H} box={REPO} view={v} radius={30} shadow={S.shadow} bg="#fff">
        <Spotlight amount={spot} dim={0.22} rects={[{ x: sx - 30, y: sy - 18, w: sw + 60, h: sh + 36 }]} pad={0} radius={24} feather={14} />
      </VShot>
    </div>
    <StarGain t={t} at={at + 0.3} cx={960} cy={760} value={value} label="本周" size={66} />
  </div>;
}

/** 大播放窗外壳（108 期 BIG，内容自定）：rise 0..1 升起，sink 0..1 沉出 */
function BigShell({ rise, sink = 0, children, box = BIG }: { rise: number; sink?: number; children: React.ReactNode; box?: Box }) {
  if (rise <= 0 || sink >= 1) return null;
  return <div style={{ ...sinkStyle(sink), opacity: clamp(rise * 3) }}>
    <div style={{ ...abs(box), borderRadius: 24, overflow: 'hidden', background: '#000', boxShadow: '0 16px 25px rgba(0,0,0,0.1333)',
      transform: `translateY(${(1 - clamp(rise)) * 160}px) scale(${mix(0.94, 1, clamp(rise))})` }}>
      <div style={{ position: 'absolute', left: -box.x, top: -box.y, width: 1920, height: 1080 }}>{children}</div>
    </div>
  </div>;
}
/** 窗内左上角说明胶囊（深底白字） */
function WinTag({ t, at, out = 1e9, text, x = 960, y = BIG.y + 36, size = 48 }: { t: number; at: number; out?: number; text: string; x?: number; y?: number; size?: number }) {
  return <Label t={t} at={at} out={out} x={x} y={y} text={text} size={size} dark anchor="center" />;
}
/** 取景框四角（“镜头”）：draw 0..1 */
function Viewfinder({ box, draw, color = '#fff' }: { box: Box; draw: number; color?: string }) {
  if (draw <= 0) return null;
  const L = 70 * clamp(draw), W = 7;
  const c = (x: number, y: number, sx: number, sy: number, k: number) => <React.Fragment key={k}>
    <div style={{ position: 'absolute', left: sx > 0 ? x : x - L, top: y - W / 2, width: L, height: W, borderRadius: W / 2, background: color }} />
    <div style={{ position: 'absolute', left: x - W / 2, top: sy > 0 ? y : y - L, width: W, height: L, borderRadius: W / 2, background: color }} />
  </React.Fragment>;
  const i = 26;
  return <div style={{ position: 'absolute', inset: 0, opacity: clamp(draw * 2), zIndex: 40, filter: 'drop-shadow(0 2px 6px #0008)' }}>
    {[c(box.x + i, box.y + i, 1, 1, 0), c(box.x + box.w - i, box.y + i, -1, 1, 1), c(box.x + i, box.y + box.h - i, 1, -1, 2), c(box.x + box.w - i, box.y + box.h - i, -1, -1, 3)]}
  </div>;
}
const LogoCard = ({ box, src, name, style, fs = 40 }: { box: Box; src: string; name: string; style?: React.CSSProperties; fs?: number }) =>
  <div style={{ ...abs(box), borderRadius: 34, background: '#fff', boxShadow: S.shadow, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, ...style }}>
    <Img src={staticFile(src)} style={{ width: box.w * 0.46, height: box.w * 0.46, objectFit: 'contain', borderRadius: box.w * 0.1 }} />
    <span style={{ ...textBase(fs, 900), color: S.ink }}>{name}</span>
  </div>;
const Arrow = ({ x1, y1, x2, draw, color = S.ink, w = 8 }: { x1: number; y1: number; x2: number; draw: number; color?: string; w?: number }) => {
  if (draw <= 0) return null;
  const x = mix(x1, x2, clamp(draw));
  return <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 30 }}>
    <path d={`M${x1} ${y1} L${x} ${y1}`} stroke={color} strokeWidth={w} strokeLinecap="round" />
    {draw > 0.6 && <path d={`M${x - 26} ${y1 - 24} L${x + 2} ${y1} L${x - 26} ${y1 + 24}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={clamp((draw - 0.6) * 4)} />}
  </svg>;
};

/** 黑色毛玻璃：压在背景素材上（素材继续播放），k 0..1 = 出现/撤掉；前景文字另放 zIndex>45 */
const glassK = (t: number, at: number, out: number, dur = 0.4) => p(t, at, at + dur) * (1 - q(t, out, out + dur));
function Glass({ k, box, radius = 24, white = false }: { k: number; box?: Box; radius?: number; white?: boolean }) {
  if (k <= 0.001) return null;
  const f = `blur(${(white ? 18 : 20) * k}px)`;
  const bg = white ? `rgba(255,255,255,${0.55 * k})` : `rgba(0,0,0,${0.45 * k})`;
  return <div style={{ position: 'absolute', ...(box ? abs(box) : { inset: 0 }), borderRadius: box ? radius : 0, zIndex: 45, background: bg, backdropFilter: f, WebkitBackdropFilter: f }} />;
}
/** 毛玻璃上的居中前景：variant text = 白色大字；card = 白色磨砂卡托黑字；stack = 小标题 + 超大字 */
function GlassTitle({ k, variant, text, keyWord, sub, size = 100, cy = 470 }: { k: number; variant: 'text' | 'card' | 'stack' | 'pill'; text: string; keyWord?: string; sub?: string; size?: number; cy?: number }) {
  if (k <= 0.001) return null;
  const e = clamp(k * 1.6);
  const ki = keyWord ? text.indexOf(keyWord) : -1;
  const body = ki >= 0 ? <>{text.slice(0, ki)}<span style={{ color: variant === 'card' ? S.accent : S.accentDark }}>{keyWord}</span>{text.slice(ki + keyWord!.length)}</> : text;
  const wrap: React.CSSProperties = { position: 'absolute', left: 0, width: 1920, top: cy, zIndex: 52, ...center, flexDirection: 'column', opacity: e, transform: `translateY(calc(-50% + ${(1 - e) * 26}px)) scale(${mix(0.94, 1, e)})` };
  if (variant === 'pill') {
    const w = textWidth(text, size) * 1.03 + 160;
    return <div style={wrap}><div style={{ width: w, height: size * 1.9, borderRadius: size * 0.95, background: S.dark, boxShadow: S.capsuleShadow, ...center }}>
      <span style={{ ...textBase(size, 900, S.display), color: '#fff', lineHeight: 1 }}>{ki >= 0 ? <>{text.slice(0, ki)}<span style={{ color: S.accentDark }}>{keyWord}</span>{text.slice(ki + keyWord!.length)}</> : text}</span></div></div>;
  }
  if (variant === 'card') {
    const w = textWidth(text, size) * 1.03 + 150;
    return <div style={wrap}><div style={{ width: w, height: size * 1.9, borderRadius: size * 0.55, background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(16px)', boxShadow: '0 24px 60px rgba(0,0,0,0.35)', ...center }}>
      <span style={{ ...textBase(size, 900), color: S.ink, lineHeight: 1 }}>{body}</span></div></div>;
  }
  if (variant === 'stack') return <div style={{ ...wrap, gap: 18 }}>
    <span style={{ ...textBase(size * 0.5, 900), color: 'rgba(255,255,255,0.8)', lineHeight: 1.1 }}>{sub}</span>
    <span style={{ ...textBase(size * 1.5, 900, S.display), color: '#fff', lineHeight: 1.1, textShadow: '0 6px 30px rgba(0,0,0,0.35)' }}>{body}</span></div>;
  return <div style={wrap}><span style={{ ...textBase(size, 900, S.display), color: '#fff', lineHeight: 1.1, textShadow: '0 6px 30px rgba(0,0,0,0.35)' }}>{body}</span></div>;
}

// ================= S08 ArtCraft =================
const AF = { w: 1920, h: 1080 };           // artcraft-film.mp4 源像素
/** S08 用的播放窗：左右留 200、底边 901（字幕区让开），16:9 */
const WIN: Box = { x: 200, y: 46, w: 1520, h: 855 };
const AF_FULL = fit(WIN, { x: 0, y: 0, ...AF });
const PROMPT_BOX: Box = { x: 460, y: 340, w: 1000, h: 262 };   // 接近真实 Codex 比例；文字超过 3 行就往上滚（只留最后几行）
const PROMPT_TEXT = '一个女孩在科幻走廊里奔跑，镜头在她身后偏低一点，她回头往左看，走廊尽头亮着蓝灯，墙边一排设备，地面有反光，再往前一点，镜头要更低，人物再靠左，灯光再冷一点，背景再虚一点，动作再快一点……';
/** 往上滚：只显示最后 ~75 字（3 行内），前面用省略号 */
const scrollTail = (s: string, max = 74) => (s.length > max ? '…' + s.slice(s.length - max + 1) : s);
export const S08: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S08', n);
  const END = segSec('S08');
  // 输入框段（整组中心约 y 470：胶囊 230 / 输入框 330–600 / 问号胶囊 720）
  const pbIn = springAt(t, c(2) - 0.05, 0.6), pbOut = q(t, c(5) - 0.1, c(5) + 0.35);
  // 播放窗
  const bigIn = springAt(t, c(5) + 0.05, 0.65);
  const sink = q(t, END - 0.5, END - 0.05);
  const bigOn = t >= c(5) + 0.05 && sink < 1;
  // 第一组：编辑器摆位（src 0.2 起）：推近人物停读 → 硬切道具特写 → 硬切走廊机位（src 16.8 长走廊视角）
  const girl: View = { fx: 860, fy: 470, s: AF_FULL.s * 1.45 };
  const props: View = { fx: 1330, fy: 420, s: AF_FULL.s * 1.4 };
  const P_CUT = c(6) + 1.45, CAM_CUT = c(6) + 2.6;
  const vA = viewAt(t, AF_FULL, [{ t: c(6) + 0.1, to: girl }]);
  // 点 Generate
  const GEN = { sx: 1332, sy: 1012 };
  const CLICK = c(7) + 0.8;
  const genPt = toScreen(WIN, AF_FULL, GEN.sx, GEN.sy);
  const curA = quintic(t, c(7) + 0.1, CLICK - 0.05);
  const cur = { x: mix(1500, genPt.x - 6, curA), y: mix(560, genPt.y - 6, curA) };
  const press = t >= CLICK && t < CLICK + 0.16 ? 1 : 0;
  const FILM1 = CLICK + 0.3;
  // 第二组：Air Lock 摆位（推近一次后停住）→ 成片
  const airGirl: View = { fx: 900, fy: 560, s: AF_FULL.s * 1.3 };
  const vB = viewAt(t, AF_FULL, [{ t: c(8) + 0.35, to: airGirl }]);
  const lbl = (sx: number, sy: number, v: View) => toScreen(WIN, v, sx, sy);
  const pGirl = lbl(1150, 330, girl), pProps = lbl(1480, 290, props);
  const pAir = lbl(1040, 500, airGirl);
  const vf = p(t, c(8) + 1.95, c(8) + 2.4) * (1 - q(t, c(10) - 0.1, c(10) + 0.2));
  const tagX = 960, tagY = WIN.y + 30;
  const gk8 = glassK(t, c(10) + 0.15, END - 1.05);
  return <Frame brand={false}>
    {!bigOn && <Brand />}
    <ToolIntro t={t} i={1} at={0.05} fly={c(1) - 0.15} out={END - 0.5} />
    <RepoStars t={t} img="media/gh-artcraft.png" starCssY={532.9} starCssW={98.2} at={c(1) - 0.1} out={c(2) - 0.12} value={21197} />

    {/* 以前：输入框里拼命描述 */}
    {pbIn > 0 && pbOut < 1 && <div style={{ ...sinkStyle(pbOut), opacity: clamp(pbIn * 3) }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - clamp(pbIn)) * 120}px)` }}>
        <CodexBox box={PROMPT_BOX} t={t} fs={32} text={scrollTail(typed(PROMPT_TEXT, t, c(3) + 0.1, c(4) + 0.7))} placeholder="描述你想要的画面…" />
      </div>
    </div>}
    <BlackPill t={t} cx={960} cy={230} text="AI 画面不听话" keyWord="不听话" size={72} at={c(2) + 0.15} out={c(5) - 0.1} />
    <BlackPill t={t} cx={700} cy={725} text="人物站哪？" keyWord="站哪" size={60} at={c(4) + 0.05} out={c(5) - 0.1} />
    <BlackPill t={t} cx={1230} cy={725} text="镜头从哪拍？" keyWord="从哪拍" size={60} at={c(4) + 0.95} out={c(5) - 0.1} />

    {/* 反过来：ArtCraft 编辑器（官方 Press Kit 演示）→ 生成 → 成片 */}
    <BigShell rise={bigIn} sink={sink} box={WIN}>
      <VShot src="media/artcraft-film.mp4" w={AF.w} h={AF.h} box={WIN} view={vA} radius={0} from={c(5) - 0.2} to={P_CUT} srcStart={0.2} />
      <VShot src="media/artcraft-film.mp4" w={AF.w} h={AF.h} box={WIN} view={props} radius={0} from={P_CUT} to={CAM_CUT} srcStart={2.0} />
      <VShot src="media/artcraft-film.mp4" w={AF.w} h={AF.h} box={WIN} view={AF_FULL} radius={0} from={CAM_CUT} to={c(7)} srcStart={16.7} />
      <VShot src="media/artcraft-film.mp4" w={AF.w} h={AF.h} box={WIN} view={AF_FULL} radius={0} from={c(7)} to={FILM1} srcStart={6.0} />
      <VShot src="media/artcraft-film.mp4" w={AF.w} h={AF.h} box={WIN} view={AF_FULL} radius={0} from={FILM1} to={c(8)} srcStart={9.2} />
      <VShot src="media/artcraft-film.mp4" w={AF.w} h={AF.h} box={WIN} view={vB} radius={0} from={c(8)} to={c(9)} srcStart={23.4} />
      <VShot src="media/artcraft-film.mp4" w={AF.w} h={AF.h} box={WIN} view={AF_FULL} radius={0} from={c(9)} to={c(10)} srcStart={28.3} />
      <VShot src="media/artcraft-film.mp4" w={AF.w} h={AF.h} box={WIN} view={AF_FULL} radius={0} from={c(10)} to={END + 0.1} srcStart={35.8} />
      <Viewfinder box={WIN} draw={vf} />
    </BigShell>
    {bigOn && <>
      <BlackPill t={t} cx={960} cy={470} text="反过来：先摆，再生成" keyWord="先摆" size={66} at={c(5) + 0.25} out={c(6) + 0.05} />
      <Label t={t} at={c(6) + 0.6} out={P_CUT} x={pGirl.x} y={pGirl.y} text="人物" size={54} dark />
      <Label t={t} at={P_CUT + 0.15} out={CAM_CUT} x={pProps.x} y={pProps.y} text="道具" size={54} dark />
      <Label t={t} at={CAM_CUT + 0.15} out={c(7) - 0.05} x={960} y={WIN.y + 120} text="机位：从这里拍" size={54} dark anchor="center" />
      {t >= c(7) && t < FILM1 + 0.3 && <Cursor x={cur.x} y={cur.y} press={press} />}
      <ClickRing x={genPt.x} y={genPt.y} t={t} at={CLICK} />
      <WinTag t={t} at={FILM1 + 0.05} out={c(8) - 0.05} text="AI 生成" x={tagX} y={tagY} />
      <Label t={t} at={c(8) + 0.95} out={c(9) - 0.05} x={pAir.x} y={pAir.y} text="摆好角色" size={54} dark />
      <WinTag t={t} at={c(8) + 2.0} out={c(9) - 0.05} text="摆好镜头" x={tagX} y={tagY} />
      <WinTag t={t} at={c(9) + 0.15} out={c(10) - 0.05} text="生成结果" x={tagX} y={tagY} />
    </>}
    {/* 毛玻璃①：从“成片”转向结论——成片在后面继续播 */}
    <Glass k={gk8} box={WIN} radius={24} />
    <GlassTitle k={gk8} cy={WIN.y + WIN.h / 2} variant="text" text="做 AI 短片，一定要看看" keyWord="一定要看看" size={104} />

    <Sfx name="woosh" at={0.03} volume={0.4} />
    <Sfx name="slide" at={c(1) - 0.1} volume={0.35} />
    <Sfx name="pop" at={c(1) + 0.3} volume={0.4} />
    <Sfx name="pop" at={c(2) + 0.15} volume={0.45} />
    <Sfx name="typing" at={c(3) + 0.1} volume={0.3} duration={150} />
    <Sfx name="pop" at={c(4) + 0.05} volume={0.4} />
    <Sfx name="pop" at={c(4) + 0.95} volume={0.4} />
    <Sfx name="woosh" at={c(5) + 0.05} volume={0.45} />
    <Sfx name="whoosh-short" at={c(6) + 0.1} volume={0.3} />
    <Sfx name="whoosh-short" at={P_CUT} volume={0.3} />
    <Sfx name="whoosh-short" at={CAM_CUT} volume={0.3} />
    <Sfx name="click" at={CLICK} volume={0.55} />
    <Sfx name="whoosh-short" at={c(8) + 0.35} volume={0.3} />
    <Sfx name="pop" at={c(10) + 0.35} volume={0.45} />
    <Sfx name="woosh" at={END - 0.5} volume={0.35} />
  </Frame>;
};

// ================= S09 diagram-design =================
const DD = { w: 1280, h: 720 };            // diagram-demo.mp4
const DD_FULL = fit(BIG, { x: 0, y: 0, ...DD });
const DD_TERM = fit(BIG, { x: 273, y: 200, w: 733, h: 320 }, 40);
const DD_NODES = fit(BIG, { x: 160, y: 270, w: 780, h: 300 });
const DP = { w: 2880, h: 1800 };           // diagram-phone.mp4（官网手机拆解页面录屏）
const SKILL: Box = { x: 760, y: 260, w: 400, h: 420 };
const LCARD: Box = { x: 280, y: 330, w: 300, h: 300 }, RCARD: Box = { x: 1340, y: 330, w: 300, h: 300 };
const TXT: Box = { x: 635, y: 300, w: 650, h: 440 };   // 文字卡居中；变图时同一张卡长成 ARCH
const LINES = ['读者打开网站', '先过 Cloudflare 缓存', '再到 Astro 渲染页面', '内容从 CMS 读出来'];
const NODES = ['Reader', 'Cloudflare', 'Astro', 'CMS'];
/** 右侧白色磨砂卡里的真实架构图（diagram-arch.png 1280×720，取中间图区 1020×520） */
const ARCH: Box = { x: 260, y: 165, w: 1400, h: 715 };
const ARCH_CROP = { x: 130, y: 115, w: 1020, h: 520 };
const archS = (ARCH.w - 28) / ARCH_CROP.w;
/** 四个节点在图中的框（源像素）：Reader / Cloudflare / Astro / CMS（顺序同 NODES） */
const ARCH_NODES: number[][] = [[180, 385, 128, 64], [360, 385, 144, 64], [556, 385, 160, 64], [768, 465, 144, 64]];
const SLIDE: Box = { x: 360, y: 220, w: 1200, h: 675 };
export const S09: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S09', n);
  const END = segSec('S09');
  // Skill 连线组
  const skIn = springAt(t, c(2) - 0.05, 0.6), skOut = q(t, c(4) - 0.1, c(4) + 0.3);
  const lIn = springAt(t, c(2) + 0.35, 0.6), rIn = springAt(t, c(2) + 1.1, 0.6);
  const wire = p(t, c(3) - 0.2, c(3) + 0.35);
  // 文字 → 图
  const txIn = springAt(t, c(4) + 0.2, 0.5), txOut = q(t, c(5) - 0.1, c(5) + 0.3);
  const grow = quintic(t, c(4) + 0.85, c(4) + 1.3);
  const card: Box = { x: mix(TXT.x, ARCH.x, grow), y: mix(TXT.y, ARCH.y, grow), w: mix(TXT.w, ARCH.w, grow), h: mix(TXT.h, ARCH.h, grow) };
  const archWipe = quintic(t, c(4) + 1.0, c(4) + 1.4);
  const ARCH_LIT = c(4) + 1.35, LIT_STEP = 0.1;
  const archSpot = t < ARCH_LIT ? 0 : Math.min(4, 1 + Math.floor((t - ARCH_LIT) / LIT_STEP));
  const gk9 = glassK(t, c(6) + 1.35, c(7) - 0.45);
  // 大窗
  const bigIn = springAt(t, c(5) + 0.05, 0.6);
  const toSlide = quintic(t, c(11) + 0.05, c(11) + 0.6);
  const bigOn = t >= c(5) + 0.05 && toSlide < 1;
  // 手机拆解：src 0.8 起 1.6 倍速
  const phoneClosed: View = { fx: 1125, fy: 1180, s: 1.3 };
  const phoneAll = fit(BIG, { x: 600, y: 250, w: 1560, h: 1250 });
  const vArch = viewAt(t, DD_FULL, [{ t: c(6) + 1.0, to: DD_NODES }]);
  const labels = fit(BIG, { x: 1380, y: 380, w: 760, h: 760 });
  const vP = viewAt(t, phoneClosed, [{ t: c(9) + 0.35, to: phoneAll, dur: 0.7 }, { t: c(10) + 0.3, to: labels }]);
  const slideIn = springAt(t, c(11) + 0.1, 0.65);
  const sink = q(t, END - 0.5, END - 0.05);
  return <Frame brand={false}>
    {!bigOn && <Brand />}
    <ToolIntro t={t} i={2} at={0.05} fly={c(1) - 0.15} out={END - 0.5} />
    <RepoStars t={t} img="media/gh-diagram-design.png" starCssY={669.1} starCssW={97.2} at={c(1) - 0.1} out={c(2) - 0.12} value={9237} />

    {/* 给 Codex、Claude Code 用的 Skill */}
    {skIn > 0 && skOut < 1 && <div style={{ ...sinkStyle(skOut) }}>
      {wire > 0 && <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M${LCARD.x + LCARD.w} 480 L${mix(LCARD.x + LCARD.w, SKILL.x, wire)} 480`} stroke={S.ink} strokeWidth={8} strokeDasharray="22 16" strokeLinecap="round" />
        <path d={`M${RCARD.x} 480 L${mix(RCARD.x, SKILL.x + SKILL.w, wire)} 480`} stroke={S.ink} strokeWidth={8} strokeDasharray="22 16" strokeLinecap="round" />
      </svg>}
      {lIn > 0 && <LogoCard box={LCARD} src="media/x6-logo-codex.png" name="Codex" style={{ opacity: clamp(lIn * 3), transform: `translateX(${(1 - clamp(lIn)) * -200}px) scale(${lIn > 1 ? lIn : 1})` }} />}
      {rIn > 0 && <LogoCard box={RCARD} src="media/claude-app-icon.png" name="Claude Code" fs={36} style={{ opacity: clamp(rIn * 3), transform: `translateX(${(1 - clamp(rIn)) * 200}px) scale(${rIn > 1 ? rIn : 1})` }} />}
      <div style={{ ...abs(SKILL), borderRadius: 40, background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22,
        opacity: clamp(skIn * 3), transform: `translateY(${(1 - clamp(skIn)) * 120}px) scale(${skIn > 1 ? skIn : 1})` }}>
        <Img src={staticFile(TOOLS[2].logo)} style={{ width: 170, height: 170, objectFit: 'contain', borderRadius: 36, background: '#fff' }} />
        <span style={{ ...textBase(40, 900), color: '#fff' }}>diagram-design</span>
        <div style={{ height: 66, padding: '0 30px', borderRadius: 33, background: '#fff', ...center, transform: `scale(${mix(0.4, 1, springAt(t, c(3) + 0.05, 0.5))})`, opacity: clamp((t - c(3)) * 6) }}>
          <span style={{ ...textBase(38, 900), color: S.accent }}>Skill</span>
        </div>
      </div>
    </div>}

    {/* 专门把文字变成图：一张白卡先写四行描述 → 文字行飞进卡中心、卡长大 → 同一张卡里换成真实架构图（按节点顺序逐个亮起） */}
    {txIn > 0 && txOut < 1 && <div style={{ ...sinkStyle(txOut), opacity: clamp(txIn * 3) }}>
      <div style={{ ...abs(card), borderRadius: 32, background: '#fff', boxShadow: '0 26px 60px rgba(0,0,0,0.20), 0 0 0 1.5px rgba(0,0,0,0.05)', padding: 14,
        transform: `translateY(${(1 - clamp(txIn)) * 100}px)` }}>
        {LINES.map((l, i) => {
          const a = c(4) + 0.4 + i * 0.1, hi = p(t, a, a + 0.12);
          const fa = c(4) + 0.8 + i * 0.05, fe = quintic(t, fa, fa + 0.4);
          const lx = 46, ty = 40 + i * 98;
          return <div key={i} style={{ position: 'absolute', left: lx, top: ty, ...textBase(44, 600), color: S.ink, whiteSpace: 'nowrap',
            transform: `translate(${fe * (card.w / 2 - lx - 150)}px, ${fe * (card.h / 2 - ty - 28)}px) scale(${mix(1, 0.2, fe)})`, transformOrigin: '0 50%', opacity: 1 - q(t, fa + 0.2, fa + 0.42) }}>
            <div style={{ position: 'absolute', left: -10, top: 4, height: 52, width: `calc(${hi * 100}% + 20px)`, background: 'rgba(133,84,232,0.16)', borderRadius: 10 }} />
            <span style={{ position: 'relative' }}>{l}</span>
          </div>;
        })}
        {archWipe > 0 && <div style={{ position: 'absolute', inset: 14, borderRadius: 20, overflow: 'hidden', background: '#111', clipPath: `inset(0 ${(1 - archWipe) * 100}% 0 0 round 20px)` }}>
          <Img src={staticFile('media/diagram-arch.png')} style={{ position: 'absolute', left: -ARCH_CROP.x * archS, top: -ARCH_CROP.y * archS, width: 1280 * archS, height: 720 * archS, maxWidth: 'none' }} />
          <Spotlight amount={archSpot > 0 ? 1 : 0} dim={0.6} pad={10} radius={16} feather={8} rects={ARCH_NODES.slice(0, archSpot).map(([nx, ny, nw, nh]) => ({ x: (nx - ARCH_CROP.x) * archS, y: (ny - ARCH_CROP.y) * archS, w: nw * archS, h: nh * archS }))} />
          {ARCH_NODES.slice(0, archSpot).map(([nx, ny, nw, nh], i) => {
            const lw = textWidth(NODES[i], 36) * 1.03 + 44, lx = i === 3 ? (nx + nw + 14 - ARCH_CROP.x) * archS : (nx + nw / 2 - ARCH_CROP.x) * archS - lw / 2;
            const ly = i === 3 ? (ny + nh / 2 - ARCH_CROP.y) * archS - 33 : (ny - ARCH_CROP.y) * archS - 92;
            const le = p(t, ARCH_LIT + i * LIT_STEP, ARCH_LIT + i * LIT_STEP + 0.2);
            return <div key={'l' + i} style={{ position: 'absolute', left: lx, top: ly, width: lw, height: 66, borderRadius: 33, background: '#fff', boxShadow: '0 8px 20px rgba(0,0,0,0.35)', ...center, opacity: le, transform: `translateY(${(1 - le) * 10}px)` }}>
              <span style={{ ...textBase(36, 900), color: S.ink, lineHeight: 1 }}>{NODES[i]}</span></div>;
          })}
          {ARCH_NODES.slice(0, archSpot).map(([nx, ny, nw, nh], i) => <div key={i} style={{ position: 'absolute', left: (nx - ARCH_CROP.x) * archS - 6, top: (ny - ARCH_CROP.y) * archS - 6, width: nw * archS + 12, height: nh * archS + 12, borderRadius: 16,
            background: 'rgba(255,255,255,0.20)', boxShadow: '0 0 30px 8px rgba(255,255,255,0.45)' }} />)}
        </div>}
      </div>
    </div>}

    {/* 官方演示：一句话 → 架构图 → 44 种 → 手机拆解 */}
    {toSlide < 1 && <div style={{ position: 'absolute', inset: 0, transformOrigin: `${SLIDE.x + SLIDE.w / 2}px ${SLIDE.y + SLIDE.h / 2}px`,
      transform: `scale(${mix(1, SLIDE.w / BIG.w, toSlide)})`, opacity: 1 - toSlide }}>
    <BigShell rise={bigIn} sink={0}>
      <>
        <VShot src="media/diagram-demo.mp4" w={DD.w} h={DD.h} box={BIG} view={DD_TERM} radius={0} from={c(5) - 0.2} to={c(6)} srcStart={0.15} />
        <VShot src="media/diagram-demo.mp4" w={DD.w} h={DD.h} box={BIG} view={vArch} radius={0} from={c(6)} to={c(7)} srcStart={4.6} />
        <VShot src="media/diagram-demo.mp4" w={DD.w} h={DD.h} box={BIG} view={DD_FULL} radius={0} from={c(7)} to={c(8)} srcStart={11.85} />
        <VShot src="media/diagram-phone.mp4" w={DP.w} h={DP.h} box={BIG} view={vP} radius={0} bg="#f5f5f5" from={c(8)} to={c(11) + 0.7} srcStart={0.8} rate={1.6} />
      </>
    </BigShell>
    </div>}
    {bigOn && <>
      <WinTag t={t} at={c(5) + 0.5} out={c(6) - 0.05} text="帮我画一张架构图" />
      <StarGain t={t} at={c(7) + 0.75} cx={960} cy={800} value={44} prefix="" suffix="种图表" size={64} out={c(8) - 0.1} roll={0.5} />
      <WinTag t={t} at={c(8) + 0.2} out={c(11)} text="官网例子：手机逐层拆开" />
    </>}
    {/* 毛玻璃②：架构图继续播，压黑玻璃，正中白色大胶囊给结论 */}
    <Glass k={gk9} />
    <GlassTitle k={gk9} variant="card" text="排版干净、一点不土" keyWord="一点不土" size={96} />

    {/* 做 PPT 要画图：图落进一页 PPT */}
    {slideIn > 0 && <div style={{ ...sinkStyle(sink), opacity: clamp(slideIn * 3) }}>
      <div style={{ ...abs(SLIDE), borderRadius: 26, background: '#fff', boxShadow: '0 26px 50px rgba(0,0,0,0.22)', overflow: 'hidden', transform: `scale(${slideIn > 1 ? slideIn : mix(0.9, 1, clamp(slideIn))})` }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 26, bottom: 0, background: S.accent }} />
        <div style={{ position: 'absolute', left: 70, top: 46, ...textBase(54, 900), color: S.ink }}>系统架构</div>
        <div style={{ position: 'absolute', left: 70, top: 120, ...textBase(30, 500), color: S.muted }}>读者 → 缓存 → 渲染 → 内容</div>
        {(() => {
          const d = p(t, c(11) + 0.45, c(11) + 0.95);
          return <div style={{ position: 'absolute', left: 70, top: 185, width: 1060, height: 440, borderRadius: 18, overflow: 'hidden', background: '#111',
            transform: `translateY(${(1 - d) * -260}px) scale(${mix(1.25, 1, d)})`, opacity: clamp(d * 3) }}>
            <Img src={staticFile('media/diagram-arch.png')} style={{ position: 'absolute', left: -128 * 1.036, top: -112 * 1.036 + 0, width: 1280 * 1.036, height: 720 * 1.036, maxWidth: 'none' }} />
          </div>;
        })()}
        <div style={{ position: 'absolute', right: 40, top: 46, height: 56, padding: '0 22px', borderRadius: 28, background: '#19191c', ...center }}>
          <span style={{ ...textBase(30, 900), color: '#fff' }}>PPT</span>
        </div>
      </div>
      <BlackPill t={t} cx={960} cy={150} text="画图交给它就行" keyWord="交给它" size={58} at={c(11) + 1.2} out={END - 0.5} />
    </div>}

    <Sfx name="woosh" at={0.03} volume={0.4} />
    <Sfx name="slide" at={c(1) - 0.1} volume={0.35} />
    <Sfx name="pop" at={c(1) + 0.3} volume={0.4} />
    <Sfx name="pop" at={c(2) - 0.05} volume={0.4} />
    <Sfx name="whoosh-short" at={c(2) + 0.35} volume={0.3} />
    <Sfx name="whoosh-short" at={c(2) + 1.1} volume={0.3} />
    <Sfx name="pop" at={c(3) + 0.05} volume={0.45} />
    {NODES.map((_, i) => <Sfx key={i} name="pop" at={ARCH_LIT + i * LIT_STEP} volume={0.3} />)}
    <Sfx name="whoosh-short" at={c(4) + 0.8} volume={0.3} />
    <Sfx name="woosh" at={c(5) + 0.05} volume={0.4} />
    <Sfx name="whoosh-short" at={c(6)} volume={0.3} />
    <Sfx name="pop" at={c(7) + 0.75} volume={0.45} />
    <Sfx name="whoosh-short" at={c(8)} volume={0.3} />
    <Sfx name="whoosh-short" at={c(10) + 0.3} volume={0.3} />
    <Sfx name="slide" at={c(11) + 0.05} volume={0.4} />
    <Sfx name="pop" at={c(11) + 1.2} volume={0.45} />
    <Sfx name="woosh" at={END - 0.5} volume={0.35} />
  </Frame>;
};

// ================= S10 Moli =================
const MR = { w: 3600, h: 2075 };           // moli-rust.jpg（官方 README 截图：左 rust-lang 渲染画面，右 DevTools DOM）
const IMG: Box = { x: 280, y: 110, w: 1360, h: 784 };
const LEFT_IMG: Box = { x: 90, y: 200, w: 1000, h: 576 };
const AI_CARD: Box = { x: 1290, y: 230, w: 540, h: 520 };
const PAGE = { x: 72, y: 544, w: 1962, h: 1103 };      // 左侧渲染画面
const DOM = { x: 2115, y: 117, w: 702, h: 1107 };      // DevTools 结构树
const BTN = { x: 1332, y: 706, w: 459, h: 99 };        // GET STARTED
/** S10 段尾 Codex 输入框（整组：浏览器卡 170–470 + 输入框 590–800，中心约 y 485） */
const CX10: Box = { x: 530, y: 590, w: 860, h: 176 };
const CHIPS = ['<h1>Rust</h1>', 'A language empowering everyone', 'Install · Learn · Playground', 'GET STARTED'];
function BrowserCard({ box, style, url = 'https://rust-lang.org', icon, children }: { box: Box; style?: React.CSSProperties; url?: string; icon?: string; children?: React.ReactNode }) {
  const k = box.w / 1000;
  return <div style={{ ...abs(box), borderRadius: 34 * k, background: '#fff', boxShadow: S.shadow, overflow: 'hidden', ...style }}>
    <div style={{ height: 84 * k, background: '#f3f3f5', display: 'flex', alignItems: 'center', gap: 12 * k, paddingLeft: 30 * k }}>
      {['#c4c4cc', '#d4d4da', '#e2e2e6'].map((cc) => <div key={cc} style={{ width: 20 * k, height: 20 * k, borderRadius: 10 * k, background: cc }} />)}
      <div style={{ marginLeft: 26 * k, height: 50 * k, width: 640 * k, borderRadius: 25 * k, background: '#fff', display: 'flex', alignItems: 'center', gap: 12 * k, paddingLeft: 18 * k, ...textBase(28 * k, 500), color: S.muted }}>
        {icon && <Img src={staticFile(icon)} style={{ width: 34 * k, height: 34 * k, objectFit: 'contain', borderRadius: 8 * k }} />}{url}</div>
    </div>
    {children}
  </div>;
}
/** 渲染画面区域的“还没画出来”骨架（源像素坐标，放在 VShot children 里）；paint 0..1 自上而下擦出真画面 */
function Skeleton({ show, paint }: { show: number; paint: number }) {
  if (show <= 0 || paint >= 1) return null;
  const bar = (x: number, y: number, w: number, h: number, k: number, col = '#e3e3e8') => <div key={k} style={{ position: 'absolute', left: x - PAGE.x, top: y - PAGE.y, width: w, height: h, borderRadius: 18, background: col }} />;
  return <div style={{ position: 'absolute', left: PAGE.x, top: PAGE.y, width: PAGE.w, height: PAGE.h, background: '#f7f7f9', opacity: clamp(show),
    clipPath: `inset(${paint * 100}% 0 0 0)` }}>
    {bar(140, 580, 1800, 50, 0)}
    {bar(284, 700, 380, 120, 1, '#d9d9df')}
    {bar(284, 877, 1048, 118, 2)}
    {bar(BTN.x, BTN.y, BTN.w, BTN.h, 3, '#d9d9df')}
    {bar(72, 1127, 1962, 520, 4, '#ececf0')}
    {paint > 0 && <div style={{ position: 'absolute', left: 0, top: 0, width: PAGE.w, height: 16, background: S.accent, boxShadow: `0 0 40px 12px ${S.accent}`, opacity: 0.8 }} />}
  </div>;
}
export const S10: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S10', n);
  const END = segSec('S10');
  const FLY = 1.15;
  const brIn = springAt(t, c(1) - 0.05, 0.6);
  const toImg = quintic(t, c(2) - 0.05, c(2) + 0.55);
  const brOn = brIn > 0 && t < c(2) + 0.6;
  // 截图卡：人看 → AI 读 → 缩到左边 → 回来点位置 → 画出来
  const vPage = fit(IMG, PAGE, 10), vDom: View = { fx: 2470, fy: 700, s: 0.7 };
  const vAll = fit(IMG, { x: 0, y: 0, ...MR });
  const v = viewAt(t, vPage, [{ t: c(3) + 0.05, to: vDom }, { t: c(4) - 0.05, to: vAll }, { t: c(5) - 0.05, to: vPage, dur: 0.5 }]);
  const shrink = quintic(t, c(4) - 0.05, c(4) + 0.55) * (1 - quintic(t, c(5) - 0.05, c(5) + 0.5));
  const box: Box = { x: mix(IMG.x, LEFT_IMG.x, shrink), y: mix(IMG.y, LEFT_IMG.y, shrink), w: mix(IMG.w, LEFT_IMG.w, shrink), h: mix(IMG.h, LEFT_IMG.h, shrink) };
  const vv: View = shrink > 0 ? { ...v, s: v.s * box.w / IMG.w } : v;
  const imgIn = toImg;
  const imgOut = q(t, c(7) - 0.1, c(7) + 0.3);
  const skel = q(t, c(4) - 0.05, c(4) + 0.3);
  const paint = p(t, c(6) + 0.1, c(6) + 1.0);
  const domSpot = q(t, c(3) + 0.3, c(3) + 0.6) * (1 - q(t, c(3) + 0.85, c(3) + 1.1));
  const gk10 = glassK(t, c(3) + 1.0, c(4) - 0.5);
  const aiIn = springAt(t, c(4) + 0.05, 0.6), aiOut = q(t, c(5) - 0.15, c(5) + 0.2);
  // 截图闪光、准星点击
  const SHOT = c(5) + 0.55, CLICK = c(5) + 1.55;
  const btnPt = toScreen(IMG, vPage, BTN.x + BTN.w / 2, BTN.y + BTN.h / 2);
  const ch = quintic(t, SHOT + 0.2, CLICK - 0.05);
  const cross = { x: mix(btnPt.x - 300, btnPt.x, ch), y: mix(btnPt.y + 140, btnPt.y, ch) };
  const crossOn = t >= SHOT + 0.1 && t < c(6) + 0.2;
  const flash = t >= SHOT && t < SHOT + 0.25 ? 1 - (t - SHOT) / 0.25 : 0;
  // Codex 输入框
  const cxIn = springAt(t, c(7) + 0.05, 0.6);
  const SEND = c(7) + 1.45;
  const send = t >= SEND && t < SEND + 0.18 ? 1 : 0;
  const bcIn = springAt(t, c(8) + 0.05, 0.6);
  const sink = q(t, END - 0.5, END - 0.05);
  return <Frame>
    <ToolIntro t={t} i={3} at={0.05} fly={FLY} out={END - 0.5} />
    <RepoStars t={t} img="media/gh-moli.png" starCssY={683.4} starCssW={94.3} at={FLY + 0.05} out={c(1) - 0.12} value={8485} />

    {/* 专门给 AI 用的浏览器 */}
    {brOn && <div style={{ position: 'absolute', inset: 0, opacity: 1 - toImg }}>
      <BrowserCard box={{ x: 460, y: 200, w: 1000, h: 580 }} url="Moli 会话 · wxiu.com/playroom" icon={TOOLS[3].logo} style={{ opacity: clamp(brIn * 3), transform: `translateY(${(1 - clamp(brIn)) * 120}px) scale(${mix(1, 1.2, toImg)})` }}>
        {/* 官方 README 截图：Moli 引擎渲染的网页游戏画面 */}
        <VShot src="media/moli-game.jpg" image w={MR.w} h={MR.h} box={{ x: 20, y: 96, w: 960, h: 464 }} view={fit({ x: 0, y: 0, w: 960, h: 464 }, { x: 72, y: 544, w: 1962, h: 1103 })} radius={16} bg="#111" />
      </BrowserCard>
      {(() => {
        const e = springAt(t, c(1) + 0.6, 0.5);
        if (t < c(1) + 0.6) return null;
        return <div style={{ position: 'absolute', left: 1210, top: 170, height: 110, padding: '0 36px 0 24px', borderRadius: 55, background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', gap: 18,
          transform: `scale(${e > 1 ? e : mix(0.5, 1, clamp(e))}) rotate(6deg)`, opacity: clamp(e * 3) }}>
          <svg width={60} height={60} viewBox="0 0 24 24"><path d="M12 2l2.4 6.9L21 9.3l-5.4 4.2 2 6.9L12 16.3 6.4 20.4l2-6.9L3 9.3l6.6-.4z" fill={S.accentDark} /></svg>
          <span style={{ ...textBase(54, 900), color: '#fff' }}>给 AI 用</span>
        </div>;
      })()}
    </div>}

    {/* 截图卡（官方 README 截图） */}
    {imgIn > 0 && imgOut < 1 && <div style={{ ...sinkStyle(imgOut), opacity: clamp(imgIn * 2) }}>
      <VShot src="media/moli-rust.jpg" image w={MR.w} h={MR.h} box={box} view={vv} radius={30} shadow={S.shadow} bg="#1e1e1e">
        <Skeleton show={skel} paint={paint} />
        <Spotlight amount={domSpot} rects={[DOM]} pad={0} radius={30} feather={20} />
      </VShot>
      {flash > 0 && <div style={{ ...abs(box), borderRadius: 30, background: '#fff', opacity: flash * 0.85 }} />}
    </div>}
    <BlackPill t={t} cx={960} cy={800} text="人看网页：要看画面" keyWord="画面" size={64} at={c(2) + 0.45} out={c(3) - 0.05} />
    {/* 毛玻璃③：DevTools 结构树继续在后面，压黑玻璃，大字“AI 只要文字和结构” */}
    <Glass k={gk10} box={IMG} radius={30} />
    <GlassTitle k={gk10} cy={IMG.y + IMG.h / 2} variant="stack" sub="AI 大部分时候只要" text="文字和结构" size={100} />

    {/* Moli 先把内容读给 AI */}
    {aiIn > 0 && aiOut < 1 && <div style={{ ...sinkStyle(aiOut) }}>
      <div style={{ ...abs(AI_CARD), borderRadius: 36, background: S.dark, boxShadow: S.capsuleShadow, opacity: clamp(aiIn * 3), transform: `translateX(${(1 - clamp(aiIn)) * 200}px)` }}>
        <div style={{ position: 'absolute', left: 36, top: 30, display: 'flex', alignItems: 'center', gap: 16 }}>
          <svg width={52} height={52} viewBox="0 0 24 24"><path d="M12 2l2.4 6.9L21 9.3l-5.4 4.2 2 6.9L12 16.3 6.4 20.4l2-6.9L3 9.3l6.6-.4z" fill={S.accentDark} /></svg>
          <span style={{ ...textBase(46, 900), color: '#fff' }}>AI</span>
        </div>
        {CHIPS.map((s, i) => {
          const a = c(4) + 0.35 + i * 0.12, e = quintic(t, a, a + 0.45);
          if (t < a) return null;
          const tx = 36, ty = 120 + i * 92;
          const fx = LEFT_IMG.x + LEFT_IMG.w * 0.62 - AI_CARD.x, fy = LEFT_IMG.y + 120 + i * 60 - AI_CARD.y;
          return <div key={i} style={{ position: 'absolute', left: mix(fx, tx, e), top: mix(fy, ty, e), height: 70, padding: '0 22px', borderRadius: 16, background: '#2d2d31', display: 'flex', alignItems: 'center',
            ...textBase(28, 600, S.mono), color: '#e8e8ee', maxWidth: 470, overflow: 'hidden', transform: `scale(${mix(0.8, 1, e)})`, transformOrigin: '0 50%' }}>{s}</div>;
        })}
      </div>
      {(() => {
        const e = springAt(t, c(4) + 0.15, 0.5);
        if (t < c(4) + 0.15) return null;
        return <div style={{ position: 'absolute', left: 1128, top: 440, height: 92, padding: '0 28px 0 16px', borderRadius: 46, background: '#fff', boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', gap: 14,
          transform: `scale(${e > 1 ? e : mix(0.5, 1, clamp(e))})`, opacity: clamp(e * 3), zIndex: 30 }}>
          <Img src={staticFile(TOOLS[3].logo)} style={{ width: 62, height: 62, objectFit: 'contain', borderRadius: 14 }} />
          <span style={{ ...textBase(40, 900), color: S.ink }}>Moli</span>
          <svg width={40} height={40} viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" stroke={S.ink} strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>;
      })()}
    </div>}

    {/* 需要截图、点位置 → 画出来 */}
    {crossOn && <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, zIndex: 60, overflow: 'visible' }}>
      <circle cx={cross.x} cy={cross.y} r={34} stroke={S.accent} strokeWidth={5} fill="none" />
      <path d={`M${cross.x - 62} ${cross.y} H${cross.x - 18} M${cross.x + 18} ${cross.y} H${cross.x + 62} M${cross.x} ${cross.y - 62} V${cross.y - 18} M${cross.x} ${cross.y + 18} V${cross.y + 62}`} stroke={S.accent} strokeWidth={5} strokeLinecap="round" />
    </svg>}
    <ClickRing x={btnPt.x} y={btnPt.y} t={t} at={CLICK} />
    <Label t={t} at={SHOT + 0.05} out={CLICK - 0.1} x={960} y={IMG.y + 30} text="截图" size={52} dark anchor="center" />
    <Label t={t} at={CLICK} out={c(6) + 0.05} x={960} y={IMG.y + 30} text="点这个位置" size={52} dark anchor="center" />
    <Label t={t} at={c(6) + 0.15} out={c(7) - 0.05} x={960} y={IMG.y + 30} text="这时才画出画面" size={52} dark anchor="center" />

    {/* 让 Codex 上网查资料 */}
    {cxIn > 0 && <div style={{ ...sinkStyle(sink), opacity: clamp(cxIn * 3) }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - clamp(cxIn)) * 140}px)` }}>
        <CodexTag x={CX10.x} y={CX10.y - 44 - 22} size={44} />
        <CodexBox box={CX10} t={t} fs={30} text={typed('帮我上网查一下 Rust 最新版本', t, c(7) + 0.3, c(7) + 1.2)} send={send} caret={t < SEND} />
      </div>
      {bcIn > 0 && <>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <path d={`M1240 ${CX10.y} L1240 ${mix(CX10.y, 470, p(t, c(8) + 0.1, c(8) + 0.45))}`} stroke={S.ink} strokeWidth={7} strokeDasharray="18 14" strokeLinecap="round" />
        </svg>
        <BrowserCard box={{ x: 640, y: 170, w: 640, h: 300 }} style={{ opacity: clamp(bcIn * 3), transform: `translateY(${(1 - clamp(bcIn)) * -80}px) scale(${bcIn > 1 ? bcIn : 1})` }}>
          <div style={{ position: 'absolute', left: 40, top: 100, right: 40, bottom: 34, display: 'flex', alignItems: 'center', gap: 24 }}>
            <Img src={staticFile(TOOLS[3].logo)} style={{ width: 120, height: 120, objectFit: 'contain', borderRadius: 26 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={{ ...textBase(46, 900), color: S.ink }}>AI 浏览器</span>
              <span style={{ ...textBase(30, 500), color: S.muted }}>读网页 · 截图 · 点按钮</span>
            </div>
          </div>
        </BrowserCard>
      </>}
    </div>}

    <Sfx name="woosh" at={0.03} volume={0.4} />
    <Sfx name="slide" at={FLY + 0.05} volume={0.35} />
    <Sfx name="pop" at={FLY + 0.35} volume={0.4} />
    <Sfx name="slide" at={c(1) - 0.05} volume={0.35} />
    <Sfx name="pop" at={c(1) + 0.6} volume={0.4} />
    <Sfx name="whoosh-short" at={c(2) - 0.05} volume={0.3} />
    <Sfx name="whoosh-short" at={c(3) + 0.05} volume={0.3} />
    <Sfx name="whoosh-short" at={c(4) - 0.05} volume={0.3} />
    <Sfx name="pop" at={c(4) + 0.35} volume={0.3} />
    <Sfx name="click" at={SHOT} volume={0.5} />
    <Sfx name="click" at={CLICK} volume={0.55} />
    <Sfx name="woosh" at={c(6) + 0.1} volume={0.35} />
    <Sfx name="slide" at={c(7) + 0.05} volume={0.4} />
    <Sfx name="typing" at={c(7) + 0.3} volume={0.3} duration={60} />
    <Sfx name="click" at={SEND} volume={0.5} />
    <Sfx name="pop" at={c(8) + 0.05} volume={0.4} />
    <Sfx name="woosh" at={END - 0.5} volume={0.35} />
  </Frame>;
};

// ================= S11 Hyperframes =================
const HW = { w: 1280, h: 720 };            // hyper-web2video.mp4（官方 Showcase）
const HW_FULL = fit(BIG, { x: 0, y: 0, ...HW });
const HW_TERM = fit(BIG, { x: 173, y: 100, w: 934, h: 520 });
const HTML_CARD: Box = { x: 180, y: 250, w: 720, h: 420 }, VID_CARD: Box = { x: 1020, y: 260, w: 720, h: 405 };
const L_CARD: Box = { x: 120, y: 250, w: 820, h: 461 }, R_CARD: Box = { x: 980, y: 250, w: 820, h: 461 };
const HTML_LINES = ['<section class="hero">', '  <h1>The internet runs…</h1>', '  <p data-anim="fade-up">', '</section>'];
const MY_LINES = ['<ToolIntro i={4} at={0.05} />', '<StarGain value={4482} />', '<Sfx name="pop" at={c(1)} />'];
/** 本期真实画面（tools/stills.mjs 渲出的 S08 一帧），用于“我的视频：AI 写代码 → 渲染” */
function MiniFrame({ box }: { box: Box }) {
  return <div style={{ ...abs(box), borderRadius: 24, background: '#fff', boxShadow: S.shadow, overflow: 'hidden' }}>
    {/* 只取上方 0–900 区域，避开渲出来的字幕条 */}
    <VShot src="media/ep118-frame.png" image w={1920} h={1080} box={{ x: 0, y: 0, w: box.w, h: box.h }} view={fit({ x: 0, y: 0, w: box.w, h: box.h }, { x: 160, y: 0, w: 1600, h: 900 })} radius={0} bg="#fff" />
  </div>;
}
function S11End({ t }: { t: number }) {
  return <>
    <MiniFrame box={L_CARD} />
    <div style={{ ...abs(R_CARD), borderRadius: 24, overflow: 'hidden', boxShadow: S.shadow, background: '#000' }}>
      <Img src={staticFile('media/hyper-spotify.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
    <SideTitle box={L_CARD} text="我的视频：AI 写代码 → 渲染" t={t} at={-5} />
    <SideTitle box={R_CARD} text="Hyperframes：AI 写网页 → 视频" t={t} at={-5} />
    <EqualSign t={t} at={-5} />
  </>;
}
const SideTitle = ({ box, text, t, at }: { box: Box; text: string; t: number; at: number }) => {
  const e = p(t, at, at + 0.35);
  if (e <= 0) return null;
  return <div style={{ position: 'absolute', left: box.x, top: box.y - 96, width: box.w, ...center, opacity: e, transform: `translateY(${(1 - e) * 16}px)` }}>
    <span style={{ ...textBase(40, 900), color: S.ink }}>{text}</span>
  </div>;
};
const EqualSign = ({ t, at }: { t: number; at: number }) => {
  const e = springAt(t, at, 0.5);
  if (t < at) return null;
  return <div style={{ position: 'absolute', left: 960 - 56, top: 480 - 56, width: 112, height: 112, borderRadius: 56, background: S.dark, boxShadow: S.capsuleShadow, ...center,
    transform: `scale(${e > 1 ? e : mix(0.3, 1, clamp(e))})`, opacity: clamp(e * 3), zIndex: 40 }}>
    <span style={{ ...textBase(76, 900), color: '#fff', lineHeight: 1, marginTop: -6 }}>=</span>
  </div>;
};
export const S11: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S11', n);
  const END = segSec('S11');
  const HEY = c(1) + 1.45;
  const cardsIn = springAt(t, c(2) + 0.05, 0.6), cardsOut = q(t, c(3) - 0.1, c(3) + 0.3);
  const bigIn = springAt(t, c(3) + 0.0, 0.55);
  const toCard = quintic(t, c(7) - 0.05, c(7) + 0.45);
  const bigOn = t >= c(3) && toCard < 0.5;
  // 大窗缩成右卡
  const winBox: Box = { x: mix(BIG.x, R_CARD.x, toCard), y: mix(BIG.y, R_CARD.y, toCard), w: mix(BIG.w, R_CARD.w, toCard), h: mix(BIG.h, R_CARD.h, toCard) };
  const kv = (v: View): View => ({ ...v, s: v.s * winBox.w / BIG.w });
  const P1 = c(5) + 1.2, P2 = c(5) + 2.4;    // 歌手卡片、手机应用
  const leftIn = springAt(t, c(7) + 0.6, 0.55);
  const flip = quintic(t, c(8) + 0.75, c(8) + 1.25);   // 代码卡翻成渲染画面
  const termSpot = q(t, c(3) + 0.25, c(3) + 0.5);
  const gk11 = glassK(t, c(9) + 0.3, END - 0.6);
  return <Frame brand={false}>
    {!bigOn && <Brand />}
    <ToolIntro t={t} i={4} at={0.05} fly={c(1) - 0.15} out={c(7) - 0.1} />
    <RepoStars t={t} img="media/gh-hyperframes.png" starCssY={659.2} starCssW={98.8} at={c(1) - 0.1} out={c(2) - 0.12} value={4482} />
    {/* HeyGen 开源 */}
    {(() => {
      const e = springAt(t, HEY, 0.55), o = q(t, c(2) - 0.12, c(2) + 0.28);
      if (t < HEY || o >= 1) return null;
      return <div style={{ ...sinkStyle(o) }}>
        <div style={{ position: 'absolute', left: 1330, top: 250, width: 440, height: 300, borderRadius: 34, background: '#fff', boxShadow: '0 22px 40px rgba(0,0,0,0.2)', overflow: 'hidden',
          transform: `scale(${e > 1 ? e : mix(0.5, 1, clamp(e))}) rotate(4deg)`, opacity: clamp(e * 3), zIndex: 70 }}>
          <Img src={staticFile('media/heygen-logo.png')} style={{ position: 'absolute', left: 30, top: 20, width: 380, height: 230 }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 18, ...center }}><span style={{ ...textBase(34, 900), color: S.accent }}>开源</span></div>
        </div>
      </div>;
    })()}

    {/* 用写网页的方式做视频：HTML → 视频 */}
    {cardsIn > 0 && cardsOut < 1 && <div style={{ ...sinkStyle(cardsOut), opacity: clamp(cardsIn * 3) }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - clamp(cardsIn)) * 120}px)` }}>
        <SideTitle box={HTML_CARD} text="网页代码" t={t} at={c(2) + 0.1} />
        <CodeCard box={HTML_CARD} lines={HTML_LINES} t={t} at={c(2) + 0.2} perLine={0.22} title="index.html" />
        <Arrow x1={HTML_CARD.x + HTML_CARD.w + 24} y1={462} x2={VID_CARD.x - 30} draw={p(t, c(2) + 1.1, c(2) + 1.45)} />
        <SideTitle box={VID_CARD} text="视频" t={t} at={c(2) + 1.4} />
        {t >= c(2) + 1.35 && <div style={{ opacity: p(t, c(2) + 1.35, c(2) + 1.7) }}>
          <VShot src="media/hyper-web2video.mp4" w={HW.w} h={HW.h} box={VID_CARD} view={fit(VID_CARD, { x: 0, y: 0, ...HW })} radius={26} shadow={S.shadow} from={c(2) + 1.35} to={c(3) + 0.5} srcStart={10.45} />
          <div style={{ position: 'absolute', left: VID_CARD.x + VID_CARD.w / 2 - 50, top: VID_CARD.y + VID_CARD.h - 130, width: 100, height: 100, borderRadius: 50, background: '#fffc', ...center, opacity: 1 - p(t, c(2) + 1.8, c(2) + 2.1) }}>
            <svg width={44} height={44} viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z" fill={S.ink} /></svg>
          </div>
        </div>}
      </div>
    </div>}

    {/* 官方演示：给网址 → 宣传片 → 产品页 / 歌手卡片 / 手机应用 */}
    {bigIn > 0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(bigIn * 3), transform: `translateY(${(1 - clamp(bigIn)) * 160}px)` }}>
      <div style={{ ...abs(winBox), borderRadius: 24, overflow: 'hidden', background: '#000', boxShadow: toCard > 0 ? S.shadow : '0 16px 25px rgba(0,0,0,0.1333)' }}>
        <div style={{ position: 'absolute', left: -winBox.x, top: -winBox.y, width: 1920, height: 1080 }}>
          <VShot src="media/hyper-web2video.mp4" w={HW.w} h={HW.h} box={winBox} view={kv(HW_TERM)} radius={0} from={c(3) - 0.1} to={c(4)} srcStart={0.05} rate={0.9}>
            <Spotlight amount={termSpot} rects={[{ x: 190, y: 522, w: 900, h: 46 }]} pad={6} radius={10} feather={8} />
          </VShot>
          <VShot src="media/hyper-web2video.mp4" w={HW.w} h={HW.h} box={winBox} view={kv(HW_FULL)} radius={0} from={c(4)} to={c(4) + 2.2} srcStart={6.6} />
          <VShot src="media/hyper-web2video.mp4" w={HW.w} h={HW.h} box={winBox} view={kv(HW_FULL)} radius={0} from={c(4) + 2.2} to={c(5)} srcStart={14.0} />
          <VShot src="media/hyper-web2video.mp4" w={HW.w} h={HW.h} box={winBox} view={kv(HW_FULL)} radius={0} from={c(5)} to={P1} srcStart={10.25} />
          <VShot src="media/hyper-web2video.mp4" w={HW.w} h={HW.h} box={winBox} view={kv(HW_FULL)} radius={0} from={P1} to={P2} srcStart={15.35} />
          <VShot src="media/hyper-web2video.mp4" w={HW.w} h={HW.h} box={winBox} view={kv(HW_FULL)} radius={0} from={P2} to={c(6) + 0.6} srcStart={20.9} />
          {t >= c(6) + 0.6 && <VShot src="media/hyper-spotify.png" image w={HW.w} h={HW.h} box={winBox} view={kv(HW_FULL)} radius={0} />}
        </div>
      </div>
    </div>}
    {bigOn && <>
      <WinTag t={t} at={c(3) + 0.2} out={c(4) - 0.05} text="给它一个网址" />
      <WinTag t={t} at={c(4) + 0.3} out={c(5) - 0.05} text="做成宣传片" />
      <WinTag t={t} at={c(5) + 0.1} out={P1 - 0.05} text="产品页" />
      <WinTag t={t} at={P1 + 0.05} out={P2 - 0.05} text="歌手卡片" />
      <WinTag t={t} at={P2 + 0.05} out={c(6) + 0.6} text="手机应用" />
    </>}

    {/* 我的视频：AI 写代码 → 渲染（左），Hyperframes：网页 → 视频（右） */}
    <SideTitle box={R_CARD} text="Hyperframes：AI 写网页 → 视频" t={t} at={c(7) + 0.45} />
    {leftIn > 0 && <div style={{ opacity: clamp(leftIn * 3), transform: `translateX(${(1 - clamp(leftIn)) * -200}px)` }}>
      <SideTitle box={L_CARD} text="我的视频：AI 写代码 → 渲染" t={t} at={c(7) + 0.65} />
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${L_CARD.x + L_CARD.w / 2}px ${L_CARD.y + L_CARD.h / 2}px`, transform: `scaleX(${flip < 0.5 ? 1 - flip * 2 : flip * 2 - 1})` }}>
        {flip < 0.5 ? <CodeCard box={L_CARD} lines={MY_LINES} t={t} at={c(7) + 0.8} perLine={0.3} title="Remotion · 本期场景代码" style={{ background: '#f6f8fa' }} />
          : <MiniFrame box={L_CARD} />}
      </div>
    </div>}
    <EqualSign t={t} at={c(9) + 0.1} />
    {/* 毛玻璃④：两张对比卡压黑玻璃，白色磨砂卡托“思路几乎一模一样”；撤掉后回到两卡 + 等号，与 S12 首帧同态 */}
    <Glass k={gk11} white />
    <GlassTitle k={gk11} variant="pill" text="思路几乎一模一样" keyWord="一模一样" size={96} />

    <Sfx name="woosh" at={0.03} volume={0.4} />
    <Sfx name="slide" at={c(1) - 0.1} volume={0.35} />
    <Sfx name="pop" at={c(1) + 0.3} volume={0.4} />
    <Sfx name="pop" at={HEY} volume={0.45} />
    <Sfx name="slide" at={c(2) + 0.05} volume={0.35} />
    <Sfx name="whoosh-short" at={c(2) + 1.1} volume={0.3} />
    <Sfx name="woosh" at={c(3)} volume={0.4} />
    <Sfx name="whoosh-short" at={c(5)} volume={0.3} />
    <Sfx name="whoosh-short" at={P1} volume={0.3} />
    <Sfx name="whoosh-short" at={P2} volume={0.3} />
    <Sfx name="slide" at={c(7) - 0.05} volume={0.4} />
    <Sfx name="whoosh-short" at={c(8) + 0.75} volume={0.35} />
    <Sfx name="pop" at={c(9) + 0.1} volume={0.5} />
    <Sfx name="pop" at={c(9) + 0.5} volume={0.4} />
  </Frame>;
};

// ================= S12 收尾 =================
export const S12: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S12', n);
  const prev = q(t, 0, 0.45);
  const up = quintic(t, c(7) - 0.05, c(7) + 0.5);
  const rowY = mix(305, 100, up);
  const TW = 320;                                   // 卡宽（整组：标题 185 / 卡 305–683 / 角色胶囊 705–775，中心约 y 455）
  const tileAt = (i: number) => rowTile(i, rowY, TW, 40);
  const pick = c(6) + 1.0;
  const tile0 = tileAt(0);
  const CX12: Box = { x: 530, y: 600, w: 860, h: 176 };
  const curA = quintic(t, c(6) + 0.3, pick - 0.05);
  const cur = { x: mix(1300, tile0.x + 200, curA), y: mix(860, tile0.y + 230, curA) };
  const press = t >= pick && t < pick + 0.16 ? 1 : 0;
  const cxIn = springAt(t, c(7) + 0.2, 0.6);
  const SEND = c(7) + 2.0;
  const send = t >= SEND && t < SEND + 0.18 ? 1 : 0;
  const rolesOut = q(t, c(7) - 0.1, c(7) + 0.2);
  return <Frame>
    {prev < 1 && <div style={{ ...sinkStyle(prev) }}><S11End t={9} /></div>}
    <BlackPill t={t} cx={960} cy={185} text="这周的五个项目" keyWord="五个项目" size={60} at={0.45} out={c(7) - 0.15} />
    {TOOLS.map((tl, i) => {
      const a = 0.3 + i * 0.09, e = springAt(t, a, 0.6);
      if (t < a) return null;
      const box = tileAt(i);
      const sayAt = c(i + 1), sayEnd = c(i + 2);
      const lift = t >= c(6) ? clamp((t - pick) / 0.25) * (i === 0 ? 1 : 0) : p(t, sayAt, sayAt + 0.3) * (1 - p(t, sayEnd - 0.1, sayEnd + 0.2));
      const dim = i === 0 ? 0 : 0.6 * clamp((t - pick) / 0.3);
      const fall = (1 - clamp(e)) * -520;
      return <React.Fragment key={i}>
        <ProjectTile box={{ ...box, y: box.y + fall }} i={i} lift={lift} dim={dim} style={{ opacity: clamp(e * 3), transform: `translateY(${-lift * 26}px) rotate(${(1 - clamp(e)) * (i - 2) * 6}deg)` }} />
        {(() => {
          const ra = sayAt + 0.25, re = p(t, ra, ra + 0.35);
          if (re <= 0 || rolesOut >= 1) return null;
          const fs = 32, w = textWidth(tl.role, fs) * 1.03 + 44;
          return <div style={{ position: 'absolute', left: box.x + box.w / 2 - w / 2, top: box.y + box.h + 22, width: w, height: 70, borderRadius: 35, background: S.dark, boxShadow: S.capsuleShadow, ...center,
            opacity: re * (1 - rolesOut) * mix(1, 0.45, dim), transform: `translateY(${(1 - re) * 18}px)` }}>
            <span style={{ ...textBase(fs, 900), color: '#fff' }}>{tl.role}</span>
          </div>;
        })()}
      </React.Fragment>;
    })}
    {t >= c(6) + 0.3 && t < c(7) + 0.3 && <Cursor x={cur.x} y={cur.y} press={press} />}
    <ClickRing x={tile0.x + 200} y={tile0.y + 230} t={t} at={pick} />
    {cxIn > 0 && <div style={{ opacity: clamp(cxIn * 3), transform: `translateY(${(1 - clamp(cxIn)) * 140}px)` }}>
      <CodexTag x={CX12.x} y={CX12.y - 44 - 22} size={44} />
      <CodexBox box={CX12} t={t} fs={30} text={typed('帮我装好 REA', t, c(7) + 0.45, c(7) + 1.3)} send={send} caret={t < SEND} />
    </div>}
    {/* 发送后的结果：Codex 回一句，REA 卡打勾，然后停稳到段尾 */}
    {(() => {
      const e = p(t, SEND + 0.4, SEND + 0.8);
      if (e <= 0) return null;
      return <div style={{ position: 'absolute', left: CX12.x + 6, top: CX12.y + CX12.h + 30, display: 'flex', alignItems: 'center', gap: 20, opacity: e, transform: `translateY(${(1 - e) * 14}px)` }}>
        <CodexLogo size={52} />
        <span style={{ ...textBase(42, 600), color: S.ink }}>好的，开始安装 REA…</span>
      </div>;
    })()}
    <Check x={tile0.x + tile0.w - 26} y={tile0.y} r={34} t={t} at={SEND + 0.7} dark />

    {TOOLS.map((_, i) => <Sfx key={i} name="pop" at={0.3 + i * 0.09} volume={0.22} />)}
    <Sfx name="woosh" at={0.05} volume={0.35} />
    {[1, 2, 3, 4, 5].map((n) => <Sfx key={n} name="pop" at={c(n) + 0.25} volume={0.35} />)}
    <Sfx name="click" at={pick} volume={0.55} />
    <Sfx name="slide" at={c(7) + 0.2} volume={0.4} />
    <Sfx name="typing" at={c(7) + 0.45} volume={0.3} duration={55} />
    <Sfx name="click" at={SEND} volume={0.5} />
    <Sfx name="pop" at={SEND + 0.4} volume={0.4} />
    <Sfx name="pop" at={SEND + 0.7} volume={0.4} />
  </Frame>;
};
