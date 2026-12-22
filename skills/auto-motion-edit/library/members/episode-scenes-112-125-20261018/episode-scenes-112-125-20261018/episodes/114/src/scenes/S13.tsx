// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S13 只有代码：Code → Download ZIP / 复制地址克隆 → 同步对比
// 首：S12 留下的顶部黑线就是 GitHub 页面黑色导航栏的上沿，窗口从这条线向下展开（0.5s），Fred 的 FredTalk 仓库页直接可读，不慢推。
// “像我这个 Skill”：镜头推到仓库名 + About；光标点 Code（黑框 + click）→ 菜单弹出 → 光标点 Download ZIP（黑框 + click，下面弹出 FredTalk-main.zip）。
// “更推荐用上面这个地址”：地址整行黑框 → 页面框收成 T09l 的克隆面板（同一块像素）→ 光标点复制键：勾 + “已复制” → 地址拎起带进 Codex 输入框 → 发送。
// “复制到你的电脑 / GitHub 主页 / 一句话同步”：T05h SyncVsCopy（整体上移 40px，避开字幕）。末态交给 S14：右侧 clone 卡。
import React from 'react';
import { Sequence } from 'remotion';
import { cue, segSec } from '../lib/shell';
import { S, clamp, q, springAt } from '../kit/theme';
import { Cursor, Frame, Sfx, textBase, useT } from '../kit/ui';
import { ClickRingK, MarkBox, PageView, WIN, cursorAt, toScreen, viewAt, type View } from '../components/v2b-kit';
import { LinkCarry, linkCarryDefaults, linkCarryLayout } from '../components/v2b-T09l-LinkCarry';
import { SyncVsCopy } from '../components/v2b-T05h-SyncVsCopy';

const ID = 'S13';
const IW = 3840, IH = 2160;
const SF = Math.max(WIN.w / IW, WIN.h / IH);
const CODE = { x: 2294, y: 530, w: 218, h: 64 };
const ZIP = { x: 1728, y: 1080, w: 768, h: 64 };
const URL_ROW = { x: 1736, y: 770, w: 760, h: 84 };

export const S13_SYNC_PROPS = {
  author: 'FredTalk', authorNote: '作者的项目', versions: ['v1', 'v2'] as [string, string],
  zip: { title: 'Download ZIP', note: '打包下载一份，就断开了', after: '停在 v1' },
  clone: { title: 'git clone', note: '复制到电脑 / GitHub 主页', after: '一句话同步到 v2' },
  dy: -40,
};

export const S13: React.FC = () => {
  const t = useT();
  const c1 = cue(ID, 1), c2 = cue(ID, 2), c3 = cue(ID, 3), c4 = cue(ID, 4);   // 1.21 / 2.45 / 4.53 / 6.65
  const codeClick = c2 + 0.55;
  const zipClick = c3 + 0.45;
  const LC = linkCarryLayout(linkCarryDefaults);
  const MORPH = c4 + 0.45;                  // 页面框 → 克隆面板
  const LINK0 = MORPH + 0.5;                // LinkCarry 开始
  const SYNC0 = cue(ID, 5) + 0.3;           // SyncVsCopy 开始

  // —— 页面镜头 ——
  const v = viewAt(t, { box: WIN, fx: IW / 2, fy: IH / 2, s: SF }, [
    { t: c1 + 0.05, dur: 0.6, to: { fx: 1925, fy: 560, s: 0.7 } },
    { t: c2, dur: 0.5, to: { fx: 2110, fy: 860, s: 1.22 } },   // 先把镜头移到菜单会展开的位置，菜单项都在 y≤880
    { t: MORPH, dur: 0.5, to: { box: LC.PANEL, fx: linkCarryDefaults.sourceCrop.x + LC.PANEL.w / 2 / LC.SK, fy: linkCarryDefaults.sourceCrop.y + LC.PANEL.h / 2 / LC.SK, s: LC.SK } },
  ]);
  const unfold = q(t, 0, 0.5);
  const clipBottom = (1 - unfold) * (WIN.h - 12);
  const menuOpen = t >= codeClick + 0.05;
  const code = toScreen(v, CODE.x + CODE.w / 2, CODE.y + CODE.h / 2);
  const zip = toScreen(v, 1889, 1111);
  const cur = cursorAt(t, [
    { t: 0, x: 1560, y: 1000 },
    { t: codeClick - 0.05, x: code.x - 6, y: code.y - 4, dur: 0.5 },
    { t: zipClick - 0.05, x: zip.x - 6, y: zip.y - 4, dur: 0.45 },
  ]);
  const curOp = clamp((t - (codeClick - 0.65)) / 0.15) * (1 - clamp((t - c4) / 0.2));
  const press = Math.max(clamp(1 - Math.abs(t - codeClick) / 0.1), clamp(1 - Math.abs(t - zipClick) / 0.1));
  const chipE = springAt(t, zipClick + 0.2, 0.55) * (1 - q(t, c4, c4 + 0.3));
  const zipRowS = toScreen(v, ZIP.x + ZIP.w, ZIP.y + ZIP.h / 2);

  const page: View = v;
  return <>
    {t < LINK0 + 0.05 && <Frame brand={false}>
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 ${clipBottom + (1080 - WIN.y - WIN.h)}px 0)` }}>
        <PageView src={menuOpen ? 'media/ep114-code-menu.png' : 'media/gh-repo-home.png'} srcW={IW} srcH={IH} view={page}>
          <MarkBox t={t} at={c1 + 0.45} until={c2 + 0.1} x={2580} y={592} w={570} h={210} s={page.s} />
          <MarkBox t={t} at={codeClick} until={codeClick + 0.7} x={CODE.x} y={CODE.y} w={CODE.w} h={CODE.h} s={page.s} />
          <MarkBox t={t} at={zipClick} until={c4 - 0.05} x={ZIP.x} y={ZIP.y} w={ZIP.w} h={ZIP.h} s={page.s} />
          <MarkBox t={t} at={c4 + 0.1} until={MORPH + 0.1} x={URL_ROW.x} y={URL_ROW.y} w={URL_ROW.w} h={URL_ROW.h} s={page.s} />
        </PageView>
      </div>
      {chipE > 0.001 && (() => {
        const txt = 'FredTalk-main.zip', fs = 30, w = txt.length * fs * 0.6 + 52, h = 62;
        return <div style={{ position: 'absolute', left: Math.min(zipRowS.x + 30, 1840 - w), top: zipRowS.y - h / 2, width: w, height: h, borderRadius: h / 2, background: S.dark, boxShadow: S.capsuleShadow,
          display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.max(0, chipE)})`, transformOrigin: '0% 50%' }}>
          <span style={{ ...textBase(fs, 600, S.mono), color: '#fff' }}>{txt}</span>
        </div>;
      })()}
      <ClickRingK x={code.x} y={code.y} t={t} at={codeClick} />
      <ClickRingK x={zip.x} y={zip.y} t={t} at={zipClick} />
      {curOp > 0 && <Cursor x={cur.x} y={cur.y} scale={1.05} press={press} style={{ opacity: curOp }} />}
    </Frame>}

    {t >= LINK0 && t < SYNC0 + 0.1 && <Sequence from={Math.round(LINK0 * 60)} layout="none">
      <LinkCarry {...linkCarryDefaults} noPanelEnter cues={[0.65, 1.2, SYNC0 - 0.45 - LINK0]} exit="recede" exitAt={SYNC0 - 0.3 - LINK0} />
    </Sequence>}

    {t >= SYNC0 && <Sequence from={Math.round(SYNC0 * 60)} layout="none">
      <SyncVsCopy {...S13_SYNC_PROPS} cues={S13_SYNC_CUES()} />
    </Sequence>}

    <Sfx name="whoosh-short" at={0} volume={0.4} />
    <Sfx name="woosh" at={c1 + 0.05} volume={0.4} />
    <Sfx name="pop" at={c1 + 0.45} volume={0.35} />
    <Sfx name="click" at={codeClick} volume={0.5} />
    <Sfx name="click" at={zipClick} volume={0.5} />
    <Sfx name="pop" at={zipClick + 0.2} volume={0.35} />
    <Sfx name="pop" at={c4 + 0.1} volume={0.35} />
    <Sfx name="whoosh-short" at={MORPH} volume={0.4} />
  </>;
};

// 计算用：clone 卡几何、S13 结束时 SyncVsCopy 的本地时刻（S14 冻结首帧用）
/** S13 最后一帧时 SyncVsCopy 的本地帧号（S14 冻结首帧用） */
export const S13_SYNC_LAST_FRAME = () => Math.round(segSec(ID) * 60) - 1 - Math.round((cue(ID, 5) + 0.3) * 60);
export const S13_SYNC_CUES = () => { const s0 = cue(ID, 5) + 0.3; return [0.3, cue(ID, 6) - s0 + 0.05, cue(ID, 7) - s0]; };
