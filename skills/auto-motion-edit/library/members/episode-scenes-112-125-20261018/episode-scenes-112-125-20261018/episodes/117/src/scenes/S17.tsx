// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S17：动作来源 = T21d SaveChecklist 清单延续（逐条打勾，末尾拉回全景 = 可截图的一屏）+ 116 S12 镜头逐块推近
//      + 第四步：三个同尺寸终端（TermWindow）并排、kit Spotlight 逐张聚焦；报错整段拖选 + T09m Keycap ⌘C + INT03 Codex 输入框（贴入报错块、打字、发送）
//      + 第五步：T17b 终端滚动输出 + T09m Keycap control + C → ^C、提示符回来。
// 首帧 = S16 末态（镜头停在第三步，第三步演示展开，1–3 步打勾）。末态（交给 S18）：镜头拉回全景，五步全勾。
import React from 'react';
import { cue, segSec } from '../lib/shell';
import { S, clamp, mix, p, q, quintic, springAt, textWidth, typed } from '../kit/theme';
import { Box, Cursor, Frame, Sfx, Spotlight, abs, center, textBase, useT } from '../kit/ui';
import { TermWindow, type TLine } from '../components/shared';
import { CAM_FULL, PANEL, StepPanel, StepsPaper, camAt, camRow, unfoldAt } from '../components/s16-Steps';
import { Panel2, ZoomInput } from '../components/s16-Panels';
import { CodexBox, CodexTag, MiniKeys, RED } from '../components/s14-CKit';
import { s16Times } from './S16';

const ID = 'S17';
const CARD = (k: number): Box => ({ x: 20 + k * 545, y: 24, w: 510, h: 380 });
const ERR: TLine[] = [
  { text: 'Traceback (most recent call', kind: 'err' },
  { text: ' last):', kind: 'err' },
  { text: '  File "render.py", line 3', kind: 'err' },
  { text: '    import whisper', kind: 'err' },
  { text: 'ModuleNotFoundError: No', kind: 'err' },
  { text: " module named 'whisper'", kind: 'err' },
];
const ASK = ['我在终端运行了这行命令，', '报了这个错，', '帮我看看怎么回事'];
const frameLine = (n: number): TLine => ({ text: `渲染 第 ${String(n).padStart(4, '0')} 帧 … ok`, kind: n % 3 === 0 ? 'dim' : 'out' });

function Label({ box, text, op, sc = 1 }: { box: Box; text: string; op: number; sc?: number }) {
  const fs = Math.min(40, (box.w - 60) / textWidth(text, 1));
  return <div style={{ ...abs(box), borderRadius: box.h / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center, opacity: op, transform: `scale(${sc})` }}>
    <span style={{ ...textBase(fs, 900), color: '#fff' }}>{text}</span>
  </div>;
}

export const S17: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue(ID, n);
  const END = segSec(ID);
  const S16 = s16Times();
  const t16 = t + segSec('S16');

  // —— 镜头 ——
  const K3 = c(0) - 0.05, K4 = c(16) - 0.05, KF = END - 0.7;   // 117 录音版：“按 Control 加 C”离段尾只有约 1.1s，全景收短到 0.7s
  const cam = camAt(t, [{ t: 0, cam: camRow(2) }, { t: K3, cam: camRow(3) }, { t: K4, cam: camRow(4) }, { t: KF, cam: CAM_FULL }]);
  const focus = t < K3 ? 2 : t < K4 ? 3 : 4;
  const spot = focus === 2 ? 1 : focus === 3 ? p(t, K3 + 0.15, K3 + 0.55) : p(t, K4 + 0.15, K4 + 0.55) * (1 - q(t, KF, KF + 0.5));
  const u2 = 1 - q(t, 0.1, 0.3);
  const u3 = unfoldAt(t, c(1) - 0.4, K4 - 0.25);
  const u4 = unfoldAt(t, K4 + 0.42, KF - 0.15);

  // —— 第四步时间 ——
  const cardAt = (k: number) => c(1) + k * 0.12;
  const active = t < c(2) ? -1 : t < c(4) ? 0 : t < c(8) ? 1 : t < c(11) ? 2 : -1;
  const spot3 = active >= 0 ? p(t, [c(2), c(4), c(8)][active], [c(2), c(4), c(8)][active] + 0.3) : 0;
  const lift = (k: number) => (active === k ? spot3 : 0);
  const big = q(t, c(11), c(11) + 0.45);              // 报错卡放大到左半，其余退出
  const selA = c(11) + 0.45, selB = selA + 0.45;
  const keysAt = c(11) + 0.55, cmdC = [c(11) + 0.75, c(11) + 0.85];
  const codexAt = c(12);
  const chip = q(t, codexAt + 0.1, codexAt + 0.55);
  const tA = [c(13), c(14), c(15)], tB = [c(13) + 1.5, c(14) + 0.6, c(15) + 0.95];
  const send = c(15) + 1.08;
  const askText = t >= send ? '' : ASK.map((s, i) => (t >= tA[i] ? typed(s, t, tA[i], tB[i]) : '')).join('');
  const sentOut = q(t, send, send + 0.3);
  // 打字阶段镜头推近输入框（0.6s 到位），报错卡让开
  const zk = quintic(t, c(13) - 0.35, c(13) + 0.25) * (1 - quintic(t, send - 0.55, send - 0.1));
  const errChip = (fs: number, lh: number) => <div style={{ position: 'absolute', inset: 0, borderRadius: 16, background: S.windowBody, padding: `${lh * 0.35}px 20px`, opacity: clamp(chip * 2) * (1 - sentOut), transform: `translateX(${(1 - chip) * -420}px)` }}>
    {['Traceback (most recent call last):', '  File "render.py", line 3', "ModuleNotFoundError: No module named 'whisper'"].map((l, i) =>
      <div key={i} style={{ ...textBase(fs, 600, S.mono), color: '#ff7a7a', lineHeight: `${lh}px`, whiteSpace: 'pre' }}>{l}</div>)}
  </div>;

  // —— 第五步时间 ——
  const ctrl0 = Math.min(c(17), KF - 0.95);              // 段尾紧时提前按，保证 ^C 结果在收卡前停留约半秒
  const ctrl = [ctrl0, ctrl0 + 0.25];
  const stopAt = ctrl[1] + 0.05;
  const ticks = [1, 1, 1, p(t, send + 0.25, send + 0.7), p(t, stopAt + 0.15, stopAt + 0.6)];

  // 卡 1：跑完了
  const c1Lines: TLine[] = [{ text: '渲染 117/120 …', kind: 'out' }, { text: '渲染 118/120 …', kind: 'out' }];
  if (t >= c(2) + 0.15) c1Lines.push({ text: '渲染 120/120', kind: 'out' });
  if (t >= c(2) + 0.35) c1Lines.push({ text: '✓ 完成：final.mp4', kind: 'ok' });
  if (t >= c(2) + 0.75) c1Lines.push({ text: '', kind: 'prompt' });
  const brush = p(t, c(2) + 0.95, c(2) + 1.35);
  // 卡 2：一直往上滚（按行跳，像真实终端）
  const n2 = 412 + Math.max(0, Math.floor((Math.min(t, c(8)) - c(4)) * 9));   // 讲到报错时它停在原处，不再抢眼
  const c2Lines: TLine[] = Array.from({ length: 7 }, (_, i) => frameLine(n2 + i));
  // 卡 3：报错
  const c3Lines: TLine[] = [{ text: '加载模型…', kind: 'out' }, ...ERR.slice(0, Math.max(0, Math.min(ERR.length, Math.floor((t - c(8)) / 0.07))))];
  // 第五步：在跑 → ^C
  const n5 = Math.max(0, Math.floor((Math.min(t, stopAt) - (K4 + 0.4)) * 12));
  const t5Lines: TLine[] = [{ text: 'python3 render.py', kind: 'cmd' } as TLine, ...Array.from({ length: n5 }, (_, i) => frameLine(1 + i))].slice(t >= stopAt ? -7 : -9);
  if (t >= stopAt) t5Lines.push({ text: '^C', kind: 'out' }, { text: '', kind: 'prompt' });

  // 光标（别关窗口 → 去干别的）
  const dot = { x: CARD(1).x + 30, y: CARD(1).y + 22 };
  const curP = t < c(6) + 0.55 ? p(t, c(6) - 0.35, c(6) + 0.1) : 1 - p(t, c(6) + 0.55, c(6) + 0.85);
  const away = p(t, c(7), c(7) + 0.6);
  const cur = { x: mix(mix(980, dot.x + 4, curP), 1700, away), y: mix(mix(470, dot.y + 6, curP), 380, away) };
  const stop = springAt(t, c(6) + 0.12, 0.45);

  const card3Scale = mix(1, 1.2, big);
  const card3 = { x: mix(CARD(2).x, 24, big), y: mix(CARD(2).y, 24, big) };
  const LBL = (k: number): Box => ({ x: CARD(k).x + 15, y: 432, w: 480, h: 90 });

  return <Frame>
    <StepsPaper cam={cam} rowsIn={[1, 1, 1, 1, 1]} ticks={ticks} focus={focus} spot={spot} />

    <StepPanel u={u2}><Panel2 t={t16} T={S16.p2} /></StepPanel>

    {/* 第四步：三种情况 */}
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - zk, zIndex: 20 }}><StepPanel u={u3}><div style={{ position: 'absolute', inset: 0 }}>
      {[0, 1].map((k) => {
        const a = p(t, cardAt(k), cardAt(k) + 0.35);
        const out = big;
        return <div key={k} style={{ position: 'absolute', inset: 0, opacity: a * (1 - out), transform: `translateX(${-out * 260}px) scale(${1 - 0.1 * out})`, transformOrigin: '0 50%' }}>
          <div style={{ position: 'absolute', inset: 0, transformOrigin: `${CARD(k).x + 255}px 214px`, transform: `scale(${mix(0.92, 1, a) + 0.03 * lift(k)})` }}>
            <TermWindow box={CARD(k)} t={t} fontSize={26} lines={k === 0 ? c1Lines : c2Lines} caret={k === 0} />
            {k === 0 && brush > 0 && <div style={{ position: 'absolute', left: CARD(0).x + 22, top: CARD(0).y + 44 + 18.2 + (c1Lines.length - 1) * 36.92 + 36, width: 300 * brush, height: 6, borderRadius: 3, background: S.accentDark }} />}
          </div>
        </div>;
      })}
      {(() => {
        const a = p(t, cardAt(2), cardAt(2) + 0.35);
        return <div style={{ position: 'absolute', left: card3.x, top: card3.y, width: 510, height: 380, opacity: a, transformOrigin: '0 0', transform: `scale(${card3Scale * mix(0.92, 1, a) + 0.03 * lift(2)})` }}>
          <TermWindow box={{ x: 0, y: 0, w: 510, h: 380 }} t={t} fontSize={26} lines={c3Lines} caret={false} />
          {t >= selA && <div style={{ position: 'absolute', left: 14, top: 44 + 18.2 + 36.92 - 2, width: 486, height: (ERR.length * 36.92 + 4) * q(t, selA, selB), background: 'rgba(214,190,255,0.32)', borderRadius: 4 }} />}
        </div>;
      })()}
      {/* 聚焦：其余两张压暗 */}
      {active >= 0 && <Spotlight rects={[{ x: CARD(active).x, y: CARD(active).y, w: 510, h: 500 }]} amount={spot3} dim={0.45} radius={26} />}
      {/* 标签 */}
      {t >= c(3) && <Label box={LBL(0)} text="跑完了 ✓" op={p(t, c(3), c(3) + 0.2) * (1 - big)} sc={mix(0.7, 1, clamp(springAt(t, c(3), 0.45)))} />}
      {t >= c(5) && <Label box={LBL(1)} text={t < c(6) ? '还在跑' : '还在跑：别关窗口'} op={p(t, c(5), c(5) + 0.2) * (1 - big)} sc={mix(0.7, 1, clamp(springAt(t, c(5), 0.45)))} />}
      {t >= c(9) && <Label box={LBL(2)} text={t < c(10) ? '报错：别慌' : '报错：别慌，别瞎猜'} op={p(t, c(9), c(9) + 0.2) * (1 - big)} sc={mix(0.7, 1, clamp(springAt(t, c(9), 0.45)))} />}
      {/* 别关：禁止标 */}
      {t >= c(6) + 0.1 && t < c(7) + 0.4 && <svg width={84} height={84} viewBox="0 0 24 24" style={{ position: 'absolute', left: dot.x - 70, top: dot.y - 60, opacity: p(t, c(6) + 0.1, c(6) + 0.2) * (1 - p(t, c(7), c(7) + 0.3)), transform: `scale(${mix(0.5, 1, clamp(stop)) * (stop > 1 ? stop : 1)})` }}>
        <circle cx="12" cy="12" r="10" fill="#fff" stroke={RED} strokeWidth="2.6" /><path d="M5 5 L19 19" stroke={RED} strokeWidth="2.6" />
      </svg>}
      {t >= c(6) - 0.4 && t < c(7) + 0.65 && <Cursor x={cur.x} y={cur.y} />}
      {/* ⌘C */}
      {t >= keysAt && t < codexAt + 0.6 && <MiniKeys t={t} cx={770} cy={250} h={100} keys={[{ label: '⌘', sub: 'command' }, { label: 'C' }]} pressAt={cmdC} releaseAt={cmdC[1] + 0.3} appear={p(t, keysAt, keysAt + 0.2) * (1 - p(t, codexAt + 0.3, codexAt + 0.55))} />}
      {/* 丢给 AI */}
      {t >= codexAt && <div style={{ position: 'absolute', inset: 0, opacity: p(t, codexAt, codexAt + 0.3), transform: `translateY(${(1 - p(t, codexAt, codexAt + 0.35)) * 50}px)` }}>
        <CodexTag x={850} y={14} size={54} />
        {t >= send && <div style={{ ...abs({ x: 1050, y: 22, w: 520, h: 60 }), borderRadius: 30, background: '#000', ...center, opacity: p(t, send + 0.15, send + 0.3) }}>
          <span style={{ ...textBase(28, 500), color: '#fff' }}>已发送：命令 + 报错 + 一句话</span>
        </div>}
        <div style={{ visibility: zk > 0.001 ? 'hidden' : 'visible' }}>
          <CodexBox box={{ x: 840, y: 100, w: 770, h: 420 }} text={askText} t={t} send={Math.max(0, 1 - Math.abs(t - send) / 0.1)} attachH={150} attach={errChip(24, 38)} />
        </div>
      </div>}
    </div></StepPanel></div>
    <ZoomInput k={zk} t={t} text={askText} fs0={34} fs1={50} attach={(k) => errChip(mix(24, 34, k), mix(38, 52, k))} attachH0={150} attachH1={200}
      small={{ x: PANEL.x + 840, y: PANEL.y + 100, w: 770, h: 420 }} big={{ x: 260, y: 345, w: 1400, h: 520 }} />

    {/* 第五步：Control + C */}
    <StepPanel u={u4}>
      <TermWindow box={{ x: 50, y: 40, w: 1120, h: 470 }} t={t} fontSize={28} lines={t5Lines} caret={t >= stopAt} />
      <MiniKeys t={t} cx={1410} cy={275} h={140} keys={[{ label: '⌃', sub: 'control' }, { label: 'C' }]} pressAt={ctrl} releaseAt={ctrl[1] + 0.4} />
    </StepPanel>

    <Sfx name="woosh" at={K3} volume={0.35} />
    {[0, 1, 2].map((k) => <Sfx key={`c${k}`} name="pop" at={cardAt(k)} volume={0.3} />)}
    <Sfx name="pop" at={c(3)} volume={0.35} />
    <Sfx name="whoosh-short" at={c(4)} volume={0.3} />
    <Sfx name="pop" at={c(5)} volume={0.35} />
    <Sfx name="pop" at={c(6) + 0.12} volume={0.35} />
    <Sfx name="whoosh-short" at={c(8)} volume={0.35} />
    <Sfx name="pop" at={c(9)} volume={0.35} />
    <Sfx name="woosh" at={c(11)} volume={0.35} />
    <Sfx name="click" at={cmdC[0]} volume={0.4} />
    <Sfx name="click" at={cmdC[1]} volume={0.4} />
    <Sfx name="whoosh-short" at={codexAt} volume={0.35} />
    {tA.map((a, i) => <Sfx key={`t${i}`} name="typing" at={a} duration={Math.round((tB[i] - a) * 60)} volume={0.4} />)}
    <Sfx name="click" at={send} volume={0.45} />
    <Sfx name="woosh" at={K4} volume={0.35} />
    <Sfx name="click" at={ctrl[0]} volume={0.4} />
    <Sfx name="click" at={ctrl[1]} volume={0.45} />
    <Sfx name="pop" at={stopAt + 0.15} volume={0.35} />
    <Sfx name="woosh" at={KF} volume={0.4} />
  </Frame>;
};
