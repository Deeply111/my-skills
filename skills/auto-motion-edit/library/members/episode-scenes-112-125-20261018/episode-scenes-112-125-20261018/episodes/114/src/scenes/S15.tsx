// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S15（v2）：先做一件一劳永逸的事——装好 GitHub CLI 并授权。
// 首帧 = S14 末帧：居中黑色长胶囊（1200×140，中心 960,470，锐字真言 72 白字）“不是下错了，而是要先跑起来”，背后白蒙版。
// 胶囊原位改写 → 翻成“GitHub CLI”上移，两步小卡 → 定义行 → 胶囊长出钥匙杆插进 Codex 卡 → Codex 卡长成真实 Codex 窗口
// （提示词“帮我安装 GitHub CLI，然后登录我的 GitHub”+ 回复里的设备码）→ 窗口收到左边，设备码拎起填进授权页、点授权
// → “已授权”胶囊变成钥匙头，一把钥匙解锁 下载/上传/建仓库 → 下载卡接管成 FredTalk 完整素材下载卡 → 铺满成黑幕交给 S16。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, accentOn, clamp, mix, p, q, springAt, textWidth } from '../kit/theme';
import { Brand, Cursor, Frame, Sfx, Surface, between, center, textBase, useT } from '../kit/ui';
import { cue } from '../lib/shell';
import { Check, GitHubMark, Plate, W0, camAt, markV, overshoot } from '../components/v2c-kit';
import { DC_TERM, DeviceCode, dcStatusBox } from '../components/v2c-DeviceCode';

const ID = 'S15';
const c = (n: number) => cue(ID, n);
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixHex = (a: string, b: string, v: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((x, i) => Math.round(mix(x, B[i], clamp(v)))).join(',')})`; };

// ---------- 胶囊（交接对象） ----------
const CAP_FS = 72;
const OLD = '不是下错了，而是要先跑起来';
const NEW_A = '跑起来之前，先做一件';
const NEW_HL = '一劳永逸';
const NEW_B = '的事';
const NEW = NEW_A + NEW_HL + NEW_B;
const W_OLD = 1200, W_NEW = textWidth(NEW, CAP_FS) + 200;
const CLI_FS = 84;
const CLI = 'GitHub CLI';
const W_CLI = textWidth(CLI, CLI_FS) * 1.08 + CLI_FS * 1.1 + 150;

// ---------- 真实 Codex 截图（clone 录屏 0.65s 静帧：提示词 + 回复 + 设备码） ----------
const IMG = 'media/v2c-codex-cli-reply.png';
const IW = 2560, IH = 1440;
const CODE = '5367-B8AF';
const CODE_SRC = { x: 1034, y: 960, w: 146, h: 36 };
const FULL_ACCESS = { x: 944, y: 1344, w: 164, h: 58 };   // 输入框左下“完全访问”
const CARD = { x: 1420, y: 340, w: 260, h: 260 };          // Codex 图标卡

// ---------- 授权页 ----------
const WEB = { x: 1000, y: 190, w: 830, h: 600 };
const SMALL = { s: 0.47, cx: 520, cy: 480 };

// ---------- 钥匙解锁 ----------
const CORE = { x: 760, y: 470, r: 98 };
const CARD_X = 1010, CARD_W = 800, CH = 200, GAP = 34;
const cardY = (i: number) => 470 - (3 * CH + 2 * GAP) / 2 + i * (CH + GAP);
const ABIL = [{ label: '下载', sub: '把别人的项目拉下来' }, { label: '上传', sub: '把你的项目传上去' }, { label: '建仓库', sub: '新建一个项目文件夹' }];
const KEY_FS = 58;
const KEY_HEAD_W = textWidth(CLI, KEY_FS) * 1.1 + KEY_FS * 1.8;
const KEY_SHAFT = 190;

function KeyBody({ left, cy, headW, headH, shaft, fs, label, tilt = 0, opacity = 1, labelNode }: {
  left: number; cy: number; headW: number; headH: number; shaft: number; fs: number; label: string; tilt?: number; opacity?: number; labelNode?: React.ReactNode;
}) {
  const shaftH = headH * 0.25;
  const len = headW + shaft;
  return <div style={{ position: 'absolute', left, top: cy - headH / 2, width: len, height: headH, opacity, transformOrigin: `${len}px ${headH / 2}px`, transform: `rotate(${tilt}deg)`, zIndex: 20 }}>
    {shaft > 1 && <>
      <div style={{ position: 'absolute', left: headW - 12, top: headH / 2 - shaftH / 2, width: shaft + 12, height: shaftH, borderRadius: shaftH / 2, background: S.dark, boxShadow: S.capsuleShadow }} />
      {[0.63, 0.32].map((f, i) => shaft > 90 && <div key={i} style={{ position: 'absolute', left: headW + shaft * f, top: headH / 2 + shaftH / 2 - 4, width: headH * 0.23, height: headH * (0.35 - i * 0.05) * clamp((shaft - 90) / 80), borderRadius: '0 0 8px 8px', background: S.dark }} />)}
    </>}
    <div style={{ position: 'absolute', left: 0, top: 0, width: headW, height: headH, borderRadius: headH / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center, gap: fs * 0.3 }}>
      {labelNode ?? <span style={{ ...textBase(fs, 400, S.display), color: '#fff' }}>{label}</span>}
    </div>
  </div>;
}

function Padlock({ size, open, color }: { size: number; open: number; color: string }) {
  return <svg width={size} height={size} viewBox="0 0 48 48">
    <g style={{ transform: `translate(${open * 3}px, ${-open * 7}px) rotate(${-open * 38}deg)`, transformOrigin: '34px 22px' }}>
      <path d="M14 22 V15 a10 10 0 0 1 20 0 V22" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" />
    </g>
    <rect x="7" y="21" width="34" height="23" rx="6" fill={color} />
  </svg>;
}

export const S15: React.FC = () => {
  const t = useT();

  // ================= A. 胶囊改写 → GitHub CLI → 钥匙 =================
  const strike = p(t, 0.3, 0.62);
  const collapse = q(t, 0.66, 0.92);
  const typeA = 0.92, typeB = typeA + Array.from(NEW).length * 0.08;
  const nShown = Math.floor(clamp((t - typeA) / (typeB - typeA)) * Array.from(NEW).length);
  const wRe = mix(W_OLD, W_NEW, overshoot(t, 0.66, 0.5, 0.3, 0.035));

  const flipAt = c(2);                                   // 4.39 装好 GitHub CLI
  const flip = q(t, flipAt, flipAt + 0.46);
  const up = p(t, flipAt, flipAt + 0.6);
  const capW = mix(wRe, W_CLI, p(t, flipAt + 0.2, flipAt + 0.7)) * (1 + 0.04 * (p(t, flipAt + 0.15, flipAt + 0.45) - q(t, flipAt + 0.45, flipAt + 0.75)));
  const capH = mix(140, 160, up);
  let capCx = 960, capCy = mix(470, 330, up);

  // 钥匙阶段
  const keyAt = c(4);                                    // 8.88 交给 AI 一把钥匙
  const kForm = p(t, keyAt, keyAt + 0.6);
  const shaftLen = 260 * kForm;
  const insertAt = keyAt + 1.25;
  const ins = q(t, insertAt, insertAt + 0.5);
  const turn = q(t, insertAt + 0.55, insertAt + 0.8);
  const keyLen = W_CLI + 260;
  const tipFinal = CARD.x + 40;
  const leftStart = 960 - W_CLI / 2;                      // 胶囊原位（左沿）
  const leftParked = tipFinal - 220 - keyLen;            // 钥匙先停在卡左边
  const leftIn = tipFinal - keyLen;
  const keyLeft = mix(mix(leftStart, leftParked, kForm), leftIn, ins);
  if (t >= keyAt) { capCy = mix(330, 470, kForm); }
  const cardPop = springAt(t, keyAt + 0.4, 0.6);
  const cardIn = clamp((t - keyAt - 0.4) / 0.15);
  const granted = p(t, insertAt + 0.8, insertAt + 1.1);

  // 两步小卡 / 定义行
  const chip1 = p(t, flipAt + 0.3, flipAt + 0.75), chip2 = p(t, flipAt + 1.35, flipAt + 1.8);
  const defAt = c(3);                                    // 6.75 官方命令行工具
  const chipOut = q(t, defAt, defAt + 0.35);
  const defIn = p(t, defAt + 0.1, defAt + 0.6);
  const defOut = q(t, keyAt, keyAt + 0.35);

  // ================= B. Codex 卡长成真实窗口 =================
  const exAt = c(5);                                     // 11.76 跟 Codex 说
  const ex = q(t, exAt, exAt + 0.55);
  const WIN_B = { x: 100, y: 60, w: 1720, h: 810 };      // 左右留 100、底边 870，避开字幕区
  const winClip = between(CARD, WIN_B, ex);
  const camB = camAt(t, { x: 0.5, y: 0.5, z: 1 }, [
    { t: exAt + 0.62, x: 0.611, y: 0.21, z: 1.6 },
  ]);
  // Codex 窗口收进 T09j 的终端窗口位置，变成深色终端（同一个对象），右侧授权页进来
  const shrinkAt = c(8) - 0.1;                           // 16.13 它会给你一串验证码
  const sh = q(t, shrinkAt, shrinkAt + 0.5);
  const plateRecede = q(t, c(11) - 0.05, c(11) + 0.4);   // 20.6 授权完成后退后

  // ================= C. 设备码（T09j 原布局与外观） =================
  const dc0 = shrinkAt + 0.3;                            // T09j 组件时间零点
  const liftAt = c(9);                                   // 17.95 浏览器里填进去
  const STEP = 0.1;
  const fillAt = liftAt + 0.8;
  const fillEnd = fillAt + 8 * STEP;
  const pressAt = c(10) + 0.5;                           // 19.7 点授权
  const authAt = pressAt + 0.35;
  const SB = dcStatusBox();
  const ST_FS = SB.statusSize;

  // ================= D. 已授权 → 钥匙头，一把钥匙解锁三件事 =================
  const kuAt = c(11);                                    // 20.64
  const morph = q(t, kuAt, kuAt + 0.62);
  const btnFinal = { x: SB.x, y: SB.y, w: SB.w, h: SB.h };
  const keyLeftU = CORE.x - (KEY_HEAD_W + KEY_SHAFT) + 8;
  const headU = { x: keyLeftU, y: CORE.y - 60, w: KEY_HEAD_W, h: 120 };
  const pillBox = between(btnFinal, headU, morph);
  const shaftU = KEY_SHAFT * p(t, kuAt + 0.35, kuAt + 0.8);
  const coreIn = p(t, kuAt + 0.25, kuAt + 0.7);
  const turnAt = kuAt + 0.95;
  const kTurn = q(t, turnAt, turnAt + 0.45);
  const unlockAt = [22.1, 22.52, 22.95].map((x) => Math.max(x, turnAt + 0.5));
  const cardsIn = (i: number) => p(t, kuAt + 0.3 + i * 0.08, kuAt + 0.8 + i * 0.08);
  const codexAt = c(12);                                 // 23.72 Codex 都能直接帮你做
  const codexIn = springAt(t, codexAt, 0.6);
  const upAt = c(13);                                    // 25.36 上传时也会用到
  const upFocus = q(t, upAt, upAt + 0.4);
  const dlAt = c(14);                                    // 27.75 完整素材就是用它下载的
  const dl = q(t, dlAt, dlAt + 0.6);
  const restOut = q(t, dlAt, dlAt + 0.45);
  const DL = { x: 310, y: 225, w: 1300, h: 490 };
  const barA = dlAt + 0.7, barB = barA + 1.15;
  const bar = q(t, barA, barB);
  const doneAt = barB + 0.08;
  const done = p(t, doneAt, doneAt + 0.4);
  const blackAt = c(14) + 2.3;                           // 30.05 铺满成黑幕
  const black = q(t, blackAt, blackAt + 0.5);
  const dlBox = between(between({ x: CARD_X, y: cardY(0), w: CARD_W, h: CH }, DL, dl), { x: -20, y: -20, w: 1960, h: 1120 }, black);
  const dlContent = clamp((dl - 0.5) * 2) * (1 - clamp(black * 3));

  // 角标：解释动画时有，Codex 真实窗口全屏时无
  const showBrand = t < exAt + 0.3 || t >= shrinkAt + 0.3;

  const phaseA = t < exAt + 0.6;
  const phaseB = t >= exAt && t < kuAt + 0.7;
  const phaseD = t >= kuAt;

  return <Frame brand={false}>
    {/* ---------- A ---------- */}
    {phaseA && <>
      {/* 两步小卡 */}
      {t >= flipAt && chipOut < 1 && [{ n: '1', s: '装好', v: chip1, x: 960 - 470 }, { n: '2', s: '授权登录', v: chip2, x: 960 + 30 }].map((ch, i) => {
        const w = 440, h = 150;
        return <Surface key={i} box={{ x: ch.x, y: 470 + (1 - ch.v) * -60, w, h }} style={{ opacity: ch.v * (1 - chipOut), transform: `scale(${mix(0.9, 1, ch.v) * mix(1, 0.94, chipOut)})`, filter: `blur(${chipOut * 12}px)` }}>
          <div style={{ position: 'absolute', inset: 0, ...center, gap: 30 }}>
            <div style={{ width: 84, height: 84, borderRadius: 42, background: S.dark, ...center }}><span style={{ ...textBase(50, 900), color: '#fff' }}>{ch.n}</span></div>
            <span style={{ ...textBase(70, 900), color: S.ink }}>{ch.s}</span>
          </div>
        </Surface>;
      })}
      {/* 定义行：$ gh = GitHub 官方的命令行工具 */}
      {t >= defAt && defOut < 1 && (() => {
        const txt = 'GitHub 官方的命令行工具';
        const fs = 78;
        const tw = textWidth(txt, fs) * 1.04;
        const chipW = 230;
        const total = chipW + 50 + tw;
        const x0 = 960 - total / 2;
        return <div style={{ position: 'absolute', inset: 0, opacity: 1 - defOut, filter: `blur(${defOut * 14}px)`, transform: `scale(${mix(1, 0.94, defOut)})`, transformOrigin: '960px 540px' }}>
          <div style={{ position: 'absolute', left: x0, top: 500, width: total + 40, height: 150, clipPath: `inset(-40px ${100 * (1 - defIn)}% -40px -40px)` }}>
            <div style={{ position: 'absolute', left: 0, top: 10, width: chipW, height: 130, borderRadius: 30, background: S.windowBody, boxShadow: S.windowShadow, ...center }}>
              <span style={{ ...textBase(64, 600, S.mono), color: '#fff', whiteSpace: 'pre' }}><span style={{ color: S.accentDark }}>$ </span>gh</span>
            </div>
            <div style={{ position: 'absolute', left: chipW + 50, top: 75 - fs * 0.6, ...textBase(fs, 900), color: S.ink }}>
              GitHub <span style={{ color: accentOn(false) }}>官方</span>的命令行工具
            </div>
          </div>
        </div>;
      })()}

      {/* Codex 图标卡 */}
      {t >= keyAt + 0.4 && <div style={{
        position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 60, background: '#fff', boxShadow: S.shadow,
        opacity: cardIn * (t < exAt ? 1 : 0), transform: `scale(${mix(0.6, 1, cardPop) * (1 + 0.06 * Math.sin(Math.PI * clamp((t - insertAt - 0.75) / 0.35)))})`, zIndex: 30, ...center,
      }}>
        <Img src={staticFile('media/x8-codex.png')} style={{ width: 190, height: 190, objectFit: 'contain' }} />
        {granted > 0 && <div style={{ position: 'absolute', right: -22, bottom: -22, width: 84, height: 84, borderRadius: 42, background: S.dark, boxShadow: S.capsuleShadow, ...center, transform: `scale(${mix(0.4, 1, springAt(t, insertAt + 0.8, 0.5))})`, opacity: clamp(granted * 4) }}>
          <Check size={52} color={S.accentDark} draw={granted} />
        </div>}
      </div>}

      {/* 胶囊 / 钥匙 */}
      {t < exAt + 0.25 && (() => {
        const hideK = q(t, exAt - 0.15, exAt + 0.2);
        if (t < keyAt) {
          // 胶囊：改写 → 翻转成 GitHub CLI
          const w = t < flipAt ? wRe : capW;
          const h = capH;
          const oldShow = t < 0.95;
          const roleStyle = (dy: number, rot: number, o: number): React.CSSProperties => ({
            position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, ...center, opacity: o,
            transform: `translateY(${dy}px) scaleY(${1 - Math.abs(rot) / 200})`,
          });
          return <div style={{ position: 'absolute', left: capCx - w / 2, top: capCy - h / 2, width: w, height: h, borderRadius: h / 2, background: S.dark, boxShadow: S.capsuleShadow, overflow: 'hidden', zIndex: 20 }}>
            {flip < 1 && <div style={roleStyle(-flip * h * 0.8, flip * 62, 1 - clamp((flip - 0.5) / 0.4))}>
              <span style={{ ...textBase(CAP_FS, 400, S.display), color: '#fff', display: 'flex', alignItems: 'center', whiteSpace: 'pre' }}>
                {oldShow && <span style={{ position: 'relative', display: 'inline-block', width: textWidth(OLD, CAP_FS) * (1 - collapse), overflow: 'hidden', color: strike > 0.5 ? '#8d8d93' : '#fff' }}>
                  <span>{OLD}</span>
                  <span style={{ position: 'absolute', left: 0, top: '52%', height: 7, width: textWidth(OLD, CAP_FS) * strike, background: '#fff', borderRadius: 4 }} />
                </span>}
                {t >= typeA && Array.from(NEW).map((ch, i) => {
                  const hl = i >= NEW_A.length && i < NEW_A.length + NEW_HL.length;
                  return <span key={i} style={{ color: i >= nShown ? 'transparent' : hl ? S.accentDark : '#fff' }}>{ch}</span>;
                })}
              </span>
            </div>}
            {flip > 0 && <div style={roleStyle((1 - flip) * h * 0.8, -(1 - flip) * 62, clamp(flip / 0.45))}>
              <GitHubMark size={CLI_FS * 0.95} color="#fff" style={{ marginRight: CLI_FS * 0.32 }} />
              <span style={{ ...textBase(CLI_FS, 400, S.display), color: '#fff' }}>{CLI}</span>
            </div>}
          </div>;
        }
        return <KeyBody left={keyLeft} cy={capCy} headW={W_CLI} headH={160} shaft={shaftLen} fs={CLI_FS} label={CLI} tilt={-8 * turn} opacity={1 - hideK}
          labelNode={<><GitHubMark size={CLI_FS * 0.95} color="#fff" style={{ marginRight: CLI_FS * 0.02 }} /><span style={{ ...textBase(CLI_FS, 400, S.display), color: '#fff' }}>{CLI}</span></>} />;
      })()}
    </>}

    {/* ---------- B/C：真实 Codex 窗口 → 收成终端；T09j 设备码授权 ---------- */}
    {phaseB && <>
      {t < dc0 + 0.25 && <Plate src={IMG} srcW={IW} srcH={IH} cam={camB} clip={t < shrinkAt ? winClip : between(WIN_B, DC_TERM, sh)} clipRadius={t < shrinkAt ? mix(60, 24, ex) : mix(24, 36, sh)} maskBoxes={[FULL_ACCESS]}
        tint={{ color: S.windowBody, a: sh }}
        marks={[
          { x: 1676, y: 60, w: 590, h: 80, v: markV(t, c(6) + 0.1, c(7) - 0.05) },
          { x: 862, y: 316, w: 1030, h: 232, v: markV(t, c(7) + 0.1, shrinkAt) },
        ]}>
        {ex < 1 && <div style={{ position: 'absolute', left: winClip.x, top: winClip.y, width: winClip.w, height: winClip.h, ...center, opacity: 1 - clamp(ex * 2.2), background: '#fff', borderRadius: 60 }}>
          <Img src={staticFile('media/x8-codex.png')} style={{ width: 190, height: 190, objectFit: 'contain' }} />
        </div>}
      </Plate>}
      {t >= dc0 && <DeviceCode t={t - dc0} termIn speed={0.5} step={STEP} webFrom={0} cues={[liftAt - dc0, pressAt - dc0]}
        code={CODE} status="已授权" button="Authorize" hideButton={t >= kuAt} recede={plateRecede} />}
    </>}

    {/* ---------- D：一把钥匙解锁 ---------- */}
    {phaseD && <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - restOut, filter: restOut > 0 ? `blur(${restOut * 14}px)` : undefined, transform: `scale(${mix(1, 0.94, restOut)})`, transformOrigin: '960px 540px' }}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {ABIL.map((_, i) => {
            const d = p(t, unlockAt[i] - 0.35, unlockAt[i] + 0.02);
            const u = q(t, unlockAt[i], unlockAt[i] + 0.4);
            const y = cardY(i) + CH / 2;
            return <path key={i} d={`M ${CORE.x + CORE.r - 4} ${CORE.y} H ${CORE.x + CORE.r + 70} V ${y} H ${CARD_X - 6}`} pathLength={1} fill="none"
              stroke={mixHex('#a3a3ab', '#19191c', u)} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - d} opacity={d > 0 ? 1 : 0} />;
          })}
        </svg>
        {/* 锁芯 → Codex */}
        <div style={{ position: 'absolute', left: CORE.x - CORE.r, top: CORE.y - CORE.r, width: CORE.r * 2, height: CORE.r * 2, borderRadius: CORE.r, background: '#fff', boxShadow: S.shadow, opacity: coreIn, transform: `scale(${mix(0.7, 1, coreIn) * (1 + 0.08 * Math.sin(Math.PI * clamp((t - codexAt) / 0.4)))})` }}>
          <div style={{ position: 'absolute', inset: 14, borderRadius: CORE.r, background: '#f2f2f5', transform: `rotate(${kTurn * 90}deg)`, opacity: 1 - clamp(codexIn * 2) }}>
            <div style={{ position: 'absolute', left: '50%', top: 8, width: 12, height: 34, marginLeft: -6, borderRadius: 6, background: S.dark }} />
          </div>
          {codexIn <= 0 && <div style={{ position: 'absolute', left: CORE.r - 24, top: CORE.r - 24, width: 48, height: 48, borderRadius: 24, background: S.dark }} />}
          {t >= codexAt && <Img src={staticFile('media/x8-codex.png')} style={{ position: 'absolute', left: CORE.r - 66, top: CORE.r - 66, width: 132, height: 132, transform: `scale(${mix(0.3, 1, codexIn)})`, opacity: clamp((t - codexAt) * 8) }} />}
        </div>
        {t >= codexAt && (() => {
          const v = p(t, codexAt + 0.15, codexAt + 0.6);
          const txt = 'Codex 直接帮你做';
          const fs = 44, w = textWidth(txt, fs) + 80;
          return <div style={{ position: 'absolute', left: CORE.x - w / 2, top: CORE.y + CORE.r + 40, width: w, height: 84, borderRadius: 42, background: S.dark, boxShadow: S.capsuleShadow, ...center, opacity: v, transform: `translateY(${(1 - v) * -24}px)`, clipPath: `inset(0 ${50 * (1 - v)}% 0 ${50 * (1 - v)}% round 42px)` }}>
            <span style={{ ...textBase(fs, 900), color: '#fff' }}>Codex <span style={{ color: S.accentDark }}>直接</span>帮你做</span>
          </div>;
        })()}
        {/* 能力卡 */}
        {ABIL.map((it, i) => {
          if (i === 0) return null;
          const u = q(t, unlockAt[i], unlockAt[i] + 0.4);
          const uT = clamp((u - 0.25) * 2.4);
          const open = springAt(t, unlockAt[i] + 0.05, 0.55);
          const ci = cardsIn(i);
          const sc = 1 + 0.035 * Math.sin(Math.PI * clamp(t >= unlockAt[i] ? (t - unlockAt[i]) / 0.5 : 0));
          const focus = i === 1 ? 1 + 0.05 * upFocus : 1;
          const dim = i === 1 ? 1 : 1 - 0.55 * upFocus;
          const tag = i === 1 ? p(t, upAt + 0.15, upAt + 0.55) : 0;
          return <div key={i} style={{
            position: 'absolute', left: CARD_X, top: cardY(i) + (1 - ci) * 40, width: CARD_W, height: CH, borderRadius: S.radius,
            background: mixHex('#ececef', '#19191c', u), boxShadow: u > 0.5 ? S.capsuleShadow : '0 8px 14px 0 rgba(0,0,0,0.07)', opacity: ci * dim, transform: `scale(${sc * focus})`,
          }}>
            <div style={{ position: 'absolute', left: 44, top: CH / 2 - 36 }}><Padlock size={72} open={open} color={mixHex('#a3a3ab', '#D6BEFF', uT)} /></div>
            <div style={{ position: 'absolute', left: 156, top: CH / 2 - 74, ...textBase(78, 900), color: mixHex('#a3a3ab', '#ffffff', uT) }}>{it.label}</div>
            <div style={{ position: 'absolute', left: 156, top: CH / 2 + 22, ...textBase(36, 500), color: mixHex('#a3a3ab', '#c9c9cf', uT) }}>{it.sub}</div>
            {tag > 0 && <div style={{ position: 'absolute', right: 30, top: -36, height: 72, padding: '0 32px', borderRadius: 36, background: '#fff', boxShadow: S.shadow, ...center, opacity: tag, transform: `translateY(${(1 - tag) * 16}px)` }}>
              <span style={{ ...textBase(38, 900), color: S.ink }}>讲上传时还会用到</span>
            </div>}
          </div>;
        })}
        {/* 钥匙：已授权胶囊变钥匙头 */}
        {(() => {
          const lab = clamp((morph - 0.35) / 0.4);
          return <KeyBody left={pillBox.x} cy={pillBox.y + pillBox.h / 2} headW={pillBox.w} headH={pillBox.h} shaft={shaftU} fs={KEY_FS} label="" tilt={-7 * kTurn}
            labelNode={<div style={{ position: 'relative', width: '100%', height: '100%' }}>
              <div style={{ position: 'absolute', inset: 0, ...center, gap: 14, opacity: 1 - clamp(morph * 2.5) }}>
                <Check size={ST_FS * 0.95} color={S.accentDark} />
                <span style={{ ...textBase(ST_FS, 900), color: S.accentDark }}>已授权</span>
              </div>
              <div style={{ position: 'absolute', inset: 0, ...center, opacity: lab }}><span style={{ ...textBase(KEY_FS, 400, S.display), color: '#fff' }}>{CLI}</span></div>
            </div>} />;
        })()}
      </div>

      {/* 下载卡接管 → 铺满黑幕 */}
      {(() => {
        const u = q(t, unlockAt[0], unlockAt[0] + 0.4);
        const it = ABIL[0];
        const ci = cardsIn(0);
        const dim = 1 - 0.55 * upFocus * (1 - dl);
        const r = mix(S.radius, 40, dl) * (1 - black);
        const pad = 70;
        return <div style={{
          position: 'absolute', left: dlBox.x, top: dlBox.y + (1 - ci) * 40, width: dlBox.w, height: dlBox.h, borderRadius: r, overflow: 'hidden',
          background: mixHex('#ececef', '#19191c', u), boxShadow: u > 0.5 ? S.capsuleShadow : '0 8px 14px 0 rgba(0,0,0,0.07)', opacity: ci * dim, zIndex: 50,
        }}>
          {dl < 0.5 && <div style={{ opacity: 1 - dl * 2 }}>
            <div style={{ position: 'absolute', left: 44, top: CH / 2 - 36 }}><Padlock size={72} open={springAt(t, unlockAt[0] + 0.05, 0.55)} color={mixHex('#a3a3ab', '#D6BEFF', clamp((u - 0.25) * 2.4))} /></div>
            <div style={{ position: 'absolute', left: 156, top: CH / 2 - 74, ...textBase(78, 900), color: mixHex('#a3a3ab', '#ffffff', clamp((u - 0.25) * 2.4)) }}>{it.label}</div>
            <div style={{ position: 'absolute', left: 156, top: CH / 2 + 22, ...textBase(36, 500), color: mixHex('#a3a3ab', '#c9c9cf', clamp((u - 0.25) * 2.4)) }}>{it.sub}</div>
          </div>}
          {dlContent > 0 && <div style={{ position: 'absolute', left: (dlBox.w - DL.w) / 2, top: (dlBox.h - DL.h) / 2, width: DL.w, height: DL.h, opacity: dlContent }}>
            <div style={{ position: 'absolute', left: pad, top: 70, display: 'flex', alignItems: 'center', gap: 30 }}>
              <GitHubMark size={84} color="#fff" />
              <span style={{ ...textBase(64, 900), color: '#fff' }}><span style={{ color: '#a3a3ab' }}>njrhts2kvv-star / </span>FredTalk</span>
            </div>
            <div style={{ position: 'absolute', left: pad, top: 190, ...textBase(44, 500), color: '#c9c9cf' }}>完整素材 · Release FredTalk 1.5</div>
            <div style={{ position: 'absolute', left: pad, top: 290, width: DL.w - pad * 2 - 170, height: 22, borderRadius: 11, background: '#3a3a40', overflow: 'hidden' }}>
              <div style={{ width: `${bar * 100}%`, height: '100%', background: '#fff', borderRadius: 11 }} />
            </div>
            <div style={{ position: 'absolute', right: pad, top: 276, ...textBase(46, 600, S.mono), color: '#fff' }}>{String(Math.round(bar * 100)).padStart(3, ' ')}%</div>
            <div style={{ position: 'absolute', left: pad, top: 360, display: 'flex', alignItems: 'center', gap: 18, opacity: done, transform: `translateY(${(1 - done) * 16}px)` }}>
              <Check size={60} color={S.accentDark} draw={done} />
              <span style={{ ...textBase(56, 900), color: '#fff' }}>用 GitHub CLI 下载完成</span>
            </div>
          </div>}
        </div>;
      })()}
    </>}

    {showBrand && <div style={{ position: 'absolute', inset: 0, zIndex: 950, opacity: 1 - q(t, blackAt, blackAt + 0.2) }}><Brand /></div>}
    {black >= 0.86 && <Brand dark />}

    {/* ---------- 音效 ---------- */}
    <Sfx name="slide" at={0.3} volume={0.4} />
    <Sfx name="typing" at={typeA} duration={Math.round((typeB - typeA) * 60) + 6} volume={0.35} />
    <Sfx name="woosh" at={flipAt} volume={0.45} />
    <Sfx name="pop" at={flipAt + 0.3} volume={0.45} />
    <Sfx name="pop" at={flipAt + 1.35} volume={0.45} />
    <Sfx name="slide" at={defAt + 0.1} volume={0.4} />
    <Sfx name="woosh" at={keyAt} volume={0.45} />
    <Sfx name="pop" at={keyAt + 0.4} volume={0.45} />
    <Sfx name="click" at={insertAt + 0.55} volume={0.5} />
    <Sfx name="ding" at={insertAt + 0.8} volume={0.4} />
    <Sfx name="woosh" at={exAt} volume={0.45} />
    <Sfx name="slide" at={shrinkAt} volume={0.4} />
    <Sfx name="typing" at={dc0 + 0.18} duration={28} volume={0.35} />
    <Sfx name="woosh" at={liftAt} volume={0.45} />
    <Sfx name="typing" at={fillAt} duration={Math.round(8 * STEP * 60) + 8} volume={0.4} />
    <Sfx name="click" at={pressAt} volume={0.5} />
    <Sfx name="ding" at={authAt + 0.2} volume={0.4} />
    <Sfx name="woosh" at={kuAt} volume={0.45} />
    <Sfx name="click" at={turnAt} volume={0.45} />
    <Sfx name="pop" at={unlockAt[0]} volume={0.45} />
    <Sfx name="pop" at={unlockAt[1]} volume={0.45} />
    <Sfx name="ding" at={unlockAt[2]} volume={0.4} />
    <Sfx name="pop" at={codexAt} volume={0.45} />
    <Sfx name="pop" at={upAt + 0.15} volume={0.45} />
    <Sfx name="woosh" at={dlAt} volume={0.45} />
    <Sfx name="notify" at={doneAt} volume={0.4} />
    <Sfx name="woosh" at={blackAt} volume={0.45} />
  </Frame>;
};
