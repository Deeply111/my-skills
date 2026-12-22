// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S14 下载下来全是代码 → 不是下错了，而是要先跑起来
// 首：S13 最后一帧（SyncVsCopy 终态）原样冻结；其余退后，右边 git clone 那张卡原位变成“FredTalk/”文件夹条 = T05i 右边的代码包。
// T05i UnboxResult（Fred 好评）：左 LosslessCut-mac-arm64.dmg 打开是能用的软件，右 FredTalk/ 打开是一堆代码。
// “不是说你下错了”：材料退后（白蒙版 + 失焦），居中黑胶囊“不是下错了”；“而是……”：胶囊横向展开成整句。
// 末态（交给 S15）：白底 + 黑色长胶囊 1200×140、圆角 70、中心 (960, 470)、投影 S.capsuleShadow，
//   锐字真言 72px 白字单行居中“不是下错了，而是要先跑起来”。背景卡在 3.9s 起收成白底。
// 定格段的动作：“让 AI 或者你自己”→ 胶囊下弹出“AI 帮你跑 / 你自己跑”；“运行跑起来”→ 运行键 + 进度条走满；末 0.75s 收回胶囊（gather）。
import React from 'react';
import { Freeze, Sequence } from 'remotion';
import { cue, segSec } from '../lib/shell';
import { S, clamp, mix, q, springAt, textWidth } from '../kit/theme';
import { Frame, Sfx, textBase, useT } from '../kit/ui';
import { SyncVsCopy, syncVsCopyGeom } from '../components/v2b-T05h-SyncVsCopy';
import { UnboxResult, unboxGeom } from '../components/v2b-T05i-UnboxResult';
import { S13_SYNC_CUES, S13_SYNC_LAST_FRAME, S13_SYNC_PROPS } from './S13';

const ID = 'S14';
const U0 = 0.4;   // T05i 开始（右卡已在位）
export const S14_PILL = { cx: 960, cy: 470, w: 1200, h: 140, size: 72 };
const WHITE_AT = 3.9;              // 背景两张卡提前收成白底

/** 胶囊下方跟口播的小动作：AI 帮你跑 / 你自己跑 → 运行进度条走满 → 收回胶囊 */
function RunBeat({ t, aiAt, meAt, runAt, outAt }: { t: number; aiAt: number; meAt: number; runAt: number; outAt: number }) {
  const out = q(t, outAt, outAt + 0.35);
  if (t < aiAt || out >= 1) return null;
  const FS = 46, H = 92;
  const sub = [{ at: aiAt, text: 'AI 帮你跑', cx: 960 - 230 }, { at: meAt, text: '你自己跑', cx: 960 + 230 }];
  const run = springAt(t, runAt, 0.5);
  const fill = q(t, runAt + 0.18, runAt + 1.05);
  const TW = 600, TX = 960 - TW / 2 + 60, TY = 760, D = 88;
  return <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 470px', transform: `scale(${mix(1, 0.3, out)})`, opacity: 1 - out }}>
    {sub.map((it, i) => {
      if (t < it.at) return null;
      const e = springAt(t, it.at, 0.55);
      const w = textWidth(it.text, FS) + 84;
      return <div key={i} style={{ position: 'absolute', left: it.cx - w / 2, top: 590, width: w, height: H, borderRadius: H / 2, background: S.dark, boxShadow: S.capsuleShadow,
        display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - clamp(e)) * -40}px) scale(${mix(0.6, 1, clamp(e))})`, opacity: clamp((t - it.at) / 0.1) }}>
        <span style={{ ...textBase(FS, 400, S.display), color: '#fff' }}>{it.text.split(/(AI)/).map((x, k) => x === 'AI' ? <span key={k} style={{ fontFamily: S.body, fontWeight: 900 }}>AI</span> : x)}</span>
      </div>;
    })}
    {t >= runAt && <>
      <div style={{ position: 'absolute', left: TX - 60 - D / 2 - 20, top: TY - D / 2 + 8, width: D, height: D, borderRadius: D / 2, background: S.dark, boxShadow: S.capsuleShadow,
        display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.max(0, run)})` }}>
        <svg width={38} height={42} viewBox="0 0 19 21"><path d="M3 2 L17 10.5 L3 19 Z" fill="#fff" strokeLinejoin="round" /></svg>
      </div>
      <div style={{ position: 'absolute', left: TX, top: TY, width: TW, height: 16, borderRadius: 8, background: 'rgba(25,25,28,0.12)', overflow: 'hidden', opacity: clamp((t - runAt) / 0.15) }}>
        <div style={{ width: `${fill * 100}%`, height: '100%', background: S.ink, borderRadius: 8 }} />
      </div>
    </>}
  </div>;
}

export const S14: React.FC = () => {
  const t = useT();
  const a = q(t, 0.04, 0.4);
  const R = syncVsCopyGeom(S13_SYNC_PROPS.dy).clone;
  const B = unboxGeom().rightBar;
  const box = { x: mix(R.x, B.x, a), y: mix(R.y, B.y, a), w: mix(R.w, B.w, a), h: mix(R.h, B.h, a) };
  const frozen = <Freeze frame={S13_SYNC_LAST_FRAME()}>
    <SyncVsCopy {...S13_SYNC_PROPS} cues={S13_SYNC_CUES()} silent brand={false} />
  </Freeze>;
  const nameSize = 32;
  // 口播：“而是它本身就需要让 AI 或者你自己 / 运行跑起来才能够用”
  const AI_AT = 4.95, ME_AT = 5.65, RUN_AT = cue(ID, 3) + 0.05, OUT_AT = segSec(ID) - 0.75;
  return <>
    {/* S13 末帧：整体退后 */}
    {t < U0 + 0.3 && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 540px', transform: `scale(${mix(1, 0.94, a)})`, filter: a > 0.01 ? `blur(${10 * a}px)` : undefined, opacity: 1 - a }}>
      {frozen}
    </div>}
    {/* clone 卡 → 文件夹条 */}
    {t < U0 + 0.02 && <Frame brand={false} background="transparent">
      <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: S.radius, background: '#fff', boxShadow: S.shadow, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, opacity: clamp((a - 0.45) / 0.4) }}>
          <svg width={nameSize * 1.3} height={nameSize * 1.05} viewBox="0 0 26 21"><path d="M1.5 4 Q1.5 2 3.5 2 H10 L12.5 4.5 H22.5 Q24.5 4.5 24.5 6.5 V17.5 Q24.5 19.5 22.5 19.5 H3.5 Q1.5 19.5 1.5 17.5 Z" fill={S.ink} /></svg>
          <span style={{ ...textBase(nameSize, 600, S.mono), color: S.ink }}>FredTalk/</span>
        </div>
      </div>
    </Frame>}
    {/* 冻结的 clone 卡内容：原位快速淡出（盖在变形白卡上，避免第 0 帧白卡空白） */}
    {t < 0.25 && <div style={{ position: 'absolute', inset: 0, clipPath: `inset(${R.y - 60}px ${1920 - R.x - R.w - 10}px ${1080 - R.y - R.h - 90}px ${R.x - 10}px)`, opacity: 1 - clamp(t / 0.2) }}>
      {frozen}
    </div>}
    {t >= U0 && <Sequence from={Math.round(U0 * 60)} layout="none">
      <UnboxResult transparent rightPresent silentIn
        appPack="LosslessCut-mac-arm64.dmg" codePack="FredTalk/" appName="LosslessCut" appIcon="media/x3-losslesscut-icon.png"
        appLabel="双击就能用" codeLabel="要先跑起来"
        files={['apps/', 'components/', 'docs/', 'scripts/', 'skills/', 'tests/', 'PLAN.md', 'README.md']}
        conclusion="不是下错了，而是要先跑起来" conclusionFirst="不是下错了" highlight="" conBox={S14_PILL} maskToWhiteAt={WHITE_AT - U0}
        cues={[0.75 - U0, cue(ID, 1) - U0, cue(ID, 2) - U0]} />
    </Sequence>}
    {t < U0 && <Frame brand background="transparent"><span /></Frame>}
    <Frame brand={false} background="transparent"><RunBeat t={t} aiAt={AI_AT} meAt={ME_AT} runAt={RUN_AT} outAt={OUT_AT} /></Frame>
    <Sfx name="whoosh-short" at={0.04} volume={0.4} />
    <Sfx name="pop" at={AI_AT} volume={0.4} />
    <Sfx name="pop" at={ME_AT} volume={0.4} />
    <Sfx name="pop" at={RUN_AT} volume={0.4} />
    <Sfx name="gather" at={OUT_AT} volume={0.4} />
  </>;
};
