// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// A 组（S01–S05，开头 40 秒）—— v4 主会话写。
// 动作来源：
//   S01 = 108 大播放组件铺满（角标关）+ T09n 跳切 + ep.tsx viewAt 推近（成对样例第 1 组“真实页面打底、数字落位”）+ T20e 往期回顾数字卡翻面成 JevCard；
//   S02 = 113 v1 T13d RequestTrip（请求沿线往返）+ 117 UseCard 勾叉胶囊（MarkPill）+ FrostLayer 白磨砂结论（episode-assembly 第 5 节）；
//   S03 = T05 卡片翻面换内容（锁卡复制→开锁→翻成真实模型卡截图）+ T18e LogoVersus 的“≈”并排；
//   S04 = T13c CapacityFit 的“装不下”（进度卡住）+ 划掉（episode-assembly 6 节“以前/现在”）+ 108 大播放窗 T09n 跳切三段真实录屏；
//   S05 = 窗口收成黑胶囊（T01f 胶囊砸下，无过冲）+ 三张同尺寸卡逐张点亮（121 StepChain 点亮逻辑改卡片）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, Label, fit, sinkStyle, viewAt } from '../components/episode-kit/ep';
import { MarkPill, RED, moveBox, slam, wd } from '../components/episode-kit/chap';
import { FrostLayer } from '../components/episode-kit/ep';
import { FULL, InfoCard, JEV_CARD, JevCard, LockGlyph, Seg } from '../components/e113';

// ---------------- 组内几何 ----------------
const SRV: Box = { x: 1110, y: 262, w: 600, h: 406 };       // S02 官方服务器上的 JEV 卡
const YOU: Box = { x: 210, y: 262, w: 600, h: 406 };        // S02 你
const OFF_BOX: Box = { x: 300, y: 300, w: 520, h: 352 };    // S02 末 / S03 首：官方 JEV（闭源）
const OFF2: Box = { x: 150, y: 300, w: 520, h: 352 };       // S03 让位后
const OPEN_A: Box = { x: 1100, y: 300, w: 520, h: 352 };    // S03 复制出来的卡
const OPEN2: Box = { x: 860, y: 236, w: 880, h: 566 };      // S03 真实模型卡截图窗
const MODEL_CARD_SRC: Box = { x: 346, y: 327, w: 600, h: 386 };  // deploy.mp4 1.0s 的 JEV-27B-VL 卡（源像素）
const WIN4: Box = { x: 250, y: 236, w: 1420, h: 799 };      // S04 真实画面快切窗（上方留胶囊）
const LAP: Box = { x: 560, y: 230, w: 800, h: 480 };        // S04 普通电脑屏幕外框
const LAP_IN: Box = { x: 590, y: 258, w: 740, h: 424 };     // 屏幕内
const CARD3 = (i: number): Box => ({ x: 960 - (3 * 500 + 2 * 50) / 2 + i * 550, y: 360, w: 500, h: 400 });

// ---------------- 组内小图形（黑白实体，不冒充界面） ----------------
const LaptopGlyph = ({ size, color = S.ink }: { size: number; color?: string }) =>
  <svg width={size} height={size * 0.72} viewBox="0 0 50 36"><rect x={7} y={2} width={36} height={24} rx={3} fill="none" stroke={color} strokeWidth={3.4} /><path d="M2 31h46" stroke={color} strokeWidth={4} strokeLinecap="round" /></svg>;
const GpuGlyph = ({ size, color = S.ink }: { size: number; color?: string }) =>
  <svg width={size} height={size * 0.62} viewBox="0 0 60 37"><rect x={2} y={4} width={52} height={26} rx={4} fill={color} />
    {[17, 38].map((cx) => <g key={cx}><circle cx={cx} cy={17} r={9} fill="#fff" /><circle cx={cx} cy={17} r={3} fill={color} /></g>)}
    <path d="M8 30v5M14 30v5M20 30v5M26 30v5M32 30v5" stroke={color} strokeWidth={2.4} /><rect x={54} y={10} width={4} height={14} rx={1.5} fill={color} /></svg>;
const DocGlyph = ({ size, color = S.ink }: { size: number; color?: string }) =>
  <svg width={size * 0.8} height={size} viewBox="0 0 32 40"><path d="M3 3h18l8 8v26H3z" fill="#fff" stroke={color} strokeWidth={3} strokeLinejoin="round" /><path d="M21 3v8h8M9 20h14M9 26h14M9 32h9" stroke={color} strokeWidth={2.6} strokeLinecap="round" /></svg>;
const ServerGlyph = ({ size, color = S.ink }: { size: number; color?: string }) =>
  <svg width={size} height={size} viewBox="0 0 40 40">{[3, 15, 27].map((y) => <g key={y}><rect x={4} y={y} width={32} height={10} rx={2.5} fill={color} /><circle cx={10} cy={y + 5} r={1.8} fill="#fff" /><path d={`M18 ${y + 5}h13`} stroke="#fff" strokeWidth={2} strokeLinecap="round" /></g>)}</svg>;
const TagGlyph = ({ size, color = S.ink }: { size: number; color?: string }) =>
  <svg width={size} height={size} viewBox="0 0 40 40"><path d="M4 20 L20 4 H36 V20 L20 36 Z" fill={color} /><circle cx={28} cy={12} r={3.4} fill="#fff" /><text x={17} y={26} fontSize={13} fontWeight={900} fill="#fff" fontFamily="Fred MiSans" textAnchor="middle">租</text></svg>;

/** 普通电脑（屏幕外框 + 底座）；children 画在屏幕内 */
function Laptop({ dx = 0, dim = 0, children }: { dx?: number; dim?: number; children?: React.ReactNode }) {
  return <div style={{ position: 'absolute', inset: 0, transform: `translateX(${dx}px)`, filter: dim > 0.01 ? `grayscale(${dim})` : undefined, opacity: mix(1, 0.5, dim) }}>
    <div style={{ ...abs(LAP), borderRadius: 30, background: S.dark, boxShadow: S.capsuleShadow }} />
    <div style={{ ...abs(LAP_IN), borderRadius: 12, background: '#fff', overflow: 'hidden' }}>{children}</div>
    <div style={{ ...abs({ x: LAP.x - 70, y: LAP.y + LAP.h - 6, w: LAP.w + 140, h: 34 }), borderRadius: '6px 6px 22px 22px', background: S.dark, boxShadow: '0 16px 24px #0002' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: LAP.y + LAP.h + 46, textAlign: 'center' }}>
      <span style={{ ...textBase(40, 900), color: S.muted }}>普通电脑</span>
    </div>
  </div>;
}

/** 卡片 3D 翻面：前半段画 front，过 90° 后画 back */
function FlipBox({ box, k, front, back, z = 20 }: { box: Box; k: number; front: React.ReactNode; back: React.ReactNode; z?: number }) {
  const a = k * 180;
  const showBack = a >= 90;
  return <div style={{ ...abs(box), perspective: 2400, zIndex: z }}>
    <div style={{ position: 'absolute', inset: 0, transform: `rotateY(${showBack ? a - 180 : a}deg)`, transformOrigin: '50% 50%' }}>{showBack ? back : front}</div>
  </div>;
}

// =====================================================================
// S01 开头（6.2s）v5：第 0 帧就是“赛跑”——99 期 Jev × Luna 实测页铺满压暗做底（T09n 2.5 倍回放），上面两张大计数卡：
//   JEV 从 0 冲到 100 / Codex 停在 0（数字取自底下实测页的回放进度）→ “Codex 要跑 8 分钟”：右卡计时滚到 8 分钟 →
//   “3.5 秒”：左卡翻面砸出 3.5 秒 → 右卡沉出、左卡收成 JEV_CARD 交给 S02。
// 动作来源：成对样例第 1 组（真实页面打底 + 大数字）+ T14 数字落定 + T05 卡片翻面 + slam（chap.tsx）+ 117 UseCard 勾选。
// 交接：末态 = JEV_CARD 黑卡（JEV / 3.5 秒）居中，白底 + 浅色角标。
// =====================================================================
const TL: Box = { x: 160, y: 280, w: 760, h: 480 };   // 左：JEV
const TR: Box = { x: 1000, y: 280, w: 760, h: 480 };  // 右：Codex
const CASE_FROM = 12.9, CASE_RATE = 2.5;               // case.mp4：13.3s 起 Jev 计数开始涨，约 19.5s 到 100
const jevCount = (t: number) => Math.round(clamp((CASE_FROM + t * CASE_RATE - 13.3) / 6.2) * 100);
function RaceTile({ box, dark, label, logo, children, style }: { box: Box; dark: boolean; label: string; logo?: string; children?: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ ...abs(box), borderRadius: 44, background: dark ? S.dark : '#fff', boxShadow: S.capsuleShadow, overflow: 'hidden', ...style }}>
    <div style={{ position: 'absolute', left: 48, top: 40, display: 'flex', alignItems: 'center', gap: 18 }}>
      {logo && <Img src={staticFile(logo)} style={{ width: 64, height: 64, objectFit: 'contain' }} />}
      <span style={{ ...textBase(56, 900), color: dark ? '#fff' : S.ink }}>{label}</span>
    </div>
    {children}
  </div>;
}
export const S01: React.FC = () => {
  const t = useT();
  const C1 = cue('S01', 1), C2 = cue('S01', 2), END = segSec('S01');
  const punch = settle(t, 0, 0.35);
  const n = jevCount(t);
  const done = n >= 100 ? p(t, 2.45, 2.75) : 0;
  const timer = p(t, C1 + 0.05, C1 + 1.15);                 // 0 → 480 秒
  const secs = Math.round(480 * timer);
  const flip = q(t, C2 - 0.02, C2 + 0.36);
  const slamK = slam(t, C2 + 0.16, 0.28, 1.35);
  const out = quintic(t, C2 + 0.95, C2 + 1.45);             // 右卡沉出、左卡收到 JEV_CARD、压暗散开
  const frost = 1 - out;
  const leftBox = moveBox(TL, JEV_CARD, out);
  const shake = t > C2 + 0.16 && t < C2 + 0.5 ? Math.sin((t - C2) * 90) * 6 * (1 - (t - C2 - 0.16) / 0.34) : 0;
  const bigNum = (v: string, unit: string, color: string, size = 190) => <div style={{ position: 'absolute', left: 48, top: 130, display: 'flex', alignItems: 'baseline', gap: 16 }}>
    <span style={{ ...textBase(size, 900), color, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
    <span style={{ ...textBase(64, 900), color: color === S.ink ? S.muted : '#c9c9cf' }}>{unit}</span>
  </div>;
  const bar = (k: number, dark: boolean) => <div style={{ position: 'absolute', left: 48, right: 48, bottom: 48, height: 22, borderRadius: 11, background: dark ? '#3a3a40' : '#ececf0', overflow: 'hidden' }}>
    <div style={{ width: `${k * 100}%`, height: '100%', borderRadius: 11, background: dark ? S.accentDark : S.ink }} /></div>;
  return <Frame brand={false}>
    {/* 底：真实测评页全屏回放，压暗模糊 */}
    {out < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - out }}>
      <Seg src="media/case.mp4" at={0} until={END} from={CASE_FROM} rate={CASE_RATE} box={FULL} radius={0} shadow="none" view={{ fx: 960, fy: 520, s: 1.12 }} />
      <div style={{ position: 'absolute', inset: 0, background: `rgba(14,14,16,${0.52 * frost})`, backdropFilter: `blur(${10 * frost}px)`, WebkitBackdropFilter: `blur(${10 * frost}px)` }} />
    </div>}
    {/* 标题 */}
    <BlackPill t={t} cx={960} cy={178} text="前段时间超火的 JEV" keyWord="JEV" size={76} at={0.08} out={C2 + 0.9} dark={false} />
    {/* 右：Codex */}
    {out < 1 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(out), opacity: clamp(punch * 3) * (1 - clamp(out * 1.6)), transform: `${'translateY(' + ((1 - clamp(punch)) * 60 + out * out * 700) + 'px)'} scale(${mix(1.12, 1, clamp(punch))})`, transformOrigin: '1380px 520px',
      filter: flip > 0.5 ? `grayscale(1) brightness(${mix(1, 0.75, p(t, C2 + 0.2, C2 + 0.5))})` : undefined }}>
      <RaceTile box={TR} dark={false} label="Codex" logo="media/x6-logo-codex.png">
        {timer <= 0 ? bigNum('0', '/ 100', S.ink) : bigNum(secs >= 480 ? '8' : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, secs >= 480 ? '分钟' : '', S.ink, secs >= 480 ? 210 : 170)}
        <div style={{ position: 'absolute', left: 50, top: 350, ...textBase(34, 600), color: S.muted }}>{timer <= 0 ? `处理中${'.'.repeat(1 + Math.floor(t * 3) % 3)}` : timer < 1 ? '还在跑…' : '跑完要 8 分钟'}</div>
        {bar(timer > 0 ? timer : 0, false)}
      </RaceTile>
    </div>}
    {/* 左：JEV（翻面成 3.5 秒，再收成 JEV_CARD） */}
    <div style={{ ...abs(leftBox), perspective: 2400, zIndex: 20, opacity: clamp(punch * 3),
      transform: `translate(${shake}px, ${(1 - clamp(punch)) * 60}px) scale(${mix(1.12, 1, clamp(punch))})`, transformOrigin: '50% 50%' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `rotateY(${flip < 0.5 ? flip * 180 : flip * 180 - 180}deg)` }}>
        {flip < 0.5
          ? <RaceTile box={{ x: 0, y: 0, w: leftBox.w, h: leftBox.h }} dark label="JEV">
              {bigNum(String(n), '/ 100', '#fff')}
              <div style={{ position: 'absolute', left: 50, top: 350, ...textBase(34, 600), color: '#c9c9cf' }}>{n >= 100 ? '全部跑完' : '逐条完成中'}</div>
              {bar(n / 100, true)}
              {done > 0 && <div style={{ position: 'absolute', right: 48, top: 36, height: 76, padding: '0 28px', borderRadius: 38, background: '#19191c', ...center, gap: 10,
                transform: `scale(${mix(0.5, 1, done)})`, opacity: done }}>
                <svg width={34} height={34} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span style={{ ...textBase(36, 900), color: '#fff' }}>完成</span></div>}
            </RaceTile>
          : out < 0.02
            ? <RaceTile box={{ x: 0, y: 0, w: leftBox.w, h: leftBox.h }} dark label="JEV">
                <div style={{ position: 'absolute', left: 0, right: 0, top: 120, ...center, gap: 18, alignItems: 'baseline', transform: `scale(${slamK.s})`, opacity: slamK.o }}>
                  <span style={{ ...textBase(240, 900), color: S.accentDark, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>3.5</span>
                  <span style={{ ...textBase(80, 900), color: '#fff' }}>秒</span>
                </div>
              </RaceTile>
            : <JevCard box={{ x: 0, y: 0, w: leftBox.w, h: leftBox.h }} />}
      </div>
    </div>
    {/* VS */}
    {out < 0.5 && <div style={{ position: 'absolute', left: 960 - 44, top: 520 - 44, width: 88, height: 88, borderRadius: 44, background: '#fff', ...center, zIndex: 30, boxShadow: '0 10px 22px #0004',
      opacity: clamp(punch * 3) * (1 - out * 2), transform: `scale(${mix(0.4, 1, clamp(punch))})` }}><span style={{ ...textBase(34, 900), color: S.ink }}>VS</span></div>}
    {t >= C2 + 1.1 ? <Brand /> : <Brand dark />}

    <Sfx name="woosh" at={0.0} volume={0.5} />
    <Sfx name="pop" at={0.08} volume={0.45} />
    <Sfx name="click" at={2.5} volume={0.4} />
    <Sfx name="whoosh-short" at={C1} volume={0.35} />
    <Sfx name="pop" at={C1 + 1.15} volume={0.45} />
    <Sfx name="woosh" at={C2 - 0.02} volume={0.45} />
    <Sfx name="pop" at={C2 + 0.16} volume={0.55} />
    <Sfx name="whoosh-short" at={C2 + 0.95} volume={0.3} />
  </Frame>;
};

// =====================================================================
// S02 闭源的问题（10.7s）：JEV 卡上锁 → 挪到“别人手里” → 你 ⇄ 官方：按次请求、数据送过去、涨价/限流/隐私 → 你也没办法
// 交接：首 = JEV_CARD；末 = 只剩官方 JEV 锁卡在 OFF_BOX，白底。
// =====================================================================
export const S02: React.FC = () => {
  const t = useT();
  const C1 = cue('S02', 1), C2 = cue('S02', 2), C3 = cue('S02', 3), C4 = cue('S02', 4), END = segSec('S02');
  const lock = p(t, 0.1, 0.6);
  const toSrv = quintic(t, C1 - 0.05, C1 + 0.55);
  const toOff = quintic(t, END - 0.55, END - 0.1);
  const box = moveBox(moveBox(JEV_CARD, SRV, toSrv), OFF_BOX, toOff);
  const youIn = settle(t, C1 + 0.15, 0.6);
  const line = p(t, C2 - 0.05, C2 + 0.3);
  const REQ = [C2 + 0.2, C2 + 0.8, C2 + 1.4];
  const paid = REQ.filter((a) => t >= a + 0.45).length;
  const DATA = wd('S02', 3, '数据'), UP = wd('S02', 3, '涨价'), LIM = wd('S02', 3, '限流'), PRIV = wd('S02', 4, '隐私'), NOWAY = wd('S02', 4, '你也没有');
  const limited = p(t, LIM, LIM + 0.25);
  const sink = quintic(t, END - 0.6, END - 0.15);
  const L0 = YOU.x + YOU.w + 18, L1 = SRV.x - 18, LY = SRV.y + SRV.h / 2;
  const chips: [number, string, number][] = [[UP, "涨价", 1180], [LIM, "限流", 1410], [PRIV, "隐私", 1640]];
  return <Frame>
    {/* 你 + 连线 + 请求 + 数据 + 状态（段尾一起沉出） */}
    <div style={{ position: 'absolute', inset: 0, ...sinkStyle(sink) }}>
      {t >= C1 + 0.15 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(youIn * 3), transform: `translateX(${(1 - clamp(youIn)) * -160}px)`,
        filter: t > NOWAY ? `grayscale(${p(t, NOWAY, NOWAY + 0.3)})` : undefined }}>
        <InfoCard box={YOU} title="你" sub={paid > 0 ? `按次付费 · 已付 ${paid} 次` : '想用这个模型'} icon={<LaptopGlyph size={150} />} titleSize={64} />
      </div>}
      {line > 0 && <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={L0} y1={LY} x2={mix(L0, L1, line)} y2={LY} stroke={limited > 0.5 ? RED : '#c4c4cc'} strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" />
      </svg>}
      {limited > 0 && <div style={{ position: 'absolute', left: (L0 + L1) / 2 - 34, top: LY - 34, width: 68, height: 68, borderRadius: 34, background: RED, ...center,
        transform: `scale(${mix(0.4, 1, limited)})`, boxShadow: '0 8px 16px #0003', zIndex: 30 }}>
        <svg width={34} height={34} viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" /></svg>
      </div>}
      {REQ.map((a, i) => {
        const k = p(t, a, a + 0.45);
        if (k <= 0 || k >= 1) return null;
        return <div key={i} style={{ position: 'absolute', left: mix(L0, L1 - 120, k), top: LY - 30, height: 60, width: 120, borderRadius: 30, background: S.dark, ...center, zIndex: 25,
          boxShadow: '0 8px 16px #0003' }}><span style={{ ...textBase(28, 900), color: '#fff' }}>请求</span></div>;
      })}
      {REQ.map((a, i) => {
        const e = settle(t, a + 0.45, 0.4), o = q(t, C3 - 0.2, C3);
        if (t < a + 0.45 || o >= 1) return null;
        return <div key={`c${i}`} style={{ position: 'absolute', left: SRV.x - 190 + i * 22, top: LY - 150 - i * 34, height: 70, padding: '0 24px', borderRadius: 35,
          background: '#fff', boxShadow: '0 10px 20px #0002', ...center, zIndex: 40 - i, opacity: clamp(e * 3) * (1 - o), transform: `translateY(${(1 - clamp(e)) * 30}px)` }}>
          <span style={{ ...textBase(38, 900), color: S.ink }}>¥ <span style={{ color: S.accent }}>/ 次</span></span>
        </div>;
      })}
      {t >= DATA - 0.05 && (() => {
        const k = quintic(t, DATA, DATA + 0.65), sc = mix(1, 0.4, clamp((k - 0.7) / 0.3));
        if (k >= 1) return null;
        const x = mix(YOU.x + YOU.w / 2, SRV.x + SRV.w / 2, k), y = mix(YOU.y + YOU.h / 2, LY, k) - Math.sin(Math.PI * k) * 120;
        return <div style={{ position: 'absolute', left: x - 140, top: y - 50, width: 280, height: 100, borderRadius: 26, background: '#fff', boxShadow: '0 14px 26px #0003',
          display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 24, zIndex: 35, transform: `scale(${sc})` }}>
          <DocGlyph size={56} /><span style={{ ...textBase(32, 900), color: S.ink }}>你的数据</span>
        </div>;
      })()}
      {chips.map(([a, s, cx], i) => <MarkPill key={i} t={t} at={a} cx={cx} cy={775} mark="bad" text={s} size={52} />)}
    </div>
    {/* 官方 JEV 锁卡（持续对象） */}
    <JevCard box={box} label={toSrv > 0.5 ? '官方 JEV' : 'JEV'} lock={lock} sub={lock > 0.5 ? '闭源' : undefined} style={{ zIndex: 20 }} />
    {t >= C1 && t < END - 0.6 && <Label t={t} at={C1 + 0.3} out={NOWAY - 0.1} x={SRV.x + SRV.w / 2} y={SRV.y - 120} text="模型在别人手里" size={40} dark anchor="center" />}
    {/* 你也没办法：白磨砂 + 黑胶囊 */}
    <FrostLayer t={t} at={NOWAY - 0.06} out={END - 0.32} tone="light">
      <BlackPill t={t} cx={960} cy={470} text="你也没有办法" keyWord="没有办法" size={84} at={NOWAY} out={END - 0.32} />
    </FrostLayer>

    <Sfx name="pop" at={0.12} volume={0.4} />
    <Sfx name="whoosh-short" at={C1} volume={0.35} />
    <Sfx name="whoosh-short" at={C1 + 0.15} volume={0.25} />
    {REQ.map((a, i) => <Sfx key={i} name="click" at={a + 0.45} volume={0.35} />)}
    <Sfx name="woosh" at={DATA} volume={0.35} />
    {chips.map(([a], i) => <Sfx key={`s${i}`} name="pop" at={a} volume={0.4} />)}
    <Sfx name="slide" at={NOWAY - 0.06} volume={0.35} />
    <Sfx name="whoosh-short" at={END - 0.7} volume={0.3} />
  </Frame>;
};

// =====================================================================
// S03 开源版 JEV（4.7s）：官方锁卡复制出一张 → 开锁 → 翻成真实模型卡（器灵页 JEV-27B-VL 卡片）→ 两卡之间 ≈“号称准确率差不多”
// 交接：首 = OFF_BOX 官方锁卡；末 = OFF2 官方锁卡 + OPEN2 真实模型卡 + ≈ + 胶囊。
// =====================================================================
export const S03: React.FC = () => {
  const t = useT();
  const C1 = cue('S03', 1);
  const split = quintic(t, 0.12, 0.72);
  const unlock = p(t, 0.75, 1.05);
  const flip = q(t, 1.05, 1.5);
  const grow = quintic(t, 1.45, 2.0);
  const offB = moveBox(OFF_BOX, OFF2, split);
  const copyB = moveBox(moveBox(OFF_BOX, OPEN_A, split), OPEN2, grow);
  const shot = <Seg src="media/deploy.mp4" at={0} until={segSec('S03') + 1} from={1.0} freeze box={{ x: 0, y: 0, w: copyB.w, h: copyB.h }} radius={28}
    shadow="none" view={fit({ x: 0, y: 0, w: copyB.w, h: copyB.h }, MODEL_CARD_SRC, 6)} />;
  const approx = settle(t, C1 - 0.05, 0.5);
  return <Frame>
    <JevCard box={offB} label="官方 JEV" lock={1} sub="闭源" style={{ zIndex: 20 }} />
    {t > 0.12 && <FlipBox box={copyB} k={flip} z={22}
      front={<div style={{ position: 'absolute', inset: 0, borderRadius: 40, background: S.dark, boxShadow: S.capsuleShadow, ...center, flexDirection: 'column', gap: 18 }}>
        <span style={{ ...textBase(52, 900), color: '#fff' }}>{unlock > 0.5 ? '开源版 JEV' : 'JEV'}</span>
        <LockGlyph size={150} open={unlock} />
        <span style={{ ...textBase(40, 600), color: '#c9c9cf', opacity: unlock }}>开源</span>
      </div>}
      back={<div style={{ position: 'absolute', inset: 0, borderRadius: 28, boxShadow: S.capsuleShadow, overflow: 'hidden', background: '#fff' }}>{shot}</div>} />}
    <BlackPill t={t} cx={1250} cy={150} text="开源版 JEV-27B" keyWord="开源版" size={52} at={1.6} />
    {t >= C1 - 0.05 && <div style={{ position: 'absolute', left: (OFF2.x + OFF2.w + OPEN2.x) / 2 - 60, top: OFF2.y + OFF2.h / 2 - 70, width: 120, height: 140, ...center, zIndex: 30,
      opacity: clamp(approx * 3), transform: `scale(${mix(0.5, 1, clamp(approx))})` }}>
      <span style={{ ...textBase(130, 900), color: S.ink, lineHeight: 1 }}>≈</span>
    </div>}
    <BlackPill t={t} cx={960} cy={872} text="号称准确率跟官方差不多" keyWord="准确率" size={50} at={C1 + 0.1} />
    <Sfx name="woosh" at={0.12} volume={0.4} />
    <Sfx name="click" at={0.75} volume={0.4} />
    <Sfx name="woosh" at={1.05} volume={0.4} />
    <Sfx name="pop" at={1.6} volume={0.35} />
    <Sfx name="pop" at={C1 - 0.05} volume={0.45} />
  </Frame>;
};

// =====================================================================
// S04 跑不动 → 不买显卡 → 租机器 / 部署 / 比一比（9.8s）：模型卡装进普通电脑卡住；显卡划掉；真实画面三连切
// 交接：首 = S03 末态；末 = WIN4 窗里三方结果页（表头）+ 上方胶囊。
// =====================================================================
export const S04: React.FC = () => {
  const t = useT();
  const C1 = cue('S04', 1), C2 = cue('S04', 2), C3 = cue('S04', 3), C4 = cue('S04', 4), END = segSec('S04');
  const out0 = quintic(t, 0, 0.42);                       // 官方卡、≈、胶囊沉出
  const intoLap = quintic(t, 0.25, 0.9);
  const cardInScreen: Box = { x: LAP_IN.x + 110, y: LAP_IN.y + 28, w: 520, h: 334 };
  const cardB = moveBox(OPEN2, cardInScreen, intoLap);
  const STUCK = wd('S04', 0, '跑不动');
  const prog = Math.min(p(t, 1.0, 2.0) * 0.24, 0.24);
  const red = p(t, STUCK, STUCK + 0.25);
  const shift = quintic(t, C1 - 0.05, C1 + 0.5);
  const gpuIn = settle(t, C1 + 0.05, 0.55);
  const STRIKE = wd('S04', 1, '没有买') + 0.35;
  const strike = p(t, STRIKE, STRIKE + 0.35);
  const winIn = settle(t, C2 - 0.08, 0.55);
  const showWin = t >= C2 - 0.08;
  const lapGone = quintic(t, C2 - 0.1, C2 + 0.35);
  // 真实画面三段：租机器（¥69）/ AI 管家部署请求 / 三方结果表头
  const vRent = viewAt(t, { fx: 620, fy: 790, s: 1.85 }, [{ t: C2 + 0.6, to: { fx: 580, fy: 830, s: 2.2 } }]);
  const vDep = viewAt(t, { fx: 975, fy: 480, s: 1.6 }, [{ t: C3 + 0.45, to: { fx: 975, fy: 470, s: 1.85 } }]);
  const vRes = viewAt(t, { fx: 960, fy: 540, s: 1.0 }, [{ t: C4 + 0.45, to: { fx: 650, fy: 360, s: 1.5 } }]);
  const k = WIN4.w / 1920;
  return <Frame brand={!showWin}>
    {/* S03 残留：官方卡、≈、胶囊沉出 */}
    {out0 < 1 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(out0) }}>
      <JevCard box={OFF2} label="官方 JEV" lock={1} sub="闭源" />
      <div style={{ position: 'absolute', left: (OFF2.x + OFF2.w + OPEN2.x) / 2 - 60, top: OFF2.y + OFF2.h / 2 - 70, width: 120, height: 140, ...center }}>
        <span style={{ ...textBase(130, 900), color: S.ink, lineHeight: 1 }}>≈</span></div>
      <BlackPill t={t} cx={960} cy={872} text="号称准确率跟官方差不多" keyWord="准确率" size={50} at={-5} />
      <BlackPill t={t} cx={1250} cy={150} text="开源版 JEV-27B" keyWord="开源版" size={52} at={-5} />
    </div>}
    {/* 普通电脑 + 模型卡 + 卡住的进度 */}
    {lapGone < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - lapGone, transform: `scale(${mix(1, 0.92, lapGone)})`, transformOrigin: '960px 520px' }}>
      <div style={{ position: 'absolute', inset: 0, opacity: clamp(intoLap * 4) }}><Laptop dx={mix(0, -380, shift)} /></div>
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${mix(0, -380, shift)}px)` }}>
        <div style={{ ...abs(cardB), borderRadius: 24, overflow: 'hidden', boxShadow: S.shadow, zIndex: 5 }}>
          <Seg src="media/deploy.mp4" at={0} until={END} from={1.0} freeze box={{ x: 0, y: 0, w: cardB.w, h: cardB.h }} radius={24} shadow="none"
            view={fit({ x: 0, y: 0, w: cardB.w, h: cardB.h }, MODEL_CARD_SRC, 6)} />
        </div>
        {t >= 0.95 && <div style={{ ...abs({ x: LAP_IN.x + 110, y: LAP_IN.y + 380, w: 520, h: 22 }), borderRadius: 11, background: '#ececf0', overflow: 'hidden', zIndex: 6 }}>
          <div style={{ width: `${prog * 100}%`, height: '100%', borderRadius: 11, background: red > 0.5 ? RED : S.ink }} />
        </div>}
      </div>
      <MarkPill t={t} at={STUCK} cx={960 + mix(0, -380, shift)} cy={LAP.y + LAP.h + 150} mark="bad" text="跑不动" size={46} dark />
      {/* 显卡：进来后划掉 */}
      {t >= C1 + 0.05 && <div style={{ position: 'absolute', inset: 0, opacity: clamp(gpuIn * 3), transform: `translateX(${(1 - clamp(gpuIn)) * 200}px)` }}>
        <div style={{ position: 'absolute', inset: 0, filter: `grayscale(${strike})`, opacity: mix(1, 0.55, strike) }}>
          <InfoCard box={{ x: 1060, y: 250, w: 560, h: 440 }} title="买显卡" sub="80GB 专业卡" icon={<GpuGlyph size={220} />} titleSize={64} />
        </div>
        {strike > 0 && <div style={{ position: 'absolute', left: 1120, top: 486, width: 440 * strike, height: 12, borderRadius: 6, background: S.accent, transform: 'rotate(-8deg)', transformOrigin: '0 50%', zIndex: 10 }} />}
        <BlackPill t={t} cx={1340} cy={790} text="这次没有买" keyWord="没有买" size={46} at={STRIKE + 0.1} />
      </div>}
    </div>}
    {/* 真实画面快切窗 */}
    {showWin && <div style={{ position: 'absolute', inset: 0, opacity: clamp(winIn * 3), transform: `translateY(${(1 - clamp(winIn)) * 160}px)` }}>
      <Seg src="media/deploy.mp4" at={C2 - 0.08} until={C3} from={25.4} box={WIN4} view={{ ...vRent, s: vRent.s * k }} />
      <Seg src="media/deploy.mp4" at={C3} until={C4} from={68.3} box={WIN4} view={{ ...vDep, s: vDep.s * k }} />
      <Seg src="media/results.mp4" at={C4} until={END + 1} from={11.8} box={WIN4} view={{ ...vRes, s: vRes.s * k }} />
    </div>}
    <BlackPill t={t} cx={960} cy={150} text="几十块，租了台机器" keyWord="租了台机器" size={58} at={C2 + 0.1} out={C3 - 0.12} />
    <BlackPill t={t} cx={960} cy={150} text="自己把它部署起来" keyWord="部署" size={58} at={C3 + 0.05} out={C4 - 0.12} />
    <BlackPill t={t} cx={960} cy={150} text="再跟官方比一比" keyWord="比一比" size={58} at={C4 + 0.05} />

    <Sfx name="whoosh-short" at={0.02} volume={0.3} />
    <Sfx name="woosh" at={0.3} volume={0.35} />
    <Sfx name="pop" at={STUCK} volume={0.45} />
    <Sfx name="whoosh-short" at={C1} volume={0.35} />
    <Sfx name="slide" at={STRIKE} volume={0.35} />
    <Sfx name="woosh" at={C2 - 0.08} volume={0.45} />
    <Sfx name="pop" at={C2 + 0.1} volume={0.35} />
    <Sfx name="whoosh-short" at={C3} volume={0.35} />
    <Sfx name="whoosh-short" at={C4} volume={0.35} />
  </Frame>;
};

// =====================================================================
// S05 今天给我 3 分钟（8.8s）：结果窗收成“3 分钟”黑胶囊 → 三张同尺寸问题卡逐张点亮
// 交接：首 = S04 末态窗口；末 = 三张卡（第 3 张亮）→ 直切 INSERT。
// =====================================================================
const QUESTIONS = [
  { t: '开源和闭源', s: '差在哪？', icon: (c: string) => <div style={{ display: 'flex', gap: 18 }}><LockGlyph size={92} color={c} /><LockGlyph size={92} open={1} color={c} /></div> },
  { t: '什么叫部署？', s: '模型 → 机器 → 跑起来', icon: (c: string) => <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><DocGlyph size={86} color={c} />
    <svg width={56} height={30} viewBox="0 0 56 30"><path d="M2 15h46M38 5l10 10-10 10" stroke={c} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg><ServerGlyph size={92} color={c} /></div> },
  { t: '不买显卡', s: '怎么跑起来？', icon: (c: string) => <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}><GpuGlyph size={130} color={c} /><TagGlyph size={92} color={c} /></div> },
];
export const S05: React.FC = () => {
  const t = useT();
  const C1 = cue('S05', 1), C2 = cue('S05', 2), C3 = cue('S05', 3);
  const LIT = [C1 + 0.05, C2, C3];
  const AT = LIT.map((a, i) => a - (i === 0 ? 0 : 0.12));
  // 卡片逐张加入时整组重新居中（episode-assembly 第 6 节）
  const cnt = 1 + p(t, AT[1], AT[1] + 0.5) + p(t, AT[2], AT[2] + 0.5);
  const x0 = 960 - (cnt * 500 + (cnt - 1) * 50) / 2;
  // 注意：本段末句的 SRT 终点落在过渡段之后（timing 里 end=14.8），wd() 会算偏，这里按 C3→段尾 4.04 秒的字位手算
  const L3 = segSec('S05') - C3, NOGPU = C3 + L3 * 0.105 + 0.35, RUN = C3 + L3 * 0.58;
  const strike = p(t, NOGPU, NOGPU + 0.3);
  const grow3 = quintic(t, NOGPU - 0.1, NOGPU + 0.5);
  const PILL_W = textWidth('今天给我 3 分钟', 80) + 148 * 0.9;
  const pillBox: Box = { x: 960 - PILL_W / 2, y: 210 - 74, w: PILL_W, h: 148 };
  const shrink = quintic(t, 0, 0.55);
  const winB = moveBox(WIN4, pillBox, shrink);
  const k = winB.w / 1920;
  return <Frame brand={shrink > 0.6}>
    {shrink < 1 && <>
      <Seg src="media/results.mp4" at={0} until={0.56} from={12.6} freeze box={winB} radius={mix(24, 74, shrink)} view={{ fx: 650, fy: 360, s: 1.5 * k }} />
      <div style={{ ...abs(winB), borderRadius: mix(24, 74, shrink), background: S.dark, opacity: clamp(shrink * 1.6), zIndex: 3 }} />
    </>}
    {shrink >= 1 && <div style={{ ...abs(pillBox), borderRadius: 74, background: S.dark, boxShadow: S.capsuleShadow, ...center, zIndex: 50 }}>
      <span style={{ ...textBase(80, 400, S.display), color: '#fff', lineHeight: 1, opacity: p(t, 0.55, 0.8) }}>今天给我 <span style={{ color: S.accentDark }}>3 分钟</span></span>
    </div>}
    {QUESTIONS.map((qq, i) => {
      const at = AT[i];
      if (t < at) return null;
      const e = settle(t, at, 0.5);
      const lit = p(t, LIT[i], LIT[i] + 0.3) * (i < 2 ? 1 - p(t, LIT[i + 1], LIT[i + 1] + 0.3) : 1);
      const b0 = CARD3(i);
      const b = { ...b0, x: x0 + i * 550 };
      const dark = lit > 0.5;
      const g = i === 2 ? grow3 : 0;
      const c = dark ? '#fff' : S.ink;
      return <div key={i} style={{ ...abs(b), borderRadius: 36, background: dark ? S.dark : '#fff', boxShadow: dark ? S.capsuleShadow : S.shadow, zIndex: 20,
        opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 80 - 16 * lit}px) scale(${1 + 0.1 * g})`, transformOrigin: '50% 50%' }}>
        {i === 2 && strike > 0 && <div style={{ position: 'absolute', left: 120, top: 128, width: 170 * strike, height: 10, borderRadius: 5, background: S.accentDark, transform: 'rotate(-14deg)', transformOrigin: '0 50%', zIndex: 3 }} />}
        {i === 2 && t >= RUN && (() => { const sl = slam(t, RUN, 0.26, 1.6); return <div style={{ position: 'absolute', right: -30, top: -34, height: 70, padding: '0 26px', borderRadius: 35, background: '#fff',
          boxShadow: S.capsuleShadow, ...center, transform: `rotate(6deg) scale(${sl.s})`, opacity: sl.o, zIndex: 4 }}><span style={{ ...textBase(36, 900), color: S.ink }}>租一台 <span style={{ color: S.accent }}>就能跑</span></span></div>; })()}
        <div style={{ position: 'absolute', left: 30, top: 28, width: 64, height: 64, borderRadius: 32, background: dark ? '#fff' : S.dark, ...center }}>
          <span style={{ ...textBase(34, 900), color: dark ? S.ink : '#fff' }}>{i + 1}</span>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 70, height: 130, ...center }}>{qq.icon(c)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', ...textBase(54, 900), color: c }}>{qq.t}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 308, textAlign: 'center', ...textBase(36, 600), color: dark ? '#c9c9cf' : S.muted }}>{qq.s}</div>
      </div>;
    })}
    <Sfx name="woosh" at={0.02} volume={0.4} />
    <Sfx name="pop" at={0.55} volume={0.45} />
    {LIT.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.4} />)}
    <Sfx name="slide" at={NOGPU} volume={0.3} />
    <Sfx name="pop" at={RUN} volume={0.45} />
  </Frame>;
};
