// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// T04e-PackOpen：拆开看里面装了什么
// 观众要看懂的变化：一个整体（如仓库）→ 分层拆开，露出里面的几样东西
// 关系：一张真实页面卡片叠在一起，向后错开分成 3 层（每层是真实截图的局部 + 标签），最后落标题。
// 和 T02e（三项汇聚）方向相反：一拆多。层不会消失再出现，同一块像素从叠放位走到各自的位置。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, accentOn, clamp, cueAt, mix, p, q, textWidth } from '../kit/theme';
import { Frame, Handoff, HandoffProps, Pill, Sfx, textBase, useT } from '../kit/ui';

type Rect = { x: number; y: number; w: number; h: number };
export type PackLayer = {
  label: string;       // 右侧黑胶囊标签
  image: string;       // public/ 下的真实截图
  imageSize: { w: number; h: number };
  crop: Rect;          // 截图里的局部（源图像素），宽高比应接近 LAYER_W:LAYER_H
};

export type PackOpenProps = HandoffProps & {
  layers: PackLayer[];  // 2–3 层，第一项最靠前
  repoName: string;     // 叠放时卡片上方的名字胶囊
  result: string;
  highlight: string;    // result 里染紫的关键词（深底 #D6BEFF）
  cues?: number[];      // [0]=开始拆开 [1]=结论出现
};

export const packOpenDefaults: PackOpenProps = {
  layers: [
    { label: '代码', image: 'media/gh-repo-home.png', imageSize: { w: 3840, h: 2160 }, crop: { x: 705, y: 738, w: 1280, h: 320 } },
    { label: 'README 说明书', image: 'media/gh-repo-full.png', imageSize: { w: 3840, h: 9184 }, crop: { x: 760, y: 2440, w: 1280, h: 320 } },
    { label: 'Releases 软件', image: 'media/gh-losslesscut-assets.png', imageSize: { w: 3840, h: 2160 }, crop: { x: 740, y: 780, w: 1280, h: 320 } },
  ],
  repoName: 'FredTalk 仓库',
  result: '仓库 = 这个项目的文件夹',
  highlight: '文件夹',
};

const LW = 960, LH = 240, GAP = 30, Y0 = 70;

// 锐字真言的拉丁字形不适合：拉丁片段改用 MiSans Heavy（同字号、同基线）
function DisplayText({ text, size, color }: { text: string; size: number; color: string }) {
  const runs = text.match(/[\u0000-ÿ]+|[^\u0000-ÿ]+/g) ?? [text];
  return <span style={{ ...textBase(size, 400, S.display), color }}>
    {runs.map((r, i) => /^[\u0000-ÿ]+$/.test(r)
      ? <span key={i} style={{ fontFamily: S.body, fontWeight: 900 }}>{r}</span> : <React.Fragment key={i}>{r}</React.Fragment>)}
  </span>;
}

export function PackOpen(props: Partial<PackOpenProps>) {
  const c = { ...packOpenDefaults, ...props };
  const t = useT();
  const layers = c.layers.slice(0, 3);
  const n = layers.length;
  const enter = p(t, 0, 0.55);
  const at = cueAt(c.cues, 0, 1.1);
  const resAt = cueAt(c.cues, 1, at + 0.9 + 0.14 * n + 1.6);

  const lCommon = Math.min(66, ...layers.map((L) => 560 / Math.max(1, textWidth(L.label, 1))));
  const lSize = () => lCommon;
  const maxLw = Math.max(...layers.map((L) => textWidth(L.label, lCommon) + lCommon * 1.5));
  const X0 = (1920 - (LW + 48 + 50 + maxLw)) / 2;
  const total = n * LH + (n - 1) * GAP;
  const y0 = Y0 + (3 - n) * (LH + GAP) / 2;
  const midY = y0 + (total - LH) / 2;

  // 结论胶囊
  const rSize = Math.min(64, 1500 / Math.max(1, textWidth(c.result, 1)));
  const pillW = textWidth(c.result, rSize) + rSize * 1.8, pillH = rSize * 1.9;
  const res = p(t, resAt, resAt + 0.55);
  const [before, after = ''] = c.result.split(c.highlight);
  const pillY = Y0 + 3 * LH + 2 * GAP + 40;

  // 每层标签宽度

  return <Frame>
    <Handoff enter={c.enter} exit={c.exit} exitAt={c.exitAt}>
      {layers.map((L, i) => {
        const spread = q(t, at + i * 0.14, at + i * 0.14 + 0.85);
        // 叠放态：全部叠在中间，后面的层向上探出一点并略缩小；展开态：各自成列，越靠后越往右错开
        const stackY = midY - i * 14, stackX = X0 + 60 + i * 6, stackS = 1 - i * 0.025;
        const endY = y0 + i * (LH + GAP), endX = X0 + i * 24;
        const y = mix(stackY, endY, spread) + (1 - enter) * 50;
        const x = mix(stackX, endX, spread);
        const s = mix(stackS, 1, spread);
        const k = LW / L.crop.w;
        const lab = p(t, at + i * 0.14 + 0.85, at + i * 0.14 + 1.3);
        const ls = lSize(), lw = textWidth(L.label, ls) + ls * 1.5;
        return <React.Fragment key={i}>
          <div style={{
            position: 'absolute', left: x, top: y, width: LW, height: LH, borderRadius: S.radius, overflow: 'hidden', background: '#fff',
            boxShadow: S.shadow, opacity: i === 0 ? enter : clamp((enter - 0.6) / 0.4), transform: `perspective(1700px) rotateY(${-9 * spread}deg) rotateX(${3 * spread}deg) scale(${s})`, transformOrigin: '50% 50%', zIndex: 10 - i,
          }}>
            <Img src={staticFile(L.image)} style={{
              position: 'absolute', left: -L.crop.x * k, top: -L.crop.y * k, width: L.imageSize.w * k, height: L.imageSize.h * k, maxWidth: 'none',
            }} />
          </div>
          {lab > 0 && <Pill box={{ x: X0 + LW + i * 24 + 50, y: endY + LH / 2 - ls * 0.95, w: lw, h: ls * 1.9 }}
            style={{ clipPath: `inset(0 ${100 * (1 - lab)}% 0 0 round ${ls}px)`, transform: `translateX(${(1 - lab) * -30}px)` }}>
            <DisplayText text={L.label} size={ls} color="#fff" />
          </Pill>}
        </React.Fragment>;
      })}
      {t < at + 0.5 && <Pill box={{ x: X0 + 60 + LW / 2 - (textWidth(c.repoName, 56) + 100) / 2, y: midY - 150 + (1 - enter) * 30, w: textWidth(c.repoName, 56) + 100, h: 100 }}
        style={{ opacity: enter * (1 - q(t, at - 0.05, at + 0.4)), transform: `translateY(${-q(t, at - 0.05, at + 0.4) * 30}px)` }}>
        <DisplayText text={c.repoName} size={56} color="#fff" />
      </Pill>}
      {res > 0 && <Pill box={{ x: 960 - pillW / 2, y: pillY + (1 - res) * 30, w: pillW, h: pillH }}
        style={{ clipPath: `inset(0 ${100 * (1 - clamp(res * 1.15))}% 0 0 round ${pillH / 2}px)` }}>
        <span style={{ ...textBase(rSize, 400, S.display), color: '#fff' }}>
          {before}{c.result.includes(c.highlight) && <span style={{ color: accentOn(true) }}>{c.highlight}</span>}{after}
        </span>
      </Pill>}
    </Handoff>
    <Sfx name="woosh" at={at} />
    <Sfx name="pop" at={resAt} />
  </Frame>;
}
