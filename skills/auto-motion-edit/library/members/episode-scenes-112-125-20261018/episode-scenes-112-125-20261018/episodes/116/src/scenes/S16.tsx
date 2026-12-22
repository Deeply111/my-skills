// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S16：第三件“视频本身的效果”——章节胶囊变形成播放窗（FullscreenVideoWindow 的外壳思路，缩小到 1360×765 居中偏上，
//      让 113/114 成片里烧录的原字幕在窗里看得见、又不碰本期字幕条）；两段成片之间用前后景深交换；
//      “改四五遍”：窗口缩成 v1 卡，T16b VersionStack 的“新卡从右侧滑进盖住、旧卡退一格只露表头”动作盖到 v5，再盖“改四五遍”黑章；
//      末尾整叠收成章节胶囊“第四件 · Codex 也变好”交给 S17。
// 113 是商单，这里只作为画面效果展示（不出品牌信息之外的说明，不加评价文字）。成片片段无声（口播在讲）。
import React from 'react';
import { Freeze, OffthreadVideo, staticFile } from 'remotion';
import { cue, segSec } from '../lib/shell';
import { S, accentOn, clamp, mix, p, q, springAt, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Pill, Sfx, Surface, textBase, useT } from '../kit/ui';
import { CHAPTER_PILL, FOUR } from '../components/handoff';
import { ChapterPill } from '../components/s15-Chapter';
import { boxLerp } from '../components/s14-Shelf';
import { S15_CHAPTER } from './S15';

const ID = 'S16';
export const S16_CHAPTER = `第四件 · ${FOUR[3]}`;

/** 播放窗：比 108 大播放窗小，居中偏上（底边 857，原片烧录字幕约在 y 800–830） */
export const VW: Box = { x: 280, y: 92, w: 1360, h: 765 };

/** 成片指定源时间那一帧（媒体时间自己算：可以跳过、加速、停住，不依赖 Sequence 偏移） */
function ClipAt({ src, at, dur }: { src: string; at: number; dur: number }) {
  const f = Math.round(clamp(at, 0, dur - 1 / 30) * 60);
  return <Freeze frame={f}><OffthreadVideo muted src={staticFile(src)} style={{ width: '100%', height: '100%', display: 'block' }} /></Freeze>;
}

// 版本卡几何（T16b 的叠盖：当前卡在下，旧卡上移一格只露表头）
const CW = 980, HEAD = 92, PADI = 24;
const IW = CW - PADI * 2, IH = IW * 9 / 16, CH = HEAD + IH + PADI, PEEK = 54;
const CX = 960 - CW / 2, BASE_TOP = 32 + 4 * PEEK;   // 整叠 y 32–888，居中
const cardBox = (top: number): Box => ({ x: CX, y: top, w: CW, h: CH });
const imgBox = (top: number): Box => ({ x: CX + PADI, y: top + HEAD, w: IW, h: IH });

export const S16: React.FC = () => {
  const t = useT();
  const D = segSec(ID);
  const c = (n: number) => cue(ID, n);
  const c1 = c(1), c2 = c(2), c5 = c(5), c7 = c(7), c8 = c(8), c9 = c(9);

  // —— 胶囊 → 播放窗 ——
  const open = q(t, c1, c1 + 0.6);
  const winBox = boxLerp(CHAPTER_PILL, VW, open);
  const winR = mix(CHAPTER_PILL.h / 2, 24, open);
  const veil = 1 - q(t, c1 + 0.25, c1 + 0.6);
  const s113 = (tt: number) => 3.0 + (tt - c2);       // 113：说到“第一段”时正好到“闭源就有点像去餐厅吃饭”
  // 114：从 1.2s（dmg / 源码文件夹两张卡）起 1.17 倍速，到 17.6s 约 7.8s——一直在有动作的部分，不播到 8.5s 后的片尾停帧
  const s114 = (tt: number) => 1.2 + (tt - c5) * 1.17;
  const swap = q(t, c5, c5 + 0.5);                     // 景深交换：114 窗从近处压上来
  const brandOut = clamp((t - c1) / 0.25) * (1 - clamp((t - c7) / 0.4));

  // —— 版本卡 ——
  const SLIDE = 0.5;
  const inAt = [c7, c7 + 1.2, c7 + 2.35, c8 - 0.1, c9 - 0.45];
  const shrink = q(t, c7, c7 + 0.6);
  const depth = (k: number) => inAt.reduce((d, a, j) => (j > k ? d + q(t, a, a + SLIDE) : d), 0);
  const stampAt = c9 + 0.12;
  const OUT = D - 0.86;                                 // 收成胶囊
  const out = q(t, OUT, D - 0.3);
  const pillC = { x: CHAPTER_PILL.x + CHAPTER_PILL.w / 2, y: CHAPTER_PILL.y + CHAPTER_PILL.h / 2 };
  const frozen114 = s114(c7);
  const labels = ['Codex 初版', '改第 1 遍', '改第 2 遍', '改第 3 遍', '改第 4 遍'];

  const tag = (text: string, at: number, gone = 0) => {
    const s = springAt(t, at, 0.55);
    if (t < at || gone >= 1) return null;
    return <Pill box={{ x: VW.x - 30, y: VW.y - 36, w: textWidth(text, 32) + 64, h: 66 }} style={{ zIndex: 60, transform: `scale(${mix(0.6, 1, s) * (1 - gone)})`, transformOrigin: '0 50%', gap: 14 }}>
      <span style={{ ...textBase(32, 900), color: '#fff' }}>{text}</span>
    </Pill>;
  };

  return <Frame brand={false}>
    {/* 章节胶囊：S15 末态；字先收，再长成播放窗 */}
    {t < c1 && <ChapterPill text={S15_CHAPTER} />}
    {t >= c1 && t < c7 + 0.001 && <>
      {/* 113 窗（交换时往后退：缩小 + 压暗，随即被 114 窗完全盖住） */}
      {swap < 1 && <div style={{ position: 'absolute', left: winBox.x, top: winBox.y, width: winBox.w, height: winBox.h, borderRadius: winR, overflow: 'hidden', background: '#fff', boxShadow: S.shadow,
        transform: `scale(${mix(1, 0.88, swap)})`, transformOrigin: '50% 30%', zIndex: 10 }}>
        <ClipAt src="clips/ep113-recipe.mp4" at={s113(t)} dur={18} />
        <div style={{ position: 'absolute', inset: 0, background: S.dark, opacity: Math.max(veil, 0.4 * swap) }} />
      </div>}
      {t >= c5 && <div style={{ position: 'absolute', left: VW.x, top: VW.y, width: VW.w, height: VW.h, borderRadius: 24, overflow: 'hidden', background: '#fff',
        boxShadow: '0 22px 40px 0 rgba(0,0,0,0.2)', transform: `scale(${mix(1.12, 1, swap)})`, opacity: clamp((t - c5) / 0.12), zIndex: 20 }}>
        <ClipAt src="clips/ep114-allcode.mp4" at={s114(t)} dur={9} />
      </div>}
      {tag('113 期 · 开源和闭源', c2, swap)}
      {tag('114 期 · 下载下来全是代码', c5 + 0.15)}
      {/* 胶囊上的字：窗打开前先收掉 */}
      {open < 0.35 && <ChapterPill text={S15_CHAPTER} box={winBox} hide={clamp((t - c1) / 0.15)} z={30} />}
    </>}

    {/* 版本卡：v1 由播放窗缩成；v2–v5 从右侧滑进盖住，旧卡退一格只露表头 */}
    {t >= c7 && out < 1 && labels.map((lab, k) => {
      if (t < inAt[k]) return null;
      const d = depth(k);
      const top = BASE_TOP - d * PEEK;
      const e = k === 0 ? 1 : p(t, inAt[k], inAt[k] + SLIDE);
      const dx = (1 - e) * 360;
      const sc = 1 - d * 0.035;
      const isLast = k === labels.length - 1;
      const cb0 = cardBox(top), ib0 = imgBox(top);
      const cb = k === 0 ? boxLerp(VW, cb0, shrink) : cb0;
      const ib = k === 0 ? boxLerp(VW, ib0, shrink) : ib0;
      const headIn = k === 0 ? q(t, c7 + 0.3, c7 + 0.6) : 1;
      // 收成胶囊：当前卡（v5）框插值到胶囊，旧卡缩向胶囊中心
      const face = 1 - q(t, OUT, OUT + 0.2);
      const cur = isLast ? boxLerp(cb, CHAPTER_PILL, out) : cb;
      const toC = isLast ? 0 : out;
      const ccx = cur.x + cur.w / 2, ccy = cur.y + cur.h / 2;
      return <div key={k} style={{ position: 'absolute', inset: 0, zIndex: 40 + k, opacity: (k === 0 ? 1 : clamp((t - inAt[k]) / 0.08)) * (isLast ? 1 : 1 - clamp(out * 2.5)),
        transform: `translate(${dx + (pillC.x - ccx) * toC}px, ${(pillC.y - ccy) * toC}px) scale(${sc * (1 - 0.9 * toC)})`, transformOrigin: `${ccx}px ${cur.y}px` }}>
        <Surface box={cur} radius={mix(24, CHAPTER_PILL.h / 2, isLast ? out : 0)} shadow={d < 0.5 ? '0 22px 40px 0 rgba(0,0,0,0.18)' : S.shadow}>
          <div style={{ position: 'absolute', inset: 0, opacity: face }}>
            <div style={{ position: 'absolute', left: PADI + 8, top: 12, display: 'flex', alignItems: 'baseline', gap: 22, opacity: headIn }}>
              <span style={{ ...textBase(60, 900), color: isLast && t > inAt[k] + SLIDE ? accentOn(false) : S.ink }}>v{k + 1}</span>
              <span style={{ ...textBase(34, 500), color: S.muted }}>{lab}</span>
            </div>
            <div style={{ position: 'absolute', left: ib.x - cur.x, top: ib.y - cur.y, width: ib.w, height: ib.h, borderRadius: k === 0 ? mix(24, 12, shrink) : 12, overflow: 'hidden', background: '#fff', boxShadow: k === 0 && shrink < 1 ? S.shadow : 'none' }}>
              <div style={{ width: 1920, height: 1080, transform: `scale(${ib.w / 1920})`, transformOrigin: '0 0' }}>
                <ClipAt src="clips/ep114-allcode.mp4" at={frozen114} dur={9} />
              </div>
            </div>
            <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: clamp(d) * 0.4 }} />
          </div>
          {isLast && <div style={{ position: 'absolute', inset: 0, background: S.dark, opacity: q(t, OUT + 0.05, OUT + 0.4) }} />}
        </Surface>
      </div>;
    })}
    {/* “改四五遍”黑章盖在 v5 右下角 */}
    {t >= stampAt && out < 1 && (() => {
      const s = springAt(t, stampAt, 0.5);
      const b: Box = { x: CX + CW - 320, y: BASE_TOP + CH - 150, w: 400, h: 120 };
      return <Pill box={b} style={{ zIndex: 80, transform: `translate(${(pillC.x - b.x - b.w / 2) * out}px, ${(pillC.y - b.y - b.h / 2) * out}px) rotate(-6deg) scale(${mix(1.7, 1, s) * (1 - out)})`, opacity: clamp((t - stampAt) / 0.08) * (1 - clamp(out * 2.5)) }}>
        <span style={{ ...textBase(72, 400, S.display), color: '#fff' }}>改<span style={{ color: accentOn(true) }}>四五遍</span></span>
      </Pill>;
    })()}
    {t >= D - 0.3 && <ChapterPill text={S16_CHAPTER} reveal={q(t, D - 0.3, D - 0.08)} z={500} />}

    {brandOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - brandOut, zIndex: 900 }}><Brand /></div>}

    <Sfx name="woosh" at={c1} volume={0.45} />
    <Sfx name="pop" at={c2} volume={0.4} />
    <Sfx name="woosh" at={c5} volume={0.45} />
    <Sfx name="pop" at={c5 + 0.15} volume={0.4} />
    <Sfx name="slide" at={c7} volume={0.4} />
    {inAt.slice(1).map((a, i) => <Sfx key={i} name="slide" at={a} volume={0.35} />)}
    <Sfx name="pop" at={stampAt} volume={0.5} />
    <Sfx name="woosh" at={OUT} volume={0.45} />
  </Frame>;
};
