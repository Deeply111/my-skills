// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S09 第三个方法：搜 Awesome + 领域
// 首：S08 留下的白卡（推荐句浮起的那张）原位长成 GitHub 搜索框（输入框对输入框）。
// 打字 “awesome”（打字声）→ 后面的“领域”槽位快速换词（python / design / audio）→ 口播“Awesome Video”时落在 video。
// 回车 → 搜索框原位放大成浏览器窗口，就是 awesome-video 的清单页；“别人整理好的精选清单”大胶囊；
// 目录快速滑过（1.1s）→ 光标点一个分类链接（黑框 + click）→ 镜头扎进链接（交给 S10：LosslessCut 仓库页从放大落回全景）。
import React from 'react';
import { segSec, cue } from '../lib/shell';
import { S, clamp, mix, p, q, springAt, textWidth } from '../kit/theme';
import { Brand, Cursor, Frame, Sfx, textBase, useT } from '../kit/ui';
import { ClickRingK, GH_MARK, H_S08_S09, MarkBox, PageView, WIN, cursorAt, overshoot, toScreen, viewAt, type View } from '../components/v2b-kit';

const ID = 'S09';
const SB = { x: 330, y: 470, w: 1260, h: 140 };   // 搜索框终态
const FS = 66;
const TYPE_A = 0.55, TYPE_B = 1.2;
const SLOT = ['python', 'design', 'audio', 'image'];
const STEP = 0.6;
const VID_AT = cue(ID, 1) + 0.55;                    // “Awesome Video”里的 video 落定
const ENTER = VID_AT + 0.38;
const GROW = ENTER + 0.16;                           // 搜索框 → 窗口
// 清单页长图（1920×5818）
const PW = 1920, PH = 5818;
const LINK = { x: 214, y: 1690, w: 276, h: 32 };     // “Non-linear Editing Suites”
const PS = 1.15;

export const S09: React.FC = () => {
  const t = useT();
  const D = segSec(ID);
  const vidAt = VID_AT;
  const listAt = cue(ID, 2);                         // 4.72 “这就是别人整理好的精选清单”

  // —— 搜索框：黑框 → 白色圆角搜索框 ——
  const m = q(t, 0, 0.45);
  const grow = q(t, GROW, GROW + 0.5);
  const sb0 = { x: mix(H_S08_S09.x, SB.x, m), y: mix(H_S08_S09.y, SB.y, m), w: mix(H_S08_S09.w, SB.w, m), h: mix(H_S08_S09.h, SB.h, m) };
  const box = { x: mix(sb0.x, WIN.x, grow), y: mix(sb0.y, WIN.y, grow), w: mix(sb0.w, WIN.w, grow), h: mix(sb0.h, WIN.h, grow) };
  const radius = mix(mix(16, SB.h / 2, m), S.radius, grow);
  const enterPress = clamp(1 - Math.abs(t - ENTER) / 0.12);

  // 打字
  const word = 'awesome';
  const nA = Math.floor(clamp((t - TYPE_A) / (TYPE_B - TYPE_A)) * word.length);
  const typed = word.slice(0, nA);
  const tx = SB.x + 128;
  const typedW = textWidth('awesome', FS) * 1.08 + FS * 0.3;   // 估算：chip 对齐槽位用
  // 槽位：换词（每个 0.6s），最后落在 video
  const slotStart = 1.45;
  const slotIdx = Math.floor((t - slotStart) / STEP);
  const final = t >= vidAt;
  const slotWord = final ? 'video' : t >= slotStart ? SLOT[Math.min(SLOT.length - 1, Math.max(0, slotIdx))] : '';
  const slotLocal = final ? t - vidAt : (t - slotStart) - Math.max(0, Math.min(SLOT.length - 1, slotIdx)) * STEP;
  const roll = p(slotLocal, 0, 0.22);
  const chip = t >= 1.4 && t < vidAt + 0.35 ? springAt(t, 1.45, 0.55) * (1 - p(t, vidAt, vidAt + 0.3)) : 0;
  const contentOut = 1 - clamp((t - GROW) / 0.16);
  const caretOn = t >= TYPE_A && t < GROW && (t < TYPE_B || Math.floor(t * 2.2) % 2 === 0);

  // —— 清单页 ——
  const v0: View = { box, fx: 760, fy: 560, s: PS, r: radius };
  const v = viewAt(t, { ...v0 }, [
    { t: listAt + 0.33, dur: 1.1, to: { fy: LINK.y + LINK.h / 2 - 60 / PS } },
    { t: D - 0.78, dur: 0.78, to: { fx: LINK.x + LINK.w / 2, fy: LINK.y + LINK.h / 2, s: 4 }, ease: 'p' },
  ]);
  const view: View = { ...v, box, r: radius };
  const pageOp = clamp((t - GROW - 0.06) / 0.22);
  const dive = q(t, D - 0.78, D);
  const linkS = toScreen(view, LINK.x + LINK.w / 2, LINK.y + LINK.h / 2);
  const clickAt = D - 0.98;
  const cur = cursorAt(t, [{ t: 0, x: 1640, y: 980 }, { t: clickAt - 0.05, x: linkS.x - 6, y: linkS.y - 2, dur: 0.55 }]);
  const curOp = clamp((t - (clickAt - 0.6)) / 0.12) * (1 - clamp((t - clickAt - 0.18) / 0.12));

  // 精选清单胶囊
  const pill = overshoot(t, listAt + 0.02, 0.4, 0.2, 0.05) * (1 - q(t, clickAt - 0.45, clickAt - 0.15));
  const pillText = '别人整理好的精选清单';
  const PFS = 64, PHt = 132, PWd = textWidth(pillText, PFS) + 110;

  return <Frame brand={false}>
    {/* 页面层（回车后出现在同一个框里） */}
    {t >= GROW && <div style={{ position: 'absolute', inset: 0, filter: dive > 0.1 ? `blur(${(dive - 0.1) * 34}px)` : undefined }}>
      <PageView src="media/ep114-awesome-long.jpg" srcW={PW} srcH={PH} view={view} style={{ opacity: pageOp }} shadow={S.shadow}>
        <MarkBox t={t} at={clickAt} x={LINK.x} y={LINK.y} w={LINK.w} h={LINK.h} s={view.s} pad={8} />
      </PageView>
    </div>}

    {/* 搜索框（黑框长成） */}
    {pageOp < 1 && <div style={{
      position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: radius, boxSizing: 'border-box',
      border: `${mix(0, 2, m)}px solid #d0d7de`, background: '#fff', boxShadow: '0 16px 25px rgba(0,0,0,0.1333)',
      transform: `scale(${1 - 0.025 * enterPress})`, opacity: 1 - pageOp,
    }}>
      <div style={{ position: 'absolute', inset: 0, opacity: contentOut }}>
        <svg width={64} height={64} viewBox="0 0 16 16" style={{ position: 'absolute', left: 44, top: (box.h - 64) / 2, opacity: m }}>
          <path d={GH_MARK} fill={S.ink} />
        </svg>
        <div style={{ position: 'absolute', left: tx - box.x, top: 0, height: box.h, display: 'flex', alignItems: 'center' }}>
          <span style={{ ...textBase(FS, 600), color: S.ink }}>{typed}</span>
          {caretOn && t < slotStart && <span style={{ width: 4, height: FS * 0.95, background: S.ink, marginLeft: 4 }} />}
          {/* 领域槽位：上一个词往上走，新词从下面上来 */}
          {t >= slotStart && <span style={{ display: 'inline-block', marginLeft: FS * 0.3, height: FS * 1.3, overflow: 'hidden', position: 'relative' }}>
            <span style={{ display: 'block', transform: `translateY(${(1 - roll) * FS * 1.2}px)`, ...textBase(FS, 600), lineHeight: `${FS * 1.3}px`, color: final ? S.ink : S.faint }}>{slotWord}</span>
          </span>}
        </div>
        {/* 回车键 */}
        {t > ENTER - 0.35 && <div style={{
          position: 'absolute', right: 30, top: (box.h - 84) / 2, width: 120, height: 84, borderRadius: 20, background: S.dark,
          display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${mix(0.6, 1, springAt(t, ENTER - 0.35, 0.45)) * (1 - 0.1 * enterPress)})`,
          boxShadow: enterPress > 0 ? '0 2px 4px #0004' : '0 8px 14px #0003',
        }}>
          <svg width={54} height={40} viewBox="0 0 27 20"><path d="M24 2 V11 H5 M10 5 L4 11 L10 17" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>}
      </div>
    </div>}

    {/* “一个领域”：指向槽位的小胶囊 */}
    {chip > 0.001 && (() => {
      const w = textWidth('+ 一个领域', 46) + 70, h = 88;
      const x = tx + typedW - 10, y = SB.y + SB.h + 34;
      return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: h / 2, background: S.dark, boxShadow: S.capsuleShadow,
        display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.max(0, chip)})`, transformOrigin: '20% 0%' }}>
        <span style={{ ...textBase(46, 400, S.display), color: '#fff' }}>+ 一个领域</span>
      </div>;
    })()}

    {/* 精选清单：前景大胶囊 */}
    {pill > 0.001 && <div style={{
      position: 'absolute', left: 1400 - PWd / 2, top: 560, width: PWd, height: PHt, borderRadius: PHt / 2, background: S.dark, boxShadow: S.capsuleShadow,
      display: 'flex', alignItems: 'center', justifyContent: 'center', clipPath: `inset(0 ${50 * (1 - clamp(pill))}% 0 ${50 * (1 - clamp(pill))}% round ${PHt / 2}px)`,
      transform: `scale(${Math.max(0.0001, pill)})`,
    }}>
      <span style={{ ...textBase(PFS, 400, S.display), color: '#fff', opacity: clamp((t - listAt - 0.15) / 0.2) }}>别人整理好的精选清单</span>
    </div>}

    <ClickRingK x={linkS.x} y={linkS.y} t={t} at={clickAt} />
    {curOp > 0 && <Cursor x={cur.x} y={cur.y} scale={1.05} press={clamp(1 - Math.abs(t - clickAt) / 0.1)} style={{ opacity: curOp }} />}
    {t < GROW + 0.2 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - clamp((t - GROW) / 0.2) }}><Brand /></div>}

    <Sfx name="typing" at={TYPE_A} volume={0.4} duration={Math.round((TYPE_B - TYPE_A + 0.05) * 60)} />
    <Sfx name="pop" at={1.45} volume={0.4} />
    <Sfx name="pop" at={vidAt} volume={0.45} />
    <Sfx name="click" at={ENTER} volume={0.5} />
    <Sfx name="woosh" at={GROW} volume={0.45} />
    <Sfx name="pop" at={listAt + 0.02} volume={0.45} />
    <Sfx name="click" at={clickAt} volume={0.5} />
    <Sfx name="woosh" at={D - 0.78} volume={0.45} />
  </Frame>;
};
