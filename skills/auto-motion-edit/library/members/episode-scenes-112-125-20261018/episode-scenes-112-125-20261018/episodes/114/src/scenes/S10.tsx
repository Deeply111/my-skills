// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S10 挑项目：按标准检查页面（T08g ChecklistVerify 返修版，本段内联）
// 首：接 S09 的“扎进链接”——LosslessCut 仓库页在大窗里从放大 + 失焦落回全景，再收成左边的页面卡，右边判断清单滑进来。
// 改动（Fred）：不要紫框、也不要黑框 → 局部蒙版聚焦（其余压暗 0.6）；镜头变化保留。Star：聚焦真实 Star 按钮 → 斜杠划掉 + “只是参考”。
// 新增第 4 条“能解决你的问题吗”对应 About 简介（口播“关键还是看能不能解决你个人的问题”）。
// 末：页面卡 + 清单一起向中心收拢、变黑，成为 S11 T12i 的黑窗（同位置同尺寸）。
import React from 'react';
import { cue, segSec } from '../lib/shell';
import { S, clamp, mix, p, q, springAt, textWidth } from '../kit/theme';
import { Brand, Frame, Sfx, Surface, textBase, useT } from '../kit/ui';
import { PageView, WIN, viewAt, type View } from '../components/v2b-kit';
import { Spotlight } from '../components/v2-Spotlight';
import { questionBeatPanel } from '../components/v2b-T12i-QuestionBeat';

const H_S10_S11 = questionBeatPanel('下载哪个？', '第二步');   // S11 黑窗

const ID = 'S10';
const IW = 3840, IH = 2160;
const CARD = { x: 80, y: 225, w: 1120, h: 630 };
const LIST = { x: 1240, w: 600 };
const ROW = 140;
type Item = { text: string; region: { x: number; y: number; w: number; h: number }; kind?: 'ref' };
const ITEMS: Item[] = [
  { text: 'README 写清楚了吗', region: { x: 730, y: 2048, w: 640, h: 80 } },
  { text: '最近有人更新吗', region: { x: 1940, y: 648, w: 300, h: 62 } },
  { text: 'Star 只是参考', region: { x: 2905, y: 378, w: 236, h: 68 }, kind: 'ref' },
  { text: '能解决你的问题吗', region: { x: 2580, y: 592, w: 500, h: 112 } },
];

export const S10: React.FC = () => {
  const t = useT();
  const D = segSec(ID);
  const k = CARD.w / IW;
  const sFull = Math.max(WIN.w / IW, WIN.h / IH);

  // —— 时间 ——
  const at = [1.45, cue(ID, 1), cue(ID, 3), cue(ID, 5)];   // README / 更新 / Star / 解决问题
  const slashAt = cue(ID, 4) + 0.1;                         // “但是只能作为参考”
  const OUT = D - 0.63;
  const collapse = q(t, OUT, D);

  // —— 页面镜头：大窗放大落回全景 → 收成页面卡 → 逐条推近 ——
  const zoomOf = (i: number) => clamp(600 / (ITEMS[i].region.w * k), 1.5, 2.4);
  const keyView = (i: number): Partial<View> => {
    const r = ITEMS[i].region, z = zoomOf(i), s = k * z;
    const hw = CARD.w / 2 / s, hh = CARD.h / 2 / s;
    return { fx: clamp(r.x + r.w / 2, hw, IW - hw), fy: clamp(r.y + r.h / 2, hh, IH - hh), s };
  };
  const view = viewAt(t, { box: WIN, fx: 1920, fy: 1080, s: sFull * 3 }, [
    { t: 0, dur: 0.55, to: { s: sFull }, ease: 'p' },
    { t: 0.6, dur: 0.55, to: { box: CARD, s: k } },
    ...at.map((a) => ({ t: a, dur: 0.6, to: keyView(at.indexOf(a)) })),
  ]);
  const blur = 30 * (1 - p(t, 0, 0.45));
  const listIn = p(t, 0.85, 1.35);
  const listH = ITEMS.length * ROW + 50;
  const listY = CARD.y + CARD.h / 2 - listH / 2;

  const maxText = Math.max(...ITEMS.map((it) => textWidth(it.text, 1)));
  const tSize = Math.min(46, 0.92 * (LIST.w - 90 - 76 - 30) / maxText);
  const CIRC = 76;
  let idx = 0; at.forEach((a, i) => { if (t >= a) idx = i; });
  const sc = (x: number, y: number) => ({ x: view.box.x + view.box.w / 2 + (x - view.fx) * view.s, y: view.box.y + view.box.h / 2 + (y - view.fy) * view.s });

  // 收拢：整组缩向中心，同时一块黑面从整组外框收成 T12i 黑窗
  const U = { x: CARD.x, y: CARD.y, w: LIST.x + LIST.w - CARD.x, h: CARD.h };
  const blk = { x: mix(U.x, H_S10_S11.x, collapse), y: mix(U.y, H_S10_S11.y, collapse), w: mix(U.w, H_S10_S11.w, collapse), h: mix(U.h, H_S10_S11.h, collapse) };

  const brandIn = clamp((t - 1.1) / 0.2);
  return <Frame brand={false}>
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 540px', transform: `scale(${mix(1, 0.55, collapse)})`, opacity: 1 - clamp(collapse * 2.2) }}>
      <div style={{ position: 'absolute', inset: 0, filter: blur > 0.05 ? `blur(${blur}px)` : undefined }}>
        <PageView src="media/gh-losslesscut-home.png" srcW={IW} srcH={IH} view={view}>
          {/* 局部蒙版聚焦：讲到哪条，窗口里只有那一处保持原亮度（Fred：不要黑框） */}
          {ITEMS.map((it, i) => {
            const e = p(t, at[i] + 0.35, at[i] + 0.7) * (i + 1 < at.length ? 1 - p(t, at[i + 1], at[i + 1] + 0.3) : 1);
            return <Spotlight key={i} id={`s10-${i}`} rects={[it.region]} amount={e} pad={12 / view.s} radius={14 / view.s} feather={7 / view.s} />;
          })}
          {/* Star：斜杠划掉 */}
          {(() => {
            const r = ITEMS[2].region, sl = p(t, slashAt, slashAt + 0.35);
            if (sl <= 0) return null;
            const pad = 14 / view.s;
            const x1 = r.x - pad, y1 = r.y + r.h + pad, x2 = r.x + r.w + pad, y2 = r.y - pad;
            return <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
              <line x1={x1} y1={y1} x2={mix(x1, x2, sl)} y2={mix(y1, y2, sl)} stroke={S.ink} strokeWidth={8 / view.s} strokeLinecap="round" />
            </svg>;
          })()}
        </PageView>
      </div>

      {/* “只是参考”：贴在 Star 框下方 */}
      {(() => {
        const e = springAt(t, slashAt + 0.2, 0.5);
        if (t < slashAt + 0.2 || t > at[3] + 0.1) return null;
        const r = ITEMS[2].region; const a = sc(r.x + r.w / 2, r.y);
        const w = textWidth('只是参考', 44) + 64, h = 84;
        return <div style={{ position: 'absolute', left: a.x - w / 2, top: a.y - 30 - h, width: w, height: h, borderRadius: h / 2, background: S.dark, boxShadow: S.capsuleShadow,
          display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.max(0, e)})`, transformOrigin: '50% 100%',
          opacity: 1 - p(t, at[3] - 0.1, at[3] + 0.1) }}>
          <span style={{ ...textBase(44, 400, S.display), color: '#fff' }}>只是参考</span>
        </div>;
      })()}

      {/* 右：判断标准白卡 */}
      <Surface box={{ x: LIST.x + (1 - listIn) * 60, y: listY, w: LIST.w, h: listH }} style={{ opacity: listIn }}>
        {ITEMS.map((it, i) => {
          const y = 25 + i * ROW;
          const rowIn = p(t, 1.0 + i * 0.08, 1.4 + i * 0.08);
          const ref = it.kind === 'ref';
          const done = ref ? 0 : springAt(t, at[i] + 1.0, 0.55);
          const tick = q(t, at[i] + 1.0, at[i] + 1.4);
          const sk = ref ? p(t, slashAt, slashAt + 0.45) : 0;
          const tw = textWidth(it.text, tSize);
          const active = i === idx && t >= at[i];
          return <div key={i} style={{ position: 'absolute', left: 45, top: y, width: LIST.w - 90, height: ROW - 20, display: 'flex', alignItems: 'center', gap: 30, opacity: rowIn, transform: `translateX(${(1 - rowIn) * 30}px)` }}>
            <div style={{ position: 'relative', width: CIRC, height: CIRC, flex: 'none' }}>
              <svg width={CIRC} height={CIRC} style={{ position: 'absolute', inset: 0 }}><circle cx={CIRC / 2} cy={CIRC / 2} r={CIRC / 2 - 3} fill="none" stroke={active ? S.ink : '#d3d3d9'} strokeWidth={6} /></svg>
              {!ref && <div style={{ position: 'absolute', inset: 0, borderRadius: CIRC, background: S.dark, transform: `scale(${mix(0.4, 1, done)})`, opacity: clamp(done * 2) }}>
                <svg width={CIRC} height={CIRC} viewBox="0 0 76 76" style={{ position: 'absolute', inset: 0 }}>
                  <path d="M21 39 L33 51 L56 26" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={60} strokeDashoffset={60 * (1 - tick)} />
                </svg>
              </div>}
              {ref && <div style={{ position: 'absolute', left: 22, right: 22, top: CIRC / 2 - 3, height: 6, borderRadius: 3, background: '#c9c9cf', opacity: sk }} />}
            </div>
            <div style={{ position: 'relative', height: tSize * 1.16 }}>
              <span style={{ ...textBase(tSize, 900), color: sk > 0.5 ? S.faint : S.ink }}>{it.text}</span>
              {ref && <span style={{ position: 'absolute', left: 0, top: '54%', height: 6, width: tw * sk, background: S.ink, borderRadius: 3, opacity: 0.6 }} />}
            </div>
          </div>;
        })}
      </Surface>

      {/* 引线：清单项 → 页面位置（黑色） */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        {ITEMS.map((it, i) => {
          const d = q(t, at[i] + 0.75, at[i] + 0.95);
          if (d <= 0 || t < 1.2) return null;
          const r = it.region;
          const to = sc(r.x + r.w + 10 / view.s, r.y + r.h / 2);
          const fromX = LIST.x, fromY = listY + 25 + i * ROW + (ROW - 20) / 2;
          const toX = Math.min(to.x, CARD.x + CARD.w - 8), toY = clamp(to.y, CARD.y + 8, CARD.y + CARD.h - 8);
          const mid = Math.max(toX + 24, (toX + fromX) / 2);
          const len = (fromX - mid) + Math.hypot(mid - toX, fromY - toY) + 4;
          const op = 1 - q(t, at[i] + 1.5, at[i] + 1.9);
          return <path key={i} d={`M ${fromX} ${fromY} L ${mid} ${fromY} L ${toX} ${toY}`} stroke={S.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={len} strokeDashoffset={len * (1 - d)} opacity={op} />;
        })}
      </svg>
    </div>

    {/* 收拢成黑窗（交给 S11） */}
    {collapse > 0 && <div style={{ position: 'absolute', left: blk.x, top: blk.y, width: blk.w, height: blk.h, borderRadius: mix(S.radius, 48, collapse), background: S.dark,
      boxShadow: S.capsuleShadow, opacity: clamp(collapse * 4) }} />}

    {brandIn > 0 && <div style={{ position: 'absolute', inset: 0, opacity: brandIn, zIndex: 900 }}><Brand /></div>}
    <Sfx name="slide" at={0.85} volume={0.4} />
    {ITEMS.map((it, i) => it.kind === 'ref' ? null : <Sfx key={i} name="pop" at={at[i] + 1.0} volume={0.4} />)}
    <Sfx name="pop" at={at[2] + 0.4} volume={0.4} />
    <Sfx name="slide" at={slashAt} volume={0.4} />
    <Sfx name="gather" at={OUT} volume={0.45} />
  </Frame>;
};
