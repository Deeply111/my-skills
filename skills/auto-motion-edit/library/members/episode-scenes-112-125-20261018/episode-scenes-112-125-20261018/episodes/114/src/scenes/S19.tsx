// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S19（v2）：传之前备好三个文件。
// 首帧 = S18 末帧（仓库页静帧，镜头在文件列表三行）。页面退后，真实列表里的 .gitignore / README.md / index.html 三行
// 原位飞出，排进“仓库根目录”小目录树，并插入一行 LICENSE；README / LICENSE / .gitignore 三行被黑条点亮（T17c 动作，用途不同：
// 这里是“仓库根目录 + 三个文件点亮”）→ 三条亮条抬起成三张深色文件卡 → 讲到哪个文件，哪张放大居中、其余缩小停靠（T01 交替缩放）
// → 末尾三张等大，交给 S20 变成三个问题胶囊。
import React from 'react';
import { S, clamp, mix, p, q, textWidth } from '../kit/theme';
import { Brand, Frame, Sfx, between, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { FileIcon, Plate, plateMap } from '../components/v2c-kit';
import { S18_END } from './S18';
import { CARD_H, CARD_W, TRIO, TrioCard } from '../components/v2c-TrioCard';
import { TRIO_END } from '../components/v2c-handoff';
import maskUpload from '../masks/upload.json';

const ID = 'S19';
const c = (n: number) => cue(ID, n);
const SRC = 'media/ep114-upload.mp4';
const UW = 2496, UH = 1458;

// 真实文件列表（源像素，名字左上 / 行中线）
const REAL = [
  { name: '.gitignore', sx: 158, sy: 758 },
  { name: 'README.md', sx: 158, sy: 846 },
  { name: 'index.html', sx: 158, sy: 934 },
];
// 目录树：根 + 四行（LICENSE 为插入行）
const TREE = [
  { name: 'apple-style-todo-list/', depth: 0 },
  { name: '.gitignore', depth: 1, real: 0, card: 2 },
  { name: 'README.md', depth: 1, real: 1, card: 0 },
  { name: 'LICENSE', depth: 1, card: 1, insert: true },
  { name: 'index.html', depth: 1, real: 2 },
] as { name: string; depth: number; real?: number; card?: number; insert?: boolean }[];
const FS = 56, LH = 104, ICON = 60;
const TOP = 250, LEFT = 540;
const rowY = (i: number) => TOP + i * LH;
const iconX = (d: number) => LEFT + d * 84;
const nameX = (d: number) => iconX(d) + ICON + 22;
const PILL_X0 = iconX(1) - 30, PILL_X1 = 1380;

export const S19: React.FC = () => {
  const t = useT();
  const END = segSec(ID);
  const m = plateMap(UW, UH, S18_END.cam);
  const out = q(t, 0.15, 0.6);
  const fly = q(t, 0.3, 0.9);
  const rootIn = p(t, 0.45, 0.85);
  const insIn = q(t, 0.95, 1.4);                         // LICENSE 插入（下方行被推开）
  const litAt = [1.55, 2.0, 2.45];                       // README / LICENSE / .gitignore 点亮
  // 抬起：先收起目录树（非点亮部分），三条亮条错峰抬起，各自飞到停靠位
  const treeOut = q(t, 2.85, 3.2);
  // 两步：① 三条亮条先横向分开到各自的列（左 LICENSE / 中 README / 右 .gitignore），宽度收成卡宽；② 再各自长成卡、落到停靠位
  const spread = q(t, 2.95, 3.4);
  const ORDER = [2, 1, 0];
  const liftS = (i: number) => 3.35 + ORDER.indexOf(i) * 0.1;
  const liftV = (i: number) => q(t, liftS(i), liftS(i) + 0.55);

  // 版式状态：0=README 居中，1=LICENSE 居中，2=.gitignore 居中，3=三张等大（交给 S20）
  const fAt = [c(4) - 0.1, c(6) - 0.1, END - 0.75];
  const st = [q(t, fAt[0], fAt[0] + 0.6), q(t, fAt[1], fAt[1] + 0.6), q(t, fAt[2], fAt[2] + 0.6)];
  const SM = 0.42;
  const CENTER = { cx: 960, cy: 470, s: 1 }, LEFT_ = { cx: 360, cy: 470, s: SM }, RIGHT_ = { cx: 1560, cy: 470, s: SM };
  const eqSlot = (i: number) => { const b = TRIO_END[i]; return { cx: b.x + b.w / 2, cy: b.y + b.h / 2, s: b.w / CARD_W }; };
  // 每张卡在各状态的位置（居中那张两侧对称停靠另外两张；低序号在左）
  const SLOTS = [
    [CENTER, LEFT_, LEFT_, eqSlot(0)],     // README
    [LEFT_, CENTER, RIGHT_, eqSlot(1)],    // LICENSE
    [RIGHT_, RIGHT_, CENTER, eqSlot(2)],   // .gitignore
  ];
  const slotAt = (i: number) => {
    let cur = SLOTS[i][0];
    let arc = 0;
    for (let k = 0; k < 3; k++) {
      const nx = SLOTS[i][k + 1], v = st[k];
      if (v <= 0) break;
      const toC = nx.s === 1 && cur.s !== 1, fromC = cur.s === 1 && nx.s !== 1;
      arc += (toC ? 70 : fromC ? -90 : 0) * Math.sin(Math.PI * v);
      cur = { cx: mix(cur.cx, nx.cx, v), cy: mix(cur.cy, nx.cy, v), s: mix(cur.s, nx.s, v) };
    }
    return { ...cur, cy: cur.cy + arc };
  };
  const cardBox = (i: number) => { const sl = slotAt(i); return { x: sl.cx - CARD_W * sl.s / 2, y: sl.cy - CARD_H * sl.s / 2, w: CARD_W * sl.s, h: CARD_H * sl.s }; };
  const focusOf = () => (st[1] < 0.5 && st[0] < 0.5 ? 0 : st[1] < 0.5 ? 1 : 2);
  const reveal = (i: number): [number, number] => {
    const a = [[c(2), c(3)], [c(5), c(5) + 1.0], [c(7), c(7) + 1.0]][i];
    return [p(t, a[0], a[0] + 0.45), p(t, a[1], a[1] + 0.45)];
  };

  // 树行的 y（LICENSE 插入时，下方行被推开）
  const treeY = (i: number) => {
    let y = TOP;
    for (let k = 0; k < i; k++) y += (TREE[k].insert ? insIn : 1) * LH;
    return y;
  };

  const plateOn = t < 0.9;
  const treeOn = t < 3.3;

  return <Frame brand={false}>
    {plateOn && <Plate src={SRC} srcW={UW} srcH={UH} from={S18_END.from} freezeAt={0} masks={maskUpload as never} cam={S18_END.cam}
      tint={{ color: '#fff', a: out * 0.85 }} filter={out > 0 ? `blur(${out * 14}px)` : undefined} transform={`scale(${mix(1, 0.94, out)})`} opacity={1 - q(t, 0.55, 0.9)} />}

    {treeOn && <div style={{ position: 'absolute', inset: 0, opacity: 1 - treeOut, filter: treeOut > 0 ? `blur(${treeOut * 10}px)` : undefined }}>
      {/* 竖线 */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: rootIn }}>
        <path d={`M${iconX(0) + ICON / 2} ${treeY(0) + LH / 2 + ICON / 2} L${iconX(0) + ICON / 2} ${treeY(4) + LH / 2}`} stroke="#c9c9cf" strokeWidth={3} strokeLinecap="round" />
        {TREE.slice(1).map((r, k) => <path key={k} d={`M${iconX(0) + ICON / 2} ${treeY(k + 1) + LH / 2} L${iconX(1) - 14} ${treeY(k + 1) + LH / 2}`} stroke="#c9c9cf" strokeWidth={3} strokeLinecap="round" opacity={r.insert ? clamp((insIn - 0.5) * 2) : 1} />)}
      </svg>
      {TREE.map((r, i) => {
        let x = nameX(r.depth), y = treeY(i) + LH / 2, size = FS, o = 1;
        if (i === 0) o = rootIn;
        if (r.insert) o = clamp((insIn - 0.5) * 2);
        if (r.real !== undefined) {
          const src = m.at(REAL[r.real].sx, REAL[r.real].sy);
          const k = 28 * m.k / FS;                           // 源页面上的字号比例
          x = mix(src.x, x, fly); y = mix(src.y, y, fly); size = FS * mix(k, 1, fly);
          o = q(t, 0.3, 0.5);
        }
        const lit = r.card !== undefined ? p(t, litAt[r.card], litAt[r.card] + 0.5) : 0;
        const folder = r.name.endsWith('/');
        const reveal_ = x + 2000;
        return <React.Fragment key={i}>
          <div style={{ position: 'absolute', left: x - ICON - 22 * (size / FS), top: y - ICON / 2 * (size / FS), opacity: (r.real !== undefined ? clamp((fly - 0.4) * 3) : o), transform: `scale(${size / FS})`, transformOrigin: '0 0' }}>
            <FileIcon folder={folder} size={ICON} color={S.ink} />
          </div>
          <div style={{ position: 'absolute', left: x, top: y - size * 0.6, ...textBase(size, 600, S.mono), color: i === 0 ? S.ink : '#2a2a2e', opacity: o }}>{r.name}</div>
          {r.insert && <div style={{ position: 'absolute', left: nameX(1) + textWidth(r.name, FS) * 1.04 + 30, top: y - 36, height: 72, padding: '0 28px', borderRadius: 36, background: S.dark, display: 'flex', alignItems: 'center', opacity: o * (1 - lit), transform: `scale(${mix(0.7, 1, o)})` }}>
            <span style={{ ...textBase(40, 900), color: '#fff' }}>补上</span>
          </div>}
          {false && lit > 0 && reveal_ > 0 && <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${1920 - (PILL_X0 + (PILL_X1 + 70 - PILL_X0) * lit)}px 0 0)` }}>
            <div style={{ position: 'absolute', left: PILL_X0, top: y - LH * 0.43, width: PILL_X1 - PILL_X0, height: LH * 0.86, borderRadius: LH * 0.43, background: S.dark, boxShadow: S.capsuleShadow }} />
            <div style={{ position: 'absolute', left: iconX(1), top: y - ICON / 2 }}><FileIcon folder={false} size={ICON} color="#fff" /></div>
            <div style={{ position: 'absolute', left: nameX(1), top: y - FS * 0.6, ...textBase(FS, 600, S.mono), color: '#fff' }}>{r.name}</div>
          </div>}
        </React.Fragment>;
      })}
    </div>}

    {/* 点亮的三行（树收起时留下）→ 错峰抬起成文件卡 → 交替居中 */}
    {TREE.map((r, row) => {
      if (r.card === undefined) return null;
      const i = r.card;
      const lit = p(t, litAt[i], litAt[i] + 0.5);
      if (lit <= 0) return null;
      const y = treeY(row) + LH / 2;
      const pill = { x: PILL_X0, y: y - LH * 0.43, w: PILL_X1 - PILL_X0, h: LH * 0.86 };
      const lv = liftV(i);
      const target = cardBox(i);
      const colW = target.w, colX = target.x + target.w / 2 - colW / 2;
      const mid = { x: colX, y: pill.y, w: colW, h: pill.h };
      const b = between(between(pill, mid, spread), target, lv);
      const sc = target.w / CARD_W;
      const z = focusOf() === i ? 20 : 10 + i;
      if (lv < 1) {
        const ps = between(pill, mid, spread);
        void ps;
        // 变形中：同一个黑色对象，文件名一直清楚
        const nameSize = mix(Math.min(FS, (mix(pill.w, mid.w, spread) - 100) / (textWidth(r.name, 1) * 1.04)), 54 * sc, lv);
        const nameSize0 = Math.min(FS, (b.w - 100) / (textWidth(r.name, 1) * 1.04));
        const nx = mix(spread < 0.01 ? nameX(1) - PILL_X0 : mix(nameX(1) - PILL_X0, 34, spread), 60 * sc, lv), ny = mix(LH * 0.43 - nameSize0 * 0.6, 56 * sc, lv);
        return <div key={row} style={{ position: 'absolute', inset: 0, zIndex: z, clipPath: spread === 0 ? `inset(0 ${1920 - (PILL_X0 + (PILL_X1 + 70 - PILL_X0) * lit)}px 0 0)` : undefined }}>
          <div style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: mix(LH * 0.43, 36 * sc, lv), background: S.dark, boxShadow: S.capsuleShadow }}>
            {spread < 0.3 && <div style={{ position: 'absolute', left: iconX(1) - PILL_X0, top: LH * 0.43 - ICON / 2, opacity: 1 - spread / 0.3 }}><FileIcon folder={false} size={ICON} color="#fff" /></div>}
            <div style={{ position: 'absolute', left: nx, top: ny, ...textBase(nameSize, 600, S.mono), color: mix(255, 163, lv) > 200 ? '#fff' : '#a3a3ab' }}>{r.name}</div>
          </div>
        </div>;
      }
      return <div key={row} style={{ position: 'absolute', inset: 0, zIndex: z }}>
        <TrioCard item={TRIO[i]} reveal={reveal(i)} x={target.x} y={target.y} scale={sc} />
      </div>;
    })}

    {t > 0.35 && <div style={{ position: 'absolute', inset: 0, zIndex: 950, opacity: q(t, 0.35, 0.7) }}><Brand /></div>}

    <Sfx name="whoosh-short" at={0.15} volume={0.4} />
    <Sfx name="pop" at={0.95} volume={0.4} />
    {litAt.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.4} />)}
    <Sfx name="slide" at={2.95} volume={0.45} />
    {fAt.slice(0, 2).map((a, i) => <Sfx key={`f${i}`} name="woosh" at={a} volume={0.4} />)}
    <Sfx name="pop" at={c(3)} volume={0.35} />
    <Sfx name="pop" at={c(5) + 1.0} volume={0.35} />
    <Sfx name="pop" at={c(7) + 1.0} volume={0.35} />
    <Sfx name="slide" at={fAt[2]} volume={0.4} />
  </Frame>;
};
