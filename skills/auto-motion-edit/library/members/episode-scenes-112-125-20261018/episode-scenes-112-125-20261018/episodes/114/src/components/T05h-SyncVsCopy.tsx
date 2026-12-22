// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// T05h-SyncVsCopy：一次性拷贝 vs 持续同步
// 观众要看懂的变化：同一个源头更新 → 拷贝的那份停在旧版本，同步的那份跟着更新
// 关系：上方作者的项目卡（版本号翻动 v1→v2）；下方左 ZIP 拷贝（拷完连线断开）、右 clone（连线一直在）。
// 源头更新时，一个小包沿右边的连线流下，右卡版本翻成新版；左卡版本不动并退灰。
import React from 'react';
import { S, accentOn, clamp, cueAt, mix, p, q, textWidth } from '../kit/theme';
import { Frame, Handoff, HandoffProps, Pill, Sfx, Surface, textBase, useT } from '../kit/ui';

export type SyncVsCopyProps = HandoffProps & {
  author: string;            // 作者项目名
  authorNote: string;        // 项目名下方的小字
  versions: [string, string]; // 旧版本、新版本
  zip: { title: string; note: string; after: string };    // 拷贝那份
  clone: { title: string; note: string; after: string };  // 同步那份
  cues?: number[];           // [0]=拷出第一份 [1]=作者更新（版本翻动）
};

export const syncVsCopyDefaults: SyncVsCopyProps = {
  author: 'FredTalk',
  authorNote: '作者的项目',
  versions: ['v1', 'v2'],
  zip: { title: 'Download ZIP', note: '拷贝出去，就断开了', after: '停在 v1，不会再变' },
  clone: { title: 'git clone', note: '连着源头，随时能更新', after: '跟着变成 v2' },
};

const AUTHOR = { x: 610, y: 70, w: 700, h: 240 };
const CARD_W = 700, CARD_H = 330, CARD_Y = 640;
const LEFT_X = 150, RIGHT_X = 1070;
const SRC_L = 800, SRC_R = 1120;
const bez = (a: number, b: number, c: number, d: number, u: number) => {
  const m = 1 - u;
  return m * m * m * a + 3 * m * m * u * b + 3 * m * u * u * c + u * u * u * d;
};

function Slot({ w, h, from, to, flip, toDark = false, fromColor = '#fff', size }: { w: number; h: number; from: string; to: string; flip: number; toDark?: boolean; fromColor?: string; size: number }) {
  return <div style={{ position: 'relative', width: w, height: h, overflow: 'hidden', borderRadius: h / 2, background: S.dark }}>
    <div style={{ position: 'absolute', inset: 0, ...flexC, transform: `translateY(${-flip * h}px)` }}>
      <span style={{ ...textBase(size, 900), color: fromColor }}>{from}</span></div>
    <div style={{ position: 'absolute', inset: 0, ...flexC, transform: `translateY(${(1 - flip) * h}px)` }}>
      <span style={{ ...textBase(size, 900), color: toDark ? accentOn(true) : '#fff' }}>{to}</span></div>
  </div>;
}
const flexC: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center' };

export function SyncVsCopy(props: Partial<SyncVsCopyProps>) {
  const c = { ...syncVsCopyDefaults, ...props };
  const t = useT();
  const [v1, v2] = c.versions;

  const c0 = cueAt(c.cues, 0, 1.0);
  const c1 = cueAt(c.cues, 1, 3.2);
  const land0 = c0 + 1.0;            // 第一轮小包到达
  const cutAt = land0 + 0.45;        // 拷贝那份断开
  const flipAt = c1;                 // 作者版本翻动
  const sendAt = flipAt + 0.55;      // 小包沿线流下
  const land1 = sendAt + 0.95;

  const enter = p(t, 0, 0.55);
  const cardIn = p(t, 0.18, 0.75);

  // 线：作者底边 → 两卡顶边（三次贝塞尔，S 形）
  const endL = LEFT_X + CARD_W / 2, endR = RIGHT_X + CARD_W / 2;
  const y0 = AUTHOR.y + AUTHOR.h, y1 = CARD_Y;
  const pathD = (sx: number, ex: number) => `M ${sx} ${y0} C ${sx} ${mix(y0, y1, 0.55)}, ${ex} ${mix(y0, y1, 0.45)}, ${ex} ${y1}`;
  const LEN = 520;
  const draw = p(t, 0.45, 1.0);
  const cut = q(t, cutAt, cutAt + 0.5);
  const leftDash = cut > 0 ? `${LEN * (0.5 - cut * 0.2)} ${LEN * cut * 0.4} ${LEN}` : `${LEN * draw} ${LEN}`;
  const packetPos = (sx: number, ex: number, u: number) => ({ x: bez(sx, sx, ex, ex, u), y: bez(y0, mix(y0, y1, 0.55), mix(y0, y1, 0.45), y1, u) });

  // 小包：第一轮两边各一个（v1），第二轮只走右边（v2）
  const u0 = p(t, c0, land0), u1 = p(t, sendAt, land1);
  const PK = 104;
  const packet = (u: number, label: string, sx: number, ex: number, key: string, dark2: boolean) => {
    if (u <= 0 || u >= 1) return null;
    const pos = packetPos(sx, ex, u);
    const s = mix(0.7, 1, p(t, 0, 1) && Math.min(1, u * 6));
    return <div key={key} style={{ position: 'absolute', left: pos.x - PK / 2, top: pos.y - PK / 2, width: PK, height: PK, borderRadius: 26, background: S.dark,
      boxShadow: S.capsuleShadow, transform: `scale(${s})`, zIndex: 30, ...flexC }}>
      <span style={{ ...textBase(44, 900), color: dark2 ? accentOn(true) : '#fff' }}>{label}</span></div>;
  };

  // 版本槽
  const authorFlip = q(t, flipAt, flipAt + 0.45);
  const authorBump = 1 + 0.05 * Math.sin(Math.PI * clamp((t - flipAt) / 0.5));
  const slotW = 190, slotH = 110;
  const landedL = p(t, land0 - 0.05, land0 + 0.25), landedR = p(t, land0 - 0.05, land0 + 0.25);
  const rightFlip = q(t, land1 - 0.02, land1 + 0.4);
  const rightBump = 1 + 0.07 * Math.sin(Math.PI * clamp((t - land1) / 0.45));
  const greyL = q(t, flipAt + 0.15, flipAt + 0.7);        // 拷贝那份在源头更新后退灰
  const afterIn = (at: number) => p(t, at, at + 0.5);

  const Card = ({ x, spec, left }: { x: number; spec: { title: string; note: string; after: string }; left: boolean }) => {
    const grey = left ? greyL : 0;
    const tSize = Math.min(58, (CARD_W - 56 - slotW - 70) / Math.max(1, textWidth(spec.title, 1) * 1.22));
    const nSize = Math.min(38, (CARD_W - 112) / Math.max(1, textWidth(spec.note, 1) * 1.1));
    const aSize = Math.min(46, (CARD_W - 112) / Math.max(1, textWidth(spec.after, 1) * 1.1));
    const landed = left ? landedL : landedR;
    const aAt = left ? flipAt + 0.7 : land1 + 0.35;
    const ain = afterIn(aAt);
    return <Surface box={{ x, y: CARD_Y + (1 - cardIn) * 50, w: CARD_W, h: CARD_H }}
      style={{ opacity: cardIn * mix(1, 0.6, grey), boxShadow: grey > 0.5 ? '0 8px 14px 0 rgba(0,0,0,0.09)' : S.shadow }}>
      <div style={{ position: 'absolute', left: 56, top: 62, ...textBase(tSize, 900), color: S.ink }}>{spec.title}</div>
      <div style={{ position: 'absolute', left: 56, top: 170, ...textBase(nSize, 500), color: S.muted }}>{spec.note}</div>
      <div style={{ position: 'absolute', left: CARD_W - 56 - slotW, top: 40, opacity: landed, transform: `scale(${mix(0.7, 1, landed) * (left ? 1 : rightBump)})`, filter: grey > 0 ? `grayscale(${grey})` : undefined }}>
        {left ? <Slot w={slotW} h={slotH} from={v1} to={v1} flip={0} size={56} />
          : <Slot w={slotW} h={slotH} from={v1} to={v2} flip={rightFlip} size={56} toDark />}
      </div>
      <div style={{ position: 'absolute', left: 56, top: 246, ...textBase(aSize, 900), color: left ? S.muted : accentOn(false), opacity: ain, transform: `translateY(${(1 - ain) * 16}px)` }}>{spec.after}</div>
    </Surface>;
  };

  const aSize = Math.min(72, (AUTHOR.w - 56 - slotW - 100) / Math.max(1, textWidth(c.author, 1) * 1.2));
  return <Frame>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: enter }}>
        <path d={pathD(SRC_L, endL)} fill="none" stroke={cut > 0 ? S.faint : S.ink} strokeWidth={6} strokeLinecap="round"
          strokeDasharray={leftDash} opacity={1 - 0.5 * cut} />
        <path d={pathD(SRC_R, endR)} fill="none" stroke={S.ink} strokeWidth={6} strokeLinecap="round" strokeDasharray={`${LEN * draw} ${LEN}`} />
      </svg>
      {packet(u0, v1, SRC_L, endL, 'a', false)}
      {packet(u0, v1, SRC_R, endR, 'b', false)}
      {packet(u1, v2, SRC_R, endR, 'c', true)}

      <Surface box={{ x: AUTHOR.x, y: AUTHOR.y + (1 - enter) * 40, w: AUTHOR.w, h: AUTHOR.h }} style={{ opacity: enter, transform: `scale(${authorBump})` }}>
        <div style={{ position: 'absolute', left: 56, top: 62, ...textBase(aSize, 900), color: S.ink }}>{c.author}</div>
        <div style={{ position: 'absolute', left: 56, top: 172, ...textBase(Math.min(38, (AUTHOR.w - 112) / Math.max(1, textWidth(c.authorNote, 1) * 1.1)), 500), color: S.muted }}>{c.authorNote}</div>
        <div style={{ position: 'absolute', left: AUTHOR.w - 56 - slotW - 20, top: 34 }}>
          <Slot w={slotW} h={slotH} from={v1} to={v2} flip={authorFlip} size={56} toDark />
        </div>
      </Surface>

      <Card x={LEFT_X} spec={c.zip} left />
      <Card x={RIGHT_X} spec={c.clone} left={false} />
    </Handoff>
    <Sfx name="woosh" at={c0} />
    <Sfx name="pop" at={flipAt} />
    <Sfx name="whoosh-short" at={sendAt} />
    <Sfx name="ding" at={land1} />
  </Frame>;
}
