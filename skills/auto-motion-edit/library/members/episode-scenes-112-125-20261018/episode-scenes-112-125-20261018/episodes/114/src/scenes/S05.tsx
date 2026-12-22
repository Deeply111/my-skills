// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S05 仓库页面的几个位置（v2，替换 v1 的小卡+紫框 LabelMap）
// 首：S04 末的仓库页（同一窗口、页面顶部）
// → “所有仓库页面都长一个样”：Fred 的仓库窗口让到左边，LosslessCut 仓库窗口从右边进来并排，“记住这几个位置”时两页同一批位置一起套黑框
// → 回到 Fred 的仓库大窗，一个大页面平面上的镜头：推到左上“用户名 / 项目名”→ 平移到 Star → Code 绿色按钮 → 往下翻到 README → 回到右侧 Releases
//    每个点：0.5s 运镜到位 + 黑框 + 标签放在不挡目标的一侧
// 末：页面压扁成一条水平黑线，交给 S06。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic } from '../kit/theme';
import { Box, Brand, Frame, Sfx, between, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BAR, Browser, PageCam, PagePlane, TagPill, WIN, pageTransform, toView } from '../components/v2a-kit';
import { LINE, REPO_CAM_END } from '../components/v2a-handoff';
import { Spotlight } from '../components/v2-Spotlight';

const ID = 'S05';
const PAGE = { src: 'media/v2a-repo-long.jpg', w: 3840, h: 5200 };
const LLC = { src: 'media/gh-losslesscut-home.png', w: 3840, h: 2160 };
const VW = WIN.w, VH = WIN.h - BAR;
const TOPCAM: PageCam = { fx: 1920, fy: 0, z: 1 };

// 两页上同一批位置（源像素）
const FRED_PTS: Box[] = [
  { x: 46, y: 197, w: 364, h: 26 },       // 用户名 / 项目名
  { x: 2945, y: 384, w: 191, h: 56 },     // Star
  { x: 2294, y: 530, w: 218, h: 64 },     // Code
  { x: 2592, y: 1364, w: 544, h: 282 },   // Releases
];
const LLC_PTS: Box[] = [
  { x: 40, y: 194, w: 276, h: 30 },
  { x: 2915, y: 384, w: 220, h: 56 },
  { x: 2294, y: 530, w: 218, h: 64 },
  { x: 2592, y: 1500, w: 552, h: 232 },
];
const README: Box = { x: 760, y: 2440, w: 1700, h: 300 };   // 上方是 README 标签栏与空白   // README：FredTalk 1.5 + 一句话介绍

export const S05: React.FC = () => {
  const t = useT();
  const end = segSec(ID);
  const c = (i: number) => cue(ID, i);
  const pairAt = c(0), markAt = c(1), backAt = c(2) - 0.42;
  const stops = [c(2), c(3), c(4), c(5), c(6)];         // 地址 / Star / Code / README / Releases
  const lineAt = end - 0.55;

  // —— 并排对比 ——
  const pair = q(t, pairAt, pairAt + 0.55) * (1 - q(t, backAt, backAt + 0.42));
  const SW_ = 860, SH_ = WIN.h * SW_ / WIN.w;
  const leftSlot: Box = { x: 80, y: 470 - SH_ / 2, w: SW_, h: SH_ };
  const rightSlot: Box = { x: 980, y: 470 - SH_ / 2, w: SW_, h: SH_ };
  const offRight: Box = { x: 1960, y: 470 - SH_ / 2, w: SW_, h: SH_ };
  const fredBox0 = between(WIN, leftSlot, pair);
  const llcBox = between(offRight, rightSlot, pair);

  // —— 镜头：每站 0.55s 到位（quintic），停稳阅读 ——
  const cams: PageCam[] = [
    { fx: 228, fy: 210, z: 2.6 },
    { fx: 3040, fy: 412, z: 2.6 },
    { fx: 2403, fy: 562, z: 2.5 },
    { fx: 1610, fy: 2480, z: 1.55 },
    { fx: 2864, fy: 1505, z: 2.2 },
  ];
  // 首帧 = S04 末的推近镜头；并排时拉回全页
  const zo = q(t, pairAt, pairAt + 0.55);
  let cam = { fx: mix(REPO_CAM_END.fx, TOPCAM.fx, zo), fy: mix(REPO_CAM_END.fy, TOPCAM.fy, zo), z: mix(REPO_CAM_END.z, TOPCAM.z, zo) };
  stops.forEach((a, i) => {
    const v = quintic(t, a, a + (i === 3 ? 0.75 : 0.55));
    cam = { fx: mix(cam.fx, cams[i].fx, v), fy: mix(cam.fy, cams[i].fy, v), z: mix(cam.z, cams[i].z, v) };
  });
  const tr = pageTransform(cam, VW, VH, PAGE.w, PAGE.h);

  // —— 末尾压成一条线 ——
  const flat = q(t, lineAt, end - 0.03);
  const ink = clamp(flat * 1.6);
  const fredBox = flat > 0 ? between(WIN, LINE, flat) : fredBox0;

  // 主窗几何 → 目标框（小窗时等比；压线时非等比）
  const mapTo = (b: Box): React.CSSProperties => ({ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${WIN.x}px ${WIN.y}px`,
    transform: `translate(${b.x - WIN.x}px, ${b.y - WIN.y}px) scale(${b.w / WIN.w}, ${Math.max(0.0005, b.h / WIN.h)})` });

  // 标注：框 + 标签（标签位置按目标在画面上的位置，放在不遮挡的一侧）
  const labels = ['项目地址：用户名 / 项目名', 'Star = 收藏', 'Code = 下载代码', 'README = 项目说明书', 'Releases = 正式版本'];
  const targets: Box[] = [FRED_PTS[0], FRED_PTS[1], FRED_PTS[2], README, FRED_PTS[3]];
  const off = { x: WIN.x, y: WIN.y + BAR };
  // 局部蒙版聚焦（替代黑框）：对比时两页同一批位置亮；之后每站一个亮区，随镜头从上一站滑到这一站
  const markAmt = p(t, markAt, markAt + 0.4) * (1 - q(t, backAt, backAt + 0.35));
  const stopAmt = p(t, stops[0] + 0.4, stops[0] + 0.8) * (1 - q(t, lineAt - 0.35, lineAt - 0.05));
  let si = 0; stops.forEach((a, i) => { if (t >= a) si = i; });
  const spotRect = (trr: { s: number; tx: number; ty: number }) => si === 0 ? toView(targets[0], trr)
    : between(toView(targets[si - 1], trr), toView(targets[si], trr), q(t, stops[si], stops[si] + 0.55));

  return <Frame brand={false}>
    {/* LosslessCut 仓库窗：并排对比（按主窗几何渲染，再整体映射到小窗位置） */}
    {pair > 0.001 && <div style={mapTo(llcBox)}>
      <Browser box={WIN} url="github.com/mifi/lossless-cut">
        <Img src={staticFile(LLC.src)} style={{ width: VW, height: VW * LLC.h / LLC.w, display: 'block' }} />
        <Spotlight rects={LLC_PTS.map((b) => ({ x: b.x * VW / LLC.w, y: b.y * VW / LLC.w, w: b.w * VW / LLC.w, h: b.h * VW / LLC.w }))} amount={markAmt} pad={14} radius={12} feather={6} />
      </Browser>
    </div>}

    {/* Fred 的仓库窗 */}
    <div style={mapTo(fredBox)}>
      <Browser box={WIN} url="github.com/njrhts2kvv-star/FredTalk" barOpacity={1 - ink}>
        <PagePlane src={PAGE.src} srcW={PAGE.w} srcH={PAGE.h} cam={cam} vw={VW} vh={VH}>
          {(trr) => <>
            <Spotlight rects={FRED_PTS.map((b) => toView(b, trr))} amount={markAmt} pad={14} radius={12} feather={6} />
            <Spotlight rects={[spotRect(trr)]} amount={stopAmt} pad={16} radius={16} feather={8} />
          </>}
        </PagePlane>
      </Browser>
      <div style={{ position: 'absolute', left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: 24, background: S.dark, opacity: ink }} />
    </div>

    {/* 标签：舞台坐标，跟着当前镜头下目标的位置 */}
    {targets.map((b, i) => {
      const v = toView(b, tr);
      const box = { x: v.x + off.x, y: v.y + off.y, w: v.w, h: v.h };
      const until = i < 4 ? stops[i + 1] - 0.05 : lineAt - 0.2;
      // 目标在画面左半：标签放右边；右半：放左边；README（宽块）放在下方
      // 地址：放右侧；Star / Code / README：放目标上方空白处 + 短引线；Releases：放左侧
      const above = i === 1 || i === 2;
      const inside = i === 3;   // README：放在亮区外右上方（页签行右侧空白），不压页签和正文
      const rightSide = i === 0;
      const lift = i === 3 ? 66 : 112;
      // Code：标签右缘对齐按钮右缘、向左伸到上方空白（右边是 Notifications/Fork/Star 那一行）
      const x = inside ? box.x + box.w : i === 2 ? box.x + box.w : above ? box.x + box.w / 2 : rightSide ? box.x + box.w + 44 : box.x - 44;
      const lx = above ? box.x + box.w / 2 : x;
      const y = inside ? box.y - 52 : above ? Math.max(box.y - lift, 70) : box.y + box.h / 2;
      const le = p(t, stops[i] + 0.62, stops[i] + 0.9) * (1 - q(t, until, until + 0.25));
      return <React.Fragment key={i}>
        {above && le > 0 && <div style={{ position: 'absolute', left: lx - 2, top: y + 40, width: 4, height: Math.max(0, (box.y - 14 - (y + 40)) * le), background: '#fff', borderRadius: 2 }} />}
        <TagPill x={x} y={y} text={labels[i]} light size={inside ? 40 : 46} t={t} at={stops[i] + 0.62} until={until} anchor={inside ? 'right' : i === 2 ? 'right' : above ? 'center' : rightSide ? 'left' : 'right'} />
      </React.Fragment>;
    })}

    {/* 网页为主不加角标；压成线时（转入解释动画）角标出现，S06 首帧接着有 */}
    {flat > 0.01 && <div style={{ opacity: flat }}><Brand /></div>}

    <Sfx name="slide" at={pairAt} volume={0.4} />
    <Sfx name="pop" at={markAt + 0.05} volume={0.4} />
    <Sfx name="woosh" at={backAt} volume={0.35} />
    {stops.map((a, i) => <React.Fragment key={i}>
      <Sfx name="whoosh-short" at={a} volume={0.3} />
      <Sfx name="pop" at={a + 0.62} volume={0.38} />
    </React.Fragment>)}
    <Sfx name="gather" at={lineAt} volume={0.4} />
  </Frame>;
};
