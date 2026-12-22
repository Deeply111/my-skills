// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 122 豆包秀肌肉 v10-4K（public/media 换成 4K60 素材：沙盘按 capture60.cjs 3840×2160@60 重拍、录屏取 结果.mp4 原片；时间轴同 v10。原注释：v8 画面与时间轴不变，口播换成 Fred 真人录音 261016_0813_MIX，见 03_制作过程/real-voice-0813）：豆包 logo 开场（五选一，叠在口播头 1 秒）→ 豆包主端真实录屏「结果.mp4」（108 大播放窗）+ TTS 口播；v4 起沙盘每镜也配一句口播，标题胶囊移到画面上沿给字幕让位 → 推进产物卡片接沙盘 → 6 段沙盘实录 + T20i 黑胶囊标题。
// 沙盘画面是豆包产物 HTML 的逐帧确定性录制（03_制作过程/sandbox-capture），不是重画。
import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useVideoConfig } from 'remotion';
import { S, clamp, mix, quintic, springAt } from './kit/theme';
import { INTRO_END, Intro, LogoIntro } from './components/LogoIntros';
import { ClickRing, Cursor, Fonts, Frame, Sfx, useT } from './kit/ui';
import { TitlePill } from './components/TitlePill';
import { fullscreenVideoWindowGeometry } from './components/fullscreen-video-window-geometry';
import { SmileySubtitle } from './lib/SmileySubtitle';

export const T = {
  doubao: [0, 8.0],   // v7：录屏 1.2 倍速，8s 切沙盘
  shots: [
    { id: 'A_overview', len: 6.0, title: '整个西安，装进一张桌子', hl: '整个西安', max: 84 },
    { id: 'B_oldcity', len: 6.0, title: '钟楼、鼓楼、城墙，一座座立起来', hl: '', max: 84 },
    { id: 'C_dayan', len: 6.0, title: '点一下，看点和攻略全都有', hl: '点一下', max: 84 },
    { id: 'D_qinling', len: 6.0, title: '连秦岭的松林都种上了', hl: '秦岭', max: 84 },
    { id: 'E1_buye', len: 4.0, title: '16 个景点，豆包一句话生成', hl: '豆包', max: 84 },
    { id: 'E2_drum', len: 4.0, title: '3D 建模小白们也可以复刻这种高级产物了，快去试试', hl: '快去试试', max: 64 },
  ],
  voiceAt: 0,         // v6：口播和 BGM 都从 0s 开始，logo 开场叠在口播上
  drop: 17.4,         // 音乐 17.4s 的鼓点（混音 A 用：沙盘第一镜起点）
  total: 40.0,
} as const;

// 口播分句：voice-0 开头整句（试听版 1「满血agent-重抽」），voice-1..5 沙盘各镜一句，镜头切入后 0.5s 开口
// 字幕时间是各句音频内的相对时间（千问词级对齐，03_制作过程/real-voice-0813/qwen-asr）
const SHOT_AT = (i: number) => T.doubao[1] + T.shots.slice(0, i).reduce((a, s) => a + s.len, 0);
const VOICES: { at: number; cues: [number, number, string][] }[] = [
  { at: T.voiceAt, cues: [[0.2, 3.0, '现在豆包已经升级成满血agent了'], [3.0, 5.16, '新用户还可以免费领 30 天会员'], [5.16, 6.64, '既然不担心我的 token 了'], [6.64, 8.1, '那我可得整波大的了']] },
  // 第一镜这句晚 0.2s 开口：开头口播尾巴会压进第一镜约 0.2s
  { at: SHOT_AT(0) + 0.7, cues: [[0.08, 2.98, '你看她直接把整个西安搬到了一张桌子上']] },
  { at: SHOT_AT(1) + 0.5, cues: [[0.08, 3.5, '钟楼、鼓楼、城墙一座一座全给立起来了']] },
  { at: SHOT_AT(2) + 0.5, cues: [[0.14, 3.76, '随便点一个景点看点、门票、攻略全都有']] },
  { at: SHOT_AT(3) + 0.5, cues: [[0.12, 3.06, '连秦岭的松树林都一棵一棵给种上了']] },
  { at: SHOT_AT(4) + 0.5, cues: [[0.07, 2.67, '这么多景点就是我一句话让豆包做的'], [2.67, 5.93, '3D 小白也能复刻你们赶紧去试一试吧']] },
];
const SUBS = VOICES.flatMap(v => v.cues.map(([a, b, text]) => ({ startSeconds: v.at + a, endSeconds: v.at + b, text })));
const VOICE_LEN = [8.1, 2.98, 3.5, 3.76, 3.06, 5.93];
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
// 沙盘段口播时音乐压低的程度 0..1（前 0.25s 斜坡压下，说完 0.3s 抬回）
const duckAt = (s: number) => VOICES.slice(1).reduce((m, v, i) => Math.max(m,
  interpolate(s, [v.at - 0.25, v.at, v.at + VOICE_LEN[i + 1], v.at + VOICE_LEN[i + 1] + 0.3], [0, 1, 1, 0], CLAMP)), 0);

const sec = (s: number, fps: number) => Math.round(s * fps);

// 豆包录屏段：录屏从 0s 起播，开场（LogoIntros 五选一）叠在头 1 秒；108 大播放窗；先推近顶部指令气泡读清指令，原速滚过 agent 执行过程，结尾推进生成的 HTML 文件卡片，交给沙盘第一镜
const XFADE = 0.35; // 推进卡片的最后 0.35s 叠入沙盘第一镜
const DEMO_RATE = 1.2, DEMO_LEN = 9.933333 / DEMO_RATE; // 结果.mp4 从 0.45s 起（跳过桌面切入动画）
function DoubaoDemo({ intro }: { intro: Intro }) {
  const t = useT();
  const g = fullscreenVideoWindowGeometry(1920, 1080);
  const k = g.width / 1920;                       // 录屏像素 → 窗内像素
  const input = { x: 1420 * k, y: 330 * k };      // 顶部指令气泡中心
  const card = { x: 776 * k, y: 374 * k, w: 613 * k }; // 生成的 HTML 文件卡片
  const len = T.doubao[1] - T.doubao[0];
  const zi = quintic(t, INTRO_END[intro] + 0.15, INTRO_END[intro] + 1.35); // 开场结束后：从指令气泡拉回全窗
  const zo = quintic(t, len - 0.8, len);          // 结尾：推进产物卡片（录屏约 7.0s 停稳，7.2s 起推）
  const zIn = mix(1.32, 1, zi);
  const zOut = mix(1, 1920 / card.w, zo);
  const fx = mix(mix(input.x, g.width / 2, zi), card.x, zo);
  const fy = mix(mix(input.y, g.height / 2, zi), card.y, zo);
  const z = zIn * zOut;
  // 镜头中心夹在窗内，避免露出窗外空白（推进卡片时放开）
  const cx = zo > 0 ? fx : clamp(fx, g.width / 2 / z, g.width - g.width / 2 / z);
  const cy = zo > 0 ? fy : clamp(fy, g.height / 2 / z, g.height - g.height / 2 / z);
  const winScale = mix(1, 1920 / g.width, zo);    // 窗口同时铺满画面
  const radius = g.borderRadius * (1 - zo);
  const inner = <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0',
      transform: `translate(${g.width / 2}px, ${g.height / 2}px) scale(${z}) translate(${-cx}px, ${-cy}px)` }}>
      {t < DEMO_LEN - 0.05
        ? <OffthreadVideo muted src={staticFile('media/doubao-result-1080.mp4')} playbackRate={DEMO_RATE} style={{ width: '100%', height: '100%' }} />
        : <Img src={staticFile('media/doubao-result-last.png')} style={{ width: '100%', height: '100%' }} />}
    </div>
  </div>;
  const win = <AbsoluteFill style={{ background: '#fff' }}>
    <div style={{
      position: 'absolute', left: g.left, top: g.top, width: g.width, height: g.height, borderRadius: radius,
      boxShadow: g.boxShadow, overflow: 'hidden', background: '#fff',
      transform: `scale(${winScale})`, transformOrigin: '50% 50%',
    }}>{inner}<VipPopup w={g.width} h={g.height} /></div>
  </AbsoluteFill>;
  return <AbsoluteFill style={{ background: '#fff' }}>
    <LogoIntro intro={intro} win={win} inner={inner} g={g} />
    {t > len - XFADE && <OffthreadVideo muted src={staticFile('media/A_overview.mp4')} style={{
      position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: quintic(t, len - XFADE, len) }} />}
    <Sfx name="woosh" at={len - 0.75} volume={0.45} />
  </AbsoluteFill>;
}

// 口播“新用户还可以免费领 30 天会员”（3.24–5.4s）时，录屏窗内弹出豆包 30 天会员弹窗：
// 底下录屏照常滚动，加 42% 黑色蒙版；弹窗弹入 → 停留时轻微推近 → 缩小淡出
const VIP = [3.05, 5.45] as const;
function VipPopup({ w, h }: { w: number; h: number }) {
  const t = useT();
  const [a, b] = VIP;
  const e = springAt(t, a, 0.6);
  const x = quintic(t, b, b + 0.25);
  if (t < a || x >= 1) return null;
  const W = 1040, H = W * 1680 / 2352;
  const hold = mix(1, 1.025, clamp((t - a) / (b - a)));
  return <>
    <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: 0.42 * clamp((t - a) / 0.25) * (1 - x) }} />
    <div style={{
      position: 'absolute', left: (w - W) / 2, top: (h - H) / 2, width: W, height: H, borderRadius: 30,
      boxShadow: '0 30px 80px rgba(0,0,0,.38)', opacity: clamp((t - a) / 0.12) * (1 - x),
      transform: `translateY(${(1 - e) * 50 - x * 16}px) scale(${mix(0.86, 1, e) * hold * mix(1, 0.94, x)})`,
    }}>
      <Img src={staticFile('media/doubao-vip-popup.png')} style={{ width: '100%', height: '100%' }} />
    </div>
    <Sfx name="pop" at={a + 0.02} volume={0.45} />
    <Sfx name="whoosh-short" at={b - 0.02} volume={0.25} />
  </>;
}

// 沙盘一镜：全屏实录 + 标题胶囊；C 镜加光标点击大雁塔
function Shot({ id, len, title, hl, max, index }: { id: string; len: number; title: string; hl: string; max: number; index: number }) {
  const t = useT();
  const last = index === T.shots.length - 1;
  const { fps } = useVideoConfig();
  return <AbsoluteFill style={{ background: '#e9e2d3' }}>
    {/* 第一镜在豆包段末尾已叠入 XFADE 秒，这里接着往下放 */}
    <OffthreadVideo muted src={staticFile(`media/${id}.mp4`)} startFrom={index === 0 ? Math.round(XFADE * fps) : 0} style={{ width: '100%', height: '100%' }} />
    <div style={{ position: 'absolute', width: 1920, height: 1080, transformOrigin: '0 0', transform: `scale(${useVideoConfig().width / 1920})` }}>
      {id === 'C_dayan' && <ClickTo t={t} />}
      <TitlePill y={132} title={title} highlight={hl} max={max} at={index === 0 ? 0.45 : 0.3} out={last ? undefined : len - 0.35} />
    </div>
    {index > 0 && <Sfx name="whoosh-short" at={0} volume={0.25} />}
  </AbsoluteFill>;
}

// 光标从右下滑到大雁塔标记，0.8s（录制里 selectSpot 的那一帧）按下
function ClickTo({ t }: { t: number }) {
  const at = 0.8;
  const target = { x: 0.51355 * 1920, y: 0.56762 * 1080 };
  const m = quintic(t, 0.05, at - 0.05);
  const x = mix(1420, target.x, m), y = mix(900, target.y, m);
  const press = clamp(1 - Math.abs(t - at) / 0.12);
  const hide = clamp((t - 1.9) / 0.3);
  return <>
    <ClickRing x={target.x} y={target.y} t={t} at={at} />
    <div style={{ opacity: 1 - hide }}><Cursor x={x - 6} y={y - 4} press={press} /></div>
    <Sfx name="click" at={at} volume={0.5} />
  </>;
}

// 两版混音给 Fred 选：
// A 口播干净：口播段没有音乐，切到沙盘那一刻从歌曲 17.4s 的鼓点直接进
// B 音乐垫底：歌曲从 0:00 开始铺，口播下压低，口播结束后抬起来
export type Mix = 'A' | 'B';
export function Ep122({ mix = 'B', intro = 'C' }: { mix?: Mix; intro?: Intro }) {
  const { fps, width } = useVideoConfig();
  let at = T.doubao[1];
  const fadeOut = (s: number) => interpolate(s, [T.total - 1.2, T.total], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const volB = (f: number) => {
    const s = f / fps;
    // 开头口播段 0.22；沙盘段平时 0.72，镜内口播时压到 0.4（前后 0.25s 斜坡）
    const base = interpolate(s, [0, T.doubao[1] - 0.5, T.doubao[1] + 0.2], [0.22, 0.22, 0.72], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return (base + (0.4 - base) * duckAt(s)) * fadeOut(s);
  };
  const volA = (f: number) => 0.8 * fadeOut(T.doubao[1] + f / fps);
  return <AbsoluteFill style={{ background: '#fff' }}>
    <Fonts />
    <Sequence from={sec(T.doubao[0], fps)} durationInFrames={sec(T.doubao[1] - T.doubao[0], fps)}>
      <DoubaoDemo intro={intro} />
    </Sequence>
    {T.shots.map((s, i) => {
      const from = at; at += s.len;
      return <Sequence key={s.id} from={sec(from, fps)} durationInFrames={sec(s.len, fps)}>
        <Shot {...s} index={i} />
      </Sequence>;
    })}
    <AbsoluteFill style={{ transformOrigin: '0 0', transform: `scale(${width / 1920})`, width: 1920, height: 1080 }}>
      <SmileySubtitle cues={SUBS} />
    </AbsoluteFill>
    {VOICES.map((v, i) => <Sequence key={i} from={sec(v.at, fps)}><Audio src={staticFile(`media/voice-${i}.wav`)} /></Sequence>)}
    {mix === 'A'
      ? <Sequence from={sec(T.doubao[1], fps)}><Audio src={staticFile('media/bgm.mp3')} startFrom={sec(T.drop, fps)} volume={volA} /></Sequence>
      : <Audio src={staticFile('media/bgm.mp3')} volume={volB} />}
  </AbsoluteFill>;
}
