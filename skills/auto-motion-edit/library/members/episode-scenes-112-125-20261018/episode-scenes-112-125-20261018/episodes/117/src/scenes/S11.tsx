// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S11：T14a2 A/B 两道对比收尾（右道亮起、左道“来回 5 步”退灰，右上“1 步”）+ TermWindow 真实命令（ls / mkdir && mv / claude）
//      + T22a 荧光刷（文件名行）+ v2b PageView（Codex CLI 真实截图推近读）+ 两窗收成同一个终端的两个标签页（对象过渡“几张卡聚拢成一个容器”）。
// 观众要看懂的变化：终端里一行 ls ~/Downloads，五个文件名直接以文字回来 → 1 步 vs 来回 5 步 → 马上接着干下一步（mkdir && mv）
//   → Codex、Claude Code 都有命令行版本（左：Codex CLI 真实截图；右：同一个终端里敲 claude 进入欢迎界面）→ 两个都住进同一个终端（两个标签页）。
// 首帧 = S10 末态（s10-Lanes 同一绘制件）；末态 = s11-Cli 的 TabbedTerm 大终端（S12 首帧同一绘制件）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { cue, segSec } from '../lib/shell';
import { S, clamp, mix, p, q, quintic, springAt } from '../kit/theme';
import { Box, Frame, Sfx, between, textBase, useT } from '../kit/ui';
import { TermWindow } from '../components/shared';
import { RLine, TermLines, fitTransform, lerpTransform, typedLine } from '../components/s08-bkit';
import { DOWNLOADS, Lanes, TR, trBox } from '../components/s10-Lanes';
import { BT, ClaudeWelcome, CodexCliShot, TabbedTerm, TermIconBadge, tabBox } from '../components/s11-Cli';

const ID = 'S11';
const c = (n: number) => cue(ID, n);

const LB: Box = { x: 110, y: 240, w: 820, h: 520 };
const RB: Box = { x: 990, y: 240, w: 820, h: 520 };
const UNION: Box = { x: 110, y: 240, w: 1700, h: 520 };

type Cam = { cx: number; cy: number; z: number };
function camAt(t: number, keys: { t: number; cam: Cam }[]): Cam {
  let cur = keys[0].cam;
  for (let i = 1; i < keys.length; i++) {
    const v = quintic(t, keys[i].t, keys[i].t + 0.6);
    cur = { cx: mix(cur.cx, keys[i].cam.cx, v), cy: mix(cur.cy, keys[i].cam.cy, v), z: mix(cur.z, keys[i].cam.z, v) };
  }
  return cur;
}

export const S11: React.FC = () => {
  const t = useT();

  // ===== 时间 =====
  const rightOn = q(t, c(0), c(0) + 0.4);
  const bal = q(t, c(0), c(0) + 0.55);                 // 右道放大成主角，左道缩到一边
  const ls0 = c(1) + 0.03, ls1 = ls0 + 0.5, lsEnt = ls1 + 0.06;
  const outAt = (i: number) => Math.max(c(2), lsEnt + 0.12) + i * 0.06;
  const seeAt = c(3);
  const nx0 = c(4) + 0.03, nx1 = nx0 + 0.6, nxEnt = nx1 + 0.06;
  const sw0 = c(5) - 0.05, swap = q(t, sw0, sw0 + 0.45);      // 两道 → 两个命令行窗口
  const cl0 = sw0 + 0.25, cl1 = cl0 + 0.3, clEnt = cl1 + 0.06;
  const welAt = Math.max(c(6) - 0.05, clEnt + 0.25);
  const codexIn = p(t, sw0 + 0.2, sw0 + 0.65);
  const labelAt = c(6) + 0.1;
  const camL = c(6) + 0.75, camR = camL + 1.55, camOut = c(7) - 0.15;
  const mg0 = c(7) + 0.1, mg = q(t, mg0, mg0 + 0.6);           // 收成一个终端两个标签页
  const iconOn = p(t, c(7) - 0.05, c(7) + 0.25);

  // ===== 右边终端行 =====
  const lines: RLine[] = [];
  if (t < cl0) {
    lines.push({ kind: 'cmd', text: typedLine('ls ~/Downloads', t, ls0, ls1) ?? '' });
    DOWNLOADS.forEach((r, i) => { if (t >= outAt(i)) lines.push({ kind: 'out', text: r.name, brush: q(t, seeAt + i * 0.08, seeAt + i * 0.08 + 0.3) }); });
    if (t >= outAt(4) + 0.05) {
      lines.push({ kind: 'cmd', text: typedLine('mkdir 发票', t, nx0, nx0 + 0.2) ?? '' });
      if (t >= nx0 + 0.26) lines.push({ kind: 'cmd', text: typedLine('mv 发票-10月.png 发票/', t, nx0 + 0.26, nx1) ?? '' });
      if (t >= nxEnt + 0.1) lines.push({ kind: 'cmd', text: '' });
    }
  } else {
    lines.push({ kind: 'cmd', text: typedLine('claude', t, cl0, cl1) ?? '' });
  }

  const onePill = t >= seeAt + 0.2 ? springAt(t, seeAt + 0.2, 0.5) : 0;
  const leftDim = q(t, seeAt + 0.2, seeAt + 0.6);
  const cam = camAt(t, [
    { t: 0, cam: { cx: 960, cy: 540, z: 1 } },
    { t: camL, cam: { cx: 520, cy: 520, z: 1.4 } },
    { t: camR, cam: { cx: 1400, cy: 520, z: 1.4 } },
    { t: camOut, cam: { cx: 960, cy: 540, z: 1 } },
  ]);
  const camT = `translate(960px, 540px) scale(${cam.z}) translate(${-cam.cx}px, ${-cam.cy}px)`;

  const termBox = between(TR, RB, swap);
  const labels = (op: number) => [{ x: LB.x, logo: 'media/x6-logo-codex.png', name: 'Codex CLI' }, { x: RB.x, logo: 'media/claude-mark.png', name: 'Claude Code' }].map((l, i) => {
    const e = p(t, labelAt + i * 0.12, labelAt + i * 0.12 + 0.35);
    return <div key={i} style={{ position: 'absolute', left: l.x, width: 820, top: 790 + (1 - e) * 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, opacity: e * op }}>
      <Img src={staticFile(l.logo)} style={{ width: 56, height: 56, objectFit: 'contain' }} />
      <span style={{ ...textBase(46, 900), color: S.ink }}>{l.name}</span>
      <span style={{ ...textBase(46, 500), color: S.muted }}>命令行版</span>
    </div>;
  });

  return <Frame>
    {/* —— 两道（左道退场时退后） —— */}
    {swap < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - swap, transform: `scale(${mix(1, 0.92, swap)})`, transformOrigin: '480px 520px', filter: swap > 0.01 ? `blur(${swap * 10}px)` : undefined }}>
      <Lanes t={t} bal={bal} rightOn={rightOn} leftDim={leftDim} hideTerm onePill={onePill} scan={() => 1} />
    </div>}

    {/* —— 两个命令行窗口（镜头推近读） —— */}
    {mg < 1 && <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: camT }}>
      {codexIn > 0 && <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: lerpTransform(LB, tabBox(0), mg), opacity: 1 - clamp((mg - 0.55) / 0.35) }}>
        <CodexCliShot box={LB} style={{ opacity: codexIn, transform: `translateY(${(1 - codexIn) * 60}px)` }} />
      </div>}
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: lerpTransform(RB, tabBox(1), mg), opacity: 1 - clamp((mg - 0.55) / 0.35) }}>
        <div style={{ position: 'absolute', inset: 0, opacity: mix(0.28, 1, rightOn) }}>
          {t < sw0
            ? <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: fitTransform(TR, trBox(bal)) }}>
              <TermWindow box={TR} lines={[]} t={t}><TermLines lines={lines} t={t + segSec('S10')} /></TermWindow>
            </div>
            : <TermWindow box={termBox} lines={[]} t={t}>
              {t >= welAt ? <ClaudeWelcome t={t} /> : <TermLines lines={lines} t={t + segSec('S10')} />}
              <TermIconBadge box={termBox} on={iconOn} />
            </TermWindow>}
        </div>
      </div>
      {labels((1 - clamp(mg * 3)) * clamp((1.06 - cam.z) / 0.06))}
    </div>}
    {/* 左边 Codex CLI 截图标题栏也点亮“终端”图标 */}
    {mg < 1 && iconOn > 0 && cam.z < 1.01 && <Img src={staticFile('media/icon-Terminal.png')} style={{ position: 'absolute', left: LB.x + 236, top: LB.y + 6, width: 34, height: 34, opacity: iconOn * (1 - clamp(mg * 3)) }} />}

    {/* —— 收成一个终端、两个标签页 —— */}
    {mg > 0 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(mg * 2.5), transformOrigin: '0 0', transform: lerpTransform(BT, UNION, 1 - mg) }}>
      <TabbedTerm t={t} />
    </div>}

    <Sfx name="whoosh-short" at={c(0)} volume={0.35} />
    <Sfx name="typing" at={ls0} duration={Math.round((ls1 - ls0) * 60)} volume={0.4} />
    <Sfx name="click" at={lsEnt} volume={0.4} />
    <Sfx name="message" at={outAt(0)} volume={0.35} />
    <Sfx name="whoosh-short" at={seeAt} volume={0.35} />
    <Sfx name="pop" at={seeAt + 0.2} volume={0.4} />
    <Sfx name="typing" at={nx0} duration={Math.round((nx1 - nx0) * 60)} volume={0.4} />
    <Sfx name="click" at={nxEnt} volume={0.4} />
    <Sfx name="slide" at={sw0} volume={0.4} />
    <Sfx name="click" at={clEnt} volume={0.35} />
    <Sfx name="pop" at={labelAt} volume={0.35} />
    <Sfx name="woosh" at={camL} volume={0.35} />
    <Sfx name="woosh" at={camR} volume={0.35} />
    <Sfx name="woosh" at={mg0} volume={0.4} />
  </Frame>;
};
