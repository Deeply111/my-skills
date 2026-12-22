// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S04 GitHub 是什么 · 仓库（v2）
// 首：INSERT 末帧（FredTalk 封面黑卡）原样 → 黑卡在 0.5s 内变形成浏览器窗口（同位置起步），里面是 GitHub 首页录屏，往下滚约 2 秒
// → “每个项目叫一个仓库”：窗口里换成 Fred 的仓库页长截图，往下滚得更长（文件列表 → README → 画面预览）
// → “就是这个项目的文件夹”：页面加白色蒙版+失焦，居中黑胶囊“仓库 = 这个项目的文件夹”（避开字幕）
// → “代码 / 说明书 / 做好的软件”：沿用 Fred 认可的 T04e PackOpen 样式——三块真实像素从页上拎出，同高、顶对齐、等间距，下方名字胶囊
// 末：三块落回页面，胶囊收小飞向左上角“用户名 / 项目名”，蒙版撤掉 → S05 首帧就是这个页面顶部。
import React from 'react';
import { Img, OffthreadVideo, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic } from '../kit/theme';
import { Box, Brand, Frame, Pill, Sfx, abs, between, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BAR, Browser, DisplayText, PagePlane, WIN, dUnits, overshoot, pageTransform, toView } from '../components/v2a-kit';
import { INSERT_CARD, REPO_CAM_END } from '../components/v2a-handoff';

const ID = 'S04';
const PAGE = { src: 'media/v2a-repo-long.jpg', w: 3840, h: 5200 };
const VW = WIN.w, VH = WIN.h - BAR;

const BREAD: Box = { x: 46, y: 197, w: 364, h: 26 };     // “njrhts2kvv-star / FredTalk”
const PARTS = [
  { image: 'media/v2a-x3b-repo-code.png', box: { x: 716, y: 818, w: 434, h: 410 }, label: '代码' },
  { image: 'media/v2a-x3b-repo-readme.png', box: { x: 1240, y: 2440, w: 760, h: 240 }, label: 'README 说明书' },
  { image: 'media/v2a-x3b-repo-releases.png', box: { x: 2592, y: 1374, w: 552, h: 230 }, label: 'Releases 软件' },
];
const RESULT = '仓库 = 这个项目的文件夹';

export const S04: React.FC = () => {
  const t = useT();
  const end = segSec(ID);
  const repoAt = cue(ID, 2) - 2.1;           // 提前进到仓库页，“每个项目叫一个仓库”时已在页上
  const folderAt = cue(ID, 3);               // 就是这个项目的文件夹
  const partAt = [cue(ID, 4), cue(ID, 4) + 0.38, cue(ID, 5)];  // 代码 / 说明书 / 做好的软件
  const backAt = end - 0.5;

  // —— 黑卡 → 浏览器 ——
  const morph = q(t, 0, 0.5);
  const win = between(INSERT_CARD, WIN, morph);
  const posterOut = clamp((t - 0.04) / 0.26);

  // —— 页面镜头 ——
  // 页面一出现就是可读大小（1.7 倍，字约 26px）：文件列表 → 往下滑到 README；蒙版下回到左上“用户名 / 项目名”
  const scroll1 = quintic(t, repoAt + 0.45, repoAt + 1.25);
  const scroll2 = quintic(t, repoAt + 1.75, repoAt + 2.65);
  const backUp = quintic(t, folderAt + 0.1, folderAt + 0.9);
  const fy = mix(mix(mix(700, 1650, scroll1), 2620, scroll2), REPO_CAM_END.fy, backUp);
  const fx = mix(1450, REPO_CAM_END.fx, backUp);   // 右侧栏整列在画外，不切半截词
  const cam = { fx, fy, z: 1.7 };
  const tr = pageTransform(cam, VW, VH, PAGE.w, PAGE.h);
  const repoIn = p(t, repoAt, repoAt + 0.35);

  // —— 蒙版 ——
  const mask = q(t, folderAt - 0.05, folderAt + 0.4) * (1 - q(t, backAt + 0.1, end - 0.05));

  // —— PackOpen 终态版式（T04e 同一算法：上结论胶囊、中一排同高卡、下名字胶囊；y 140–880）——
  const TOP = 140, BOTTOM = 880, PAD = 22;
  const rSize = Math.min(72, 1400 / dUnits(RESULT));
  const rH = Math.round(rSize * 1.75), rW = dUnits(RESULT) * rSize + rSize * 1.6;
  const lSize = Math.min(46, ...PARTS.map((pt) => 380 / (dUnits(pt.label) + 1.4)));
  const lH = Math.round(lSize * 1.75);
  const GAP = 52, G1 = 54, G2 = 30, n = PARTS.length;
  const availH = BOTTOM - TOP - 10 - rH - G1 - G2 - lH;
  // 三张卡统一尺寸（同宽同高），内容在卡内等比缩放、居中（代码列表按宽铺满、从顶部裁）
  const CARD_W = Math.min(540, (1760 - (n - 1) * GAP) / n), CARD_H = Math.min(300, availH);
  const ws = PARTS.map(() => CARD_W), hs = PARTS.map(() => CARD_H);
  const rowW = ws.reduce((a, b) => a + b, 0) + (n - 1) * GAP;
  const maxH = Math.max(...hs);
  const groupH = rH + G1 + maxH + G2 + lH;
  const gTop = TOP + (BOTTOM - TOP - groupH) / 2;
  const rTop: Box = { x: 960 - rW / 2, y: gTop, w: rW, h: rH };
  const rMid: Box = { x: 960 - rW / 2, y: 470 - rH / 2, w: rW, h: rH };       // 先单独居中
  const midY = gTop + rH + G1 + maxH / 2;
  const slots: Box[] = PARTS.map((_, i) => ({ x: 960 - rowW / 2 + ws.slice(0, i).reduce((a, b) => a + b, 0) + i * GAP, y: midY - maxH / 2, w: ws[i], h: hs[i] }));
  const pillY = midY + maxH / 2 + G2;

  // 结论胶囊：居中展开 → 上移让位 → 末尾收小飞到“用户名 / 项目名”
  const res = overshoot(t, folderAt, 0.5, 0.28, 0.04);
  const up = q(t, partAt[0] - 0.1, partAt[0] + 0.4);
  const fly = q(t, backAt, end - 0.08);
  const winOff = { x: WIN.x, y: WIN.y + BAR };
  const breadV = toView(BREAD, pageTransform(REPO_CAM_END, VW, VH, PAGE.w, PAGE.h));
  const breadBox: Box = { x: breadV.x + winOff.x - 8, y: breadV.y + winOff.y - 6, w: breadV.w + 16, h: breadV.h + 12 };
  let rBox = between(rMid, rTop, up);
  rBox = { ...rBox, x: 960 - (rBox.w * Math.max(0, res)) / 2, w: rBox.w * Math.max(0, res) };
  if (fly > 0) rBox = between({ ...rTop }, breadBox, fly);
  const rText = clamp((t - folderAt - 0.2) / 0.25) * (1 - clamp(fly * 2.5));
  const rFade = 1 - clamp((t - (end - 0.2)) / 0.16);

  return <Frame brand={false}>
    {/* 浏览器窗口（黑卡变来） */}
    <div style={{ position: 'absolute', inset: 0, filter: mask > 0.01 ? `blur(${14 * mask}px)` : undefined, transform: `scale(${mix(1, 0.96, mask)})`, transformOrigin: '960px 540px' }}>
      <Browser box={win} url="github.com" radius={mix(4, 24, morph)} barOpacity={morph}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: VW, height: VH, transformOrigin: '0 0', transform: `scale(${win.w / WIN.w})` }}>
          <OffthreadVideo muted src={staticFile('media/ep114-github-home.mp4')} startFrom={Math.round(1.4 * 60)}
            style={{ width: VW, height: VH, objectFit: 'cover', objectPosition: 'top', display: 'block' }} />
          {t >= repoAt && <div style={{ position: 'absolute', inset: 0, clipPath: `inset(${100 * (1 - repoIn)}% 0 0 0)` }}>
            <PagePlane src={PAGE.src} srcW={PAGE.w} srcH={PAGE.h} cam={cam} vw={VW} vh={VH} />
          </div>}
        </div>
        <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: 1 - morph }} />
      </Browser>
    </div>
    {/* INSERT 末帧原样，0.3s 内退去 */}
    {posterOut < 1 && <Img src={staticFile('media/v2a-insert-last.png')} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - posterOut,
      transformOrigin: `${INSERT_CARD.x}px ${INSERT_CARD.y}px`, transform: `translate(${win.x - INSERT_CARD.x}px, ${win.y - INSERT_CARD.y}px) scale(${win.w / INSERT_CARD.w}, ${win.h / INSERT_CARD.h})` }} />}

    <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: 0.74 * mask }} />

    {/* 三块：从页上原位拎出 → 一排；末尾落回 */}
    {PARTS.map((pt, i) => {
      const lift = q(t, partAt[i], partAt[i] + 0.6) * (1 - q(t, backAt - 0.05, backAt + 0.35));
      if (lift <= 0.001) return null;
      const v = toView(pt.box, tr);
      const from: Box = { x: Math.min(v.x + winOff.x, 1700), y: Math.min(v.y + winOff.y, 1000), w: v.w, h: v.h };
      const box = between(from, slots[i], lift);
      const pad = mix(4, PAD, lift);
      const arc = Math.sin(Math.PI * lift) * -36;
      return <div key={i} style={{
        position: 'absolute', left: box.x, top: box.y + arc, width: box.w, height: box.h, borderRadius: mix(8, 20, lift), background: '#fff',
        boxShadow: `0 ${mix(4, 22, lift)}px ${mix(8, 40, lift)}px 0 rgba(0,0,0,${mix(0.08, 0.18, lift)})`, overflow: 'hidden', opacity: clamp(lift * 4), zIndex: 10 + i,
      }}>
        <Img src={staticFile(pt.image)} style={{ position: 'absolute', left: pad, top: pad, width: box.w - 2 * pad, height: box.h - 2 * pad,
          objectFit: i === 0 ? 'cover' : 'contain', objectPosition: i === 0 ? 'left top' : 'center' }} />
      </div>;
    })}
    {/* 名字胶囊：落定后从中间向两边擦出 */}
    {PARTS.map((pt, i) => {
      const e = p(t, partAt[i] + 0.45, partAt[i] + 0.8);
      const fade = 1 - q(t, backAt - 0.12, backAt + 0.06);
      if (e <= 0 || fade <= 0) return null;
      const w = dUnits(pt.label) * lSize + lSize * 1.4;
      const cx = slots[i].x + slots[i].w / 2;
      return <Pill key={i} box={{ x: cx - w / 2, y: pillY + (1 - e) * 14, w, h: lH }} style={{ clipPath: `inset(0 ${50 * (1 - e)}% 0 ${50 * (1 - e)}% round ${lH / 2}px)`, opacity: fade }}>
        <DisplayText text={pt.label} size={lSize} />
      </Pill>;
    })}
    {res > 0 && <div style={{ ...abs(rBox), borderRadius: Math.min(rBox.w, rBox.h) / 2, background: S.dark, boxShadow: S.capsuleShadow, overflow: 'hidden', opacity: rFade, zIndex: 30,
      display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ opacity: rText, whiteSpace: 'nowrap', transform: `scale(${Math.min(1, rBox.h / rH)})` }}><DisplayText text={RESULT} size={rSize} hl="文件夹" /></div>
    </div>}
    {/* 解释动画（蒙版+胶囊）期间加角标；录屏为主内容时不加 */}
    {mask > 0.02 && <div style={{ opacity: mask }}><Brand /></div>}

    <Sfx name="woosh" at={0.02} volume={0.45} />
    <Sfx name="whoosh-short" at={repoAt} volume={0.4} />
    <Sfx name="pop" at={folderAt + 0.05} volume={0.45} />
    <Sfx name="slide" at={partAt[0]} volume={0.4} />
    {partAt.map((a, i) => <Sfx key={i} name="pop" at={a + 0.5} volume={0.35} />)}
    <Sfx name="gather" at={backAt} volume={0.4} />
  </Frame>;
};
