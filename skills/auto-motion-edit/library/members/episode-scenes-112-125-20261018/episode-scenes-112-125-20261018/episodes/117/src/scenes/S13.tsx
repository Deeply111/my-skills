// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S13：shared BenefitPill（胶囊 2 点亮）+ v2b PageView/viewAt 真实网页推近 + kit Spotlight + T22a 荧光刷 + 工具卡盖章 + T04f KeyUnlock 的锁（这里是锁上、卡片退灰）。
// 观众要看懂的变化：第二，好东西只有命令行——openai/codex 真实仓库：简介原文写着 “runs in your terminal”（刷出来）→
//   README 的安装说明就是“运行这行命令”（推近、局部压暗、命令框抬起）→ 新出的 AI 工具也先出命令行版（三张卡各盖一枚“命令行”章）
//   → 不会开终端：一把锁落在卡前，卡全部退灰 → 收走，只剩三颗胶囊（1、2 打勾，3 未选）交给 S14。
// 首帧 = S12 末态（S12Stage 同一绘制件 + 胶囊状态 s12Pills）；末态（跨组 B→C，严格）= BENEFIT_PILLS 三颗，1、2 done=1，3 默认，下方空白。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { cue } from '../lib/shell';
import { S, clamp, mix, p, q, springAt } from '../kit/theme';
import { Box, Frame, MacWindow, Sfx, Surface, textBase, useT } from '../kit/ui';
import { BENEFIT_PILLS } from '../components/handoff';
import { PosedPill, headPose, mixPose, rowPose } from '../components/s12-Header';
import { MarkBox, PageView, viewAt } from '../components/v2b-kit';
import { BROWSER_BAR, TagPill, pillW, shotToScreen } from '../components/s08-bkit';
import { S12Stage } from '../components/s12-Stage';
import { S12_END, s12Pills } from './S12';

const ID = 'S13';
const c = (n: number) => cue(ID, n);

const GW: Box = { x: 110, y: 290, w: 1700, h: 590 };          // 内容区沿 S14 卡片版式（y 290–880）
const IH = GW.h - BROWSER_BAR;
const TOOLS = [
  { logo: 'media/claude-app-icon.png', name: 'Claude Code' },
  { logo: 'media/x6-logo-codex.png', name: 'Codex' },
  { logo: '', name: '更多新工具' },
];
const TC = (i: number): Box => ({ x: 110 + i * 580, y: 300, w: 540, h: 420 });
const BRUSH_TOP = [{ x: 2724, y: 606, w: 96, h: 44 }, { x: 2268, y: 652, w: 200, h: 44 }];   // “runs in” / “your terminal”
const RUN_LINE = { x: 446, y: 1470, w: 792, h: 44 };
const CMD_BOX = { x: 450, y: 1549, w: 1676, h: 102 };

function Padlock({ size }: { size: number }) {
  return <svg width={size} height={size} viewBox="0 0 48 48">
    <path d="M14 22 V15 a10 10 0 0 1 20 0 V22" fill="none" stroke={S.dark} strokeWidth={5} strokeLinecap="round" />
    <rect x="7" y="21" width="34" height="23" rx="6" fill={S.dark} />
    <rect x="22" y="28" width="4" height="9" rx="2" fill="#fff" />
  </svg>;
}

export const S13: React.FC = () => {
  const t = useT();

  // ===== 时间 =====
  const sink = q(t, 0.02, 0.26);
  const swap = q(t, 0.05, 0.55);                       // 段标题从胶囊 1 换成胶囊 2
  const winIn = p(t, 0.24, 0.66);                      // 上一段沉出后马上接上网页
  const pushAt = c(2) + 0.2;
  const brushAt = c(2) + 1.0;
  const scr0 = c(3) - 0.12, scr = q(t, scr0, scr0 + 0.6);        // 往下翻到 README
  const spotAt = scr0 + 0.65, runBrush = scr0 + 0.95;
  const liftAt = c(4);
  const winOut = q(t, c(5) - 0.2, c(5) + 0.12);
  const cardAt = (i: number) => c(5) - 0.08 + i * 0.1;
  const stampAt = (i: number) => c(6) + 0.02 + i * 0.22;
  const lockAt = c(7);
  const gray = q(t, lockAt + 0.1, lockAt + 0.5);
  const rattle = t >= c(8) + 0.05 && t < c(8) + 0.45 ? Math.sin((t - c(8)) * 60) * 7 * (1 - (t - c(8) - 0.05) / 0.4) : 0;
  const clear0 = Math.min(c(8) + 0.62, 12.0), clear = q(t, clear0, clear0 + 0.4);
  const doneAt = clear0 + 0.05, toRow = q(t, clear0 + 0.05, clear0 + 0.55);   // 段标题 + 左上两颗 → 三颗一排（交 S14）

  // ===== 网页镜头 =====
  const v1 = viewAt(t, { box: { x: 0, y: 0, w: GW.w, h: IH }, fx: 1600, fy: IH / 2 / (GW.w / 3200), s: GW.w / 3200 }, [{ t: pushAt, to: { fx: 2350, fy: 600, s: 1.15 } }]);
  const v2 = viewAt(t, { box: { x: 0, y: 0, w: GW.w, h: IH }, fx: 1290, fy: 1530, s: 0.95 }, [{ t: spotAt - 0.05, to: { fx: 905, fy: 1565, s: 1.35 } }]);
  const liftE = p(t, liftAt, liftAt + 0.35);
  const cmdScr = shotToScreen(GW, v2, CMD_BOX.x, CMD_BOX.y);

  // ===== 胶囊 =====
  const p12 = s12Pills(S12_END);
  const pose = (i: number) => mixPose(mixPose(p12[i].pose, headPose(1, i), swap), rowPose(i), toRow);
  const pillDone = (i: number) => (i === 0 ? 1 : i === 1 && t >= doneAt ? Math.min(1, springAt(t, doneAt, 0.3)) : 0);
  const pop2 = t >= 0.45 && t < 0.95 ? 1 + 0.05 * Math.sin(Math.PI * (t - 0.45) / 0.5) : 1;

  return <Frame>
    {/* —— S12 末态的两侧画面：整组沉出画面 —— */}
    {sink < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${sink * sink * 820}px) scale(${mix(1, 0.94, sink)})`, transformOrigin: '960px 600px' }}>
      <S12Stage t={S12_END} />
    </div>}

    {/* —— openai/codex 真实仓库 —— */}
    {winIn > 0 && winOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(winIn * 2) * (1 - winOut), transform: `translateY(${(1 - winIn) * 60}px) scale(${mix(1, 0.86, winOut)})`, filter: winOut > 0.01 ? `blur(${winOut * 12}px)` : undefined, transformOrigin: '960px 560px' }}>
      <MacWindow box={GW} light bar={BROWSER_BAR} radius={22} title="github.com/openai/codex">
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
          {/* 首页 → 往上翻走 */}
          {scr < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-scr * IH}px)` }}>
            <PageView src="media/gh-openai-codex-top.png" srcW={3200} srcH={2000} view={{ ...v1, r: 0 }} shadow="none">
              {BRUSH_TOP.map((r, k) => {
                const e = p(t, brushAt + k * 0.32, brushAt + k * 0.32 + 0.35);
                return e > 0 && <div key={k} style={{ position: 'absolute', left: r.x - 6, top: r.y, width: (r.w + 12) * e, height: r.h, borderRadius: 8, background: 'rgba(133,84,232,0.28)' }} />;
              })}
            </PageView>
          </div>}
          {/* README：从下面翻上来 */}
          {scr > 0 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - scr) * IH}px)` }}>
            <PageView src="media/gh-codex-readme-install.png" srcW={3200} srcH={2000} view={{ ...v2, r: 0 }} shadow="none">
              {(() => { const e = p(t, runBrush, runBrush + 0.45); return e > 0 && <div style={{ position: 'absolute', left: RUN_LINE.x - 6, top: RUN_LINE.y, width: (RUN_LINE.w + 12) * e, height: RUN_LINE.h, borderRadius: 8, background: 'rgba(133,84,232,0.24)' }} />; })()}
              <MarkBox t={t} at={spotAt} until={liftAt} x={430} y={1380} w={1716} h={290} s={v2.s} />
              <MarkBox t={t} at={liftAt} x={CMD_BOX.x} y={CMD_BOX.y} w={CMD_BOX.w} h={CMD_BOX.h} s={v2.s} />
            </PageView>
          </div>}
        </div>
      </MacWindow>
      {/* 命令框抬起 */}
      {liftE > 0 && (() => {
        const x0 = Math.max(cmdScr.x, GW.x + 8), x1 = Math.min(cmdScr.x + CMD_BOX.w * v2.s, GW.x + GW.w - 8);
        return <div style={{ position: 'absolute', left: x0, top: cmdScr.y, width: x1 - x0, height: CMD_BOX.h * v2.s, borderRadius: 10, overflow: 'hidden',
          boxShadow: `0 ${18 * liftE}px ${30 * liftE}px rgba(0,0,0,${0.28 * liftE})`, transform: `scale(${1 + 0.04 * liftE})`, zIndex: 20 }}>
          <Img src={staticFile('media/gh-codex-readme-install.png')} style={{ position: 'absolute', left: cmdScr.x - x0 - CMD_BOX.x * v2.s, top: -CMD_BOX.y * v2.s, width: 3200 * v2.s, height: 2000 * v2.s, maxWidth: 'none' }} />
        </div>;
      })()}
    </div>}

    {/* —— 新出的 AI 工具：三张卡 + “命令行”章 —— */}
    {t >= cardAt(0) && clear < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${clear * clear * 900}px) scale(${mix(1, 0.94, clear)})`, transformOrigin: '960px 600px' }}>
      {TOOLS.map((tool, i) => {
        const e = p(t, cardAt(i), cardAt(i) + 0.4);
        const b = TC(i);
        return <div key={i} style={{ position: 'absolute', inset: 0, opacity: clamp(e * 2) * mix(1, 0.4, gray), transform: `translateY(${(1 - e) * 50}px)`, filter: gray > 0.01 ? `grayscale(${gray})` : undefined }}>
          <Surface box={b} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
            {tool.logo ? <Img src={staticFile(tool.logo)} style={{ width: 170, height: 170, objectFit: 'contain' }} />
              : <div style={{ height: 170, display: 'flex', alignItems: 'center', gap: 22 }}>{[0, 1, 2].map((k) => <span key={k} style={{ width: 30, height: 30, borderRadius: 15, background: S.faint }} />)}</div>}
            <span style={{ ...textBase(56, 900), color: S.ink }}>{tool.name}</span>
          </Surface>
          {t >= stampAt(i) && (() => {
            const d = p(t, stampAt(i), stampAt(i) + 0.22);
            const w = pillW('命令行', 40);
            return <TagPill box={{ x: b.x + b.w - w + 30, y: b.y + b.h - 50, w, h: 78 }} text="命令行" size={40}
              style={{ transform: `rotate(-8deg) scale(${mix(1.7, 1, d)})`, opacity: clamp(d * 3) }} />;
          })()}
        </div>;
      })}
      {t >= lockAt && (() => {
        const d = springAt(t, lockAt, 0.5);
        return <div style={{ position: 'absolute', left: 960 - 110 + rattle, top: 660 + (1 - clamp(d)) * -120, width: 220, height: 220, opacity: clamp((t - lockAt) / 0.08),
          transform: `scale(${d > 1 ? d : 1})`, filter: 'drop-shadow(18px 16px 18px #0005)' }}>
          <Padlock size={220} />
        </div>;
      })()}
    </div>}

    {/* —— 三颗好处胶囊（全程在顶部） —— */}
    {[0, 1, 2].map((i) => <PosedPill key={i} i={i} pose={pose(i)} done={pillDone(i)} pop={i === 1 ? pop2 : 1} />)}

    <Sfx name="slide" at={0.05} volume={0.4} />
    <Sfx name="pop" at={0.2} volume={0.4} />
    <Sfx name="whoosh-short" at={c(1) - 0.05} volume={0.4} />
    <Sfx name="woosh" at={pushAt} volume={0.35} />
    <Sfx name="whoosh-short" at={brushAt} volume={0.35} />
    <Sfx name="whoosh-short" at={scr0} volume={0.35} />
    <Sfx name="whoosh-short" at={runBrush} volume={0.3} />
    <Sfx name="pop" at={liftAt} volume={0.4} />
    <Sfx name="slide" at={c(5) - 0.12} volume={0.35} />
    {[0, 1, 2].map((i) => <Sfx key={i} name="pop" at={stampAt(i)} volume={0.35} />)}
    <Sfx name="pop" at={lockAt} volume={0.45} />
    <Sfx name="woosh" at={clear0} volume={0.4} />
    <Sfx name="pop" at={doneAt} volume={0.4} />
  </Frame>;
};
