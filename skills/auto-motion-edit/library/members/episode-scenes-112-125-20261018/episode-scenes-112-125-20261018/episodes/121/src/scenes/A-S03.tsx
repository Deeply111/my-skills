// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S03 机器人② Physical Intelligence + NVIDIA（28.4s）
// 动作来源：c0–2 = 序号圆 + T01f 黑胶囊中心擦开（BlackPill）+ 白胶囊；c3–4 = 三步流程链（全片唯一；T20j 步骤点亮 + 文件卡沿连线飞进云卡 + T09d2 进度条跑满 +
// INT03 光标点击 ClickRing）；c5–8 = 四宫格逐格点亮（当前格放大抬起、其余压暗，INT02 Spotlight 压暗 0.6 的逐格版）+ 黑胶囊压上；
// c9–10 = 黑胶囊换字；c11–13 = 胶囊撑开成 108 大播放窗（对象连续）+ 胶囊按词弹出 + 镜头推近（CAM 0.6s quintic）。
// 交接：首 = 白底 + 章节头 1；末 0.4s 内容沉出，只剩白底 + 章节头 1（+ 浅色角标）。
import React from 'react';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, ClickRing, Cursor, Frame, Sfx, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { BlackPill, Label, pillWidth, sinkStyle, viewAt } from '../components/ep';
import { SourceTag } from '../components/g4';
import { HeaderStay, WIN, moveBox, sinkK, wd } from '../components/chap';
import { Seg, srcOn } from './A-common';

// 流程链三张卡
const FW = 380, FH = 330, FGAP = 150;
const FCARD = (i: number): Box => ({ x: 960 - (3 * FW + 2 * FGAP) / 2 + i * (FW + FGAP), y: 405, w: FW, h: FH });
// 四宫格
const GW = 640, GH = 360, GG = 24;
const GRID = (i: number): Box => ({ x: 960 - GW - GG / 2 + (i % 2) * (GW + GG), y: 156 + Math.floor(i / 2) * (GH + GG), w: GW, h: GH });
const PI = [
  { src: 'media/clips/pi-loader.mp4', from: 20, tag: '装载机' },
  { src: 'media/clips/pi-almond.mp4', from: 18, tag: '双臂' },
  { src: 'media/clips/pi-chef.mp4', from: 1.5, tag: '后厨' },
  { src: 'media/clips/pi-weave.mp4', from: 44, tag: '叠衣' },
];
// NVIDIA 仓库录屏：视口在源像素 x 145–1770、y 80–925
const NV0 = { fx: 957, fy: 502, s: 0.95 };

function DocIcon({ w = 110 }: { w?: number }) {
  const h = w * 1.3, f = w * 0.3;
  return <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
    <path d={`M0 14 Q0 0 14 0 L${w - f} 0 L${w} ${f} L${w} ${h - 14} Q${w} ${h} ${w - 14} ${h} L14 ${h} Q0 ${h} 0 ${h - 14} Z`} fill="#eeeef2" />
    <path d={`M${w - f} 0 L${w - f} ${f} L${w} ${f} Z`} fill="#d4d4dc" />
    {[0.38, 0.52, 0.66, 0.8].map((y, i) => <rect key={i} x={w * 0.16} y={h * y} width={w * (i === 3 ? 0.4 : 0.68)} height={7} rx={3.5} fill="#b9b9c3" />)}
  </svg>;
}
function CloudIcon({ w = 190 }: { w?: number }) {
  return <svg width={w} height={w * 0.62} viewBox="0 0 100 62">
    <path d="M24 60 Q4 60 4 44 Q4 29 20 27 Q22 8 42 8 Q56 8 62 20 Q68 15 76 17 Q88 20 88 33 Q98 36 98 47 Q98 60 84 60 Z" fill={S.dark} />
  </svg>;
}

export const S03: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S03', n);
  const END = segSec('S03');
  const C1 = c(1), C2 = c(2), C3 = c(3), C4 = c(4), C5 = c(5), C6 = c(6), C7 = c(7), C8 = c(8), C9 = c(9), C10 = c(10), C11 = c(11), C12 = c(12), C13 = c(13);

  // ---- c0–2 标题 ----
  const CIR = 150, PS = 84, pw = pillWidth('Physical Intelligence', PS, 'body');
  const rowW = CIR + 30 + pw;
  const rowK = quintic(t, C1 - 0.05, C1 + 0.4);
  const cirX = mix(960, 960 - rowW / 2 + CIR / 2, rowK);
  const pillX = 960 - rowW / 2 + CIR + 30 + pw / 2;
  const API = wd('S03', 2, 'API');
  const shrink = quintic(t, C3 - 0.05, C3 + 0.5);
  const titleOut = quintic(t, C5 - 0.08, C5 + 0.35);

  // ---- c3–4 流程链 ----
  const UP = wd('S03', 3, '传上去'), TRAIN = wd('S03', 4, '云上'), TRAINED = wd('S03', 4, '训练') + 0.7, CALL = wd('S03', 4, '直接调用');
  const PRESS = CALL + 0.25;
  const act = [C3, C4, CALL - 0.35];
  const fly = quintic(t, UP - 0.1, UP + 0.6);
  const prog = p(t, TRAIN, TRAINED);
  const flowOut = quintic(t, C5 - 0.08, C5 + 0.35);

  // ---- c5–8 四宫格 ----
  const F = [C6, wd('S03', 6, '机械臂'), C7, wd('S03', 7, '叠衣服')];
  const FE = C8 - 0.1;
  const dimOn = q(t, F[0], F[0] + 0.3) * (1 - q(t, FE, FE + 0.3));
  const lk = (i: number) => q(t, F[i], F[i] + 0.35) * (1 - q(t, i < 3 ? F[i + 1] : FE, (i < 3 ? F[i + 1] : FE) + 0.35));
  const gridIn = C5 + 0.1;
  const gridOut = quintic(t, C9 - 0.08, C9 + 0.35);
  const SAME = wd('S03', 8, '同一套');

  // ---- c9–13 ----
  const P2 = C10, WIN_AT = C11 - 0.1;
  const p2w = pillWidth('练习场也让 AI 搭', 96);
  const grow = quintic(t, WIN_AT, WIN_AT + 0.6);
  const winBox = moveBox({ x: 960 - p2w / 2, y: 470 - 89, w: p2w, h: 178 }, WIN, grow);
  const coverS = Math.max(winBox.w / 1625, winBox.h / 845);
  const nvView = viewAt(t, { fx: NV0.fx, fy: NV0.fy, s: coverS }, [{ t: C13 - 0.1, to: { fx: 945, fy: 600, s: NV0.s * 1.35 } }]);
  const KW = [wd('S03', 12, '仓库'), wd('S03', 12, '货架'), wd('S03', 12, '传感器')];
  const sinkE = sinkK(t, END);
  const SINK = END - 0.4;

  const gridOn = t >= gridIn - 0.05 && t < C9 + 0.4;
  const winOn = t >= WIN_AT;

  return <Frame brand={false}>
    <HeaderStay t={t} ch={1} />

    {/* c0–c4：标题 + 流程链 */}
    {t < C5 + 0.4 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(titleOut), zIndex: 10 }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 420px', transform: `translateY(${-205 * shrink}px) scale(${mix(1, 0.56, shrink)})` }}>
        {(() => {
          const e = settle(t, 0.02, 0.5);
          return <div style={{ position: 'absolute', left: cirX - CIR / 2, top: 420 - CIR / 2, width: CIR, height: CIR, borderRadius: CIR / 2, background: S.dark, boxShadow: S.capsuleShadow, ...center,
            opacity: clamp(e * 3), transform: `scale(${mix(0.5, 1, clamp(e))})`, zIndex: 51 }}>
            <span style={{ ...textBase(96, 900), color: '#fff', lineHeight: 1 }}>3</span>
          </div>;
        })()}
        <BlackPill t={t} cx={pillX} cy={420} text="Physical Intelligence" size={PS} font="body" at={C1} />
        <BlackPill t={t} cx={960} cy={600} text="API 测试版" keyWord="API" size={72} at={API - 0.1} dark={false} style={{ boxShadow: '0 14px 30px rgba(0,0,0,0.18)' }} />
      </div>
    </div>}
    {t >= C3 - 0.05 && t < C5 + 0.4 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(flowOut), zIndex: 11 }}>
      {/* 连线 */}
      {[0, 1].map((i) => {
        const a = FCARD(i), b = FCARD(i + 1), y = a.y + 150;
        const e = p(t, C3 + 0.25 + i * 0.12, C3 + 0.6 + i * 0.12);
        return <div key={i} style={{ position: 'absolute', left: a.x + a.w + 18, top: y - 3, width: (FGAP - 36) * e, height: 6, borderRadius: 3, background: '#cfcfd6' }}>
          {e > 0.95 && <div style={{ position: 'absolute', right: -6, top: -9, width: 0, height: 0, borderTop: '12px solid transparent', borderBottom: '12px solid transparent', borderLeft: '16px solid #cfcfd6' }} />}
        </div>;
      })}
      {['机器人数据', '云上训练', '直接调用'].map((name, i) => {
        const b = FCARD(i);
        const e = settle(t, C3 + i * 0.12, 0.5);
        const on = p(t, act[i], act[i] + 0.3) * (i < 2 ? 1 - p(t, act[i + 1], act[i + 1] + 0.3) * 0.0 : 1);
        const cur = t >= act[i] && (i === 2 || t < act[i + 1]);
        const lift = cur ? p(t, act[i], act[i] + 0.3) : t >= act[i] ? 0 : 0;
        const dim = t < act[i] ? 1 : 0;
        return <div key={i} style={{ ...abs(b), background: '#fff', borderRadius: 30, opacity: clamp(e * 3) * mix(1, 0.5, dim * (t > C3 + 0.3 ? 1 : 0)),
          boxShadow: lift > 0 ? `0 ${16 + 20 * lift}px ${25 + 22 * lift}px rgba(0,0,0,${0.13 + 0.09 * lift})` : S.shadow,
          transform: `translateY(${(1 - clamp(e)) * 60 - 16 * lift}px)`, zIndex: 20 + on }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center' }}><span style={{ ...textBase(50, 900), color: S.ink }}>{name}</span></div>
          {i === 0 && <>
            <div style={{ position: 'absolute', left: FW / 2 - 85, top: 40 }}><DocIcon w={110} /></div>
            {(() => { const u = p(t, UP - 0.35, UP + 0.15); return <div style={{ position: 'absolute', left: FW / 2 + 52, top: 70 - 30 * u, opacity: clamp(u * 3) * (1 - p(t, UP + 0.5, UP + 0.8)) }}>
              <span style={{ ...textBase(80, 900), color: S.accent, lineHeight: 1 }}>↑</span></div>; })()}
          </>}
          {i === 1 && <>
            <div style={{ position: 'absolute', left: FW / 2 - 95, top: 52 }}><CloudIcon w={190} /></div>
            <div style={{ position: 'absolute', left: 60, top: 196, width: FW - 120, height: 16, borderRadius: 8, background: '#ececf0', overflow: 'hidden' }}>
              <div style={{ width: `${prog * 100}%`, height: '100%', borderRadius: 8, background: S.accent }} />
            </div>
          </>}
          {i === 2 && (() => {
            const pressed = t >= PRESS;
            const pk = p(t, PRESS - 0.04, PRESS + 0.08) * (1 - p(t, PRESS + 0.1, PRESS + 0.25));
            return <div style={{ position: 'absolute', left: FW / 2 - 120, top: 84, width: 240, height: 96, borderRadius: 48, background: S.dark, boxShadow: S.capsuleShadow, ...center, gap: 14,
              transform: `scale(${1 - 0.06 * pk})` }}>
              {pressed && <span style={{ ...textBase(40, 900), color: S.accentDark }}>✓</span>}
              <span style={{ ...textBase(40, 900), color: '#fff' }}>{pressed ? '已调用' : '调用'}</span>
            </div>;
          })()}
        </div>;
      })}
      {/* 文件卡沿连线飞进云卡 */}
      {fly > 0 && fly < 1 && (() => {
        const a = FCARD(0), b = FCARD(1);
        const x = mix(a.x + FW / 2 - 30, b.x + FW / 2 - 30, fly), y = mix(a.y + 55, b.y + 70, fly) - Math.sin(Math.PI * fly) * 60;
        return <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${mix(0.55, 0.3, fly)})`, transformOrigin: '30px 39px', zIndex: 40, filter: 'drop-shadow(0 8px 10px #0003)' }}><DocIcon w={110} /></div>;
      })()}
      {/* 光标点“调用” */}
      {t >= CALL - 0.75 && (() => {
        const b = FCARD(2);
        const tx = b.x + FW / 2 + 30, ty = b.y + 125;
        const m = quintic(t, CALL - 0.75, CALL - 0.1);
        const press = p(t, PRESS - 0.05, PRESS + 0.05) * (1 - p(t, PRESS + 0.12, PRESS + 0.3));
        return <>
          <Cursor x={mix(b.x + FW + 60, tx, m)} y={mix(b.y + FH + 40, ty, m)} press={press} style={{ opacity: clamp((t - CALL + 0.75) / 0.15) }} />
          <ClickRing x={tx + 6} y={ty + 4} t={t} at={PRESS} />
        </>;
      })()}
    </div>}

    {/* c5–c8：四宫格 */}
    {gridOn && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(gridOut), zIndex: 12 }}>
      {PI.map((g, i) => {
        const b = GRID(i), e = settle(t, gridIn + i * 0.07, 0.5), k = lk(i);
        const sc = mix(0.9, 1, clamp(e)) * (1 + 0.06 * k);
        return <div key={i} style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3), zIndex: 10 + Math.round(k * 10),
          transformOrigin: `${b.x + b.w / 2}px ${b.y + b.h / 2}px`, transform: `scale(${sc})` }}>
          <Seg src={g.src} at={gridIn + i * 0.07} until={C9 + 0.45} from={g.from} box={b}
            shadow={k > 0.05 ? `0 ${16 + 24 * k}px ${25 + 30 * k}px rgba(0,0,0,${0.14 + 0.16 * k})` : undefined}>
            <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: 0.6 * dimOn * (1 - k) }} />
            {i === 0 && <div style={{ position: 'absolute', right: 18, top: 16, height: 52, padding: '0 18px', borderRadius: 26, background: 'rgba(255,255,255,0.92)', ...center }}>
              <span style={{ ...textBase(34, 900), color: S.ink }}>2×</span></div>}
          </Seg>
          <Label t={t} at={F[i] + 0.12} out={C9} x={b.x + 20} y={b.y + b.h - 84} text={g.tag} size={36} dark />
        </div>;
      })}
      <BlackPill t={t} cx={960} cy={156 + GH + GG / 2} text="同一套能力" keyWord="能力" size={88} at={SAME - 0.1} style={{ zIndex: 60 }} />
    </div>}
    {srcOn(t, gridIn, C9 + 0.1) && <SourceTag t={t} at={-1} text="Physical Intelligence" />}

    {/* c9–c10：练习场 */}
    <BlackPill t={t} cx={960} cy={470} text="机器人的练习场" keyWord="练习场" size={96} at={C9 + 0.2} out={P2 - 0.2} />
    {t < WIN_AT + 0.05 && <BlackPill t={t} cx={960} cy={470} text="练习场也让 AI 搭" keyWord="AI 搭" size={96} at={P2} />}

    {/* c11–c13：NVIDIA 仓库（胶囊撑开成窗） */}
    {winOn && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(sinkE), zIndex: 14 }}>
      <Seg src="media/clips/nv-warehouse.mp4" at={WIN_AT} until={END + 1} from={0} box={winBox} view={nvView} radius={mix(89, 24, grow)} />
      <Label t={t} at={C11 + 0.3} x={WIN.x + 36} y={WIN.y + 32} text="NVIDIA" size={48} dark />
      {(() => {
        const items = ['仓库', '货架', '传感器'], size = 48, H = size * 1.9, gap = 28;
        const ws = items.map((s) => textWidth(s, size) * 1.03 + H * 0.8);
        let x = 960 - (ws.reduce((a, b) => a + b, 0) + gap * 2) / 2;
        return items.map((s, i) => { const l = x; x += ws[i] + gap; return <Label key={i} t={t} at={KW[i]} out={C13 - 0.15} x={l} y={800} text={s} size={size} dark />; });
      })()}
      <Label t={t} at={C13 + 0.25} x={960} y={800} text="人形机器人在里面搬箱子" size={48} dark anchor="center" />
    </div>}
    {srcOn(t, C11, SINK) && <SourceTag t={t} at={-1} text="NVIDIA" />}

    {(t < gridIn || (t >= C9 && t < WIN_AT) || t >= SINK) && <Brand />}

    <Sfx name="pop" at={0.02} volume={0.45} />
    <Sfx name="whoosh-short" at={C1} volume={0.4} />
    <Sfx name="pop" at={API - 0.1} volume={0.45} />
    <Sfx name="slide" at={C3 - 0.05} volume={0.4} />
    <Sfx name="whoosh-short" at={UP - 0.1} volume={0.35} />
    <Sfx name="pop" at={TRAINED} volume={0.35} />
    <Sfx name="click" at={PRESS} volume={0.45} />
    <Sfx name="slide" at={C5 - 0.08} volume={0.4} />
    <Sfx name="pop" at={gridIn} volume={0.4} />
    {F.map((a, i) => <Sfx key={i} name="whoosh-short" at={a} volume={0.28} />)}
    <Sfx name="pop" at={SAME - 0.1} volume={0.5} />
    <Sfx name="slide" at={C9 - 0.08} volume={0.35} />
    <Sfx name="pop" at={C9 + 0.2} volume={0.45} />
    <Sfx name="pop" at={P2} volume={0.45} />
    <Sfx name="woosh" at={WIN_AT} volume={0.45} />
    {KW.map((a, i) => <Sfx key={`k${i}`} name="pop" at={a} volume={0.35} />)}
    <Sfx name="whoosh-short" at={C13 - 0.1} volume={0.35} />
    <Sfx name="slide" at={SINK} volume={0.3} />
  </Frame>;
};
