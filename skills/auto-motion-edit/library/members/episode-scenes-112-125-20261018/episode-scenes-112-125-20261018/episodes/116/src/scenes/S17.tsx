// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S17：第四件“Codex 也变好”——Codex 复刻录屏（v2b viewAt 镜头 + 逐帧取源时间）→ 本期弹出动画（5 个组件从聊天里的播放器原位飞出成卡并播放）
//      → T14f Gauge 本期适配（40→60，“Codex 输出质量（Fred 打分）”）→ T13a StackLayers 本期适配（底座 FredTalk Skill + 组件库，上面 Opus 5.5 / Codex / 其他 Agent）。
// 首帧 = S16 末态章节胶囊；胶囊长成录屏窗，推近读 Fred 的提示词 → 快速滚到“5 条都做完了” → 5 张卡弹出 → 卡收拢成仪表卡 → 仪表卡压扁成底座 → 三块落上去点亮、一起抬起。
// 平台安全（硬规则）：
//   ① 录屏只取两个源区间：0–1.0s 停帧（提示词）和 1.9–4.0s（快速滚动），之后停在 4.0s 这一帧。源时间由 srcAt() 统一给，最大 4.0s——
//      约 5.0–7.0s 那条含服务器登录信息的用户消息、末尾出现的服务器 IP（约 11s 后）都不在取用范围内，任何一帧都不会解码到。
//   ② 输入框左下“完全访问”：输入框不随聊天滚动，位置固定，整段每一帧用实心白块盖住（源像素 700–845 × 1008–1064）。
import React from 'react';
import { Freeze, OffthreadVideo, staticFile } from 'remotion';
import { cue, cueEnd } from '../lib/shell';
import { S, clamp, mix, p, q, quintic } from '../kit/theme';
import { Box, Brand, Frame, Pill, Sfx, Spotlight, Surface, textBase, useT } from '../kit/ui';
import { CHAPTER_PILL } from '../components/handoff';
import { WIN, overshoot, toScreen, viewAt, type View } from '../components/v2b-kit';
import { ChapterPill } from '../components/s15-Chapter';
import { boxLerp } from '../components/s14-Shelf';
import { Gauge116 } from '../components/s17-Gauge';
import { BASE_FRONT, Stack116 } from '../components/s17-Stack';
import { S16_CHAPTER } from './S16';

const ID = 'S17';
const SW = 1920, SH = 1080;              // 录屏逻辑像素（4K 原件按 1920 坐标铺）
const REC = 'media/codex-recut-4k.mp4';
const SRC_MAX = 4.0;                     // 绝对上限：不取 4.0s 之后的任何源帧
/** “完全访问”遮挡（源像素，输入框固定不动） */
const FULL_ACCESS_MASK = { x: 700, y: 1008, w: 145, h: 56 };
/** 4.0s 帧里的位置（源像素，实测 qc/self/C/codex/g_4.0.png） */
const DONE_LINE = { x: 645, y: 46, w: 730, h: 40 };        // “5 条都做完了……”
const PLAYER = { x: 648, y: 262, w: 1004, h: 565 };        // 第 1 个内嵌播放器（16:9 画面区）
/** 1.0s 帧里 Fred 的提示词气泡 */
const PROMPT = { x: 963, y: 128, w: 732, h: 219 };

/** 段内秒 → 录屏源秒（唯一入口，夹在 [0, SRC_MAX]） */
function srcAt(t: number, A: number, B: number) {
  const v = t < A ? 1.0 : t < B ? mix(1.9, SRC_MAX, (t - A) / (B - A)) : SRC_MAX;
  return clamp(v, 0, SRC_MAX);
}

function RecPlane({ view, src, children }: { view: View; src: number; children?: React.ReactNode }) {
  const { box, fx, fy, s } = view;
  const f = Math.round(Math.min(src, SRC_MAX) * 60);
  return <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: view.r ?? 24, overflow: 'hidden', background: '#fff', boxShadow: S.shadow }}>
    <div style={{ position: 'absolute', left: box.w / 2 - fx * s, top: box.h / 2 - fy * s, width: SW, height: SH, transformOrigin: '0 0', transform: `scale(${s})` }}>
      <Freeze frame={f}><OffthreadVideo muted src={staticFile(REC)} style={{ width: SW, height: SH, display: 'block' }} /></Freeze>
      <div style={{ position: 'absolute', left: FULL_ACCESS_MASK.x, top: FULL_ACCESS_MASK.y, width: FULL_ACCESS_MASK.w, height: FULL_ACCESS_MASK.h, background: '#fff' }} />
      {children}
    </div>
  </div>;
}

// 5 段 Codex 复刻组件（按录屏里的出现顺序）
const FIVE = [
  { src: 'codex5/T09x-ContextDock.mp4', label: '材料给齐，任务才具体' },
  { src: 'codex5/T05x-ResultRegistration.mp4', label: '两份结果对齐比较' },
  { src: 'codex5/T13x-ModelSocket.mp4', label: '换模型，调用方式不重写' },
  { src: 'codex5/T10x-SubtitlePatch.mp4', label: '只改字幕，声音不动' },
  { src: 'codex5/T04x-RecipeFold.mp4', label: '读稿流程收成 Skill' },
];
const CARD_W = 540, CARD_H = 303.75, GX = 30, LBL_H = 54;
const cardBox = (k: number): Box => {
  const row = k < 3 ? 0 : 1;
  const n = row === 0 ? 3 : 2;
  const x0 = 960 - (n * CARD_W + (n - 1) * GX) / 2;
  const col = row === 0 ? k : k - 3;
  return { x: x0 + col * (CARD_W + GX), y: 96 + row * (CARD_H + LBL_H + 34), w: CARD_W, h: CARD_H };
};
/** 仪表白卡（卡片收拢后长出来；随后压扁成底座） */
const GAUGE_CARD: Box = { x: 260, y: 96, w: 1400, h: 790 };

export const S17: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue(ID, n);
  const c1 = c(1), c2 = c(2), c3 = c(3), c4 = c(4), c5 = c(5), c6 = c(6);

  // —— 胶囊 → 录屏窗 ——
  const G0 = 0.7;
  const open = quintic(t, G0, G0 + 0.6);
  const FULL: View = { box: WIN, fx: SW / 2, fy: SH / 2, s: WIN.w / SW, r: 24 };
  const SCROLL_A = c2 - 0.05, SCROLL_B = SCROLL_A + 1.05;   // 1.9→4.0s 源，2 倍速 ≈ 1.05s（纯滚动 ≤ 2s）
  let view: View;
  if (t < G0 + 0.6) {
    const box = boxLerp(CHAPTER_PILL, WIN, open);
    view = { box, fx: SW / 2, fy: SH / 2, s: box.w / SW, r: mix(CHAPTER_PILL.h / 2, 24, open) };
  } else {
    view = viewAt(t, FULL, [
      { t: c1 - 0.1, dur: 0.6, to: { fx: PROMPT.x + PROMPT.w / 2, fy: PROMPT.y + PROMPT.h / 2 + 10, s: 2.05 } },
      { t: SCROLL_A, dur: 0.5, to: { fx: 1172, fy: 520, s: 1.25 } },
      { t: SCROLL_B, dur: 0.55, to: { fx: 1150, fy: 470, s: 1.15 } },
    ]);
  }
  const src = srcAt(t, SCROLL_A, SCROLL_B);
  const veil = 1 - q(t, G0 + 0.2, G0 + 0.55);
  const doneSpot = p(t, SCROLL_B + 0.4, SCROLL_B + 0.7) * (1 - p(t, c3 - 0.75, c3 - 0.5));

  // —— 5 张卡弹出 ——
  const popAt = FIVE.map((_, k) => c3 - 0.6 + k * 0.3);
  const dim = p(t, popAt[0] - 0.1, popAt[0] + 0.3);
  const CONV = c4 + 0.55;                                    // 卡收拢、录屏沉下去
  const conv = q(t, CONV, CONV + 0.45);
  const sink = q(t, CONV, CONV + 0.55);
  const gaugeIn = overshoot(t, CONV + 0.2, 0.42, 0.2, 0.03);
  const pl0 = toScreen(view, PLAYER.x, PLAYER.y), pl1 = toScreen(view, PLAYER.x + PLAYER.w, PLAYER.y + PLAYER.h);
  const plBox: Box = { x: pl0.x, y: pl0.y, w: pl1.x - pl0.x, h: pl1.y - pl0.y };

  // —— 仪表 → 底座 → 三块 ——
  const SQ = c5 - 0.25;                                     // 仪表卡压扁成底座
  const squash = q(t, SQ, SQ + 0.5);
  const markAt = c4 + 2.05, sweepAt = c4 + 2.55;            // 口播“40 分”/“60 分”
  const land = [c5 + 0.75, c6 + 0.05, c6 + 0.55];
  const word = (k: number, n: number, a: number, b: number) => a + (k / n) * (b - a);
  const lit = [word(18, 30, c5, cueEnd(ID, 5)) - 0.2, c6 + 1.75, c6 + 1.95];
  const liftAt = c6 + 1.95;
  const brandOn = (1 - clamp((t - G0) / 0.25)) + clamp((t - (CONV + 0.3)) / 0.3);

  return <Frame brand={false}>
    {/* 录屏窗（汇聚时整张沉出画面） */}
    {t < G0 && <ChapterPill text={S16_CHAPTER} />}
    {t >= G0 && sink < 1 && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 540px', transform: `translateY(${1150 * sink * sink}px) scale(${mix(1, 0.8, sink)})` }}>
      <RecPlane view={view} src={src}>
        <Spotlight rects={[DONE_LINE]} amount={doneSpot} pad={8 / view.s} radius={10 / view.s} feather={6 / view.s} />
      </RecPlane>
      {/* 胶囊的黑面：窗长开时退掉；弹卡时整窗压暗 */}
      <div style={{ position: 'absolute', left: view.box.x, top: view.box.y, width: view.box.w, height: view.box.h, borderRadius: view.r, background: S.dark, opacity: Math.max(veil, 0.55 * dim) }} />
      {open < 0.35 && <ChapterPill text={S16_CHAPTER} box={view.box} hide={clamp((t - G0) / 0.15)} radius={view.r} />}
    </div>}

    {/* 5 张卡：从录屏里的播放器原位放大飞出，播放 Codex 做出来的那一段 */}
    {FIVE.map((it, k) => {
      const a = popAt[k];
      if (t < a || conv >= 1) return null;
      const e = overshoot(t, a, 0.5, 0.22, 0.04);
      const end = cardBox(k);
      const b = boxLerp(plBox, end, clamp(e));
      const sc = 1 + (e - clamp(e)) * 0.6;
      const cc = { x: 960, y: 480 };
      const bx = boxLerp(b, { x: cc.x - 60, y: cc.y - 34, w: 120, h: 68 }, conv);
      const f = Math.round(Math.min(7.9, 0.5 + (t - a)) * 60);
      const lbl = p(t, a + 0.35, a + 0.6) * (1 - clamp(conv * 3));
      return <React.Fragment key={k}>
        <div style={{ position: 'absolute', left: bx.x, top: bx.y, width: bx.w, height: bx.h, borderRadius: 18, overflow: 'hidden', background: '#fff', zIndex: 50 + k,
          boxShadow: '0 22px 40px 0 rgba(0,0,0,0.25)', transform: `scale(${sc})`, opacity: 1 - clamp((conv - 0.8) / 0.2) }}>
          <div style={{ width: 1920, height: 1080, transform: `scale(${bx.w / 1920})`, transformOrigin: '0 0' }}>
            <Freeze frame={f}><OffthreadVideo muted src={staticFile(it.src)} style={{ width: 1920, height: 1080, display: 'block' }} /></Freeze>
          </div>
        </div>
        {lbl > 0 && <Pill box={{ x: end.x, y: end.y + end.h + 12, w: end.w, h: LBL_H }} style={{ zIndex: 60, opacity: lbl, transform: `translateY(${(1 - lbl) * 14}px)` }}>
          <span style={{ ...textBase(32, 900), color: '#fff' }}>{it.label}</span>
        </Pill>}
      </React.Fragment>;
    })}

    {/* 仪表卡 → 压扁成底座（黑板） */}
    {t >= CONV + 0.2 && squash < 1 && (() => {
      const b = boxLerp(GAUGE_CARD, BASE_FRONT, squash);
      const s = mix(0.3, 1, clamp(gaugeIn)) * (1 + (gaugeIn - clamp(gaugeIn)) * 0.5);
      return <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 495px', transform: `scale(${squash > 0 ? 1 : s})`, opacity: clamp((t - CONV - 0.2) / 0.1), zIndex: 70 }}>
        <Surface box={b} radius={mix(24, 22, squash)}>
          <div style={{ position: 'absolute', left: -b.x, top: -b.y, width: 1920, height: 1080, opacity: 1 - clamp(squash * 4) }}>
            <Gauge116 t={t} appear={CONV + 0.35} markAt={markAt} sweepAt={sweepAt} />
          </div>
          <div style={{ position: 'absolute', inset: 0, background: S.dark, opacity: q(t, SQ + 0.05, SQ + 0.35) }} />
        </Surface>
      </div>;
    })()}
    {squash >= 1 && <Stack116 t={t} baseText={p(t, SQ + 0.5, SQ + 0.9)} land={land} lit={lit} liftAt={liftAt} />}

    {brandOn > 0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(brandOn), zIndex: 900 }}><Brand /></div>}

    <Sfx name="woosh" at={G0} volume={0.45} />
    <Sfx name="whoosh-short" at={c1 - 0.1} volume={0.35} />
    <Sfx name="whoosh-short" at={SCROLL_A} volume={0.35} />
    <Sfx name="whoosh-short" at={SCROLL_B} volume={0.3} />
    {popAt.map((a, k) => <Sfx key={k} name="pop" at={a} volume={0.4} />)}
    <Sfx name="woosh" at={CONV} volume={0.45} />
    <Sfx name="whoosh-short" at={sweepAt} volume={0.4} />
    <Sfx name="ding" at={sweepAt + 0.7} volume={0.45} keep />{/* 全片唯一保留的“叮”：60 分落定 */}
    <Sfx name="slide" at={SQ} volume={0.4} />
    {land.map((a, k) => <Sfx key={`l${k}`} name="pop" at={a + 0.35} volume={0.4} />)}
    <Sfx name="woosh" at={lit[0]} volume={0.35} />
    <Sfx name="woosh" at={liftAt} volume={0.4} />
  </Frame>;
};
