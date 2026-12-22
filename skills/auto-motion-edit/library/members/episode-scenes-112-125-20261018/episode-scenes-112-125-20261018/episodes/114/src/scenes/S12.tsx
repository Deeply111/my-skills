// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S12 做好的软件 → 去 Releases → 展开 Assets → 按系统挑文件
// 首：S11 的 B-roll 接着播（同一时钟、全屏 + 角标）；讲“作者做好了软件”时，画面收成一个圆角方块 = LosslessCut 软件图标。
// “我们就去 Releases”：方块让到左边，黑胶囊“去 Releases”从它身后抽出。
// 胶囊原位张开成浏览器窗口 = LosslessCut 仓库页，镜头正对右侧 Releases；拉回全貌（框住 lossless-cut）；
// 光标点 3.69.0 → Release 页快速滑到 Assets（0.6s）→ 点 Assets 展开 → 镜头把文件名一列对准 PickRow 的列表卡，接 PickRow（保留 v1 参数）。
// 末：苹果芯片那一行变黑、压成一条线，拉到整屏宽、贴到顶部 = S13 浏览器窗口的上边。
import React from 'react';
import { Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { cue, segSec } from '../lib/shell';
import { S, clamp, mix, p, q, springAt, textWidth } from '../kit/theme';
import { Brand, Cursor, Frame, Sfx, textBase, useT } from '../kit/ui';
import { ClickRingK, H_S12_S13, MarkBox, PageView, WIN, cursorAt, overshoot, toScreen, viewAt, type View } from '../components/v2b-kit';
import { PickRow, pickRowLayout, pickRowDefaults, type PickRowProps } from '../components/v2b-T09i-PickRow';
import { S11_EXPAND } from './S11';

const ID = 'S12';
const IW = 3840, IH = 2160;
const SF = Math.max(WIN.w / IW, WIN.h / IH);
const BR_OFF = segSec('S11') - S11_EXPAND;          // B-roll 已经播了多久

// 时间线
const SHRINK = 1.0;
const TILE = { x: 830, y: 330, w: 260, h: 260 };
const OPEN = 3.42;                                    // 胶囊 → 仓库页
const PAGE_CLICK = 5.75;                              // 点 3.69.0
const SWAP = 5.85;                                    // 换成 Release 页
const ASSET_CLICK = 7.0;
const PICK = 8.0;
const END = 13.85;

const PICK_PROPS: PickRowProps = {
  ...pickRowDefaults,
  image: 'media/gh-losslesscut-assets.png', imageWidth: 3840, imageHeight: 2160,
  crop: { x: 710, y: 717, w: 890, h: 882 },
  conditions: [
    { label: '苹果芯片 Mac', row: { x: 740, y: 805, w: 2360, h: 90 } },
    { label: 'Windows', row: { x: 740, y: 1509, w: 2360, h: 90 } },
  ],
};
const LONG_DY = 2556;
const NAMES = [{ x: 820, y: 833, w: 404, h: 34 }, { x: 820, y: 1537, w: 327, h: 34 }];   // 两个选中文件名（截图像素）                                 // 长图 y = 截图 y + 2556（同一页面）

export const S12: React.FC = () => {
  const t = useT();
  const D = segSec(ID);
  const L = pickRowLayout(PICK_PROPS);

  // —— ① B-roll → 方块 → 软件图标 ——
  const sh = q(t, SHRINK, SHRINK + 0.5);
  const rel = q(t, cue(ID, 1), cue(ID, 1) + 0.55);      // “我们就去 Releases”：方块让位
  const pillW = textWidth('去 Releases', 84) * 1.08 + 150, pillH = 150;
  const tileX = mix(TILE.x, 960 - (TILE.w + 50 + pillW) / 2, rel);
  const tile = { x: mix(0, tileX, sh), y: mix(0, TILE.y, sh), w: mix(1920, TILE.w, sh), h: mix(1080, TILE.h, sh) };
  const iconIn = clamp((t - SHRINK - 0.32) / 0.18);
  const labelIn = springAt(t, SHRINK + 0.55, 0.55);
  const pillX = tileX + TILE.w + 50;
  const pillE = overshoot(t, cue(ID, 1) + 0.12, 0.5, 0.2, 0.04);
  const open = q(t, OPEN, OPEN + 0.55);
  const groupOut = q(t, OPEN, OPEN + 0.4);

  // —— ② 仓库页 / Release 页 ——
  const relFocus = { fx: 2800, fy: 1560, s: SF * 1.9 };
  const pillBox = { x: pillX, y: TILE.y + TILE.h / 2 - pillH / 2, w: pillW, h: pillH };
  const winBox = { x: mix(pillBox.x, WIN.x, open), y: mix(pillBox.y, WIN.y, open), w: mix(pillBox.w, WIN.w, open), h: mix(pillBox.h, WIN.h, open) };
  const vRepo = viewAt(t, { box: winBox, ...relFocus, r: mix(pillH / 2, S.radius, open) }, [
    { t: 4.05, dur: 0.6, to: { fx: 1500, fy: 560, s: 1.0 } },   // 推到仓库名（可读），不回全貌
    { t: 5.05, dur: 0.55, to: relFocus },
  ]);
  const repoView: View = { ...vRepo, box: winBox, r: mix(pillH / 2, S.radius, open) };
  const link = toScreen(repoView, 2745, 1614);   // 光标落在“3.69.0”右下，不盖字
  // Release 页（长图 3840×4716）：顶部 → 快速滑到 Assets → 推近点击 → 对准 PickRow 列表卡
  const relStart: View = { box: WIN, fx: IW / 2, fy: IH / 2, s: SF };
  const vRel = viewAt(t, relStart, [
    { t: SWAP + 0.05, dur: 0.6, to: { fy: 2110 } },               // Assets 标题停在画面下部，上面内容铺满
    { t: 6.5, dur: 0.45, to: { fx: 1500, fy: 2608, s: SF * 2.1 } },
    { t: 7.45, dur: 0.55, to: { box: { x: L.X, y: L.Y, w: L.W, h: L.H }, fx: 710 + L.W / 2 / L.k, fy: 717 + LONG_DY + L.H / 2 / L.k, s: L.k } },
  ]);
  const assetsHdr = toScreen(vRel, 892, 2792);   // “Assets”右下
  const reveal = q(t, ASSET_CLICK + 0.08, ASSET_CLICK + 0.45);

  // 光标
  const cur = cursorAt(t, [
    { t: 0, x: 1500, y: 1000 },
    { t: PAGE_CLICK - 0.05, x: link.x - 6, y: link.y - 4, dur: 0.5 },
    { t: ASSET_CLICK - 0.05, x: assetsHdr.x - 6, y: assetsHdr.y - 4, dur: 0.45 },
  ]);
  const curOp = clamp((t - 5.15) / 0.15) * (1 - clamp((t - ASSET_CLICK - 0.3) / 0.15));

  // —— ③ PickRow 末尾：行变黑压成线 ——
  const rows = PICK_PROPS.conditions.map((cd) => ({ x: L.X + (Math.max(cd.row.x, 710) - 710) * L.k, y: L.Y + (cd.row.y - 717) * L.k, w: (Math.min(cd.row.x + cd.row.w, 1600) - Math.max(cd.row.x, 710)) * L.k, h: cd.row.h * L.k }));
  const mac = rows[0];
  const lifted = { x: mac.x - mac.w * 0.07, y: mac.y - mac.h * 0.07, w: mac.w * 1.14, h: mac.h * 1.14 };
  const blk = clamp((t - END) / 0.15);
  // 先在原位压扁成线，再拉满宽、贴到顶部
  const flat = q(t, END + 0.1, END + 0.36);
  const ln = q(t, END + 0.36, D - 0.06);
  const cyRow = lifted.y + lifted.h / 2;
  const fh = mix(lifted.h, H_S12_S13.h, flat);
  const line = { x: mix(lifted.x, H_S12_S13.x, ln), y: mix(cyRow - fh / 2, H_S12_S13.y, ln), w: mix(lifted.w, H_S12_S13.w, ln), h: fh };
  const instAt = cue(ID, 6) + 0.05;

  return <>
    {/* ①：B-roll 与图标 */}
    {t < OPEN + 0.6 && <Frame brand={t >= SHRINK + 0.05 && t < OPEN}>
      {t < SHRINK + 0.05 && <div style={{ position: "absolute", inset: 0, zIndex: 900 }}><Brand dark /></div>}
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${tileX + TILE.w / 2}px ${TILE.y + TILE.h / 2}px`, transform: `scale(${mix(1, 0.9, groupOut)})`, opacity: 1 - groupOut }}>
        <div style={{ position: 'absolute', left: tile.x, top: tile.y, width: tile.w, height: tile.h, borderRadius: mix(0, 60, sh), overflow: 'hidden',
          background: '#fff', boxShadow: sh > 0.02 ? S.shadow : undefined }}>
          {t < SHRINK + 0.6 && <OffthreadVideo src={staticFile('broll/S11.mp4')} startFrom={Math.round(BR_OFF * 60)}
            volume={(f) => 0.25 * (1 - clamp((f / 60 - SHRINK) / 0.45))}
            style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 1 - iconIn }} />}
          {iconIn > 0 && <Img src={staticFile('media/x3-losslesscut-icon.png')} style={{ position: 'absolute', left: tile.w * 0.1, top: tile.h * 0.1, width: tile.w * 0.8, height: tile.h * 0.8, opacity: iconIn }} />}
        </div>
        {labelIn > 0.001 && t >= SHRINK + 0.55 && (() => {
          const w = textWidth('做好的软件', 46) + 70, h = 86;
          return <div style={{ position: 'absolute', left: tileX + TILE.w / 2 - w / 2, top: TILE.y + TILE.h + 36, width: w, height: h, borderRadius: h / 2, background: S.dark, boxShadow: S.capsuleShadow,
            display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.max(0, labelIn)})`, transformOrigin: '50% 0%' }}>
            <span style={{ ...textBase(46, 400, S.display), color: '#fff' }}>做好的软件</span>
          </div>;
        })()}
      </div>
      {/* “去 Releases”：从方块身后抽出；张开时就是窗口 */}
      {pillE > 0 && open < 1 && <div style={{
        position: 'absolute', left: winBox.x, top: winBox.y, width: open > 0 ? winBox.w : pillW * Math.max(0, pillE), height: winBox.h, borderRadius: mix(pillH / 2, S.radius, open),
        background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', paddingLeft: 70, overflow: 'hidden', opacity: 1 - clamp((open - 0.35) / 0.3),
      }}>
        <span style={{ ...textBase(84, 400, S.display), color: '#fff', whiteSpace: 'nowrap', opacity: (1 - clamp(open * 3)) * clamp((t - cue(ID, 1) - 0.3) / 0.2) }}>去 <span style={{ fontFamily: S.body, fontWeight: 900 }}>Releases</span></span>
      </div>}
    </Frame>}

    {/* ②：仓库页 → Release 页（网页全屏，无角标） */}
    {t >= OPEN && t < PICK && <Frame brand={false} background="transparent">
      {t < SWAP ? <div style={{ position: 'absolute', inset: 0, opacity: clamp((open - 0.15) / 0.35) }}>
        <PageView src="media/gh-losslesscut-home.png" srcW={IW} srcH={IH} view={repoView}>
          <MarkBox t={t} at={OPEN + 0.5} until={4.05} x={2580} y={1500} w={480} h={130} s={repoView.s} />
          <MarkBox t={t} at={4.5} until={5.0} x={755} y={384} w={250} h={58} s={repoView.s} />
        </PageView>
      </div> : <PageView src="media/v2b-releases-long.png" srcW={3840} srcH={4716} view={vRel}>
        {/* Assets 收起时：盖住列表；点开后自上而下展开 */}
        <div style={{ position: 'absolute', left: 700, top: 2810 + reveal * 1620, width: 2440, height: 1700 * (1 - reveal) + 20, background: '#fff' }} />
        <MarkBox t={t} at={ASSET_CLICK} until={7.4} x={730} y={2741} w={440} h={60} s={vRel.s} />
      </PageView>}
      <ClickRingK x={link.x} y={link.y} t={t} at={PAGE_CLICK} />
      <ClickRingK x={assetsHdr.x} y={assetsHdr.y} t={t} at={ASSET_CLICK} />
      {curOp > 0 && <Cursor x={cur.x} y={cur.y} scale={1.05} press={Math.max(clamp(1 - Math.abs(t - PAGE_CLICK) / 0.1), clamp(1 - Math.abs(t - ASSET_CLICK) / 0.1))} style={{ opacity: curOp }} />}
    </Frame>}

    {/* ③：PickRow（列表卡第 0 帧与上一镜同位同大） */}
    {t >= PICK && <Sequence from={Math.round(PICK * 60)} layout="none">
      <PickRow {...PICK_PROPS} brand={t < END + 0.1} noEnter cues={[cue(ID, 4) - PICK, cue(ID, 5) - PICK]} exit="recede" exitAt={END - PICK} />
    </Sequence>}
    {/* 选中后：文件名下一道墨线扫过（主次落定的轻动作） */}
    {t >= PICK && t < END + 0.2 && <Frame brand={false} background="transparent">
      {NAMES.map((nb, i) => {
        const at = (i === 0 ? cue(ID, 4) : cue(ID, 5)) + 1.05;
        const e = q(t, at, at + 0.45) * (1 - q(t, END, END + 0.2));
        if (e <= 0) return null;
        const r = rows[i], cx = r.x + r.w / 2, cy = r.y + r.h / 2;
        const L1 = (x: number, y: number) => ({ x: cx + (L.X + (x - 710) * L.k - cx) * 1.14, y: cy + (L.Y + (y - 717) * L.k - cy) * 1.14 });
        const a = L1(nb.x, nb.y + nb.h + 7), b = L1(nb.x + nb.w, nb.y + nb.h + 7);
        return <div key={i} style={{ position: 'absolute', left: a.x, top: a.y, width: (b.x - a.x) * e, height: 4, borderRadius: 2, background: S.ink, zIndex: 50 }} />;
      })}
    </Frame>}
    {t >= instAt && t < END + 0.4 && <Frame brand={false} background="transparent">
      {rows.map((r, i) => {
        const e = springAt(t, instAt + i * 0.08, 0.5);
        const w = textWidth('双击安装', 36) + 48, h = 68;
        return <div key={i} style={{ position: 'absolute', left: L.X + L.W + 36, top: r.y + r.h / 2 - h / 2, width: w, height: h, borderRadius: h / 2, background: S.dark, boxShadow: S.capsuleShadow,
          display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.max(0, e) * (1 - q(t, END, END + 0.3))})`, transformOrigin: '0% 50%' }}>
          <span style={{ ...textBase(36, 400, S.display), color: '#fff' }}>双击安装</span>
        </div>;
      })}
    </Frame>}
    {t >= END && <Frame brand={false} background="transparent">
      <div style={{ position: 'absolute', left: line.x, top: line.y, width: line.w, height: line.h, borderRadius: Math.min(14, line.h / 2), background: '#000', opacity: blk,
        boxShadow: `0 ${mix(16, 2, ln)}px ${mix(30, 6, ln)}px rgba(0,0,0,${mix(0.2, 0.1, ln)})` }} />
    </Frame>}

    <Sfx name="woosh" at={SHRINK} volume={0.45} />
    <Sfx name="pop" at={SHRINK + 0.55} volume={0.4} />
    <Sfx name="slide" at={cue(ID, 1) + 0.05} volume={0.45} />
    <Sfx name="woosh" at={OPEN} volume={0.45} />
    <Sfx name="pop" at={4.5} volume={0.35} />
    <Sfx name="click" at={PAGE_CLICK} volume={0.5} />
    <Sfx name="whoosh-short" at={SWAP + 0.05} volume={0.4} />
    <Sfx name="click" at={ASSET_CLICK} volume={0.5} />
    <Sfx name="slide" at={ASSET_CLICK + 0.1} volume={0.35} />
    <Sfx name="pop" at={instAt} volume={0.4} />
    <Sfx name="whoosh-short" at={END + 0.1} volume={0.45} />
  </>;
};
