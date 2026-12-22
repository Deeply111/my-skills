// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S16 / S17 五步清单里第 1–3 步的小演示（面板内坐标 1640×550）。动作来源：
//   第一步 ← T09m Keycap（⌘ + 空格、回车键帽按下翻黑）+ N030 搜索框弹出打字（Spotlight 搜“终端”）+ 终端从结果行长出
//   第二步 ← INT03 CodexFullWindowFlow（输入框打字 → 光标点发送 → 消息上去 → 回复出代码块）+ T09l 复制按钮变“已复制”
//   第三步 ← T09m Keycap（⌘V、回车）+ T17b 终端运行（粘贴进提示符 → 回车 → 出输出）
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, springAt, typed } from '../kit/theme';
import { Box, ClickRing, Cursor, abs, between, center, textBase } from '../kit/ui';
import { TermWindow, type TLine } from './shared';
import { CodeBlock, CodexBox, CodexTag, MiniKeys, UserBubble } from './s14-CKit';

const popS = (t: number, a: number) => { const s = springAt(t, a, 0.5); return mix(0.6, 1, clamp(s)) * (s > 1 ? s : 1); };

// ---------------- 第一步：⌘ + 空格 → 搜“终端” → 回车 ----------------
export function Panel0({ t, a }: { t: number; a: number }) {
  const barAt = a + 0.32, typeA = a + 0.5, typeB = a + 0.82, resAt = a + 0.92, retAt = a + 1.05, retPress = a + 1.4, termAt = a + 1.52;
  const grow = q(t, termAt, termAt + 0.4);
  const RES: Box = { x: 740, y: 200, w: 820, h: 100 };
  const TERM: Box = { x: 740, y: 70, w: 820, h: 420 };
  return <>
    <MiniKeys t={t} cx={380} cy={170} h={130} keys={[{ label: '⌘', sub: 'command' }, { label: '空格', w: 260 }]} pressAt={[a, a + 0.22]} releaseAt={a + 1.0} />
    {t >= retAt && <MiniKeys t={t} cx={380} cy={400} h={130} keys={[{ label: '回车', w: 220 }]} pressAt={[retPress]} releaseAt={retPress + 0.25} appear={p(t, retAt, retAt + 0.3)} />}
    {t >= barAt && grow < 1 && <div style={{ opacity: 1 - grow }}>
      <div style={{ ...abs({ x: 740, y: 70, w: 820, h: 110 }), borderRadius: 28, background: '#f6f6f8', boxShadow: '0 14px 30px rgba(0,0,0,0.16)', display: 'flex', alignItems: 'center', gap: 22, paddingLeft: 30,
        transform: `scale(${popS(t, barAt)})`, opacity: clamp((t - barAt) / 0.08) }}>
        <svg width={46} height={46} viewBox="0 0 24 24" fill="none" stroke={S.muted} strokeWidth={2.4} strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
        <span style={{ ...textBase(54, 500), color: t < typeA ? '#b5b5bb' : S.ink }}>{t < typeA ? '聚焦搜索' : typed('终端', t, typeA, typeB)}</span>
        {t >= typeA && <span style={{ width: 3, height: 54, background: Math.floor(t * 2.4) % 2 ? 'transparent' : S.ink }} />}
      </div>
      {t >= resAt && <div style={{ ...abs(RES), borderRadius: 22, background: S.dark, display: 'flex', alignItems: 'center', gap: 22, paddingLeft: 26, opacity: p(t, resAt, resAt + 0.15), transform: `translateY(${(1 - p(t, resAt, resAt + 0.2)) * -14}px)` }}>
        <Img src={staticFile('media/icon-Terminal.png')} style={{ width: 70, height: 70 }} />
        <span style={{ ...textBase(46, 900), color: '#fff' }}>终端</span>
        <span style={{ marginLeft: 'auto', marginRight: 30, ...textBase(30, 500), color: '#a3a3ab' }}>应用程序</span>
      </div>}
    </div>}
    {grow > 0 && <TermWindow box={between(RES, TERM, grow)} t={t} lines={[{ text: '', kind: 'prompt' }]} fontSize={30} style={{ opacity: clamp(grow * 3) }} />}
  </>;
}
export const panel0Done = (a: number) => a + 1.75;

// ---------------- 第二步：别自己拼命令 → 跟 AI 要 ----------------
export const ASK_A = '给我一条可以直接粘贴到终端里运行的完整命令，';
export const ASK_B = '包括先进入哪个文件夹';
export const STEP2_CODE = 'cd ~/Desktop/my-project && python3 render.py';
export type P1Times = { bad: number; ask: number; tA: number; tA2: number; tB: number; tB2: number; send: number; copy: number };
/** 打长句时输入框成为主角：从面板里的原位长到屏幕中央（≈1300 宽、字 50px），打完前 0.45s 收回原位接发送 */
export const panel1Zoom = (t: number, T: P1Times) => quintic(t, T.tA - 0.35, T.tA + 0.25) * (1 - quintic(t, T.send - 0.55, T.send - 0.1));
export const P1_INPUT: Box = { x: 720, y: 310, w: 880, h: 220 };
export const panel1Text = (t: number, T: P1Times) => t >= T.send ? '' : typed(ASK_A, t, T.tA, T.tA2) + (t >= T.tB ? typed(ASK_B, t, T.tB, T.tB2) : '');
/** 屏幕坐标的放大输入框（small=面板内原位换算到屏幕的框） */
export function ZoomInput({ k, t, small, big, text, fs0, fs1, attach, attachH0 = 0, attachH1 = 0 }: {
  k: number; t: number; small: Box; big: Box; text: string; fs0: number; fs1: number; attach?: (k: number) => React.ReactNode; attachH0?: number; attachH1?: number;
}) {
  if (k <= 0.001) return null;
  const b = between(small, big, k);
  return <div style={{ position: 'absolute', inset: 0, zIndex: 40 }}>
    <CodexBox box={b} text={text} t={t} fs={mix(fs0, fs1, k)} attach={attach?.(k)} attachH={mix(attachH0, attachH1, k)} />
  </div>;
}
export function Panel1({ t, T }: { t: number; T: P1Times }) {
  const INPUT: Box = P1_INPUT;
  const BUB: Box = { x: 880, y: 84, w: 720, h: 108 };
  const text = panel1Text(t, T);
  const inputIn = p(t, T.ask, T.ask + 0.4);
  const fly = q(t, T.send, T.send + 0.25);
  const bub = between({ x: INPUT.x + 20, y: INPUT.y + 20, w: 840, h: 108 }, BUB, fly);
  const replyAt = T.send + 0.2;
  const copied = t >= T.copy ? 1 : 0;
  const lift = p(t, replyAt + 0.15, replyAt + 0.4);
  const sendBtn = { x: INPUT.x + INPUT.w - 58, y: INPUT.y + INPUT.h - 50 };
  const copyBtn = { x: 1520, y: 250 };
  const cur = t < T.send ? { x: mix(1500, sendBtn.x, p(t, T.send - 0.45, T.send - 0.05)), y: mix(560, sendBtn.y, p(t, T.send - 0.45, T.send - 0.05)) }
    : { x: mix(sendBtn.x, copyBtn.x, p(t, T.copy - 0.32, T.copy - 0.04)), y: mix(sendBtn.y, copyBtn.y, p(t, T.copy - 0.32, T.copy - 0.04)) };
  const press = Math.max(0, 1 - Math.abs(t - T.send) / 0.1) + Math.max(0, 1 - Math.abs(t - T.copy) / 0.1);
  const cross = p(t, T.bad + 0.62, T.bad + 0.9);
  // 打长句时镜头推近输入框跟着打字（0.6s 到位），打完前 0.45s 拉回原位，好接发送和回复
  const zk = panel1Zoom(t, T);
  return <>
    {/* 左：自己拼的乱命令 → 打叉 */}
    <div style={{ opacity: mix(1, 0.45, p(t, T.ask, T.ask + 0.3)) * (1 - zk) }}>
      <TermWindow box={{ x: 40, y: 70, w: 620, h: 300 }} t={t} fontSize={26} lines={[{ text: typed('cd Dsktop; pyth0n', t, T.bad, T.bad + 0.45), kind: 'cmd' }, ...(t >= T.bad + 0.55 ? [{ text: 'zsh: no such file…', kind: 'err' as const }] : [])]} />
      {cross > 0 && <svg width={620} height={300} viewBox="0 0 620 300" style={{ position: 'absolute', left: 40, top: 70, filter: 'drop-shadow(0 4px 6px #0008)' }}>
        <path d="M120 40 L500 260" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeDasharray={440} strokeDashoffset={440 * (1 - cross)} />
        <path d="M500 40 L120 260" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeDasharray={440} strokeDashoffset={440 * (1 - clamp(cross * 2 - 1))} />
      </svg>}
      {cross > 0 && <div style={{ ...abs({ x: 210, y: 400, w: 280, h: 86 }), borderRadius: 43, background: S.dark, boxShadow: S.capsuleShadow, ...center, opacity: cross }}>
        <span style={{ ...textBase(46, 400, S.display), color: '#fff' }}>别自己拼</span>
      </div>}
    </div>
    {/* 右：Codex */}
    {t >= T.ask && <div style={{ opacity: clamp(inputIn * 1.5) }}>
      <div style={{ opacity: 1 - zk }}><CodexTag x={720} y={14} size={54} /></div>
      {t >= T.send && <UserBubble box={bub} text={ASK_A + ASK_B} fs={28} style={{ justifyContent: 'flex-start', opacity: clamp(fly * 4) }} />}
      {t >= replyAt && <div style={{ opacity: p(t, replyAt, replyAt + 0.15), transform: `translateY(${(1 - p(t, replyAt, replyAt + 0.2)) * 14}px)` }}>
        <CodeBlock box={{ x: 720, y: 210, w: 880, h: 80 }} code={STEP2_CODE} fs={26} copied={copied} lift={lift} />
      </div>}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateY(${(1 - inputIn) * 60}px)`, visibility: zk > 0.001 ? 'hidden' : 'visible' }}>
        <CodexBox box={INPUT} text={text} t={t} send={Math.max(0, 1 - Math.abs(t - T.send) / 0.1)} />
      </div>
    </div>}
    {t >= T.send - 0.5 && t < T.copy + 0.35 && <>
      <Cursor x={cur.x - 6} y={cur.y - 4} press={press} />
      <ClickRing x={sendBtn.x} y={sendBtn.y} t={t} at={T.send} />
      <ClickRing x={copyBtn.x} y={copyBtn.y} t={t} at={T.copy} />
    </>}
  </>;
}

// ---------------- 第三步：⌘V 粘贴 → 回车 ----------------
export type P2Times = { paste: number; enter: number };
export function Panel2({ t, T }: { t: number; T: P2Times }) {
  const lines: TLine[] = [{ text: t >= T.paste ? STEP2_CODE : '', kind: 'cmd' }];
  if (t >= T.enter + 0.1) lines.push({ text: '▶ 开始渲染…', kind: 'out' });
  if (t >= T.enter + 0.1) lines.push({ text: '', kind: 'out' });
  return <>
    <TermWindow box={{ x: 50, y: 40, w: 1120, h: 470 }} t={t} fontSize={28} lines={lines} />
    <MiniKeys t={t} cx={1410} cy={170} h={120} keys={[{ label: '⌘', sub: 'command' }, { label: 'V' }]} pressAt={[T.paste - 0.12, T.paste - 0.05]} releaseAt={T.paste + 0.12} />
    <MiniKeys t={t} cx={1410} cy={390} h={120} keys={[{ label: '回车', w: 220 }]} pressAt={[T.enter]} releaseAt={T.enter + 0.22} />
  </>;
}
