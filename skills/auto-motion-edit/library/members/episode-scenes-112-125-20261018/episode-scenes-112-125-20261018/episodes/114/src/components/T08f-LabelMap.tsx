// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// T08f-LabelMap：页面地图（引线标注）
// 观众要看懂的变化：一张真实页面 → 几个位置依次打上编号，并用引线连到边上的标签，最后成一张完整地图
// 关系：页面卡居中、全程不动（不推近，不来回）；每个位置依次：区域框沿边画出（当前紫、之后转墨色）→ 编号圆点落下
//   → 引线从圆点画到边上 → 黑胶囊标签向外擦出。前面标过的保持，终态是“页面 + 编号 + 引线 + 两侧图例”的完整地图。
// 返修（Fred：“太快了闪的”）：去掉逐个推近/推回，相机全程静止；每处至少停 1.2 秒，节奏按组件时长自动铺开，终态整图停 ≥1.3 秒。
//   截图只裁“页面内容列”（去掉顶栏和两侧空白），放到最大；标签两侧对齐、可折两行；关键内容全部在 y ≤ 890。
// 和 T08d 区分：T08d 逐个聚焦、不留标签；这里终态是带图例的地图。
// 素材：Fred 仓库首页真实截图 gh-repo-home.png（2026-10-12 抓取）。README 标题在首屏外，默认把 README 标签指向文件列表里的 README.md 一行。
import React from 'react';
import { Img, staticFile, useVideoConfig } from 'remotion';
import { S, accentOn, clamp, cueAt, mix, p, springAt, textWidth } from '../kit/theme';
import { Box, Frame, Handoff, HandoffProps, Sfx, Surface, textBase, useT } from '../kit/ui';

export type MapPoint = {
  box: Box;                  // 源图像素
  label: string;             // 边上的标签
  side?: 'left' | 'right';   // 不传按区域在裁切区左半/右半自动选
};

export type LabelMapProps = HandoffProps & {
  image: string;
  imageWidth: number;
  imageHeight: number;
  crop?: Box;                // 展示的页面范围（源图像素）；不传 = 整张
  points: MapPoint[];        // 2–5 个，按讲解顺序
  cues?: number[];           // [i]=第 i 个位置被标出
};

export const labelMapDefaults: LabelMapProps = {
  image: 'media/gh-repo-home.png',
  imageWidth: 3840,
  imageHeight: 2160,
  crop: { x: 700, y: 330, w: 2480, h: 1664 },     // 页面内容列：从仓库名一行到文件列表 README.md 下方
  points: [
    { box: { x: 758, y: 382, w: 178, h: 60 }, label: '项目名' },
    { box: { x: 2945, y: 384, w: 191, h: 56 }, label: 'Star 数' },
    { box: { x: 2294, y: 530, w: 218, h: 64 }, label: 'Code 按钮' },
    { box: { x: 740, y: 1885, w: 1000, h: 76 }, label: 'README' },   // 文件列表里的 README.md 一行（README 标题在首屏外）
    { box: { x: 2592, y: 1364, w: 544, h: 282 }, label: 'Releases' },
  ],
};

const TOP = 140, BOTTOM = 880;   // 角标下方 → 字幕上方
const GAP = 34;                  // 卡片与标签之间（引线最短的一段）
const SIDE_PAD = 70;             // 标签离画面边
const DOT = 46;

// 锐字真言只用于中文；拉丁片段换 MiSans Heavy（同字号、同基线）
function DisplayText({ text, size }: { text: string; size: number }) {
  const runs = text.match(/[\u0000-ÿ]+|[^\u0000-ÿ]+/g) ?? [text];
  return <span style={{ ...textBase(size, 400, S.display), color: '#fff', lineHeight: 1.18 }}>
    {runs.map((r, i) => /^[\u0000-ÿ]+$/.test(r)
      ? <span key={i} style={{ fontFamily: S.body, fontWeight: 900 }}>{r}</span>
      : <React.Fragment key={i}>{r}</React.Fragment>)}
  </span>;
}
const units = (s: string) => Array.from(s).reduce((w, ch) => w + (/[A-Z]/.test(ch) ? 0.68 : /[\u0000-ÿ]/.test(ch) ? 0.6 : 1), 0);

// 两行折法：只在空格处或汉字之间断，不拆英文单词，两行尽量等宽
function split2(label: string): string[] {
  const chs = Array.from(label);
  const cjk = (ch: string) => ch.charCodeAt(0) > 255;
  let best = 0, bestW = Infinity;
  for (let i = 1; i < chs.length; i++) {
    if (!(chs[i - 1] === ' ' || chs[i] === ' ' || cjk(chs[i - 1]) || cjk(chs[i]))) continue;
    const w = Math.max(units(chs.slice(0, i).join('').trimEnd()), units(chs.slice(i).join('').trimStart()));
    if (w < bestW) { bestW = w; best = i; }
  }
  return best ? [chs.slice(0, best).join('').trimEnd(), chs.slice(best).join('').trimStart()] : [label];
}

export function LabelMap(props: Partial<LabelMapProps>) {
  const c = { ...labelMapDefaults, ...props };
  const t = useT();
  const { durationInFrames, fps } = useVideoConfig();
  const dur = durationInFrames / fps;
  const pts = c.points.slice(0, 5);
  const n = pts.length;
  const crop = c.crop ?? { x: 0, y: 0, w: c.imageWidth, h: c.imageHeight };

  // —— 页面卡：高度放进 TOP–BOTTOM，宽度给两侧标签留位 ——
  const labelRoom = 380;
  const k = Math.min((BOTTOM - TOP) / crop.h, (1920 - 2 * (labelRoom + GAP + SIDE_PAD)) / crop.w);
  const W = crop.w * k, H = crop.h * k;
  const X = (1920 - W) / 2, Y = TOP + (BOTTOM - TOP - H) / 2;
  const toX = (sx: number) => X + (sx - crop.x) * k, toY = (sy: number) => Y + (sy - crop.y) * k;

  // —— 标签：统一字号；放不下一行就折两行 ——
  const maxPillW = X - GAP - SIDE_PAD;
  const fit = (lines: string[]) => maxPillW / (Math.max(...lines.map(units)) + 1.5);
  const lineSets = pts.map((pt) => (fit([pt.label]) >= 38 ? [pt.label] : split2(pt.label)));
  const size = Math.max(32, Math.min(44, ...lineSets.map(fit)));
  const pillH = lineSets.map((ls) => (ls.length > 1 ? size * 2.75 : size * 1.75));
  const pillW = lineSets.map((ls) => Math.max(...ls.map(units)) * size + size * 1.5);

  const sideOf = (pt: MapPoint): 'left' | 'right' => pt.side ?? (pt.box.x + pt.box.w / 2 > crop.x + crop.w / 2 ? 'right' : 'left');
  const rect = pts.map((pt) => ({ x: toX(pt.box.x), y: toY(pt.box.y), w: pt.box.w * k, h: pt.box.h * k, s: sideOf(pt) }));
  // 圆点：贴在区域外侧边的中点（不出卡片）
  const dot = rect.map((r) => ({
    x: r.s === 'left' ? Math.max(X + DOT / 2 + 6, r.x - 8) : Math.min(X + W - DOT / 2 - 6, r.x + r.w + 8),
    y: r.y + r.h / 2,
  }));
  // 标签纵向：对准圆点，同侧互不重叠，夹在卡片上下边内
  const pillCy = dot.map((d) => d.y);
  (['left', 'right'] as const).forEach((s) => {
    const ids = pts.map((_, i) => i).filter((i) => rect[i].s === s).sort((a, b) => dot[a].y - dot[b].y);
    const need = (a: number, b: number) => (pillH[a] + pillH[b]) / 2 + 20;
    ids.forEach((i, j) => { pillCy[i] = j === 0 ? Math.max(dot[i].y, Y + pillH[i] / 2) : Math.max(dot[i].y, pillCy[ids[j - 1]] + need(ids[j - 1], i)); });
    for (let j = ids.length - 1; j >= 0; j--) {
      const i = ids[j];
      const lim = j === ids.length - 1 ? Y + H - pillH[i] / 2 : pillCy[ids[j + 1]] - need(i, ids[j + 1]);
      pillCy[i] = Math.min(pillCy[i], lim);
    }
  });
  const pillX = pts.map((_, i) => (rect[i].s === 'left' ? X - GAP - pillW[i] : X + W + GAP));

  // —— 时间线：按组件时长铺开，每处至少停 1.2s，终态停 ≥1.3s ——
  const first = 0.7, build = 0.9, hold = 1.3;
  const step = n > 1 ? clamp((dur - first - build - hold) / (n - 1), 1.2, 1.6) : 0;
  const at = pts.map((_, i) => cueAt(c.cues, i, first + i * step));
  const enter = p(t, 0, 0.5);

  return <Frame>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      <div style={{ position: 'absolute', inset: 0, opacity: enter, transform: `translateY(${(1 - enter) * 40}px)` }}>
        {/* 页面卡：真实截图（只裁内容列），全程不动 */}
        <Surface box={{ x: X, y: Y, w: W, h: H }}>
          <Img src={staticFile(c.image)} style={{ position: 'absolute', left: -crop.x * k, top: -crop.y * k, width: c.imageWidth * k, height: c.imageHeight * k, maxWidth: 'none' }} />
        </Surface>

        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
          {pts.map((_, i) => {
            const draw = p(t, at[i], at[i] + 0.45);
            if (draw <= 0) return null;
            const r = rect[i], pad = 7;
            const current = i === n - 1 ? 1 : 1 - clamp((t - at[i + 1]) / 0.3);   // 下一处开始时转成墨色
            const stroke = current > 0.5 ? S.accent : S.ink;
            const line = p(t, at[i] + 0.3, at[i] + 0.65);
            const d = dot[i];
            const ex = rect[i].s === 'left' ? X - GAP : X + W + GAP;
            const sx = d.x + (rect[i].s === 'left' ? -DOT / 2 : DOT / 2);
            const lx = mix(sx, ex, line), ly = mix(d.y, pillCy[i], line);
            return <g key={i}>
              {/* 区域框：沿边画出 */}
              <rect x={r.x - pad} y={r.y - pad} width={r.w + pad * 2} height={r.h + pad * 2} rx={10} fill="none"
                stroke="#fff" strokeWidth={9} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} opacity={0.9} />
              <rect x={r.x - pad} y={r.y - pad} width={r.w + pad * 2} height={r.h + pad * 2} rx={10} fill="none"
                stroke={stroke} strokeWidth={mix(4, 5, current)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
              {/* 引线：白衬底 + 墨线，从圆点画到卡片外 */}
              {line > 0 && <>
                <path d={`M ${sx} ${d.y} L ${lx} ${ly}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" />
                <path d={`M ${sx} ${d.y} L ${lx} ${ly}`} stroke={S.ink} strokeWidth={4.5} strokeLinecap="round" fill="none" />
              </>}
            </g>;
          })}
        </svg>

        {/* 编号圆点：落下弹一下 */}
        {pts.map((_, i) => {
          const pop = springAt(t, at[i] + 0.18, 0.55);
          if (t < at[i] + 0.18) return null;
          const current = i === n - 1 ? 1 : 1 - clamp((t - at[i + 1]) / 0.3);
          return <div key={i} style={{
            position: 'absolute', left: dot[i].x - DOT / 2, top: dot[i].y - DOT / 2, width: DOT, height: DOT, borderRadius: DOT / 2,
            background: S.dark, boxShadow: '0 6px 12px #0004', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transform: `scale(${mix(0.3, 1, pop)})`, opacity: clamp((t - at[i] - 0.18) / 0.08),
          }}>
            <span style={{ ...textBase(28, 900), lineHeight: 1, color: current > 0.5 ? accentOn(true) : '#fff' }}>{i + 1}</span>
          </div>;
        })}

        {/* 标签：黑胶囊，从引线末端向外擦出 */}
        {pts.map((_, i) => {
          const e = p(t, at[i] + 0.55, at[i] + 0.95);
          if (e <= 0) return null;
          const left = rect[i].s === 'left';
          return <div key={i} style={{
            position: 'absolute', left: pillX[i], top: pillCy[i] - pillH[i] / 2, width: pillW[i], height: pillH[i], borderRadius: Math.min(pillH[i], size * 1.75) / 2,
            background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'center',
            clipPath: left ? `inset(-10% 0 -10% ${100 * (1 - e)}% round ${pillH[i] / 2}px)` : `inset(-10% ${100 * (1 - e)}% -10% 0 round ${pillH[i] / 2}px)`,
            transform: `translateX(${(1 - e) * (left ? 24 : -24)}px)`,
          }}>
            <div style={{ textAlign: 'center' }}>{lineSets[i].map((l, j) => <div key={j}><DisplayText text={l} size={size} /></div>)}</div>
          </div>;
        })}
      </div>
    </Handoff>
    <Sfx name="whoosh-short" at={0} />
    {at.map((a, i) => <Sfx key={i} name="pop" at={a + 0.18} />)}
  </Frame>;
}
