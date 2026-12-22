// FredTalk 2.5 distribution: fred-chapter-transitions-wave2-20261014
// T23a 目录打勾（快过渡 3s）：白底一份章节目录，上一章打上勾、文字退灰；黑色高亮条从上一章滑到本章（条内文字反白），镜头推近，本章变成一枚大黑胶囊。
// 观众要看懂的变化：一份章节目录 → 上一章打勾、高亮移到本章 → 推近到本章名。
// 动作来源：目录高亮条下移 + 两层文字反色（motion-craft 第 6 节，T12g 滑块写法改成竖向列表），勾用 SVG 描线；推近用 quintic + cameraTransform（第 8 节）。和 T12d（阶段胶囊排一行）、T12r（胶囊横向轮播）动作不同。
import React from 'react';
import { S, cueAt, mix, p, q, quintic, cameraTransform, textWidth } from '../kit/theme';
import { Frame, Handoff, HandoffProps, Sfx, textBase, useT } from '../kit/ui';
import { pad2 } from './_shared';

export type AgendaTickProps = HandoffProps & {
  chapters: string[];   // 本期全部章节名，按顺序
  index: number;        // 本章是第几章（1 起）
  cues?: number[];      // [0]=上一章打勾，[1]=高亮下移，[2]=推近
};

export const agendaTickDefaults: AgendaTickProps = {
  chapters: ['装好 Codex', 'PDF 一键翻译', '语音输入法', '图片无损放大', '视频自动配字幕'],
  index: 3,
};

export function AgendaTick(props: Partial<AgendaTickProps>) {
  const c = { ...agendaTickDefaults, ...props };
  const t = useT();
  const items = c.chapters.length ? c.chapters : [''];
  const n = items.length;
  const cur = Math.min(n, Math.max(1, c.index)) - 1, prev = cur - 1;
  const tickAt = cueAt(c.cues, 0, 0.5);
  const moveAt = cueAt(c.cues, 1, tickAt + 0.28);
  const pushAt = cueAt(c.cues, 2, moveAt + 0.62);

  // 版式：行高按条数，字号按最长一行
  const rowH = Math.min(128, 820 / n);
  const maxUnits = Math.max(...items.map((s) => textWidth(s, 1)));
  const size = Math.min(64, rowH * 0.5, 1180 / (maxUnits + 3.6));
  const checkW = size * 1.1, numW = textWidth('00', size) + size * 0.7;
  const listW = checkW + numW + maxUnits * size;
  const listX = 960 - listW / 2, listY = 540 - (n * rowH) / 2;
  const barH = rowH * 0.84, padX = size * 0.8;
  // 高亮条贴合每一行自己的文字宽度，下移时宽度同进度过渡
  const barX = listX + checkW - padX;
  const barWAt = (i: number) => numW + textWidth(items[i], size) + padX * 2;
  const rowY = (i: number) => listY + i * rowH;
  const barYAt = (i: number) => rowY(i) + (rowH - barH) / 2;

  const move = prev >= 0 ? q(t, moveAt, moveAt + 0.45) : 1;
  const barY = prev >= 0 ? mix(barYAt(prev), barYAt(cur), move) : barYAt(cur);
  const barW = prev >= 0 ? mix(barWAt(prev), barWAt(cur), move) : barWAt(cur);
  const barIn = prev >= 0 ? p(t, 0.15, 0.5) : p(t, moveAt, moveAt + 0.45);
  const tick = p(t, tickAt, tickAt + 0.3);
  const push = quintic(t, pushAt, pushAt + 0.7);
  const zoom = Math.min(2.6, 1680 / barWAt(cur));
  const focusX = barX + barWAt(cur) / 2, focusY = barYAt(cur) + barH / 2;

  const row = (i: number, overlay: boolean) => {
    const e = p(t, 0.045 * i, 0.045 * i + 0.4);
    const done = i < prev || (i === prev && tick > 0);
    const fade = i < prev ? 1 : i === prev ? tick : 0;
    const color = overlay ? '#fff' : mix(0, 1, fade) > 0.5 ? S.faint : S.ink;
    return <div key={i} style={{
      position: 'absolute', left: listX, top: rowY(i), height: rowH, display: 'flex', alignItems: 'center',
      opacity: e * (i === cur ? 1 : 1 - push), transform: `translateY(${(1 - e) * 30}px)`,
    }}>
      <div style={{ width: checkW, height: rowH, position: 'relative' }}>
        {!overlay && done && <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 40 40" style={{ position: 'absolute', left: 0, top: (rowH - size * 0.8) / 2 }}>
          <path d="M6 21 L16 31 L35 9" fill="none" stroke={S.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={48} strokeDashoffset={48 * (1 - (i < prev ? 1 : tick))} />
        </svg>}
      </div>
      <div style={{ ...textBase(size, 900), width: numW, color: overlay ? S.accentDark : color, fontVariantNumeric: 'tabular-nums' }}>{pad2(i + 1)}</div>
      <div style={{ ...textBase(size, 900), color }}>{items[i]}</div>
    </div>;
  };

  const clip = `inset(${barY}px ${1920 - barX - barW}px ${1080 - barY - barH}px ${barX}px round ${barH / 2}px)`;
  return <Frame>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: cameraTransform(focusX, focusY, zoom, push) }}>
        {items.map((_, i) => row(i, false))}
        <div style={{
          position: 'absolute', left: barX, top: barY, width: barW, height: barH, borderRadius: barH / 2, background: S.dark,
          boxShadow: S.capsuleShadow, opacity: barIn, clipPath: prev >= 0 ? undefined : `inset(0 ${100 * (1 - barIn)}% 0 0 round ${barH / 2}px)`,
        }} />
        <div style={{ position: 'absolute', inset: 0, clipPath: clip, opacity: barIn }}>
          {items.map((_, i) => row(i, true))}
        </div>
      </div>
    </Handoff>
    <Sfx name="pop" at={0.02} volume={0.35} />
    {prev >= 0 && <Sfx name="pop" at={tickAt} volume={0.4} />}
    <Sfx name="slide" at={moveAt} volume={0.45} />
    <Sfx name="woosh" at={pushAt} />
  </Frame>;
}
