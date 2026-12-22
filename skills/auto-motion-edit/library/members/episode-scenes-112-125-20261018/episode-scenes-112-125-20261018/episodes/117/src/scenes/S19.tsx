// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S19：结尾。动作来源 = 两张同尺寸卡对照（T05h 两道布局的收尾版）+ kit Cursor/ClickRing + TermWindow 打字
//      → 两卡聚拢成黑胶囊（kit Pill）→ T21d SaveChecklist 的逐条打勾（两行）→ 两行压成一条路（线），一排灰色小人点 + Fred 头像往前跳一大步（springAt 回弹）。
// 首帧 = S18 末态（Finder「02_最终输出」+ 成片文件 + Dock）。成片文件收进窗口、窗口和 Dock 退下。
// 结尾“以上就是本期的内容”停稳到段末，不加行动号召。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { cue } from '../lib/shell';
import { S, accentOn, clamp, mix, p, q, springAt, typed, wipe } from '../kit/theme';
import { Box, ClickRing, Cursor, Frame, MacWindow, Pill, Sfx, Surface, abs, between, center, textBase, useT } from '../kit/ui';
import { TermWindow, type TLine } from '../components/shared';
import { CodexLogo, CodexShot, Ep117Thumb, FileTile } from '../components/s14-CKit';
import { Dock, FinderBody, S18_FILE, S18_FILE_NAME, S18_WIN } from './S18';

const ID = 'S19';
const CL: Box = { x: 150, y: 190, w: 780, h: 470 };
const CR: Box = { x: 990, y: 190, w: 780, h: 470 };
const LBL = (b: Box): Box => ({ x: b.x + 60, y: 700, w: b.w - 120, h: 96 });
const PILL0: Box = { x: 960 - 520, y: 250, w: 1040, h: 140 };
const PILL1: Box = { x: 960 - 520, y: 330, w: 1040, h: 140 };
const ROW = (i: number): Box => ({ x: 410, y: 450 + i * 150, w: 1100, h: 120 });
const ROAD: Box = { x: 240, y: 696, w: 1440, h: 8 };
const ROW_TEXT = ['知道什么时候该打开它', '打开之后，看得懂它在说什么'];

function Tick({ v }: { v: number }) {
  return <svg width={72} height={72} viewBox="0 0 60 60" style={{ flex: 'none' }}>
    <circle cx={30} cy={30} r={v > 0 ? 28 * Math.min(1, 0.6 + v) : 26} fill={v > 0 ? S.dark : 'none'} stroke={v > 0 ? 'none' : S.faint} strokeWidth={4} />
    {v > 0 && <path d="M17 31 L26 40 L43 21" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - clamp((v - 0.2) / 0.8))} />}
  </svg>;
}

export const S19: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue(ID, n);

  // —— S18 末态退场 ——
  const fileIn = q(t, 0.2, 0.5);
  const winOut = q(t, 0.4, 0.8);
  // —— 两张卡 ——
  const inL = p(t, c(1) - 0.15, c(1) + 0.3), inR = p(t, c(2) - 0.15, c(2) + 0.3);
  const clickAt = c(1) + 0.55;
  const tyA = c(2) + 0.2;
  const tLines: TLine[] = [];
  const steps: [string, TLine['kind'], number][] = [['ls ~/Downloads', 'cmd', 0], ['报价单.pdf  发票-10月.png  旅行照片.jpg', 'out', 0.55], ['python3 render.py', 'cmd', 0.8], ['✓ 渲染完成', 'ok', 1.35]];
  steps.forEach(([s, k, d]) => { if (t >= tyA + d) tLines.push({ text: k === 'cmd' ? typed(s, t, tyA + d, tyA + d + 0.4) : s, kind: k }); });
  // —— 聚成胶囊 ——
  const merge = q(t, c(3) - 0.1, c(3) + 0.4);
  const pillIn = p(t, c(3) + 0.15, c(3) + 0.5);
  const textW = wipe(t, c(3) + 0.3, c(3) + 0.6);
  // —— 两行打勾 ——
  const rowAt = [c(4), c(5)];
  const tickAt = [c(4) + 0.7, c(5) + 0.8];
  // —— 压成一条路 ——
  const flat = q(t, c(6) - 0.05, c(6) + 0.4);
  const pillMove = q(t, c(6), c(6) + 0.5);
  const pillBox = between(PILL0, PILL1, pillMove);
  const swapText = wipe(t, c(6) + 0.2, c(6) + 0.5);
  const jumpAt = c(7) + 0.2;
  const jv = q(t, jumpAt, jumpAt + 0.55);
  const land = springAt(t, jumpAt + 0.5, 0.5);
  const fx = mix(1085, 1440, jv), fy = 652 - Math.sin(jv * Math.PI) * 190;
  const squash = t > jumpAt + 0.5 ? 1 + (land > 1 ? (land - 1) * 0.6 : (1 - clamp(land)) * -0.15) : 1;

  return <Frame>
    {/* S18 末态：成片文件收进窗口，窗口和 Dock 退下 */}
    {winOut < 1 && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 460px', transform: `scale(${mix(1, 0.7, winOut)}) translateY(${winOut * 120}px)`, opacity: 1 - clamp((winOut - 0.5) * 2) }}>
      <MacWindow light box={S18_WIN} bar={64} title="02_最终输出"><FinderBody w={S18_WIN.w} h={S18_WIN.h - 64} /></MacWindow>
      {fileIn < 1 && <FileTile box={between(S18_FILE, { x: S18_WIN.x + 40, y: S18_WIN.y + 64 + 230, w: 120, h: 88 }, fileIn)} name={S18_FILE_NAME} fs={30 * (1 - fileIn * 0.7)} thumb={<Ep117Thumb />}
        shadow="0 30px 44px rgba(0,0,0,0.22)" style={{ opacity: 1 - clamp((fileIn - 0.6) / 0.4), transform: `scale(${mix(1.03, 1, fileIn)})` }} />}
    </div>}
    {winOut < 1 && <Dock dy={q(t, 0.3, 0.7) * 260} />}

    {/* 两张同尺寸卡 */}
    {merge < 1 && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 320px', transform: `scale(${mix(1, 0.35, merge)})`, opacity: 1 - clamp((merge - 0.4) / 0.4) }}>
      {inL > 0 && <>
        <Surface box={{ ...CL, y: CL.y + (1 - inL) * 50 }} style={{ opacity: clamp(inL * 1.6) }}>
          <CodexShot box={{ x: 0, y: 0, w: CL.w, h: CL.h }} radius={0} />
        </Surface>
        <Pill box={LBL(CL)} style={{ opacity: inL }}><span style={{ ...textBase(46, 900), color: '#fff' }}>桌面版：给<span style={{ color: accentOn(true) }}>你</span>点的</span></Pill>
      </>}
      {t >= c(1) + 0.1 && t < c(2) + 0.6 && <>
        <Cursor x={mix(560, CL.x + 50, p(t, c(1) + 0.1, clickAt - 0.05))} y={mix(600, CL.y + 52, p(t, c(1) + 0.1, clickAt - 0.05))} press={Math.max(0, 1 - Math.abs(t - clickAt) / 0.1)} />
        <ClickRing x={CL.x + 56} y={CL.y + 60} t={t} at={clickAt} />
      </>}
      {inR > 0 && <>
        <TermWindow box={{ ...CR, y: CR.y + (1 - inR) * 50 }} t={t} fontSize={30} lines={tLines.length ? tLines : [{ text: '', kind: 'prompt' }]} style={{ opacity: clamp(inR * 1.6) }}>
          <div style={{ position: 'absolute', right: 18, top: -52, height: 40, padding: '0 14px', borderRadius: 20, background: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
            <CodexLogo size={28} /><span style={{ ...textBase(24, 900), color: S.ink }}>AI 在打字</span>
          </div>
        </TermWindow>
        <Pill box={LBL(CR)} style={{ opacity: inR }}><span style={{ ...textBase(46, 900), color: '#fff' }}>终端：给 <span style={{ color: accentOn(true) }}>AI 和程序</span>干活的</span></Pill>
      </>}
    </div>}

    {/* 黑胶囊 */}
    {pillIn > 0 && <Pill box={pillBox} style={{ opacity: pillIn, transform: `scale(${mix(0.6, 1, pillIn)})` }}>
      <div style={{ position: 'absolute', inset: 0, ...center, clipPath: `inset(0 ${100 * (1 - textW)}% 0 0)`, opacity: 1 - swapText }}>
        <span style={{ ...textBase(76, 400, S.display), color: '#fff' }}><span style={{ color: accentOn(true) }}>不需要</span>会写任何命令</span>
      </div>
      {swapText > 0 && <div style={{ position: 'absolute', inset: 0, ...center, clipPath: `inset(0 ${100 * (1 - swapText)}% 0 0)` }}>
        <span style={{ ...textBase(76, 400, S.display), color: '#fff' }}>你已经在 <span style={{ color: accentOn(true) }}>AI 时代</span></span>
      </div>}
    </Pill>}

    {/* 两行打勾 → 压成一条路 */}
    {[0, 1].map((i) => {
      if (t < rowAt[i]) return null;
      const a = p(t, rowAt[i], rowAt[i] + 0.35);
      const b = between(ROW(i), ROAD, flat);
      return <div key={i} style={{ ...abs({ ...b, y: b.y + (1 - a) * 30 }), borderRadius: mix(S.radius, 4, flat), background: flat > 0.5 ? S.ink : '#fff', boxShadow: flat > 0.5 ? 'none' : S.shadow, opacity: a,
        display: 'flex', alignItems: 'center', gap: 30, paddingLeft: 40, overflow: 'hidden' }}>
        <div style={{ opacity: 1 - clamp(flat * 3), display: 'flex', alignItems: 'center', gap: 30 }}>
          <Tick v={p(t, tickAt[i], tickAt[i] + 0.4)} />
          <span style={{ ...textBase(56, 900), color: S.ink }}>{ROW_TEXT[i]}</span>
        </div>
      </div>;
    })}

    {/* 路上的人 */}
    {flat > 0.6 && <>
      {Array.from({ length: 9 }, (_, i) => {
        const a = springAt(t, c(6) + 0.35 + i * 0.04, 0.45);
        return <div key={i} style={{ position: 'absolute', left: 330 + i * 80 - 24, top: 646, width: 48, height: 48, borderRadius: 24, background: '#c4c4cc', transform: `scale(${clamp(a) * (a > 1 ? a : 1)})`, transformOrigin: '50% 100%' }} />;
      })}
      {/* AI 时代 标记 */}
      <div style={{ position: 'absolute', left: 1540, top: 540, width: 8, height: 160, borderRadius: 4, background: S.accent, transformOrigin: '50% 100%', transform: `scaleY(${p(t, c(6) + 0.3, c(6) + 0.65)})` }} />
      <div style={{ position: 'absolute', left: 1548, top: 540, width: 70, height: 46, background: S.accent, clipPath: 'polygon(0 0,100% 50%,0 100%)', opacity: p(t, c(6) + 0.55, c(6) + 0.75) }} />
      {/* Fred */}
      {(() => {
        const a = springAt(t, c(6) + 0.6, 0.5);
        return <div style={{ position: 'absolute', left: fx - 46, top: fy - 46 + (squash < 1 ? 0 : 0), width: 92, height: 92, borderRadius: 46, overflow: 'hidden', border: `5px solid ${S.dark}`, boxShadow: S.shadow,
          transform: `scale(${clamp(a) * (a > 1 ? a : 1)}) scaleY(${squash < 1 ? squash : 1})`, transformOrigin: '50% 100%' }}>
          <Img src={staticFile('media/x7-fred-avatar.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>;
      })()}
      {t >= jumpAt + 0.5 && <div style={{ position: 'absolute', left: 1150, top: 730, width: 300, textAlign: 'center', ...textBase(40, 900), color: S.ink, opacity: p(t, jumpAt + 0.5, jumpAt + 0.8) }}>多走一大步</div>}
    </>}

    <Sfx name="woosh" at={0.4} volume={0.35} />
    <Sfx name="pop" at={c(1) - 0.15} volume={0.35} />
    <Sfx name="click" at={clickAt} volume={0.45} />
    <Sfx name="pop" at={c(2) - 0.15} volume={0.35} />
    <Sfx name="typing" at={tyA} duration={Math.round(1.3 * 60)} volume={0.35} />
    <Sfx name="woosh" at={c(3) - 0.1} volume={0.4} />
    {rowAt.map((a, i) => <Sfx key={`r${i}`} name="pop" at={a} volume={0.3} />)}
    {tickAt.map((a, i) => <Sfx key={`k${i}`} name="pop" at={a} volume={0.35} />)}
    <Sfx name="slide" at={c(6) - 0.05} volume={0.4} />
    <Sfx name="whoosh-short" at={jumpAt} volume={0.45} />
    <Sfx name="pop" at={jumpAt + 0.5} volume={0.4} />
  </Frame>;
};
