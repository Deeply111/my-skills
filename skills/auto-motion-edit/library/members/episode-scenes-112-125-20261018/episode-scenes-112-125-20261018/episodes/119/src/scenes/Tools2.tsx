// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S06–S08。动作来源：段标题 = 本期 ToolIntro（117 S12 段标题胶囊）；截图推近 = 117 v2b PageView（ep.tsx Shot/viewAt）+ INT02 Spotlight 局部压暗；
// 价格 = T14 数字落定（ep.tsx PriceCard）；键帽 = T09m Keycap（ckit MiniKeys）；输入框 = INT03 Codex 输入框浮起发送（ckit CodexBox）；
// 步骤点亮 = T09d2 发任务后步骤依次完成；对比行 = T05h 两行对照；划掉改写 = T05 划线；毛刷高亮 = T22a 荧光刷。
// 交接：S06 首帧旧标题（Upscayl）滑出、白底起；S06 末态（会员卡 + “基本可以不用了”）= S07 首帧再沉出；S07 末态（速度条）= S08 首帧再沉出。
import { S05End } from './Upscayl';
import React from 'react';
import { Img, Sequence, staticFile, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, settle, textWidth, typed } from '../kit/theme';
import { Box, Frame, Sfx, Spotlight, abs, center, textBase, useT } from '../kit/ui';
import { cue } from '../lib/shell';
import { BlackPill, Check, FrostLayer, Header, Label, PriceCard, Shot, ToolIntro, fit, sinkStyle, viewAt } from '../components/ep';
import { CodexBox, MiniKeys } from '../components/ckit';

// ---------- 小件 ----------
/** 从下方弹起的整组 */
const rise = (t: number, at: number, d = 60) => { const e = settle(t, at, 0.55); return { opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * d}px) scale(${e > 1 ? e : 1})` }; };
/** 毛刷高亮（从左往右刷过） */
function Brush({ t, at, r, color = 'rgba(133,84,232,0.26)', dur = 0.4 }: { t: number; at: number; r: Box; color?: string; dur?: number }) {
  const e = p(t, at, at + dur);
  if (e <= 0) return null;
  return <div style={{ position: 'absolute', left: r.x, top: r.y, width: r.w * e, height: r.h, borderRadius: Math.min(10, r.h / 4), background: color }} />;
}
/** 划掉线 */
function Strike({ t, at, x, y, w, h = 10 }: { t: number; at: number; x: number; y: number; w: number; h?: number }) {
  const e = p(t, at, at + 0.3);
  if (e <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y - h / 2, width: w * e, height: h, borderRadius: h / 2, background: S.accent, zIndex: 40 }} />;
}
function useFps() { return useVideoConfig().fps; }

// ======================================================================
// S06 PDFMathTranslate
// ======================================================================
const DOC = { x: 800, y: 270, w: 1170, h: 1530 };           // pdf-before 预览文档（源像素）
const K_AFTER = 1.0125;
const scaleR = (r: Box, k: number): Box => ({ x: r.x * k, y: r.y * k, w: r.w * k, h: r.h * k });
const TITLE_B = { x: 840, y: 470, w: 900, h: 100 };
const SERVICE = { x: 114, y: 590, w: 586, h: 70 };
const PAPER: Box = { x: 690, y: 150, w: 560, h: 732 };
const PAPER_L: Box = { x: 300, y: 150, w: 560, h: 732 };
const BAD: Box = { x: 1060, y: 150, w: 560, h: 732 };
const PV: Box = { x: 280, y: 130, w: 1360, h: 770 };       // pdf-preview 窗
const PAIR = (i: number): Box => ({ x: 340 + i * 610, y: 150, w: 566, h: 740 });

/** “普通翻译”示意卡：灰字行 + 公式块变乱码跳位 + 图表跑位压住文字 */
function BadTranslate({ t, at, garble, drift, shake, gray }: { t: number; at: number; garble: number; drift: number; shake: number; gray: number }) {
  const e = settle(t, at, 0.55);
  const lines = (y0: number, n: number, w = 440) => Array.from({ length: n }, (_, i) => <div key={y0 + i} style={{ position: 'absolute', left: 50, top: y0 + i * 30, width: w - (i % 3) * 40, height: 12, borderRadius: 6, background: '#dcdce2' }} />);
  const sx = 0 * shake;
  return <div style={{ ...abs(BAD), borderRadius: 30, background: '#fff', boxShadow: S.shadow, overflow: 'hidden', opacity: clamp(e * 3) * mix(1, 0.6, gray),
    transform: `translate(${sx}px, ${(1 - clamp(e)) * 70}px) scale(${e > 1 ? e : 1})`, filter: gray > 0.01 ? `grayscale(${gray})` : undefined }}>
    <div style={{ position: 'absolute', left: 50, top: 50, ...textBase(48, 900), color: S.muted }}>普通翻译</div>
    <div style={{ position: 'absolute', left: 50, top: 110, width: 380, height: 22, borderRadius: 8, background: '#b9b9c2' }} />
    {lines(160, 4)}
    {/* 公式块：正常 → 乱码并歪掉 */}
    <div style={{ position: 'absolute', left: 120 + garble * 150, top: 300 + garble * 34, width: 260, height: 70, borderRadius: 12, background: '#f3f3f6', transform: `rotate(${garble * -9}deg)`, ...center }}>
      <span style={{ ...textBase(38, 600, S.mono), color: garble > 0.5 ? '#9a9aa3' : S.ink }}>{garble > 0.5 ? 'ƀ/□ ≻ ķ□' : 'b / c > k'}</span>
    </div>
    {lines(400, 3)}
    {/* 图表：从原位滑出、压住文字 */}
    <div style={{ position: 'absolute', left: 60 + drift * 170, top: 500 - drift * 150, width: 300, height: 170, borderRadius: 14, background: '#eef0f6', boxShadow: drift > 0.05 ? '0 10px 20px #0002' : 'none', transform: `rotate(${drift * 7}deg)` }}>
      {[0, 1, 2, 3, 4, 5].map((k) => <div key={k} style={{ position: 'absolute', left: 30 + (k % 3) * 90, top: 30 + Math.floor(k / 3) * 70, width: 34, height: 34, borderRadius: 17, background: k % 2 ? '#c96' : '#69c' }} />)}
    </div>
    {lines(690 - drift * 0, 0)}
  </div>;
}

// S05 末态直接用 Upscayl.tsx 导出的 S05End（订阅面板 + “会员可以停掉了”）

export const S06: React.FC = () => {
  const t = useT();
  const fps = useFps();
  const c = (n: number) => cue('S06', n);
  // 英文论文 → 左移让位
  const paperIn = c(1) - 0.05;
  const toLeft = q(t, c(3) - 0.05, c(3) + 0.45);
  const paperBox: Box = { x: mix(PAPER.x, PAPER_L.x, toLeft), y: PAPER.y, w: PAPER.w, h: PAPER.h };
  const garble = q(t, c(3) + 0.9, c(3) + 1.2), drift = q(t, c(3) + 1.8, c(3) + 2.2);
  const shake = clamp((t - c(5)) / 0.5), gray = q(t, c(5), c(5) + 0.4);
  const part1Out = q(t, c(6) - 0.15, c(6) + 0.3);
  // 预览窗（左英右中）
  const pvIn = settle(t, c(6) + 0.05, 0.55);
  const spotL = q(t, c(6) + 0.8, c(6) + 1.1) * (1 - q(t, c(7) - 0.1, c(7) + 0.1));
  const spotR = q(t, c(7) - 0.1, c(7) + 0.2);
  const SWAP = c(7) + 1.25;
  const pvOut = q(t, SWAP - 0.1, SWAP + 0.3);
  // 原文 / 译文两张对照
  const pairIn = (i: number) => SWAP + i * 0.08;
  const vL = viewAt(t, fit(PAIR(0), DOC), [{ t: c(8) + 0.05, to: fit(PAIR(0), { x: TITLE_B.x - 20, y: TITLE_B.y - 120, w: TITLE_B.w + 40, h: 360 }) }]);
  const DOC_A = scaleR(DOC, K_AFTER), TITLE_A = scaleR(TITLE_B, K_AFTER);
  const vR = viewAt(t, fit(PAIR(1), DOC_A), [{ t: c(8) + 0.05, to: fit(PAIR(1), { x: TITLE_A.x - 20, y: TITLE_A.y - 120, w: TITLE_A.w + 40, h: 360 }) }]);
  const pairOut = q(t, c(9) - 0.15, c(9) + 0.3);
  // 翻译服务
  const gui: Box = { x: 260, y: 160, w: 1000, h: 730 };
  const guiIn = settle(t, c(9) + 0.05, 0.55);
  const vG = viewAt(t, fit(gui, { x: 0, y: 0, w: 2086, h: 1864 }), [{ t: c(9) + 0.45, to: { fx: 420, fy: 800, s: 1.15 }, dur: 0.7 }]);
  const guiOut = q(t, c(11) - 0.4, c(11) - 0.02);
  const SERV = ['Google', 'DeepL', 'OpenAI', 'Ollama'];
  // GitHub Star
  const gh: Box = { x: 130, y: 190, w: 1180, h: 607 };
  const ghIn = settle(t, c(11) + 0.05, 0.55);
  const ghOut = t >= c(12) + 0.02 ? 1 : 0;   // 段尾交给 S06Tail（同一张截图静态重画，不跳）
  return <Frame>
    {q(t, 0, 0.4) < 1 && <div style={sinkStyle(q(t, 0, 0.4))}><S05End /></div>}
    <div style={{ position: 'absolute', inset: 0, zIndex: 90 }}><ToolIntro t={t} i={1} at={0.05} fly={c(1) - 0.2} /></div>{/* 段标题在毛玻璃之上，接缝两侧都清楚 */}

    {/* ① 英文论文 + 普通翻译示意 */}
    {t >= paperIn && part1Out < 1 && <div style={sinkStyle(part1Out)}>
      <div style={{ position: 'absolute', inset: 0, ...rise(t, paperIn, 80) }}>
        <Shot src="media/pdf-before.png" w={2086} h={1864} box={paperBox} view={fit(paperBox, DOC)} radius={30} />
      </div>
      <Label t={t} at={c(1) + 0.3} x={paperBox.x + paperBox.w / 2} y={PAPER.y + PAPER.h - 48} text="英文论文" size={48} anchor="center" dark out={c(3) - 0.2} />
      {t >= c(3) + 0.1 && <BadTranslate t={t} at={c(3) + 0.1} garble={garble} drift={drift} shake={shake} gray={gray} />}
      <Label t={t} at={c(3) + 1.0} x={BAD.x + 400} y={BAD.y + 205} text="公式乱码" size={48} anchor="center" dark />
      <Label t={t} at={c(3) + 2.0} x={BAD.x + 380} y={BAD.y + 540} text="图表跑位" size={48} anchor="center" dark />
      <BlackPill t={t} cx={BAD.x + BAD.w / 2} cy={520} text="没法看" size={84} at={c(5) + 0.15} style={{ rotate: '-8deg' }} />
    </div>}
    <BlackPill t={t} cx={1470} cy={520} text="一定要装" keyWord="装" size={64} at={c(2) + 0.05} out={c(3) - 0.2} />

    {/* ② 预览：左英右中 */}
    {t >= c(6) && pvOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(pvIn * 3) * (1 - pvOut), transform: `translateY(${(1 - clamp(pvIn)) * 80}px) scale(${mix(1, 0.94, pvOut)})`, transformOrigin: '960px 520px' }}>
      <Sequence from={Math.round(c(6) * fps)} layout="none">
        <Shot src="media/pdf-preview.mp4" video w={1852} h={1048} box={PV} view={fit(PV, { x: 0, y: 0, w: 1852, h: 1048 })} radius={28}>
          <Spotlight rects={[{ x: 20, y: 20, w: 900, h: 1008 }]} amount={spotL} />
          <Spotlight rects={[{ x: 932, y: 20, w: 900, h: 1008 }]} amount={spotR} />
        </Shot>
      </Sequence>
      <Label t={t} at={c(6) + 0.9} x={PV.x + PV.w * 0.25} y={PV.y + 26} text="英文原文" size={48} anchor="center" dark out={c(7) - 0.1} />
      <Label t={t} at={c(7) + 0.1} x={PV.x + PV.w * 0.75} y={PV.y + 26} text="中文译文" size={48} anchor="center" dark />
    </div>}

    {/* ③ 原文 / 译文对照 + 公式图表目录 */}
    {t >= SWAP - 0.05 && pairOut < 1 && <div style={sinkStyle(pairOut)}>
      <div style={{ position: 'absolute', inset: 0, ...rise(t, pairIn(0)) }}>
        <Shot src="media/pdf-before.png" w={2086} h={1864} box={PAIR(0)} view={vL} radius={28}>
          <Brush t={t} at={c(8) + 1.35} r={{ x: TITLE_B.x - 6, y: TITLE_B.y - 6, w: TITLE_B.w + 12, h: TITLE_B.h + 12 }} />
        </Shot>
      </div>
      <div style={{ position: 'absolute', inset: 0, ...rise(t, pairIn(1)) }}>
        <Shot src="media/pdf-after.png" w={2112} h={1886} box={PAIR(1)} view={vR} radius={28}>
          <Spotlight rects={[TITLE_A]} amount={q(t, c(8) + 0.55, c(8) + 0.8)} />
        </Shot>
      </div>
      {/* 往左一扫：箭头从译文标题划向原文标题 */}
      {t >= c(8) + 0.9 && (() => {
        const e = p(t, c(8) + 0.9, c(8) + 1.35);
        const x1 = PAIR(1).x + 40, x0 = PAIR(0).x + PAIR(0).w - 40, y = 520;
        return <div style={{ position: 'absolute', left: mix(x1, x0, e) - 10, top: y - 34, width: (x1 - mix(x1, x0, e)) + 10, height: 68, display: 'flex', alignItems: 'center', zIndex: 45 }}>
          <svg width={60} height={60} viewBox="0 0 24 24"><path d="M15 5 L8 12 L15 19" stroke={S.dark} strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ flex: 1, height: 10, borderRadius: 5, background: S.dark, marginLeft: -22 }} />
        </div>;
      })()}
      {['公式', '图表', '目录'].map((s, i) => {
        const a = c(7) + 1.7 + i * 0.35;
        const o = q(t, c(8) - 0.1, c(8) + 0.2);
        if (t < a || o >= 1) return null;
        const e = settle(t, a, 0.5);
        const b: Box = { x: PAIR(1).x + PAIR(1).w / 2 - 405 + i * 280, y: 790, w: 250, h: 110 };
        return <div key={s} style={{ ...abs(b), borderRadius: 55, background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', paddingLeft: 40, opacity: clamp(e * 3) * (1 - o), transform: `scale(${e > 1 ? e : mix(0.7, 1, clamp(e))})` }}>
          <span style={{ ...textBase(48, 900), color: '#fff' }}>{s}</span>
          <Check x={b.w - 58} y={55} r={34} t={t} at={a + 0.2} />
        </div>;
      })}
    </div>}

    {/* ④ 翻译服务可选 */}
    {t >= c(9) && guiOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(guiIn * 3) * (1 - guiOut), transform: `translateY(${(1 - clamp(guiIn)) * 80 + guiOut * guiOut * 700}px)` }}>
      <Shot src="media/pdf-before.png" w={2086} h={1864} box={gui} view={vG} radius={28}>
        <Spotlight rects={[SERVICE]} amount={q(t, c(9) + 0.9, c(9) + 1.2)} radius={16} />
      </Shot>
      {/* 下拉选项：沿下拉框正下方展开 */}
      {(() => {
        const sx = gui.x + gui.w / 2 + (SERVICE.x - vG.fx) * vG.s, sy = gui.y + gui.h / 2 + (SERVICE.y + SERVICE.h - vG.fy) * vG.s;
        const open = p(t, c(10) - 0.1, c(10) + 0.25);
        if (open <= 0 || guiOut > 0) return null;
        return <div style={{ position: 'absolute', left: sx, top: sy + 12, width: SERVICE.w * vG.s, borderRadius: 22, background: '#fff', boxShadow: '0 18px 40px rgba(0,0,0,0.22)', padding: '14px 0', overflow: 'hidden', zIndex: 46,
          clipPath: `inset(0 0 ${(1 - open) * 100}% 0 round 22px)` }}>
          {SERV.map((n, i) => {
            const a = c(10) + 0.15 + i * 0.28, e = p(t, a, a + 0.25);
            return <div key={n} style={{ height: 86, display: 'flex', alignItems: 'center', paddingLeft: 34, gap: 20, opacity: e, transform: `translateX(${(1 - e) * 24}px)`, background: i === 3 && t > c(10) + 1.3 ? '#f1ecfd' : undefined }}>
              <span style={{ ...textBase(44, 900), color: S.ink }}>{n}</span>
              {i >= 2 && <span style={{ ...textBase(34, 600), color: S.muted, background: '#f0f0f3', borderRadius: 14, padding: '6px 14px' }}>大模型</span>}
            </div>;
          })}
        </div>;
      })()}
      <BlackPill t={t} cx={gui.x + gui.w / 2} cy={gui.y + 4} text="翻译服务自己选" keyWord="自己选" size={52} at={c(9) + 0.6} />
    </div>}

    {/* ⑤ GitHub Star */}
    {t >= c(11) && ghOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(ghIn * 3) * (1 - ghOut), transform: `translateY(${(1 - clamp(ghIn)) * 80 + ghOut * ghOut * 700}px)` }}>
      <Shot src="media/gh-pdf2zh.png" w={2304} h={1520} box={gh} view={fit(gh, { x: 0, y: 0, w: 2304, h: 1185 })} radius={26} />
      {t >= c(11) + 0.75 && <StarBadge e={settle(t, c(11) + 0.75, 0.6)} />}
    </div>}

    {/* ⑥ 论文翻译会员 → 基本可以不用了 */}
    <S06Tail t={t} at={c(12) + 0.02} />

    <Sfx name="pop" at={c(1) - 0.05} volume={0.35} />
    <Sfx name="pop" at={c(2) + 0.1} volume={0.45} />
    <Sfx name="slide" at={c(3) - 0.05} volume={0.35} />
    <Sfx name="whoosh-short" at={c(3) + 0.9} volume={0.35} />
    <Sfx name="whoosh-short" at={c(3) + 1.8} volume={0.35} />
    <Sfx name="pop" at={c(5) + 0.15} volume={0.5} />
    <Sfx name="woosh" at={c(6)} volume={0.4} />
    <Sfx name="whoosh-short" at={c(7) - 0.1} volume={0.3} />
    {[0, 1, 2].map((i) => <Sfx key={i} name="pop" at={c(7) + 1.7 + i * 0.35} volume={0.3} />)}
    <Sfx name="woosh" at={c(8) + 0.05} volume={0.35} />
    <Sfx name="whoosh-short" at={c(8) + 0.9} volume={0.35} />
    <Sfx name="slide" at={c(9)} volume={0.35} />
    <Sfx name="click" at={c(10) - 0.1} volume={0.45} />
    <Sfx name="woosh" at={c(11)} volume={0.35} />
    <Sfx name="pop" at={c(11) + 0.75} volume={0.5} />
    <Sfx name="pop" at={c(12) - 0.05} volume={0.4} />
  </Frame>;
};
const GH6: Box = { x: 130, y: 190, w: 1180, h: 607 };
function StarBadge({ e }: { e: number }) {
  return <div style={{ position: 'absolute', left: 1370, top: 380, width: 470, height: 230, borderRadius: 44, background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
    opacity: clamp(e * 3), transform: `scale(${mix(0.6, 1, clamp(e))})`, zIndex: 47 }}>
    <svg width={64} height={64} viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3 6.2 20.4l1.2-6.5L2.6 9.4l6.5-.8z" fill={S.accentDark} /></svg>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <span style={{ ...textBase(64, 900), color: '#fff', lineHeight: 1 }}>3.7 万 Star</span>
      <span style={{ ...textBase(30, 600), color: '#a3a3ab', marginTop: 10 }}>37,529 · 2026-10-13</span>
    </div>
  </div>;
}
const MEMBER: Box = { x: 610, y: 270, w: 700, h: 320 };
/** S06 段尾（也是 S07 首帧）：GitHub 截图静态 + 白色毛玻璃 + 黑色会员卡（紫线划掉、翻灰）+ “基本可以不用了” */
function S06Tail({ t, at }: { t: number; at: number }) {
  if (t < at) return null;
  const e = settle(t, at + 0.15, 0.55);
  const gray = p(t, at + 0.95, at + 1.25);
  return <>
    <Shot src="media/gh-pdf2zh.png" w={2304} h={1520} box={GH6} view={fit(GH6, { x: 0, y: 0, w: 2304, h: 1185 })} radius={26} />
    <StarBadge e={1} />
    <FrostLayer t={t} at={at} tone="light">
      <div style={{ ...abs(MEMBER), borderRadius: 40, background: `rgb(${mix(25, 120, gray)},${mix(25, 120, gray)},${mix(28, 126, gray)})`, boxShadow: S.capsuleShadow, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18,
        opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 70}px)` }}>
        <span style={{ ...textBase(84, 900), color: '#fff' }}>论文翻译会员</span>
        <span style={{ ...textBase(48, 600), color: '#c9c9cf' }}>按月付费</span>
      </div>
      <Strike t={t} at={at + 0.8} x={MEMBER.x + 70} y={MEMBER.y + 128} w={MEMBER.w - 140} h={14} />
      <BlackPill t={t} cx={960} cy={720} text="基本可以不用了" keyWord="不用了" size={64} at={at + 1.1} />
    </FrostLayer>
  </>;
}

// ======================================================================
// S07 Handy
// ======================================================================
const PC_L: Box = { x: 330, y: 280, w: 600, h: 440 };
const PC_R: Box = { x: 990, y: 280, w: 600, h: 440 };
const VID: Box = { x: 420, y: 215, w: 1080, h: 680 };
const DOCAREA = { x: 360, y: 400, w: 1080, h: 680 };
const APPS = [
  { name: '微信', text: '晚上七点开会，记得带电脑', logo: '' },
  { name: '文档', text: '本周进度：三个页面都做完了', logo: '' },
  { name: 'Codex', text: '帮我把这个页面改成深色', logo: 'media/x6-logo-codex.png' },
];
const APP = (i: number): Box => ({ x: 960 - (3 * 520 + 2 * 40) / 2 + i * 560, y: 300, w: 520, h: 340 });

function Mic({ size, color = S.ink }: { size: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round"><rect x="8.5" y="3" width="7" height="12" rx="3.5" fill={color} /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>;
}
function Wave({ t, x, y, w, h, n = 28, active = 1 }: { t: number; x: number; y: number; w: number; h: number; n?: number; active?: number }) {
  const bw = w / n * 0.55;
  return <>{Array.from({ length: n }, (_, i) => {
    const v = 0.25 + 0.75 * Math.abs(Math.sin(t * 9 + i * 1.7) * Math.sin(t * 4.3 + i * 0.6));
    const hh = h * mix(0.12, v, active);
    return <div key={i} style={{ position: 'absolute', left: x + i * (w / n), top: y + (h - hh) / 2, width: bw, height: hh, borderRadius: bw / 2, background: S.dark }} />;
  })}</>;
}
function SpeedBars({ t, at, doneAt }: { t: number; at: number; doneAt: number }) {
  const rows = [{ label: '说话', fill: (x: number) => p(t, at + 0.3, at + 1.5) * (x) }, { label: '打字', fill: () => 0 }];
  const W = 1100, X = 520;
  const sp = p(t, at + 0.3, at + 1.6), ty = p(t, at + 0.3, at + 4.6) * 0.38;
  return <>{rows.map((r, i) => {
    const e = settle(t, at + i * 0.1, 0.5);
    const y = 360 + i * 200;
    const f = i === 0 ? sp : ty;
    return <div key={r.label} style={{ position: 'absolute', inset: 0, ...{ opacity: clamp(e * 3), transform: `translateX(${(1 - clamp(e)) * -60}px)` } }}>
      <div style={{ position: 'absolute', left: X - 230, top: y, width: 200, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 16 }}>
        {i === 0 ? <Mic size={56} /> : <svg width={58} height={58} viewBox="0 0 24 24" fill="none" stroke={S.ink} strokeWidth={2}><rect x="2.5" y="6" width="19" height="12" rx="2" /><path d="M6 10h1M9 10h1M12 10h1M15 10h1M18 10h1M7 14h10" strokeLinecap="round" /></svg>}
        <span style={{ ...textBase(56, 900), color: S.ink }}>{r.label}</span>
      </div>
      <div style={{ position: 'absolute', left: X, top: y + 20, width: W, height: 70, borderRadius: 35, background: '#ececf0' }} />
      <div style={{ position: 'absolute', left: X, top: y + 20, width: W * f, height: 70, borderRadius: 35, background: i === 0 ? S.dark : '#a3a3ab' }} />
      {i === 0 && <Check x={X + W + 60} y={y + 55} r={40} t={t} at={doneAt} dark />}
    </div>;
  })}</>;
}
const S07End = () => <SpeedBars t={99} at={0} doneAt={0} />;

export const S07: React.FC = () => {
  const t = useT();
  const fps = useFps();
  const c = (n: number) => cue('S07', n);
  const sink0 = q(t, 0, 0.42);
  const priceOut = q(t, c(4) - 0.15, c(4) + 0.3);
  const keysIn = p(t, c(4) - 0.05, c(4) + 0.3), PRESS = c(4) + 0.45, REL = c(4) + 2.35;
  const keysOut = q(t, c(5) - 0.4, c(5) - 0.12);
  const vidIn = settle(t, c(5) - 0.05, 0.55), vidOut = q(t, c(6) - 0.15, c(6) + 0.3);
  const appsOut = q(t, c(7) - 0.15, c(7) + 0.3);
  const localIn = settle(t, c(7) + 0.05, 0.55), localOut = q(t, c(9) - 0.15, c(9) + 0.3);
  return <Frame>
    {sink0 < 1 && <div style={sinkStyle(sink0)}><S06Tail t={99} at={0} /></div>}
    <Header t={t} i={1} out={0.02} />
    <ToolIntro t={t} i={2} at={0.05} fly={c(1) - 0.1} />

    {/* Typeless $30/月 vs Handy 免费 */}
    {priceOut < 1 && <div style={sinkStyle(priceOut)}>
      {t >= c(1) && t < c(2) + 0.1 && <div style={{ ...abs(PC_L), borderRadius: 36, background: '#fff', boxShadow: S.shadow, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, ...rise(t, c(1) + 0.05) }}>
        <Mic size={110} />
        <span style={{ ...textBase(60, 900), color: S.ink }}>Typeless</span>
        <span style={{ ...textBase(48, 600), color: S.muted }}>AI 语音输入</span>
      </div>}
      <PriceCard t={t} box={PC_L} name="Typeless" price="$30" unit="/ 月" at={c(2) + 0.05} strike={c(3) + 0.35} dim={q(t, c(3) + 0.2, c(3) + 0.5) * 0.6} />
      {(() => { const lift = p(t, c(3) + 0.45, c(3) + 0.8); return <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-34 * lift}px) scale(${1 + 0.05 * lift})`, transformOrigin: `${PC_R.x + PC_R.w / 2}px ${PC_R.y + PC_R.h}px` }}>
        <PriceCard t={t} box={PC_R} logo="media/logo-handy.png" name="Handy" price="免费" at={c(3) + 0.05} free />
      </div>; })()}
      <Label t={t} at={c(2) + 0.6} x={PC_L.x + PC_L.w / 2} y={PC_L.y + PC_L.h - 46} text="按月付" size={48} anchor="center" dark out={c(3) - 0.1} />
    </div>}

    {/* 按住说话、松开 */}
    {keysIn > 0 && keysOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: (1 - keysOut), transform: `translateY(${keysOut * -200}px)` }}>
      <MiniKeys t={t} cx={960} cy={360} h={170} keys={[{ label: 'option' }, { label: 'space', w: 420 }]} pressAt={[PRESS, PRESS + 0.08]} releaseAt={REL} appear={keysIn} />
      {t >= PRESS + 0.1 && t < REL + 0.3 && <div style={{ position: 'absolute', inset: 0, opacity: clamp((t - PRESS - 0.1) / 0.15) * (1 - clamp((t - REL) / 0.3)) }}>
        <div style={{ position: 'absolute', left: 960 - 60, top: 540, width: 120, height: 120, borderRadius: 60, background: S.dark, ...center }}><Mic size={64} color="#fff" /></div>
        <Wave t={t} x={560} y={700} w={800} h={130} />
      </div>}
      <Label t={t} at={PRESS + 0.1} x={960} y={190} text="按住说话" size={48} anchor="center" dark out={REL - 0.35} />
      <Label t={t} at={REL} x={960} y={190} text="松开" size={48} anchor="center" dark />
    </div>}

    {/* 字出现在光标处（官网演示，只取文档区域） */}
    {t >= c(5) - 0.05 && vidOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(vidIn * 3) * (1 - vidOut), transform: `translateY(${(1 - clamp(vidIn)) * 80 + vidOut * vidOut * 700}px)` }}>
      <Sequence from={Math.round((c(5) - 0.1) * fps)} layout="none">
        <Shot src="media/handy-demo.mp4" video videoStart={6.6} w={1920} h={1080} box={VID} view={fit(VID, DOCAREA)} radius={28} />
      </Sequence>
      <Label t={t} at={c(5) + 0.5} x={960} y={110} text="字直接出现在光标处" size={48} anchor="center" dark />
    </div>}

    {/* 哪里都能用 */}
    {t >= c(6) && appsOut < 1 && <div style={sinkStyle(appsOut)}>
      {APPS.map((a, i) => {
        const at = c(6) + 0.05 + i * 0.75;
        if (t < at) return null;
        const b = APP(i);
        return <div key={a.name} style={{ position: 'absolute', inset: 0, ...rise(t, at) }}>
          <div style={{ ...abs(b), borderRadius: 32, background: '#fff', boxShadow: S.shadow }}>
            <div style={{ position: 'absolute', left: 36, top: 30, display: 'flex', alignItems: 'center', gap: 16 }}>
              {a.logo ? <Img src={staticFile(a.logo)} style={{ width: 56, height: 56, borderRadius: 14 }} /> : null}
              <span style={{ ...textBase(46, 900), color: S.ink }}>{a.name}</span>
            </div>
            <div style={{ position: 'absolute', left: 30, right: 30, top: 130, height: 150, borderRadius: 22, background: '#f4f4f6', padding: '22px 26px', ...textBase(36, 600), whiteSpace: 'normal', lineHeight: 1.4, color: S.ink }}>
              {typed(a.text, t, at + 0.3, at + 0.75)}
              <span style={{ display: 'inline-block', width: 3, height: 38, marginLeft: 3, verticalAlign: 'middle', background: Math.floor(t * 2.4) % 2 ? S.ink : 'transparent' }} />
            </div>
            <div style={{ position: 'absolute', right: 26, top: 26, width: 64, height: 64, borderRadius: 32, background: t < at + 0.8 ? S.dark : '#ececf0', ...center }}><Mic size={36} color={t < at + 0.8 ? '#fff' : S.muted} /></div>
          </div>
        </div>;
      })}
      <BlackPill t={t} cx={960} cy={760} text="哪里都能用" keyWord="哪里" size={64} at={c(6) + 2.0} />
    </div>}

    {/* 本地识别、断网也能用（胶囊贴电脑卡下沿） */}
    {t >= c(7) && localOut < 1 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(localIn * 3) * (1 - localOut), transform: `translateY(${(1 - clamp(localIn)) * 80 + localOut * localOut * 700}px)` }}>
      <div style={{ ...abs({ x: 520, y: 200, w: 880, h: 480 }), borderRadius: 40, background: '#fff', boxShadow: S.shadow }}>
        {/* 电脑 */}
        <svg width={420} height={300} viewBox="0 0 42 30" style={{ position: 'absolute', left: 60, top: 90 }}>
          <rect x="5" y="2" width="32" height="21" rx="2" fill={S.dark} /><rect x="7" y="4" width="28" height="17" rx="1" fill="#fff" />
          <path d="M1 25h40l-2 3H3z" fill={S.dark} />
        </svg>
        <div style={{ position: 'absolute', left: 60 + 70, top: 90 + 50, width: 280, height: 170, ...center }}><Wave t={t} x={0} y={0} w={280} h={150} n={14} /></div>
        <div style={{ position: 'absolute', left: 520, top: 140, ...textBase(56, 900), color: S.ink, lineHeight: 1.3 }}>识别全在<br />你的电脑上</div>
        {/* Wi-Fi + 划掉 */}
        {t >= c(8) - 0.05 && <div style={{ position: 'absolute', left: 560, top: 320, width: 120, height: 120, ...rise(t, c(8) - 0.05, 30) }}>
          <svg width={120} height={120} viewBox="0 0 24 24" fill="none" stroke={S.muted} strokeWidth={2.2} strokeLinecap="round"><path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0" /><circle cx="12" cy="19.5" r="1.2" fill={S.muted} /></svg>
          <div style={{ position: 'absolute', left: -6, top: 54, width: 132 * p(t, c(8) + 0.15, c(8) + 0.45), height: 12, borderRadius: 6, background: S.accent, transform: 'rotate(-35deg)', transformOrigin: '0 50%', translate: '10px 30px' }} />
        </div>}
      </div>
      <BlackPill t={t} cx={960} cy={760} text="断网也能用" keyWord="断网" size={56} at={c(8) + 0.35} />
    </div>}

    {/* 说话 vs 打字 */}
    {t >= c(9) && <div style={{ position: 'absolute', inset: 0 }}>
      <BlackPill t={t} cx={960} cy={220} text="每天跟 AI 提大量需求" keyWord="大量需求" size={56} at={c(9) + 0.05} out={c(10) - 0.15} />
      <SpeedBars t={t} at={c(9) + 0.5} doneAt={c(10) + 0.2} />
      <BlackPill t={t} cx={960} cy={220} text="说话快太多了" keyWord="快太多了" size={64} at={c(10) + 0.05} />
    </div>}

    <Sfx name="woosh" at={0.05} volume={0.35} />
    <Sfx name="pop" at={c(1) + 0.05} volume={0.35} />
    <Sfx name="pop" at={c(2) + 0.05} volume={0.45} />
    <Sfx name="whoosh-short" at={c(3) + 0.35} volume={0.35} />
    <Sfx name="pop" at={c(3) + 0.05} volume={0.45} />
    <Sfx name="click" at={PRESS} volume={0.5} />
    <Sfx name="click" at={REL} volume={0.4} />
    <Sfx name="woosh" at={c(5) - 0.1} volume={0.35} />
    {[0, 1, 2].map((i) => <Sfx key={i} name="typing" at={c(6) + 0.35 + i * 0.75} volume={0.3} duration={26} />)}
    <Sfx name="slide" at={c(7)} volume={0.35} />
    <Sfx name="whoosh-short" at={c(8) + 0.15} volume={0.35} />
    <Sfx name="woosh" at={c(9) + 0.5} volume={0.35} />
    <Sfx name="pop" at={c(10) + 0.2} volume={0.45} />
  </Frame>;
};

// ======================================================================
// S08 VideoLingo
// ======================================================================
const EN = "So today we're going to build an AI agent from scratch.";
const PLAYER: Box = { x: 360, y: 170, w: 1200, h: 675 };
const PL_S: Box = { x: 110, y: 300, w: 560, h: 315 };
const VL: Box = { x: 760, y: 215, w: 420, h: 500 };
const OUT: Box = { x: 1270, y: 300, w: 560, h: 315 };

function Player({ box, en, zh, zhStyle }: { box: Box; en?: string; zh?: string; zhStyle?: React.CSSProperties }) {
  const k = box.w / 1200;
  return <div style={{ ...abs(box), borderRadius: 30 * k, overflow: 'hidden', background: '#1d1d22', boxShadow: S.capsuleShadow }}>
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #2c2c35 0%, #1b1b20 55%, #3a2f52 100%)' }} />
    <div style={{ position: 'absolute', left: '42%', top: '32%', width: 140 * k, height: 140 * k, borderRadius: 70 * k, background: 'rgba(255,255,255,0.12)', ...center }}>
      <svg width={60 * k} height={60 * k} viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#fff" /></svg>
    </div>
    <div style={{ position: 'absolute', left: 40 * k, right: 40 * k, bottom: 26 * k, height: 8 * k, borderRadius: 4 * k, background: 'rgba(255,255,255,0.25)' }}>
      <div style={{ width: '38%', height: '100%', borderRadius: 4 * k, background: '#fff' }} />
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 64 * k, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 * k }}>
      {zh && <span style={{ ...textBase(54 * k, 900), color: '#fff', ...zhStyle }}>{zh}</span>}
      {en && <span style={{ ...textBase((zh ? 34 : 44) * k, 600), color: zh ? '#d6d6dc' : '#fff' }}>{en}</span>}
    </div>
  </div>;
}
function Chip({ box, text, on, dark = true }: { box: Box; text: string; on: number; dark?: boolean }) {
  return <div style={{ ...abs(box), borderRadius: box.h / 2, background: on > 0.5 ? (dark ? S.dark : '#fff') : '#ececf0', display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: on > 0.5 ? S.capsuleShadow : 'none', transform: 'none' }}>
    <span style={{ ...textBase(box.h * 0.46, 900), color: on > 0.5 ? (dark ? '#fff' : S.ink) : S.faint }}>{text}</span>
  </div>;
}
const GLOSS = [['Agent', '智能体'], ['Prompt', '提示词'], ['Token', 'Token']];
const LINES3 = [['这个', '智能体', '可以自己调用工具'], ['我们先给', '智能体', '一个目标'], ['最后让', '智能体', '自己检查结果']];
const README: Box = { x: 230, y: 170, w: 1460, h: 520 };
const QUOTE = "Install and launch GitHub's Huanshere/VideoLingo on my computer.";
const CB: Box = { x: 400, y: 720, w: 1120, h: 140 };

export const S08: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S08', n);
  const sink0 = q(t, 0, 0.42);
  // 播放器 → 进 VideoLingo
  const plIn = settle(t, c(1) + 0.05, 0.55);
  const shrink = q(t, c(2) - 0.05, c(2) + 0.45);
  const pl: Box = { x: mix(PLAYER.x, PL_S.x, shrink), y: mix(PLAYER.y, PL_S.y, shrink), w: mix(PLAYER.w, PL_S.w, shrink), h: mix(PLAYER.h, PL_S.h, shrink) };
  const vlIn = settle(t, c(2) + 0.25, 0.55);
  const steps = ['听写', '翻译', '断字幕'];
  const stepOn = (i: number) => clamp((t - (c(3) + 0.1 + i * 0.7)) / 0.12);
  const outIn = settle(t, c(4) + 0.05, 0.55);
  const p1Out = q(t, c(7) - 0.4, c(7) - 0.02);   // 流程图留在黑毛玻璃后面，断句演示前退场
  // 断句对比
  const rowsOut = q(t, c(9) - 0.4, c(9) - 0.02);
  const mech = ["So today we're go", 'ing to build an AI ag', 'ent from scratch.'];
  const sem = ["So today we're going to", 'build an AI agent from scratch.'];
  // 术语表
  const gOut = q(t, c(11) - 0.4, c(11) - 0.02);
  // 改写
  const rwOut = q(t, c(13) - 0.15, c(13) + 0.3);
  // README → Codex
  const rdIn = settle(t, c(13) + 0.05, 0.55);
  const up = q(t, c(15) - 0.05, c(15) + 0.4);
  const fly = q(t, c(15) + 0.45, c(15) + 0.95);
  const SEND = c(15) + 1.55;
  const send = p(t, SEND, SEND + 0.1) * (1 - p(t, SEND + 0.12, SEND + 0.3));
  return <Frame>
    {sink0 < 1 && <div style={sinkStyle(sink0)}><S07End /></div>}
    <Header t={t} i={2} out={0.02} />
    <div style={{ position: 'absolute', inset: 0, zIndex: 90 }}><ToolIntro t={t} i={3} at={0.05} fly={c(1) - 0.15} /></div>{/* 段标题在毛玻璃之上，接缝两侧都清楚 */}

    {/* ① 英文视频 → VideoLingo → 双语字幕 + 配音 */}
    {t >= c(1) && p1Out < 1 && <div style={sinkStyle(p1Out)}>
      <div style={{ position: 'absolute', inset: 0, opacity: clamp(plIn * 3), transform: `translateY(${(1 - clamp(plIn)) * 80}px)` }}>
        <Player box={pl} en={EN} />
      </div>
      <Label t={t} at={c(1) + 0.4} x={PLAYER.x + PLAYER.w / 2} y={PLAYER.y - 46} text="英文视频" size={48} anchor="center" dark out={c(2) - 0.1} />
      {t >= c(2) + 0.25 && <div style={{ ...abs(VL), borderRadius: 40, background: '#fff', boxShadow: S.shadow, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 40, gap: 18,
        opacity: clamp(vlIn * 3), transform: `translateY(${(1 - clamp(vlIn)) * 70}px) scale(${vlIn > 1 ? vlIn : 1})` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Img src={staticFile('media/logo-videolingo.png')} style={{ width: 66, height: 66, objectFit: 'contain' }} />
          <span style={{ ...textBase(46, 900), color: S.ink }}>VideoLingo</span>
        </div>
        {steps.map((s, i) => <div key={s} style={{ position: 'relative', width: 320, height: 100 }}><Chip box={{ x: 0, y: 0, w: 320, h: 100 }} text={s} on={stepOn(i)} /></div>)}
      </div>}
      {/* 箭头：输入 → 工具 → 输出 */}
      {[{ x: PL_S.x + PL_S.w + 14, at: c(2) + 0.45 }, { x: VL.x + VL.w + 14, at: c(4) - 0.1 }].map((a, i) => {
        const e = p(t, a.at, a.at + 0.3);
        return e > 0 && <svg key={i} width={70} height={60} viewBox="0 0 70 60" style={{ position: 'absolute', left: a.x, top: 425, opacity: e, transform: `translateX(${(1 - e) * -20}px)` }}>
          <path d="M4 30 H58 M42 14 L60 30 L42 46" stroke={S.dark} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>;
      })}
      {t >= c(4) && <div style={{ position: 'absolute', inset: 0, opacity: clamp(outIn * 3), transform: `translateY(${(1 - clamp(outIn)) * 70}px) scale(${outIn > 1 ? outIn : 1})` }}>
        <Player box={OUT} zh="今天我们从零做一个 AI 智能体" en={EN} />
      </div>}
      <Label t={t} at={c(4) + 0.5} x={OUT.x + OUT.w / 2} y={OUT.y - 46} text="中英双语字幕" size={48} anchor="center" dark />
      {t >= c(5) && <div style={{ position: 'absolute', inset: 0, ...rise(t, c(5), 30) }}>
        <div style={{ position: 'absolute', left: OUT.x, top: OUT.y + OUT.h + 36, width: 96, height: 96, borderRadius: 48, background: S.dark, ...center }}>
          <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></svg>
        </div>
        <Wave t={t} x={OUT.x + 120} y={OUT.y + OUT.h + 40} w={OUT.w - 120} h={88} n={22} />
        <Label t={t} at={c(5) + 0.4} x={OUT.x + OUT.w / 2} y={OUT.y + OUT.h + 140} text="中文配音" size={48} anchor="center" />
      </div>}
    </div>}

    {/* ② 两个好用的地方：按意思断句 */}
    <FrostLayer t={t} at={c(6) + 0.05} out={c(7) - 0.3} tone="dark">
      {[{ n: '①', a: '按意思断句', icon: 'cut' }, { n: '②', a: '术语表前后一致', icon: 'book' }].map((k, i) => {
        const e = settle(t, c(6) + 0.2 + i * 0.35, 0.5);
        if (e <= 0) return null;
        const b: Box = { x: 960 - 640 - 30 + i * 670, y: 330, w: 640, h: 320 };
        return <div key={i} style={{ ...abs(b), borderRadius: 40, background: '#fff', boxShadow: '0 24px 50px rgba(0,0,0,0.35)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22,
          opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * -70}px)` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <span style={{ ...textBase(72, 900), color: S.accent }}>{k.n}</span>
            {k.icon === 'cut'
              ? <svg width={70} height={70} viewBox="0 0 24 24" fill="none" stroke={S.ink} strokeWidth={2} strokeLinecap="round"><circle cx="6" cy="7" r="3" /><circle cx="6" cy="17" r="3" /><path d="M8.5 8.5 20 18M8.5 15.5 20 6" /></svg>
              : <svg width={70} height={70} viewBox="0 0 24 24" fill="none" stroke={S.ink} strokeWidth={2} strokeLinejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 21V5M8 7h7M8 11h5" strokeLinecap="round" /></svg>}
          </div>
          <span style={{ ...textBase(60, 900), color: S.ink }}>{k.a}</span>
        </div>;
      })}
    </FrostLayer>
    {t >= c(7) - 0.1 && rowsOut < 1 && <div style={sinkStyle(rowsOut)}>
      {/* 时间刻度 */}
      {(() => {
        const e = p(t, c(7) + 0.1, c(7) + 0.5);
        return <div style={{ position: 'absolute', left: 160, top: 330, width: 1600, height: 40, opacity: e }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 18, height: 4, background: '#d2d2d7' }} />
          {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: 'absolute', left: i * 200, top: 6, width: 4, height: 28, background: '#a3a3ab' }} />)}
        </div>;
      })()}
      <div style={{ position: 'absolute', left: 160, top: 410, ...textBase(48, 900), color: S.muted, opacity: p(t, c(7) + 0.3, c(7) + 0.6) }}>按时间硬切</div>
      {mech.map((s, i) => {
        const at = c(7) + 0.6 + i * 0.3, e = p(t, at, at + 0.3);
        const x = 160 + [0, 520, 1100][i];
        return <div key={i} style={{ position: 'absolute', left: x, top: 470, height: 100, padding: '0 34px', borderRadius: 50, background: '#ececf0', display: 'flex', alignItems: 'center', opacity: e, transform: `translateY(${(1 - e) * 20}px)` }}>
          <span style={{ ...textBase(44, 600), color: S.muted }}>{s}</span>
        </div>;
      })}
      {[1, 2].map((i) => { const e = p(t, c(7) + 1.4 + i * 0.15, c(7) + 1.7 + i * 0.15); return e > 0 && <div key={i} style={{ position: 'absolute', left: 160 + [0, 500, 1080][i] - 6, top: 450, width: 8, height: 140, borderRadius: 4, background: S.accent, opacity: e }} />; })}
      <div style={{ position: 'absolute', left: 160, top: 640, ...textBase(48, 900), color: S.ink, opacity: p(t, c(8), c(8) + 0.3) }}>按意思断句</div>
      {sem.map((s, i) => {
        const at = c(8) + 0.25 + i * 0.35, e = settle(t, at, 0.5);
        if (t < at) return null;
        const x = 160 + [0, 640][i];
        return <div key={i} style={{ position: 'absolute', left: x, top: 700, height: 110, padding: '0 40px', borderRadius: 55, background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', opacity: clamp(e * 3), transform: `scale(${e > 1 ? e : mix(0.8, 1, clamp(e))})`, transformOrigin: '0 50%' }}>
          <span style={{ ...textBase(44, 900), color: '#fff' }}>{s}</span>
        </div>;
      })}
      <Check x={1720} y={755} r={44} t={t} at={c(8) + 1.2} dark />
    </div>}

    <BlackPill t={t} cx={960} cy={200} text="① 字幕怎么断" keyWord="断" size={52} at={c(7) - 0.05} out={c(9) - 0.45} />
    <BlackPill t={t} cx={960} cy={200} text="② 先建一张术语表" keyWord="术语表" size={52} at={c(9) + 0.05} out={c(11) - 0.45} />
    {/* ③ 术语表 + 前后一致 */}
    {t >= c(9) - 0.1 && gOut < 1 && <div style={sinkStyle(gOut)}>
      {(() => {
        const b: Box = { x: 140, y: 300, w: 640, h: 500 };
        return <div style={{ ...abs(b), borderRadius: 36, background: '#fff', boxShadow: S.shadow, padding: '40px 50px', ...rise(t, c(9) + 0.15) }}>
          <div style={{ ...textBase(44, 900), color: S.ink, marginBottom: 26 }}>术语表</div>
          {GLOSS.map(([a, b2], i) => {
            const at = c(9) + 0.5 + i * 0.3, e = p(t, at, at + 0.3);
            return <div key={a} style={{ display: 'flex', alignItems: 'center', height: 100, borderTop: '2px solid #ececf0', opacity: e, transform: `translateX(${(1 - e) * 20}px)` }}>
              <span style={{ ...textBase(44, 600, S.mono), color: S.ink, width: 230 }}>{a}</span>
              <span style={{ ...textBase(40, 900), color: S.faint, width: 80 }}>→</span>
              <span style={{ ...textBase(48, 900), color: i === 0 ? S.accent : S.ink }}>{b2}</span>
            </div>;
          })}
        </div>;
      })()}
      {LINES3.map((ln, i) => {
        const at = c(10) + 0.05 + i * 0.35;
        if (t < at) return null;
        const y = 330 + i * 160, x = 880;
        const w0 = textWidth(ln[0], 46), w1 = textWidth(ln[1], 46);
        return <div key={i} style={{ position: 'absolute', inset: 0, ...rise(t, at, 30) }}>
          <div style={{ position: 'absolute', left: x, top: y, width: 900, height: 120, borderRadius: 30, background: '#fff', boxShadow: S.shadow }}>
            <Brush t={t} at={at + 0.35} r={{ x: 40 + w0 - 4, y: 30, w: w1 + 8, h: 60 }} />
            <span style={{ position: 'absolute', left: 40, top: 33, ...textBase(46, 900), color: S.ink }}>{ln[0]}<span style={{ color: S.accent }}>{ln[1]}</span>{ln[2]}</span>
          </div>
        </div>;
      })}
    </div>}

    {/* ④ 翻译腔 → 自然 */}
    {t >= c(11) && rwOut < 1 && <div style={sinkStyle(rwOut)}>
      {(() => {
        const b: Box = { x: 360, y: 260, w: 1200, h: 150 };
        const g = p(t, c(11) + 0.8, c(11) + 1.1);
        return <div style={{ position: 'absolute', inset: 0, ...rise(t, c(11)) }}>
          <div style={{ ...abs(b), borderRadius: 40, background: '#fff', boxShadow: S.shadow, ...center, opacity: mix(1, 0.5, g) }}>
            <span style={{ ...textBase(56, 900), color: S.ink }}>这是一个被非常好地设计的智能体</span>
          </div>
          <Strike t={t} at={c(11) + 0.6} x={b.x + 120} y={b.y + 75} w={b.w - 240} h={12} />
          <Label t={t} at={c(11) + 0.3} x={b.x + b.w / 2} y={b.y - 46} text="翻译腔" size={48} anchor="center" />
        </div>;
      })()}
      {t >= c(12) && (() => {
        const b: Box = { x: 560, y: 560, w: 800, h: 160 };
        const e = settle(t, c(12) + 0.05, 0.55);
        return <div style={{ ...abs(b), borderRadius: 80, background: S.dark, boxShadow: S.capsuleShadow, ...center, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * -60}px) scale(${e > 1 ? e : 1})` }}>
          <span style={{ ...textBase(60, 900), color: '#fff' }}>这个<span style={{ color: S.accentDark }}>智能体</span>设计得很好</span>
          <Check x={b.w - 10} y={10} r={38} t={t} at={c(12) + 0.6} />
        </div>;
      })()}
      <Label t={t} at={c(12) + 0.6} x={960} y={740} text="更自然" size={48} anchor="center" />
    </div>}

    {/* ⑤ README 原文 → 发给 Codex */}
    {t >= c(13) && <div style={{ position: 'absolute', inset: 0, opacity: clamp(rdIn * 3), transform: `translateY(${(1 - clamp(rdIn)) * 80 }px) scale(${mix(1, 0.8, up)})`, transformOrigin: '960px 170px' }}>
      <div style={{ ...abs(README), borderRadius: 26, background: '#fff', boxShadow: S.shadow, border: '2px solid #e4e7eb', overflow: 'hidden' }}>
        <div style={{ height: 76, borderBottom: '2px solid #e4e7eb', background: '#f6f8fa', display: 'flex', alignItems: 'center', paddingLeft: 40, gap: 14 }}>
          <svg width={34} height={34} viewBox="0 0 16 16"><path fill={S.ink} d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.72 1.23 1.88.87 2.34.67.07-.52.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" /></svg>
          <span style={{ ...textBase(30, 600), color: S.muted }}>Huanshere/VideoLingo · README.md</span>
        </div>
        <div style={{ position: 'absolute', left: 60, top: 120 }}>
          <Brush t={t} at={c(14) + 0.05} r={{ x: -8, y: 0, w: textWidth('Ask your local AI agent', 58) * 1.04 + 16, h: 72 }} />
          <span style={{ position: 'relative', ...textBase(58, 900), color: '#1f2328' }}>Ask your local AI agent</span>
        </div>
        <div style={{ position: 'absolute', left: 60, top: 230, ...textBase(36, 500), color: '#1f2328' }}>If you use an AI agent that can operate your computer, send it this prompt:</div>
        {<div style={{ opacity: fly > 0.02 ? 0.35 : 1, position: 'absolute', left: 60, top: 320, width: 1340, height: 120, borderLeft: '8px solid #d0d7de', paddingLeft: 34, display: 'flex', alignItems: 'center',
          boxShadow: `0 ${16 * p(t, c(15), c(15) + 0.3)}px ${28 * p(t, c(15), c(15) + 0.3)}px rgba(0,0,0,${0.2 * p(t, c(15), c(15) + 0.3)})`, background: '#fff', borderRadius: 8 }}>
          <span style={{ ...textBase(36, 600), color: '#59636e' }}>{QUOTE}</span>
        </div>}
      </div>
    </div>}
    {/* 引文飞进 Codex 输入框 */}
    {t >= c(15) - 0.05 && (() => {
      const e = settle(t, c(15) + 0.05, 0.55);
      const typedText = fly >= 1 ? QUOTE : '';
      return <>
        <div style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 80}px)` }}>
          <Img src={staticFile('media/x6-logo-codex.png')} style={{ position: 'absolute', left: CB.x, top: CB.y - 68, width: 52, height: 52, borderRadius: 13 }} />
          <span style={{ position: 'absolute', left: CB.x + 66, top: CB.y - 70, ...textBase(40, 900), color: S.ink }}>Codex</span>
          <CodexBox box={CB} t={t} fs={28} text={typedText} send={send} caret={t < SEND} />
        </div>
        {fly > 0 && fly < 1 && (() => {
          const x0 = README.x + 60 + 42, y0 = 170 + (320 + 34) * mix(1, 0.8, up), x1 = CB.x + 26, y1 = CB.y + 18;
          return <div style={{ position: 'absolute', left: mix(x0, x1, fly), top: mix(y0, y1, fly), ...textBase(mix(36 * 0.8, 28, fly), 600), color: S.ink, background: '#fff', borderRadius: 10, padding: '6px 12px', boxShadow: '0 14px 26px rgba(0,0,0,0.2)', zIndex: 70 }}>{QUOTE}</div>;
        })()}
      </>;
    })()}

    <Sfx name="woosh" at={0.05} volume={0.35} />
    <Sfx name="pop" at={c(1) + 0.05} volume={0.35} />
    <Sfx name="slide" at={c(2) - 0.05} volume={0.35} />
    {[0, 1, 2].map((i) => <Sfx key={i} name="pop" at={c(3) + 0.1 + i * 0.7} volume={0.35} />)}
    <Sfx name="whoosh-short" at={c(4) + 0.05} volume={0.35} />
    <Sfx name="pop" at={c(5)} volume={0.35} />
    <Sfx name="pop" at={c(6) + 0.05} volume={0.4} />
    <Sfx name="whoosh-short" at={c(7) + 1.55} volume={0.35} />
    <Sfx name="pop" at={c(8) + 0.25} volume={0.4} />
    <Sfx name="slide" at={c(9) - 0.05} volume={0.35} />
    {[0, 1, 2].map((i) => <Sfx key={`g${i}`} name="whoosh-short" at={c(10) + 0.4 + i * 0.35} volume={0.25} />)}
    <Sfx name="whoosh-short" at={c(11) + 0.6} volume={0.35} />
    <Sfx name="pop" at={c(12) + 0.05} volume={0.45} />
    <Sfx name="woosh" at={c(13) + 0.05} volume={0.35} />
    <Sfx name="whoosh-short" at={c(14) + 0.05} volume={0.3} />
    <Sfx name="woosh" at={c(15) + 0.45} volume={0.35} />
    <Sfx name="click" at={SEND} volume={0.5} />
  </Frame>;
};
