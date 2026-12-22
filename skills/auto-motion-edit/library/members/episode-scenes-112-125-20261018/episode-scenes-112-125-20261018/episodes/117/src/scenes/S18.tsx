// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S18：动作来源 = INT03 CodexFullWindowFlow（Codex 回复里出代码块）+ T09l 复制按钮变“已复制”+ T17b 终端运行（粘贴、回车、输出按行往上跳）
//      + Mac 最小化吸入 Dock（本期写）+ T09n WaitSkip 的快进时钟（叠在剪辑时间轴卡角上）+ 116 s08-FileRow 文件卡落进 Finder。全片唯一“叮”（ding keep）给成片落定。
// 首帧 = S17 末态（五步清单全景、全勾）→ 清单缩成左上小卡退出 → Codex 回复命令 → 复制 → 终端粘贴回车 → 字哗哗往上滚
// → 两个窗口吸进 Dock → 剪辑时间轴（快进）→ 时间轴窗口变成 Finder「02_最终输出」→ 成片文件落进来。末态交给 S19：Finder + 成片文件 + Dock。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { cue } from '../lib/shell';
import { S, clamp, mix, p, q, springAt, typed } from '../kit/theme';
import { Box, ClickRing, Cursor, Frame, MacWindow, Sfx, abs, between, center, textBase, useT } from '../kit/ui';
import { TermWindow, type TLine } from '../components/shared';
import { CAM_FULL, PAPER, StepsPaper, type Cam } from '../components/s16-Steps';
import { CodeBlock, CodexBox, CodexLogo, Ep117Thumb, FileTile, MiniKeys, UserBubble } from '../components/s14-CKit';

const ID = 'S18';
export const S18_CODEX: Box = { x: 60, y: 170, w: 1000, h: 640 };   // 终端进来后让到左边
const S18_CODEX_C: Box = { x: 210, y: 150, w: 1500, h: 730 };        // 先居中放大（消息 ≥36px、代码块 ≥34px）
const CW = 1100;                                                        // Codex 窗内容按 1100 宽排，按窗宽缩放
export const S18_TERM: Box = { x: 1080, y: 170, w: 760, h: 640 };
export const S18_WIN: Box = { x: 360, y: 170, w: 1200, h: 580 };
export const S18_DOCK: Box = { x: 740, y: 780, w: 440, h: 110 };
export const S18_FILE: Box = { x: S18_WIN.x + 520, y: S18_WIN.y + 130, w: 520, h: 380 };
export const DOCK_ICON = (i: number): Box => ({ x: S18_DOCK.x + 30 + i * 135, y: S18_DOCK.y + 15, w: 80, h: 80 });
export const S18_FILE_NAME = 'EP117-终端-v1-4K60.mp4';
const CODE = 'bash render/cloud.sh go';
const OUT: string[] = ['→ 冻结源码快照 ✓', '→ 上传素材到 render-server ✓',
  ...Array.from({ length: 16 }, (_, k) => [`块 ${String(k + 1).padStart(2, '0')}/16 渲染中…`, `块 ${String(k + 1).padStart(2, '0')}/16 ✓`]).flat()];

/** Dock（白胶囊 + 三个真实图标：Codex、终端、Finder） */
export function Dock({ op = 1, dy = 0, bounce = 0 }: { op?: number; dy?: number; bounce?: number }) {
  return <div style={{ position: 'absolute', inset: 0, opacity: op, transform: `translateY(${dy}px)` }}>
    <div style={{ ...abs(S18_DOCK), borderRadius: 30, background: 'rgba(255,255,255,0.92)', boxShadow: S.shadow }} />
    {(['media/x6-logo-codex.png', 'media/icon-Terminal.png', 'media/icon-Finder.png']).map((src, i) => {
      const b = DOCK_ICON(i);
      return <Img key={i} src={staticFile(src)} style={{ ...abs(b), borderRadius: i === 0 ? 18 : 0, objectFit: 'contain', transform: `translateY(${i === 1 ? -bounce * 18 : 0}px)` }} />;
    })}
  </div>;
}

/** Finder「02_最终输出」窗口内容（窗口内坐标） */
export function FinderBody({ w, h }: { w: number; h: number }) {
  return <>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 260, height: h, background: '#f6f6f8' }}>
      {['下载', '桌面', '文稿', '02_最终输出'].map((s, i) => <div key={s} style={{ position: 'absolute', left: 16, top: 24 + i * 70, width: 228, height: 58, borderRadius: 14,
        background: i === 3 ? S.dark : 'transparent', display: 'flex', alignItems: 'center', paddingLeft: 18 }}>
        <span style={{ ...textBase(28, i === 3 ? 900 : 500), color: i === 3 ? '#fff' : S.ink }}>{s}</span>
      </div>)}
    </div>
    <div style={{ position: 'absolute', left: 260, top: 0, width: w - 260, height: 2, background: 'transparent' }} />
  </>;
}

export const S18: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue(ID, n);

  // —— 清单缩成左上小卡退出 ——
  const sh = q(t, 0.22, 0.62), ex = q(t, 0.62, 0.92);
  const small: Box = { x: 90, y: mix(40, -260, ex), w: 200, h: 200 * PAPER.h / PAPER.w };
  const pb = between(PAPER, small, sh);
  const z = pb.w / PAPER.w;
  const cam: Cam = sh <= 0 && ex <= 0 ? CAM_FULL : { cx: PAPER.x - (pb.x - 960) / z, cy: PAPER.y - (pb.y - 540) / z, z };

  // —— Codex 窗口 ——
  const winIn = p(t, 0.62, 1.05);
  const toSide = q(t, c(3) + 1.05, c(3) + 1.5);   // 终端进来前 Codex 窗居中，进来时让到左边
  const bubAt = c(1) + 0.15, replyAt = c(2), codeAt = c(3);
  const copyAt = c(3) + 0.95;
  const lift = p(t, codeAt + 0.2, codeAt + 0.45) * (1 - p(t, copyAt + 0.3, copyAt + 0.6));
  // —— 终端 ——
  const termIn = p(t, copyAt + 0.15, copyAt + 0.55);
  const pasteAt = c(4) + 0.05, enterAt = c(4) + 0.45;
  const n = t < enterAt + 0.1 ? 0 : t < c(5) ? Math.min(2, 1 + Math.floor((t - enterAt - 0.1) / 0.35)) : Math.min(OUT.length, 2 + Math.floor((t - c(5)) * 20));
  const lines: TLine[] = [{ text: t >= pasteAt ? CODE : '', kind: 'cmd' } as TLine, ...OUT.slice(0, n).map((s): TLine => ({ text: s, kind: s.endsWith('✓') ? 'ok' : 'out' }))].slice(-12);
  // —— 吸进 Dock ——
  const minA = c(6), mn = q(t, minA, minA + 0.45);
  const dockIn = p(t, minA - 0.2, minA + 0.15);
  const codexBox = between(between(S18_CODEX_C, S18_CODEX, toSide), DOCK_ICON(0), mn), termBox = between(S18_TERM, DOCK_ICON(1), mn);
  // —— 剪辑时间轴 → Finder ——
  const tlAt = minA + 0.35;
  const tlIn = p(t, tlAt, tlAt + 0.4);
  const fin = q(t, c(7), c(7) + 0.4);
  const playX = 60 + 1020 * q(t, tlAt + 0.2, c(7) + 0.2);
  const clockA = (t - tlAt) * 1100;
  const dropAt = c(8);
  const drop = springAt(t, dropAt, 0.6);
  const fileLift = p(t, dropAt + 0.35, dropAt + 0.6);

  return <Frame>
    {ex < 1 && <StepsPaper cam={cam} rowsIn={[1, 1, 1, 1, 1]} ticks={[1, 1, 1, 1, 1]} focus={4} spot={0} />}

    {/* Codex 窗口（真实 Codex 对话样式：黑色用户气泡、代码块带复制钮） */}
    {t >= 0.62 && mn < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(winIn * 1.6) * (1 - clamp((mn - 0.7) / 0.3)) }}>
      <MacWindow light box={codexBox} bar={64} title="Codex" style={{ transform: `translateY(${(1 - winIn) * 40}px)` }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: CW, height: 700, transformOrigin: '0 0', transform: `scale(${codexBox.w / CW})` }}>
          {t >= bubAt && <UserBubble box={{ x: 640, y: 26, w: 430, h: 74 }} text="帮我把这一期渲染出来" fs={32} style={{ opacity: p(t, bubAt, bubAt + 0.15) }} />}
          {t >= bubAt + 0.5 && <div style={{ position: 'absolute', left: 30, top: 128, display: 'flex', alignItems: 'center', gap: 18, opacity: p(t, bubAt + 0.5, bubAt + 0.7) }}>
            <CodexLogo size={52} />
            {t < replyAt ? <span style={{ ...textBase(34, 500), color: S.muted, display: 'flex', alignItems: 'center', gap: 10 }}>正在思考{[0, 1, 2].map((d) => <span key={d} style={{ width: 14, height: 14, borderRadius: 7, background: S.ink, display: 'inline-block', transform: `translateY(${-10 * Math.max(0, Math.sin((t * 2.4 - d * 0.18) * Math.PI * 2))}px)` }} />)}</span>
              : <span style={{ ...textBase(34, 500), color: S.ink }}>{typed('在终端里跑这一行就行：', t, replyAt, replyAt + 0.5)}</span>}
          </div>}
          {t >= codeAt && <div style={{ opacity: p(t, codeAt, codeAt + 0.2), transform: `translateY(${(1 - p(t, codeAt, codeAt + 0.25)) * 14}px)` }}>
            <CodeBlock box={{ x: 30, y: 210, w: 1040, h: 100 }} code={CODE} fs={40} copied={t >= copyAt ? 1 : 0} lift={lift} />
          </div>}
          <CodexBox box={{ x: 30, y: 350, w: 1040, h: 120 }} text="" t={t} caret={false} />
        </div>
      </MacWindow>
    </div>}
    {t >= codeAt + 0.35 && t < copyAt + 0.2 && (() => {
      const v = p(t, codeAt + 0.4, copyAt - 0.05);
      return <><Cursor x={mix(1700, 1543, v)} y={mix(820, 551, v)} press={Math.max(0, 1 - Math.abs(t - copyAt) / 0.1)} /><ClickRing x={1549} y={557} t={t} at={copyAt} /></>;
    })()}

    {/* 终端 */}
    {termIn > 0 && mn < 1 && <TermWindow box={termBox} t={t} fontSize={30 * termBox.w / 760} lines={lines}
      style={{ opacity: clamp(termIn * 1.6) * (1 - clamp((mn - 0.7) / 0.3)), transform: `translateX(${(1 - termIn) * 80}px)` }} />}
    {t >= pasteAt && t < c(5) && <MiniKeys t={t} cx={1460} cy={740} h={96} keys={[{ label: '回车', w: 200 }]} pressAt={[enterAt]} releaseAt={enterAt + 0.22}
      appear={p(t, pasteAt, pasteAt + 0.2) * (1 - p(t, c(5) - 0.25, c(5)))} />}

    {/* 剪辑时间轴 → Finder */}
    {t >= tlAt && <MacWindow light box={{ ...S18_WIN, y: S18_WIN.y + (1 - tlIn) * 40 }} bar={64} title={fin < 0.5 ? '剪辑 · 下一段' : '02_最终输出'} style={{ opacity: clamp(tlIn * 1.6) }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - clamp(fin * 2) }}>
        <div style={{ position: 'absolute', left: 340, top: 24, width: 520, height: 260, borderRadius: 14, overflow: 'hidden', background: S.dark }}><Ep117Thumb /></div>
        {[0, 1, 2, 3].map((r) => <div key={r} style={{ position: 'absolute', left: 40, right: 40, top: 310 + r * 50, height: 38, borderRadius: 8, background: '#f1f1f4' }}>
          {[0, 1, 2, 3, 4].map((k) => {
            const x0 = ((k * 211 + r * 97) % 900) + 20, w0 = 90 + ((k * 53 + r * 31) % 140);
            return <div key={k} style={{ position: 'absolute', left: x0, top: 4, width: w0, height: 30, borderRadius: 6, background: r === 0 ? S.dark : r === 3 ? '#c4c4cc' : '#9b9ba3' }} />;
          })}
        </div>)}
        <div style={{ position: 'absolute', left: 40 + playX, top: 296, width: 5, height: 214, borderRadius: 3, background: S.accent }} />
        {/* 快进时钟（T09n） */}
        <div style={{ position: 'absolute', right: 30, top: 24, height: 80, padding: '0 26px', borderRadius: 40, background: S.dark, display: 'flex', alignItems: 'center', gap: 16, boxShadow: S.capsuleShadow }}>
          <svg width={52} height={52} viewBox="0 0 52 52"><circle cx={26} cy={26} r={22} fill="none" stroke="#fff" strokeWidth={4} />
            <line x1={26} y1={26} x2={26 + 15 * Math.sin(clockA * Math.PI / 180)} y2={26 - 15 * Math.cos(clockA * Math.PI / 180)} stroke={S.accentDark} strokeWidth={5} strokeLinecap="round" /></svg>
          <svg width={40} height={28} viewBox="0 0 28 20"><path d="M1 1 L13 10 L1 19 Z M14 1 L26 10 L14 19 Z" fill="#fff" /></svg>
          <span style={{ ...textBase(40, 900), color: '#fff' }}>快进</span>
        </div>
      </div>
      {fin > 0 && <div style={{ position: 'absolute', inset: 0, opacity: fin }}><FinderBody w={S18_WIN.w} h={S18_WIN.h - 64} /></div>}
    </MacWindow>}
    {t >= dropAt && <FileTile box={{ ...S18_FILE, y: S18_FILE.y - (1 - Math.min(1, drop)) * 260 }} name={S18_FILE_NAME} fs={30} thumb={<Ep117Thumb />}
      shadow={`0 ${mix(16, 30, fileLift)}px ${mix(25, 44, fileLift)}px rgba(0,0,0,${mix(0.13, 0.22, fileLift)})`}
      style={{ opacity: clamp((t - dropAt) / 0.1), transform: `scale(${(drop > 1 ? 1 + (drop - 1) * 0.15 : 1) + 0.03 * fileLift})` }} />}

    {dockIn > 0 && <Dock op={dockIn} dy={(1 - dockIn) * 60} bounce={Math.max(0, Math.sin(clamp((t - minA - 0.45) / 0.5) * Math.PI * 2)) * (t > minA + 0.45 ? 1 : 0) * (1 - clamp((t - minA - 0.95) / 0.1))} />}

    <Sfx name="woosh" at={0.22} volume={0.4} />
    <Sfx name="whoosh-short" at={0.62} volume={0.35} />
    <Sfx name="message" at={bubAt} volume={0.35} />
    <Sfx name="message" at={replyAt} volume={0.35} />
    <Sfx name="pop" at={codeAt} volume={0.35} />
    <Sfx name="click" at={copyAt} volume={0.45} />
    <Sfx name="whoosh-short" at={copyAt + 0.15} volume={0.35} />
    <Sfx name="click" at={pasteAt} volume={0.35} />
    <Sfx name="click" at={enterAt} volume={0.45} />
    <Sfx name="woosh" at={minA} volume={0.45} />
    <Sfx name="pop" at={tlAt} volume={0.35} />
    <Sfx name="whoosh-short" at={tlAt + 0.2} volume={0.35} />
    <Sfx name="slide" at={c(7)} volume={0.35} />
    <Sfx name="ding" at={dropAt + 0.2} volume={0.5} keep />
  </Frame>;
};
