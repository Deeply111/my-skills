// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// T05i-UnboxResult：打开下载包看到什么
// 观众要看懂的变化：两个下载包打开 → 一个直接是能用的软件，一个是一堆代码文件
// 关系：两个压缩包方块并排，盖子同时掀开；左边弹出 App 方块 + “双击就能用”，
// 右边涌出一叠代码文件卡 + “要先跑起来”。结尾右边下方落一句结论。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, accentOn, clamp, cueAt, mix, p, q, springAt, textWidth } from '../kit/theme';
import { Frame, Handoff, HandoffProps, Pill, Sfx, Surface, textBase, useT } from '../kit/ui';

export type UnboxResultProps = HandoffProps & {
  appPack: string;        // 左边下载包的文件名
  codePack: string;       // 右边下载包的文件名
  appName: string;        // 弹出的 App 名
  appIcon?: string;       // public/ 下的真实 App 图标；不给就用通用 App 方块（名字首字）
  appLabel: string;       // 左边结论胶囊
  files: string[];        // 右边涌出的代码文件名，2–6 个
  codeLabel: string;      // 右边结论胶囊
  conclusion: string;     // 最后落在右边下方的一句结论
  highlight: string;      // conclusion 里染紫的关键词（深底 #D6BEFF）
  cues?: number[];        // [0]=盖子掀开 [1]=结论出现
};

export const unboxResultDefaults: UnboxResultProps = {
  appPack: 'LosslessCut-mac-arm64.dmg',
  codePack: 'FredTalk-main.zip',
  appName: 'LosslessCut',
  appIcon: 'media/x3-losslesscut-icon.png',
  appLabel: '双击就能用',
  files: ['README.md', 'CONTRIBUTING.md', '.gitignore', '.env.example', 'scripts'],
  codeLabel: '要先跑起来',
  conclusion: '不是下错了，是要先跑起来',
  highlight: '要先跑起来',
};

const COL_L = 520, COL_R = 1400;
const PACK_W = 500, LID_H = 70, BODY_H = 210, LID_Y = 430, BODY_Y = LID_Y + LID_H;

function Pack({ cx, name, open, enter }: { cx: number; name: string; open: number; enter: number }) {
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 ? name.slice(dot) : '';
  const size = Math.min(30, (PACK_W - 70) / Math.max(1, textWidth(name, 1) * 1.08));
  const lidRot = -open * 112;
  return <>
    <div style={{ position: 'absolute', left: cx - PACK_W / 2, top: LID_Y, width: PACK_W, height: LID_H, background: S.windowBody, borderRadius: '24px 24px 0 0', zIndex: 0, opacity: enter }} />
    <div style={{ position: 'absolute', left: cx - PACK_W / 2, top: LID_Y, width: PACK_W, height: LID_H, perspective: 1500, zIndex: 1, opacity: enter }}>
      <div style={{ width: '100%', height: '100%', background: S.dark, borderRadius: '24px 24px 0 0', transformOrigin: '50% 0%', transform: `rotateX(${lidRot}deg)`, boxShadow: S.shadow }} />
    </div>
    <div style={{
      position: 'absolute', left: cx - PACK_W / 2, top: BODY_Y + (1 - enter) * 40, width: PACK_W, height: BODY_H, background: '#fff', borderRadius: '0 0 24px 24px', boxShadow: S.shadow,
      zIndex: 5, opacity: enter, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14,
    }}>
      {ext && <span style={{ ...textBase(84, 900), color: S.ink }}>{ext}</span>}
      <span style={{ ...textBase(size, 600, S.mono), color: S.muted }}>{name}</span>
    </div>
  </>;
}

export function UnboxResult(props: Partial<UnboxResultProps>) {
  const c = { ...unboxResultDefaults, ...props };
  const t = useT();
  const files = c.files.slice(0, 6);
  const enter = p(t, 0, 0.55);
  const at = cueAt(c.cues, 0, 0.9);
  const open = q(t, at, at + 0.6);
  const concAt = cueAt(c.cues, 1, at + 2.4);

  // 左：App 弹出（springAt 一次回弹）
  const appUp = springAt(t, at + 0.3, 0.7);
  const ICON = 190;
  const iconY = 148, nameSize = Math.min(54, 460 / Math.max(1, textWidth(c.appName, 1) * 1.1));
  const hide = 330; // 起点：藏在包体后面
  // 右：文件卡一张张涌出
  const CW = 420, CH = 62, STEP = Math.min(70, 280 / Math.max(1, files.length - 1));

  const lab = (cx: number, text: string, at2: number) => {
    const v = p(t, at2, at2 + 0.5);
    const sz = Math.min(62, 520 / Math.max(1, textWidth(text, 1)));
    const w = textWidth(text, sz) + sz * 1.8, h = sz * 1.9;
    return v > 0 && <Pill box={{ x: cx - w / 2, y: 745 + (1 - v) * 20, w, h }} style={{ clipPath: `inset(0 ${100 * (1 - v)}% 0 0 round ${h / 2}px)` }}>
      <span style={{ ...textBase(sz, 400, S.display), color: '#fff' }}>{text}</span></Pill>;
  };

  const cSize = Math.min(58, 1000 / Math.max(1, textWidth(c.conclusion, 1)));
  const cW = textWidth(c.conclusion, cSize) + cSize * 1.8, cH = cSize * 1.9;
  const cv = p(t, concAt, concAt + 0.55);
  const [before, after = ''] = c.conclusion.split(c.highlight);

  return <Frame>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      {/* 内容层：在盖子（z1）之上，剪在包体上沿以上（从包体里升起） */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 3, clipPath: `inset(0px 0px ${1080 - BODY_Y}px 0px)` }}>
      <div style={{ position: 'absolute', left: COL_L - ICON / 2, top: iconY + (1 - appUp) * hide, width: ICON, zIndex: 3, opacity: clamp((appUp) * 8) }}>
        {c.appIcon
          ? <Img src={staticFile(c.appIcon)} style={{ width: ICON, height: ICON, filter: 'drop-shadow(0 12px 14px rgba(0,0,0,0.16))' }} />
          : <div style={{ width: ICON, height: ICON, borderRadius: 44, background: S.dark, boxShadow: S.shadow, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ ...textBase(110, 400, S.display), color: '#fff' }}>{Array.from(c.appName)[0]}</span></div>}
        <div style={{ position: 'absolute', left: -150, width: ICON + 300, top: ICON + 10, textAlign: 'center', ...textBase(nameSize, 900), color: S.ink }}>{c.appName}</div>
      </div>
      {files.map((f, i) => {
        const v = springAt(t, at + 0.28 + i * 0.09, 0.62);
        const fy = 412 - i * STEP;
        const rot = (i % 2 ? 1 : -1) * (1.5 + (i % 3) * 0.6);
        const fs = Math.min(34, (CW - 70) / Math.max(1, textWidth(f, 1) * 1.08));
        return <div key={i} style={{ position: 'absolute', left: COL_R - CW / 2 + (i % 2 ? 14 : -14), top: fy + (1 - v) * (hide + 40), zIndex: 3 + 0.1 * i, opacity: clamp(v * 8) }}>
          <Surface box={{ x: 0, y: 0, w: CW, h: CH }} style={{ transform: `rotate(${rot * v}deg)` }} radius={18}>
            <div style={{ position: 'absolute', left: 28, top: 0, bottom: 0, display: 'flex', alignItems: 'center' }}>
              <span style={{ ...textBase(fs, 600, S.mono), color: S.ink }}>{f}</span>
            </div>
          </Surface>
        </div>;
      })}
      </div>
      <Pack cx={COL_L} name={c.appPack} open={open} enter={enter} />
      <Pack cx={COL_R} name={c.codePack} open={open} enter={enter} />
      {lab(COL_L, c.appLabel, at + 0.95)}
      {lab(COL_R, c.codeLabel, at + 1.1)}
      {cv > 0 && <Pill box={{ x: Math.min(1860 - cW, COL_R - cW / 2 + 100), y: 905 + (1 - cv) * 24, w: cW, h: cH }}
        style={{ clipPath: `inset(0 ${100 * (1 - cv)}% 0 0 round ${cH / 2}px)` }}>
        <span style={{ ...textBase(cSize, 400, S.display), color: '#fff' }}>
          {before}{c.conclusion.includes(c.highlight) && <span style={{ color: accentOn(true) }}>{c.highlight}</span>}{after}
        </span>
      </Pill>}
    </Handoff>
    <Sfx name="pop" at={0.15} />
    <Sfx name="woosh" at={at} />
    <Sfx name="gather" at={at + 0.3} />
    <Sfx name="ding" at={concAt} />
  </Frame>;
}
