// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S10 下载 + 手机：动作来自 T09a-CursorFollow（镜头跟光标找到入口点下）、N047 PhoneUnlock 外壳（沿 123 期：手机让位、整台推近读字、毛刷刷真实文字）、
// T05f 一部手机对照网页（网页窗让到左边、手机从右进）。场景为本期重写。
// 观众要看懂的变化：点一下 → 文件就到手 → 电脑之外，手机上也是“贴链接加一句话” → 电脑上做的任务在手机里也能看到。
// v4（品牌意见 + 激动语气重配，本段不走 warp）：删掉应用商店搜索那段；画面不出现“下载 / 网页版”字样；全部说明胶囊删掉；时间按新 5 句 cue 取。
import React from 'react';
import { Sequence, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, quintic } from '../kit/theme';
import { Box, ClickRing, Frame, Sfx, Spotlight, between, useT } from '../kit/ui';
import { BIG, Brush, DotCanvas, FloatCard, PHONE, PHONE_SCREEN, Phone, RecWindow, Redact, Tag, fitRec, fullView } from '../components/mt';
import { viewAt } from '../components/episode-kit/ep';
import { cue, segSec } from '../lib/shell';
import { CompareEnd } from './S09';

// rec-dl.mp4：4.5–5.0 点下载（按钮 [2330,10,200,70]），8.0 访达；静帧 b-dl-9.5（访达）、b-dl-3.0（干净网页）
// 访达侧栏（含本机用户名、目录名）在 x < 930，取景始终在 x ≥ 940 的文件列表上
const DL = { button: { x: 2350, y: 12, w: 180, h: 64 }, overview: { x: 820, y: 40, w: 1740, h: 800 }, list: { x: 940, y: 90, w: 1420, h: 470 }, rows: { x: 940, y: 160, w: 470, h: 400 } };
// rec-phone.mp4（1320×2868）：0.4–3.3 App Store 搜索（4.3 后列表出现竞品，不用）；9.9–11.6 首页粘贴；静帧 b-ph-3.3 / b-ph-11.6 / b-ph-29.2 / b-ph-33.0（Vision 实测行框）
const PH = {
  result: { x: 266, y: 441, w: 260, h: 54 },        // 搜索结果标题里的“美图设计室”
  link: { x: 83, y: 562, w: 1024, h: 46 },          // 首页输入框：链接
  ask: { x: 87, y: 621, w: 828, h: 62 },            // 首页输入框：帮我做一套美国亚马逊的商品套图，英文。
  task: { x: 308, y: 737, w: 353, h: 46 },          // 空间页：亚马逊商品套图制作
  prompt: { x: 212, y: 767, w: 1020, h: 300 },      // 电脑端任务原提示词（33.0）
};
// v4 打码（源像素实测）：访达标题里的品牌名；手机首页输入框、电脑端任务气泡里的 1688 网址（1688 + 商品号中段）
const FINDER_BRAND: Box = { x: 1346, y: 24, w: 204, h: 52 };
const PH_URL_HOME: Box[] = [{ x: 318, y: 560, w: 124, h: 50 }, { x: 742, y: 560, w: 152, h: 50 }];   // 10-16 按静帧实测重量：1688、商品号中段
const PH_HOME_BG = 'rgba(220,134,166,0.97)';
const PH_URL_TASK: Box[] = [{ x: 446, y: 764, w: 132, h: 52 }, { x: 870, y: 764, w: 146, h: 52 }];
const PH_TASK_BG = 'rgba(80,61,205,0.98)';
// 世界坐标里的两件东西：左侧网页窗、右侧手机
export const WEB_L: Box = { x: 90, y: 250, w: 800, h: 450 };
export const PH_C = { cx: 1330, cy: 520, s: 0.86 };
/** 手机屏幕源像素 → 世界坐标（与 mt.tsx Phone 的取景一致，view.s=1） */
const phoneMap = (sx: number, sy: number) => {
  const W = PHONE.w * PH_C.s, H = PHONE.h * PH_C.s, b = PHONE.bezel * PH_C.s;
  const k = (W - b * 2) / PHONE_SCREEN.w;
  return { x: PH_C.cx - W / 2 + b + sx * k, y: PH_C.cy - H / 2 + b + sy * k };
};

/** S10 末态 / S11 首态：左网页窗 + 右手机（静帧） */
export function WebAndPhone({ phoneStill = 'media/b-ph-33.0.jpg' }: { phoneStill?: string }) {
  return <>
    <RecWindow src="media/rec-dl.mp4" box={WEB_L} view={fullView(WEB_L)} still="media/b-dl-3.0.jpg" />
    <Phone cx={PH_C.cx} cy={PH_C.cy} scale={PH_C.s} src="media/rec-phone.mp4" still={phoneStill}>
      {phoneStill === 'media/b-ph-33.0.jpg' && PH_URL_TASK.map((r, i) => <Redact key={i} r={r} radius={8} color={PH_TASK_BG} />)}
    </Phone>
  </>;
}

export function S10() {
  const t = useT();
  const { fps } = useVideoConfig();
  const c = (n: number) => cue('S10', n);
  // —— 卡点（新口播：①做好的图和视频，点一下就能获取 ②直接拿去上架 ③除了电脑可以用，手机也可以同步工作 ④贴链接，加一句话；电脑上做的任务 ⑤手机上也能接着看） ——
  const winIn = 0.05, DL0 = 3.9;                 // 录屏时间 = DL0 + t（4.2→4.9 录屏自带光标移到按钮，4.95 点下）
  const clickAt = 4.95 - DL0;                      // 段内 1.05，“点一下”
  const toFinder = 1.6;                            // 镜头推到文件列表位置（侧栏不入画）
  const finderAt = toFinder + 0.6;                 // 到位后换文件列表静帧
  const shelf = Math.max(c(1) + 0.1, finderAt + 0.05);    // “直接拿去上架”
  const web = c(2);                                // “除了电脑可以用”：窗口退成整页
  const phoneIn = c(2) + 1.1;                      // “手机也可以同步工作”：手机从右进
  const PH2 = 9.9;                                 // 手机首页粘贴段（录屏 9.9–11.6），手机一进来就开始放
  const homeStill = phoneIn + (11.6 - PH2);
  const sayLink = Math.max(c(3) + 0.15, homeStill + 0.05), sayAsk = sayLink + 0.45;
  const synced = c(3) + 1.5;                       // “电脑上做的任务”
  const taskOpen = c(4) + 0.1;                     // “手机上也能接着看”
  const pullBack = segSec('S10') - 0.95;

  // —— 画布（S09 末态）沉下 ——
  const sinkE = quintic(t, 0.03, 0.55);
  // —— 下载窗：BIG → 左侧小窗 ——
  const inE = quintic(t, winIn, winIn + 0.5);   // 不透明，从画面下方滑上来
  const shrink = quintic(t, web, web + 0.6);
  const WEB_C: Box = { ...WEB_L, x: 960 - WEB_L.w / 2 };
  const toLeft = quintic(t, phoneIn - 0.05, phoneIn + 0.55);
  const winBox = between(between(between({ ...BIG, y: 1110 }, BIG, inE), WEB_C, shrink), WEB_L, toLeft);
  const useFinder = t >= finderAt && t < web;
  const winView = shrink > 0 ? viewAt(t, fitRec(BIG, DL.list, 0), [{ t: web, to: fullView(WEB_C), dur: 0.6 }]) :
    viewAt(t, fitRec(BIG, DL.overview, 0), [
      { t: toFinder, to: fitRec(BIG, DL.list, 10), dur: 0.6 },
    ]);
  const still = t >= web - 0.05 ? 'media/b-dl-3.0.jpg' : useFinder ? 'media/b-dl-9.5.jpg' : undefined;

  // —— 手机 ——
  const pIn = quintic(t, phoneIn, phoneIn + 0.6);
  const phonePhase = { at: phoneIn, rec: PH2, rate: 1 };
  const phoneStill = t < homeStill ? undefined : t < synced ? 'media/b-ph-11.6.jpg' : t < taskOpen ? 'media/b-ph-29.2.jpg' : 'media/b-ph-33.0.jpg';

  // —— 世界相机：推近手机读字 ——
  const fp = (sx: number, sy: number) => phoneMap(sx, sy);
  const cam = (() => {
    const ks: { t: number; to: { x: number; y: number; z: number }; dur?: number }[] = [
      { t: phoneIn + 0.55, to: { ...fp(660, 600), z: 2.25 } },
      { t: synced - 0.1, to: { ...fp(660, 760), z: 1.9 } },
      { t: taskOpen - 0.05, to: { ...fp(700, 900), z: 1.75 } },
      { t: pullBack, to: { x: 960, y: 540, z: 1 } },
    ];
    let v = { x: 960, y: 540, z: 1 };
    for (const k of ks) { const e = quintic(t, k.t, k.t + (k.dur ?? 0.6)); if (e <= 0) break; v = { x: mix(v.x, k.to.x, e), y: mix(v.y, k.to.y, e), z: mix(v.z, k.to.z, e) }; }
    return v;
  })();
  const worldStyle: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(960px,540px) scale(${cam.z}) translate(${-cam.x}px,${-cam.y}px)`, transformOrigin: '0 0' };
  const brand = !(inE > 0.98 && shrink < 0.02);

  return <Frame brand={brand}>
    {/* S09 末态（共享 CompareEnd）：整体下沉，不做透明度溶解 */}
    {sinkE < 1 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${sinkE * 1100}px)` }}>
      <CompareEnd />
    </div>}

    <div style={worldStyle}>
      {/* 网页窗：下载 → 访达文件 → 缩到左侧 */}
      {t >= winIn && <>
        <RecWindow src="media/rec-dl.mp4" from={DL0} box={winBox} view={winView} still={still} style={{ zIndex: 20 }}>
          {useFinder && <Redact r={FINDER_BRAND} radius={10} />}
          {useFinder && <Spotlight rects={[DL.rows]} amount={p(t, shelf - 0.1, shelf + 0.25)} pad={10} />}
        </RecWindow>
      </>}
      {t >= winIn && shrink < 0.05 && t < toFinder && <ClickRing x={winBox.x + winBox.w / 2 + (DL.button.x + DL.button.w / 2 - winView.fx) * winView.s} y={winBox.y + winBox.h / 2 + (DL.button.y + DL.button.h / 2 - winView.fy) * winView.s} t={t} at={clickAt} />}
      {/* 手机 */}
      {t >= phoneIn && <Sequence key={phonePhase.at} from={Math.round(phonePhase.at * fps)} layout="none">
        <Phone cx={mix(2300, PH_C.cx, pIn)} cy={PH_C.cy} scale={PH_C.s} src="media/rec-phone.mp4" from={phonePhase.rec} rate={phonePhase.rate} still={phoneStill}>
          {(phoneStill === undefined || phoneStill === 'media/b-ph-11.6.jpg') && PH_URL_HOME.map((r, i) => <Redact key={i} r={r} radius={8} color={PH_HOME_BG} />)}
          {phoneStill === 'media/b-ph-33.0.jpg' && PH_URL_TASK.map((r, i) => <Redact key={i} r={r} radius={8} color={PH_TASK_BG} />)}
          {phoneStill === 'media/b-ph-11.6.jpg' && <>
            <Brush r={PH.link} prog={p(t, sayLink, sayLink + 0.4)} />
            <Brush r={PH.ask} prog={p(t, sayAsk, sayAsk + 0.4)} />
          </>}
          {phoneStill === 'media/b-ph-29.2.jpg' && <Brush r={PH.task} prog={p(t, synced + 0.55, synced + 0.9)} />}
          {phoneStill === 'media/b-ph-33.0.jpg' && <Spotlight rects={[PH.prompt]} amount={p(t, taskOpen + 0.1, taskOpen + 0.4) * (1 - q(t, pullBack - 0.1, pullBack + 0.3))} pad={16} radius={28} />}
        </Phone>
      </Sequence>}
    </div>


    <Sfx name="whoosh-short" at={0} volume={0.35} />
    <Sfx name="click" at={clickAt} volume={0.55} />
    <Sfx name="whoosh-short" at={finderAt} volume={0.35} />
    <Sfx name="pop" at={shelf} volume={0.4} />
    <Sfx name="slide" at={web} volume={0.35} />
    <Sfx name="woosh" at={phoneIn} volume={0.45} />
    <Sfx name="typing" at={phoneIn + 0.3} volume={0.3} duration={60} />
    <Sfx name="whoosh-short" at={synced} volume={0.35} />
    <Sfx name="click" at={taskOpen} volume={0.45} />
    <Sfx name="whoosh-short" at={pullBack} volume={0.3} />
  </Frame>;
}
