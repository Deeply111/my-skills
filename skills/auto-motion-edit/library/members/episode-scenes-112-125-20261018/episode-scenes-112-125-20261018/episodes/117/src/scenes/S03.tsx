// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S03：T17b TerminalRun（敲命令 → 输出一行行出来 → 结果行点亮）+ kit Spotlight + kit Pill；速查表被划掉为本期写。
// 首帧 = S02 末态（日志 + 等待胶囊）→ 清屏（日志整体滚走、胶囊收掉）→ 打出 python3 render/final.py 回车 → 116 期 final.py 的真实四步逐行完成（进度条 → ✓），
//   最后一行绿色成片路径；“最重的那几步”时 Spotlight 只亮这几行 → “一分 Token 都不花”：终端让到左边，右侧挂 Token 计量卡，数字一直是 0，每完成一步轻跳一下
// → “今天给我几分钟”：终端和计量卡收成居中黑胶囊 → “不教你背一条命令”：胶囊上移，下面弹出一张命令速查表，被一条粗斜线划掉
// → “用爷爷都能听得懂的话”：速查表沉走，胶囊回中、换字 → “把终端给你讲明白”：胶囊换字后放大铺满成黑幕（末帧纯黑，硬切进 INSERT）。
import React from 'react';
import { S, accentOn, clamp, mix, p, q, springAt, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, Spotlight, abs, between, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { TERM_MAIN } from '../components/handoff';
import { TLine, TermWindow } from '../components/shared';
import { FS, LH, MIX, Segs, rich, rowY, segLen, textX, typedN } from '../components/s01-Term';
import { INSTALL_CMD, WAIT_PILL, WaitPill, installTerm, logCount } from '../components/s02-Install';
import { s02Times } from './S02';

const ID = 'S03';
const CMD = 'python3 render/final.py';
const TERM_L: Box = { x: 110, y: 150, w: 1180, h: 720 };
const TOKEN: Box = { x: 1350, y: 246, w: 460, h: 456 };
// 116 期 render/final.py 的真实顺序
const STEPS = ['[1/4] 拼画面 13728 帧', '[2/4] 渲音效轨', '[3/4] 混音压峰', '[4/4] 加 BGM'];
const FINAL = '✓ 02_最终输出/EP116-Opus55-v1-4K60.mp4';
const CELLS = 12;
const PILL_FS = 104, PILL_PAD = 92, PILL_H = 196;
const pillBox = (txt: string, cy = 470): Box => { const w = textWidth(txt, PILL_FS) + PILL_PAD * 2; return { x: 960 - w / 2, y: cy - PILL_H / 2, w, h: PILL_H }; };
const T1 = '今天给我几分钟', T2 = '用爷爷都能听懂的话', T3 = '把终端给你讲明白';
const HL: Record<string, string> = { [T1]: '几分钟', [T2]: '听懂', [T3]: '讲明白' };
const CMDS: [string, string][] = [['cd', '进入文件夹'], ['ls', '列出文件'], ['mkdir', '新建文件夹'], ['rm -rf', '删除'], ['cp -r', '复制'], ['mv', '移动、改名'],
  ['chmod +x', '改权限'], ['grep -r', '搜文字'], ['git clone', '下载仓库'], ['git pull', '拉取更新'], ['ssh', '远程登录'], ['tar -xzf', '解压']];
const SHEET: Box = { x: 270, y: 372, w: 1380, h: 486 };

function PillText({ txt, opacity = 1 }: { txt: string; opacity?: number }) {
  const hl = HL[txt]; const i = txt.indexOf(hl);
  return <span style={{ ...textBase(PILL_FS, 400, S.display), color: '#fff', opacity, position: 'absolute' }}>
    {txt.slice(0, i)}<span style={{ color: accentOn(true) }}>{hl}</span>{txt.slice(i + hl.length)}
  </span>;
}

export const S03: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue(ID, n);
  const END = segSec(ID);

  // —— 清屏：S02 的日志整体滚走 ——
  const s2 = s02Times();
  const s2End = segSec('S02') - 1 / 60;   // S02 最后一帧的时刻
  const tail = installTerm(logCount(s2End + t, s2.LOG0, s2.FAST_END), INSTALL_CMD);
  const CLR = 0.08, clr = q(t, CLR, CLR + 0.24);
  const waitOut = q(t, 0, 0.2);
  // —— 敲命令、回车、四步 ——
  const TY0 = 0.4, TY1 = 1.0, ENTER = 1.08;
  const stepA = [1.2, 2.05, 2.75, 3.55], stepB = [2.0, 2.7, 3.45, 4.3];
  const FIN = 4.45;
  // —— 终端让位 + Token 卡 ——
  const MOVE = c(3);
  const mv = q(t, MOVE, MOVE + 0.45);
  const term = between(TERM_MAIN, TERM_L, mv);
  const tok = springAt(t, MOVE + 0.1, 0.6);
  const bumps = [stepB[3], FIN, c(4) + 0.05];
  const bump = Math.max(0, ...bumps.map((a, i) => (t >= a ? Math.sin(clamp((t - a) / 0.32) * Math.PI) * (i === 2 ? 0.28 : 0.14) : 0)));
  // —— 收成胶囊 ——
  const PILL = c(5);
  const morph = q(t, PILL, PILL + 0.45);
  const UP = c(6), up = q(t, UP, UP + 0.4) * (1 - q(t, c(7), c(7) + 0.45));
  const SH = UP + 0.15, sheet = springAt(t, SH, 0.55), sheetOut = q(t, c(7), c(7) + 0.35);
  const STRIKE = SH + 0.75, strike = p(t, STRIKE, STRIKE + 0.32);
  const SW2 = c(7) + 0.05, SW3 = c(8) + 0.05;
  const txt = t < SW2 ? T1 : t < SW3 ? T2 : T3;
  const prevTxt = t < SW2 ? T1 : t < SW3 ? T1 : T2;
  const sw = t < SW2 ? 1 : t < SW3 ? p(t, SW2, SW2 + 0.3) : p(t, SW3, SW3 + 0.3);
  const FILL = END - 0.62, fill = q(t, FILL, END - 1 / 60);
  const pb0 = between(pillBox(prevTxt), pillBox(txt), sw);
  const pbUp: Box = { ...pb0, y: mix(pb0.y, 140, up) };
  const FULL: Box = { x: -40, y: -40, w: 2000, h: 1160 };
  const pill = between(pbUp, FULL, fill);

  // 终端行
  let lines: TLine[];
  let scroll = 0;
  if (t < CLR + 0.24) { lines = tail.lines; scroll = tail.scroll + clr * 760; }
  else {
    const n = typedN(CMD.length, t, TY0, TY1);
    lines = [{ text: CMD.slice(0, n), kind: 'cmd' }];
    STEPS.forEach((s, i) => {
      if (t < stepA[i]) return;
      const pr = clamp((t - stepA[i]) / (stepB[i] - stepA[i]));
      const k = Math.floor(pr * CELLS);
      lines.push({
        text: rich(<span style={{ display: 'inline-flex', alignItems: 'center', fontFamily: MIX }}>
          <span style={{ display: 'inline-block', width: FS * 12.6, color: '#d9d9de' }}><Segs segs={[{ s }]} /></span>
          <span style={{ display: 'inline-flex', gap: 4 }}>{Array.from({ length: CELLS }, (_, j) => <span key={j} style={{ width: FS * 0.42, height: FS * 0.62, borderRadius: 3, background: j < k ? '#d9d9de' : '#3b3b41' }} />)}</span>
          {pr >= 1 && <span style={{ color: '#ffffff', marginLeft: FS * 0.6 }}>✓</span>}
        </span>), kind: 'out',
      });
    });
    if (t >= FIN) lines.push({ text: rich(<Segs segs={[{ s: FINAL }]} />), kind: 'ok' });
  }
  const shown = lines.length - 1;
  const spot = p(t, c(1) + 0.1, c(1) + 0.4) * (1 - p(t, MOVE - 0.2, MOVE + 0.1));
  const spotRect = { x: textX(term) - 10, y: rowY(term, 1), w: FS * 12.6 + CELLS * (FS * 0.42 + 4) + FS * 1.4 + 20, h: Math.max(1, Math.min(4, shown)) * LH };
  const termFade = 1 - clamp(morph * 3);

  return <Frame brand={false}>
    {/* 终端：收胶囊时只留窗体颜色，内容先退 */}
    {morph < 1 && <div style={{ position: 'absolute', inset: 0, opacity: termFade }}>
      <TermWindow box={term} t={t} fontSize={FS} lines={lines} scroll={scroll} caret={(t >= CLR + 0.24 && t < ENTER) || t >= FIN + 0.3} />
      {/* 局部蒙版只压暗终端窗内（不压白画布） */}
      <div style={{ ...abs(term), borderRadius: 28, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: -term.x, top: -term.y, width: 1920, height: 1080 }}><Spotlight rects={[spotRect]} amount={spot} /></div>
      </div>
    </div>}
    {morph > 0 && morph < 1 && <div style={{ ...abs(between(term, pillBox(T1), morph)), borderRadius: mix(28, PILL_H / 2, morph), background: S.dark, opacity: clamp(morph * 4) }} />}

    {/* S02 留下的等待胶囊：收掉 */}
    {waitOut < 1 && <WaitPill t={s2End + t} at={s2.WAIT} box={WAIT_PILL} style={{ transform: `scale(${1 - waitOut})`, opacity: 1 - waitOut }} />}

    {/* Token 计量卡：一直是 0 */}
    {tok > 0 && morph < 1 && <div style={{
      ...abs(TOKEN), borderRadius: S.radius, background: '#fff', boxShadow: S.shadow, ...center, flexDirection: 'column', gap: 6,
      transformOrigin: '50% 50%', transform: `translate(${morph * (960 - TOKEN.x - TOKEN.w / 2)}px, ${morph * (470 - TOKEN.y - TOKEN.h / 2)}px) translateX(${(1 - Math.min(1, tok)) * 160}px) scale(${mix(0.85, 1, Math.min(1, tok)) * (1 - morph * 0.8)})`,
      opacity: clamp((t - MOVE - 0.1) / 0.1) * (1 - morph),
    }}>
      <div style={{ ...textBase(44, 900) }}>Token 消耗</div>
      <div style={{ ...textBase(230, 900), lineHeight: 1, color: S.accent, transform: `scale(${1 + bump})` }}>0</div>
      <div style={{ width: 340, height: 16, borderRadius: 8, background: 'rgba(25,25,28,0.08)', marginTop: 18 }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: S.accent }} />
      </div>
    </div>}

    {/* 速查表：从胶囊下弹出 → 粗斜线划掉 → 沉走 */}
    {t >= SH && sheetOut < 1 && <div style={{ ...abs(SHEET), borderRadius: S.radius, background: '#fff', boxShadow: S.shadow, transformOrigin: '50% 0%',
      transform: `translateY(${(1 - Math.min(1, sheet)) * -120 + sheetOut * 160}px) scale(${mix(0.7, 1, Math.min(1, sheet))})`, opacity: clamp((t - SH) / 0.08) * (1 - sheetOut) }}>
      <div style={{ position: 'absolute', left: 60, top: 40, ...textBase(44, 900) }}>终端命令速查表</div>
      {CMDS.map(([cmd, d], i) => <div key={i} style={{ position: 'absolute', left: 60 + (i % 4) * 325, top: 128 + Math.floor(i / 4) * 112, opacity: mix(1, 0.45, strike) }}>
        <div style={{ ...textBase(40, 600, S.mono), color: S.ink }}>{cmd}</div>
        <div style={{ ...textBase(28, 500), color: S.muted, marginTop: 6 }}>{d}</div>
      </div>)}
      <svg width={SHEET.w} height={SHEET.h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <path d={`M 40 ${SHEET.h - 30} L ${SHEET.w - 40} 30`} stroke={S.ink} strokeWidth={22} strokeLinecap="round" fill="none"
          strokeDasharray={1500} strokeDashoffset={1500 * (1 - strike)} opacity={strike > 0 ? 1 : 0} />
      </svg>
    </div>}

    {/* 黑胶囊 → 末尾铺满成黑幕 */}
    {morph >= 1 && <div style={{ ...abs(pill), borderRadius: mix(PILL_H / 2, 0, fill), background: S.dark, boxShadow: fill < 0.5 ? S.capsuleShadow : 'none', ...center }}>
      <div style={{ position: 'relative', ...center, opacity: 1 - clamp(fill * 3), width: '100%', height: '100%' }}>
        {sw < 1 && <PillText txt={prevTxt} opacity={1 - sw} />}
        <PillText txt={txt} opacity={t < PILL + 0.5 ? clamp((t - PILL - 0.3) / 0.2) : sw} />
      </div>
    </div>}

    {/* 角标：铺满黑幕时换深色版（INSERT 也是深色版） */}
    <div style={{ position: 'absolute', inset: 0, zIndex: 950, opacity: 1 - q(t, END - 0.4, END - 0.1) }}><Brand /></div>
    <div style={{ position: 'absolute', inset: 0, zIndex: 950, opacity: q(t, END - 0.4, END - 0.1) }}><Brand dark /></div>

    <Sfx name="whoosh-short" at={CLR} volume={0.35} />
    <Sfx name="typing" at={TY0} duration={Math.round((TY1 - TY0) * 60)} volume={0.4} />
    <Sfx name="click" at={ENTER} volume={0.45} />
    {stepB.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.3} />)}
    <Sfx name="slide" at={MOVE} volume={0.4} />
    <Sfx name="pop" at={c(4) + 0.05} volume={0.45} />
    <Sfx name="woosh" at={PILL} volume={0.45} />
    <Sfx name="pop" at={SH} volume={0.45} />
    <Sfx name="whoosh-short" at={STRIKE} volume={0.45} />
    <Sfx name="slide" at={c(7)} volume={0.35} />
    <Sfx name="woosh" at={FILL} volume={0.45} />
  </Frame>;
};
