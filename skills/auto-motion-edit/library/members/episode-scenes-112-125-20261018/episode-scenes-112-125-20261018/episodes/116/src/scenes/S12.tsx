// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S12：本期写（无现成组件对应“规则文件 + 规则逐条演出来”）。镜头驱动（kit quintic 相机，同一张大画布上移动）：
//   借 T15h 的逐格落下节奏、T17b 的终端结果行点亮、T15e 的线条/标签动作做波形。
// 观众要看懂的变化：一份真实规则文件 episode-assembly.md 展开（全景）→ 镜头依次推到每条规则，一次只看清一条：
//   首尾交接 + 渲染前自检 PASS（同一句口播，一镜两卡）/ 叮限到 2 处 / BGM 在插入段让位 → 渲染三件全景 →
//   推到上传（断了从断点续上，rsync --partial）→ 推到渲染块（卡住 timeout 900 自动重试）→ 推到声音（冲过 0 dB → limiter 压平，114 v3 实测 -1.3 dBTP）。
// 首帧 = S11 末态（盖了“注意”章的大字页）；页压扁成一条线，线展开成文档卡。
// 末态（交给 S13）：压平的波形卡收成 CHAPTER_PILL 黑胶囊“第二件 · 更新大量新组件”。
import React from 'react';
import { cue } from '../lib/shell';
import { S, clamp, mix, p, q, quintic, springAt, textWidth, wipe } from '../kit/theme';
import { Box, Frame, Pill, Sfx, Surface, between, textBase, useT } from '../kit/ui';
import { CHAPTER_PILL, CHAPTER_TEXT_SIZE, FOUR, LAZY_LINE_Y, LAZY_PAGE } from '../components/handoff';
import { FileIcon } from '../components/v2c-kit';
import { MonoText } from '../components/s09-Hits';
import { LAZY_TEXT, LazyPage } from '../components/s11-LazyPage';

const ID = 'S12';
const c = (n: number) => cue(ID, n);
const RED = '#19191c';      // 只用于 0 dB 红线（越界警示）
export const S12_CHAPTER = `第二件 · ${FOUR[1]}`;

// ================= 大画布（世界坐标）=================
// 文档卡：镜头在 (960,500,1) 时就是屏幕原位
const DOC: Box = { x: 620, y: 120, w: 680, h: 766 };
// 原文全部 14 个小标题（括号里的补充说明省略）
const HEADINGS = ['0. 113、114 期为什么能做到 90–95 分', '1. 整期首版的顺序', '2. 录屏段怎么包装', '3. 段与段之间：交接表', '4. 全片组件去重', '5. 强调方式',
  '6. 排版底线', '6.1 开头和结尾', '7. 角标、字幕、B-roll 和固定插入', '8. 动态自检：motion_audit.py', '9. 出关键帧前的自检清单', '10. 分工',
  '11. Fred 在 114 期点名可复用的组件', '12. 交付前检查'];
const HL = [3, 9];
const H_ROW = 46, H_TOP = 112;

// 规则卡：内部按 465×340 基准坐标画，按 sc 放大
const QW = 465, QH = 340;
const RULES: { box: Box; sc: number }[] = [
  { box: { x: 2000, y: 228, w: QW * 1.6, h: QH * 1.6 }, sc: 1.6 },
  { box: { x: 2000 + QW * 1.6 + 60, y: 228, w: QW * 1.6, h: QH * 1.6 }, sc: 1.6 },
  { box: { x: 4000, y: 202, w: QW * 1.75, h: QH * 1.75 }, sc: 1.75 },
  { box: { x: 5200, y: 202, w: QW * 1.75, h: QH * 1.75 }, sc: 1.75 },
];
const Q_TITLE = ['首尾交接', '渲染前自检', '音效限量', 'BGM 让位'];
const Q_SRC = ['episode-assembly.md §3', 'episode-assembly.md §8', 'sound-effects.md', 'background-music.md'];

// 渲染三行：内部按 1500×205 基准坐标画，整行 RS 倍
const RS = 0.9;
const R_W = 1500 * RS, R_H = 205 * RS, R_GAP = 46;
const R0 = { x: 5000, y: 1300 };
const RR = (k: number): Box => ({ x: R0.x, y: R0.y + k * (R_H + R_GAP), w: R_W, h: R_H });
const R_LABEL = ['上传', '渲染', '声音'];
const BAR_X = 230, BAR_W = 900, STATUS_X = 1180;

// ================= 镜头 =================
type Cam = { cx: number; cy: number; z: number };
const ctr = (b: Box, z: number): Cam => ({ cx: b.x + b.w / 2, cy: b.y + b.h / 2, z });
const CAM_DOC: Cam = { cx: 960, cy: 500, z: 1 };
const CAM_PAIR: Cam = { cx: (RULES[0].box.x + RULES[1].box.x + RULES[1].box.w) / 2, cy: RULES[0].box.y + RULES[0].box.h / 2, z: 1 };
const CAM_R2 = ctr(RULES[2].box, 1), CAM_R3 = ctr(RULES[3].box, 1);
const CAM_ROWS: Cam = { cx: R0.x + R_W / 2, cy: R0.y + (3 * R_H + 2 * R_GAP) / 2, z: 1.05 };
const CAM_ROW = (k: number): Cam => ({ ...ctr(RR(k), 1.3), cy: RR(k).y + R_H / 2 + 20 });
const MOVE = 0.6;
function camAt(t: number, keys: { t: number; cam: Cam }[]): Cam {
  let cur = keys[0].cam;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (t <= k.t) break;
    const v = quintic(t, k.t, k.t + MOVE);
    const dip = 1 - 0.12 * Math.sin(Math.PI * v);            // 走远路时轻微拉远再推近
    cur = { cx: mix(cur.cx, k.cam.cx, v), cy: mix(cur.cy, k.cam.cy, v), z: mix(cur.z, k.cam.z, v) * dip };
  }
  return cur;
}
const toScr = (cam: Cam, b: Box): Box => ({ x: (b.x - cam.cx) * cam.z + 960, y: (b.y - cam.cy) * cam.z + 500, w: b.w * cam.z, h: b.h * cam.z });

function Status({ text, at, t, color = S.ink }: { text: string; at: number; t: number; color?: string }) {
  const e = p(t, at, at + 0.3);
  return <div style={{ position: 'absolute', left: STATUS_X, top: 0, bottom: 0, display: 'flex', alignItems: 'center', opacity: e, transform: `translateY(${(1 - e) * 14}px)` }}>
    <span style={{ ...textBase(40, 900), color }}>{text}</span>
  </div>;
}
function Tick({ size, color = S.ink }: { size: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'inline-block', verticalAlign: 'middle', marginLeft: 8 }}>
    <path d="M4 12.6 L9.8 18.2 L20.2 5.8" fill="none" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

export const S12: React.FC = () => {
  const t = useT();

  // ===== 0. 大字页压成线 → 线展开成文档卡 =====
  const sq = q(t, 0, 0.4);
  const op = q(t, 0.42, 0.95);
  const lineBox: Box = { x: LAZY_PAGE.x, y: LAZY_LINE_Y - 4, w: LAZY_PAGE.w, h: 8 };
  const docBox = between(lineBox, DOC, op);
  const docIn = (k: number) => p(t, 0.95 + k * 0.05, 1.25 + k * 0.05);

  // ===== 1. 规则（镜头逐条推） =====
  const qAt = [c(1) + 0.15, c(1) + 0.78, c(2) + 0.35, c(3) + 0.35];   // 点亮：编排 / 自检 / 音效 / BGM
  const hlP = p(t, 2.2, 2.5);                                            // 全景里先把 §3、§8 抬起来
  const renderAt = c(5);                                                 // 9.58 渲染也一起解决了

  // ===== 2. 渲染三件 =====
  const rowAt = (k: number) => renderAt + 0.25 + k * 0.12;
  const up0 = c(6) + 0.45, brk = c(6) + 1.15, resume = c(6) + 1.8;     // 镜头推到上传后：11.75 起 / 12.45 断 / 13.1 续
  const upFill = t < brk ? 0.55 * q(t, up0, brk) : 0.55 + 0.45 * q(t, resume, resume + 0.75);
  const rd0 = c(7) + 0.35;                                               // 14.61 渲染块开始
  const STUCK = 4;
  const stuckAt = rd0 + STUCK * 0.08, retryAt = c(7) + 0.95, fixAt = c(7) + 1.12;
  const wv0 = c(7) + 1.6;                                                // 15.86 波形冒出来（镜头正推过去）
  const lim0 = c(8) + 0.15, lim1 = c(8) + 0.6;                          // 16.41 limiter 扫过
  const dbAt = c(8) + 0.35;                                              // 16.61 -1.3 dBTP 落定，停到 17.8
  const toPill = q(t, 17.8, 18.12);
  const textIn = wipe(t, 17.98, 18.2);
  const rowsOut = q(t, 17.75, 18.1);

  const cam = camAt(t, [
    { t: 0, cam: CAM_DOC },
    { t: c(1) - 0.1, cam: CAM_PAIR },     // 2.89 → 首尾交接 + 自检（同一句口播）
    { t: c(2) - 0.05, cam: CAM_R2 },      // 5.10 → 音效
    { t: c(3) - 0.05, cam: CAM_R3 },      // 6.69 → BGM
    { t: renderAt - 0.05, cam: CAM_ROWS },// 9.53 → 渲染三行全景
    { t: c(6) - 0.05, cam: CAM_ROW(0) },  // 11.25 → 上传
    { t: c(7) - 0.05, cam: CAM_ROW(1) },  // 14.21 → 渲染块
    { t: c(7) + 1.5, cam: CAM_ROW(2) },   // 15.76 → 声音
  ]);
  const focusRule = t < c(2) - 0.05 ? [0, 1] : t < c(3) - 0.05 ? [2] : [3];
  const focusRow = t < c(6) ? -1 : t < c(7) ? 0 : t < c(7) + 1.5 ? 1 : 2;

  const renderRow = (k: number) => <>
    <Pill box={{ x: 30, y: (205 - 76) / 2, w: 150, h: 76 }}><span style={{ ...textBase(40, 400, S.display), color: '#fff' }}>{R_LABEL[k]}</span></Pill>
    {k === 0 && <>
      <div style={{ position: 'absolute', left: BAR_X, top: 92, width: BAR_W, height: 22, borderRadius: 11, background: 'rgba(25,25,28,0.10)' }} />
      <div style={{ position: 'absolute', left: BAR_X, top: 92, width: BAR_W * upFill, height: 22, borderRadius: 11, background: S.ink }} />
      {t >= brk && <div style={{ position: 'absolute', left: BAR_X + BAR_W * 0.55 - 3, top: 78, width: 6, height: 50, borderRadius: 3, background: S.accent, opacity: p(t, brk, brk + 0.2) }} />}
      {t >= brk && t < resume + 0.1 && <div style={{ position: 'absolute', left: BAR_X + BAR_W * 0.55 + 22, top: 80, opacity: p(t, brk, brk + 0.2) }}>
        <svg width={46} height={46} viewBox="0 0 24 24"><path d="M6 6 L18 18 M18 6 L6 18" stroke={S.faint} strokeWidth={3.6} strokeLinecap="round" /></svg></div>}
      {t >= resume - 0.25 && <div style={{ position: 'absolute', left: BAR_X, top: 136, opacity: p(t, resume - 0.25, resume + 0.05) }}><MonoText text="rsync --partial  从断点接着传" size={30} color={S.muted} /></div>}
      {t < up0 ? null : t < brk ? <Status t={t} at={up0} text="上传中" /> : t < resume ? <Status t={t} at={brk} text="断了" color={S.muted} /> : t < resume + 0.8 ? <Status t={t} at={resume} text="续传" /> : <Status t={t} at={resume + 0.8} text="完成" />}
      {t >= resume + 0.8 && <div style={{ position: 'absolute', left: STATUS_X + 86, top: 76, opacity: p(t, resume + 0.8, resume + 1.05) }}><Tick size={52} /></div>}
    </>}
    {k === 1 && <>
      {Array.from({ length: 8 }, (_, j) => {
        const fillAt = j === STUCK ? fixAt : rd0 + j * 0.08;
        const f = p(t, fillAt, fillAt + 0.16);
        const stuck = j === STUCK && t >= stuckAt && t < fixAt;
        return <div key={j} style={{ position: 'absolute', left: BAR_X + j * 114, top: 50, width: 100, height: 70, borderRadius: 12, background: 'rgba(25,25,28,0.08)', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: S.ink, opacity: f }} />
          {stuck && <svg width={44} height={44} viewBox="0 0 44 44" style={{ position: 'absolute', left: 28, top: 13, transform: `rotate(${t * 420}deg)` }}>
            <circle cx={22} cy={22} r={16} fill="none" stroke={S.ink} strokeWidth={5} strokeDasharray="60 200" strokeLinecap="round" /></svg>}
        </div>;
      })}
      {t >= retryAt - 0.1 && <div style={{ position: 'absolute', left: BAR_X, top: 140, opacity: p(t, retryAt - 0.1, retryAt + 0.2) }}><MonoText text="timeout 900  卡住就自动重试一次" size={30} color={S.muted} /></div>}
      {t < rd0 ? null : t < stuckAt + 0.2 ? <Status t={t} at={rd0} text="渲染中" /> : t < retryAt ? <Status t={t} at={stuckAt + 0.2} text="卡住" color={S.muted} /> : t < fixAt + 0.2 ? <Status t={t} at={retryAt} text="重试" /> : <Status t={t} at={fixAt + 0.2} text="完成" />}
      {t >= fixAt + 0.2 && <div style={{ position: 'absolute', left: STATUS_X + 86, top: 76, opacity: p(t, fixAt + 0.2, fixAt + 0.45) }}><Tick size={52} /></div>}
    </>}
    {k === 2 && t >= wv0 && <Wave t={t} a={wv0} lim0={lim0} lim1={lim1} dbAt={dbAt} />}
  </>;

  const worldOut = rowsOut;
  const row2Scr = toScr(cam, RR(2));
  const pillBox = between(row2Scr, CHAPTER_PILL, toPill);
  const tc = clamp(toPill * 2.5);

  return <Frame>
    {/* ---------- 0. S11 末态的大字页：压扁成线 ---------- */}
    {sq < 1 && <div style={{ position: 'absolute', inset: 0, transformOrigin: `960px ${LAZY_LINE_Y}px`, transform: `scaleY(${mix(1, 8 / LAZY_PAGE.h, sq)})` }}>
      <LazyPage shown={LAZY_TEXT} codex={1} slam={1} ext={1} />
    </div>}
    {sq > 0.6 && op < 1 && <div style={{ position: 'absolute', left: docBox.x, top: docBox.y, width: docBox.w, height: docBox.h, borderRadius: mix(4, S.radius, op),
      background: `rgb(${Math.round(mix(25, 255, clamp(op * 2.2)))},${Math.round(mix(25, 255, clamp(op * 2.2)))},${Math.round(mix(28, 255, clamp(op * 2.2)))})`, boxShadow: S.shadow }} />}

    {/* ---------- 大画布（镜头） ---------- */}
    {op >= 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - worldOut, filter: worldOut > 0.01 ? `blur(${worldOut * 10}px)` : undefined }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(960px, 500px) scale(${cam.z}) translate(${-cam.cx}px, ${-cam.cy}px)` }}>
        {/* 文档卡 */}
        <Surface box={DOC}>
          <div style={{ position: 'absolute', left: 40, top: 34, display: 'flex', alignItems: 'center', gap: 16, opacity: docIn(0) }}>
            <FileIcon folder={false} size={42} color={S.ink} /><MonoText text="episode-assembly.md" size={36} color={S.ink} />
          </div>
          <div style={{ position: 'absolute', left: 40, right: 40, top: 96, height: 2, background: S.ink, opacity: 0.1 * docIn(0) }} />
          {HEADINGS.map((h, k) => {
            const on = HL.includes(k);
            const y = H_TOP + k * H_ROW;
            return <React.Fragment key={k}>
              {on && hlP > 0 && <div style={{ position: 'absolute', left: 22, right: 22, top: y + 4, height: H_ROW - 8, borderRadius: 14, background: '#fff', boxShadow: `0 ${10 * hlP}px ${22 * hlP}px rgba(0,0,0,${0.18 * hlP})`, transform: `scale(${mix(1, 1.03, hlP)})` }} />}
              <div style={{ position: 'absolute', left: 44, top: y, height: H_ROW, display: 'flex', alignItems: 'center', opacity: docIn(k + 1) * (!on ? mix(1, 0.4, hlP) : 1),
                transform: `translateX(${(1 - docIn(k + 1)) * -18}px) scale(${on ? mix(1, 1.04, hlP) : 1})`, transformOrigin: 'left center' }}>
                <span style={{ ...textBase(30, on && hlP > 0.5 ? 900 : 600), color: S.ink }}>{h.split(/(motion_audit\.py)/).map((s, j) => j === 1 ? <MonoText key={j} text={s} size={29} color={S.ink} /> : s)}</span>
              </div>
            </React.Fragment>;
          })}
        </Surface>

        {/* 规则卡：镜头到哪张哪张清楚，其余压淡 */}
        {RULES.map(({ box, sc }, k) => {
          const a = qAt[k];
          const on = t >= a;
          const e = on ? springAt(t, a, 0.6) : 0;
          const focus = focusRule.includes(k) && t >= c(1) - 0.1;
          const vis = mix(0.35, 1, focus ? p(t, c(1) - 0.1, c(1) + 0.3) : 0);
          return <Surface key={k} box={box} style={{ opacity: vis, transform: `scale(${on ? 1 + Math.max(0, e - 1) * 0.3 : 1})` }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: QW, height: QH, transform: `scale(${sc})`, transformOrigin: '0 0' }}>
              <Pill box={{ x: 24, y: 22, w: textWidth(Q_TITLE[k], 33) + 56, h: 62 }} dark={on} shadow={on ? '10px 8px 14px #0004' : S.shadow}><span style={{ ...textBase(33, 900), color: on ? '#fff' : S.muted }}>{Q_TITLE[k]}</span></Pill>
              <div style={{ position: 'absolute', left: 26, bottom: 16 }}><MonoText text={Q_SRC[k]} size={22} color={S.muted} /></div>
              {on && k === 0 && <Q1 t={t} a={a} />}
              {on && k === 1 && <Q2 t={t} a={a} />}
              {on && k === 2 && <Q3 t={t} a={a} />}
              {on && k === 3 && <Q4 t={t} a={a} cut={c(4)} />}
            </div>
          </Surface>;
        })}

        {/* 渲染三行：全景先出三行标签，再一行行推近 */}
        {t >= rowAt(0) && R_LABEL.map((_, k) => {
          if (k === 2 && toPill > 0) return null;
          const e = p(t, rowAt(k), rowAt(k) + 0.4);
          const dim = focusRow >= 0 && focusRow !== k ? 0.22 : 1;
          return <Surface key={k} box={RR(k)} style={{ opacity: e * dim, transform: `translateY(${(1 - e) * 30}px)` }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: 1500, height: 205, transform: `scale(${RS})`, transformOrigin: '0 0' }}>{renderRow(k)}</div>
          </Surface>;
        })}
      </div>
    </div>}

    {/* ---------- 波形卡 → 章节胶囊（屏幕坐标） ---------- */}
    {toPill > 0 && <div style={{ position: 'absolute', left: pillBox.x, top: pillBox.y, width: pillBox.w, height: pillBox.h, borderRadius: mix(S.radius * cam.z, CHAPTER_PILL.h / 2, toPill), overflow: 'hidden',
      background: `rgb(${Math.round(mix(255, 25, tc))},${Math.round(mix(255, 25, tc))},${Math.round(mix(255, 28, tc))})`, boxShadow: S.capsuleShadow }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1500, height: 205, transform: `scale(${RS * cam.z})`, transformOrigin: '0 0', opacity: 1 - clamp(toPill * 5) }}>{renderRow(2)}</div>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', clipPath: `inset(0 ${100 * (1 - textIn)}% 0 0)` }}>
        <span style={{ ...textBase(CHAPTER_TEXT_SIZE, 400, S.display), color: '#fff' }}>{S12_CHAPTER}</span>
      </div>
    </div>}

    <Sfx name="slide" at={0} volume={0.4} />
    <Sfx name="whoosh-short" at={0.45} volume={0.4} />
    {[c(1) - 0.1, c(2) - 0.05, c(3) - 0.05, renderAt - 0.05, c(6) - 0.05, c(7) - 0.05, c(7) + 1.5].map((a, k) => <Sfx key={`m${k}`} name="woosh" at={a} volume={0.35} />)}
    {qAt.map((a, k) => <Sfx key={k} name="pop" at={a} volume={0.35} />)}
    <Sfx name="pop" at={brk} volume={0.35} />
    <Sfx name="pop" at={stuckAt + 0.2} volume={0.35} />
    <Sfx name="pop" at={dbAt} volume={0.4} />
    <Sfx name="woosh" at={17.8} volume={0.45} />
  </Frame>;
};

// ---------- 四条规则各自的小演示（坐标相对小卡） ----------
function Q1({ t, a }: { t: number; a: number }) {
  // 两段：S11 末帧 / S12 首帧，同一颗胶囊同位置 → 中间“=”
  const f = (k: number) => p(t, a + 0.15 + k * 0.25, a + 0.45 + k * 0.25);
  const eq = springAt(t, a + 0.7, 0.5);
  return <>
    {[0, 1].map((k) => {
      const x = k === 0 ? 30 : 255, y = 112;
      return <div key={k} style={{ position: 'absolute', left: x, top: y, width: 180, height: 120, borderRadius: 14, background: '#fff', boxShadow: S.shadow, opacity: f(k), transform: `translateY(${(1 - f(k)) * 16}px)` }}>
        <div style={{ position: 'absolute', left: 40, top: 42, width: 100, height: 36, borderRadius: 18, background: S.dark }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 132, textAlign: 'center' }}><MonoText text={k === 0 ? '上一段末帧' : '下一段首帧'} size={27} color={S.ink} /></div>
      </div>;
    })}
    {t >= a + 0.7 && <div style={{ position: 'absolute', left: 210, top: 140, width: 45, textAlign: 'center', ...textBase(56, 900), lineHeight: 1, color: S.accent, transform: `scale(${clamp(eq) * (eq > 1 ? eq : 1)})` }}>=</div>}
  </>;
}
function Q2({ t, a }: { t: number; a: number }) {
  const pass = springAt(t, a + 0.75, 0.5);
  return <div style={{ position: 'absolute', left: 14, top: 104, width: 437, height: 170, borderRadius: 18, background: S.windowBody }}>
    <div style={{ position: 'absolute', left: 14, top: 26 }}><MonoText text="$ " size={27} color="#8d8d93" /><MonoText text={'python3 motion_audit.py'.slice(0, Math.floor(clamp((t - a - 0.1) / 0.5) * 23))} size={27} color="#fff" /></div>
    {t >= a + 0.75 && <div style={{ position: 'absolute', left: 22, top: 84, display: 'flex', alignItems: 'center', gap: 10, transform: `scale(${mix(0.6, 1, clamp(pass))})`, transformOrigin: 'left center' }}>
      <MonoText text="PASS" size={50} color={S.accentDark} />
    </div>}
  </div>;
}
function Q3({ t, a }: { t: number; a: number }) {
  // 一条音效轨上 5 个“叮”，多出来的 3 个换成“嘟”，只留 2 处
  const xs = [40, 120, 200, 280, 360];
  const keep = [0, 3];
  return <>
    <div style={{ position: 'absolute', left: 30, right: 30, top: 170, height: 4, borderRadius: 2, background: S.ink, opacity: 0.15 }} />
    {xs.map((x, k) => {
      const inP = springAt(t, a + 0.1 + k * 0.07, 0.45);
      const sw = keep.includes(k) ? 0 : q(t, a + 0.6 + k * 0.06, a + 0.9 + k * 0.06);
      const label = sw < 0.5 ? '叮' : '嘟';
      const sx = Math.abs(Math.cos(sw * Math.PI));
      const dark = keep.includes(k) || sw < 0.5;
      return <div key={k} style={{ position: 'absolute', left: x + 20, top: 140, width: 64, height: 64, borderRadius: 32, background: dark ? S.dark : '#fff', boxShadow: S.shadow,
        display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${clamp(inP) * (inP > 1 ? inP : 1)}) scaleX(${Math.max(0.05, sx)})`, opacity: clamp((t - a - 0.1 - k * 0.07) / 0.05) }}>
        <span style={{ ...textBase(32, 900), color: dark ? '#fff' : S.muted }}>{label}</span>
      </div>;
    })}
    {t >= a + 1.05 && <div style={{ position: 'absolute', left: 0, right: 0, top: 232, textAlign: 'center', opacity: p(t, a + 1.05, a + 1.3) }}>
      <span style={{ ...textBase(34, 900), color: S.ink }}>叮、齿轮声 全片各 ≤ 2 处</span>
    </div>}
  </>;
}
function Q4({ t, a, cut }: { t: number; a: number; cut: number }) {
  // 段落块：口播 / 固定插入 / 口播；下面一条 BGM，说到“不该放”时插入段下面让出空白
  const blocks = [{ x: 30, w: 130, text: '口播' }, { x: 168, w: 130, text: '固定插入' }, { x: 306, w: 130, text: '口播' }];
  const gap = q(t, cut, cut + 0.45);
  return <>
    {blocks.map((b, k) => <div key={k} style={{ position: 'absolute', left: b.x, top: 104, width: b.w, height: 60, borderRadius: 12, background: k === 1 ? S.dark : 'rgba(25,25,28,0.08)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p(t, a + 0.1 + k * 0.08, a + 0.4 + k * 0.08) }}>
      <span style={{ ...textBase(28, 900), color: k === 1 ? '#fff' : S.ink }}>{b.text}</span>
    </div>)}
    {Array.from({ length: 34 }, (_, j) => {
      const x = 30 + j * 12.2;
      const h = 14 + 26 * Math.abs(Math.sin(j * 1.7) * Math.cos(j * 0.6));
      const inMid = x >= 168 && x < 298;
      const grow = p(t, a + 0.3 + j * 0.012, a + 0.6 + j * 0.012);
      const hh = h * grow * (inMid ? 1 - gap : 1);
      return <div key={j} style={{ position: 'absolute', left: x, top: 215 - hh / 2, width: 7, height: Math.max(0, hh), borderRadius: 4, background: S.ink, opacity: 0.85 }} />;
    })}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 246, textAlign: 'center', opacity: p(t, a + 0.4, a + 0.7) }}>
      <span style={{ ...textBase(30, 600), color: S.muted }}>BGM</span>
      {t >= cut && <span style={{ ...textBase(30, 900), color: S.accent, marginLeft: 18, opacity: p(t, cut + 0.2, cut + 0.5) }}>插入段让位</span>}
    </div>
  </>;
}

// ---------- 波形：冲过 0 dB 红线 → limiter 从左往右扫过压平 ----------
function Wave({ t, a, lim0, lim1, dbAt }: { t: number; a: number; lim0: number; lim1: number; dbAt: number }) {
  const N = 36, X0 = BAR_X, BW = 14, GAP = 8.6, CY = 102, LINE = 70, SAFE = 48;
  const sweepX = X0 + (N * (BW + GAP)) * q(t, lim0, lim1);
  const db = springAt(t, dbAt, 0.5);
  return <>
    {/* 0 dB 红线 */}
    <div style={{ position: 'absolute', left: X0 - 10, width: N * (BW + GAP) + 10, top: CY - LINE - 1, height: 3, background: RED, opacity: p(t, a, a + 0.2) }} />
    <div style={{ position: 'absolute', left: X0 - 10, width: N * (BW + GAP) + 10, top: CY + LINE - 2, height: 3, background: RED, opacity: p(t, a, a + 0.2) }} />
    <div style={{ position: 'absolute', left: X0 + N * (BW + GAP) + 6, top: CY - LINE - 18, opacity: p(t, a, a + 0.2) }}><MonoText text="0 dB" size={26} color={RED} /></div>
    {Array.from({ length: N }, (_, j) => {
      const x = X0 + j * (BW + GAP);
      const base = 22 + 40 * Math.abs(Math.sin(j * 0.9) * Math.cos(j * 0.37));
      const peak = [6, 13, 21, 29, 34].includes(j) ? 92 : base;
      const grow = p(t, a + j * 0.008, a + 0.25 + j * 0.008);
      const passed = x + BW < sweepX ? 1 : 0;
      const lim = q(t, lim0 + (j / N) * (lim1 - lim0), lim0 + (j / N) * (lim1 - lim0) + 0.12) * passed;
      const h = mix(peak, Math.min(peak, SAFE), lim) * grow;
      return <div key={j} style={{ position: 'absolute', left: x, top: CY - h, width: BW, height: h * 2, borderRadius: 7, background: S.ink }} />;
    })}
    {t >= lim0 && t < lim1 + 0.15 && <div style={{ position: 'absolute', left: sweepX, top: CY - 90, width: 4, height: 180, borderRadius: 2, background: S.accent }} />}
    {t >= lim0 && <div style={{ position: 'absolute', left: STATUS_X - 10, top: 22, opacity: p(t, lim0, lim0 + 0.25) }}><MonoText text="过 alimiter" size={26} color={S.muted} /></div>}
    {t >= dbAt && <Pill box={{ x: STATUS_X - 20, y: (205 - 80) / 2, w: 290, h: 80 }} style={{ transform: `scale(${mix(0.5, 1, clamp(db)) * (db > 1 ? db : 1)})` }}>
      <MonoText text="-1.3 dBTP" size={40} color="#fff" />
    </Pill>}
  </>;
}
