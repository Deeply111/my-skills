// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S10 结尾：失声议员 + 总结。
// 动作来源：首 0.3s 章节头 5 整体淡出；“最后一条” = T01f 黑胶囊中心擦开（BlackPill）；
// 议会远景 = 108 大播放组件外壳（ClipWindow，0.75 倍速，远景末帧冻结）→ 窗口让位到左侧（前后景深交换）+ 右侧病名卡、说话能力条从满降到很低（T14 数字落定的条形版）；
// 旧录音 → ElevenLabs → 重建的声音 = 118 S07 卡片逐张加入、每步整组居中 + 本期声波条（灰色静止 → 紫色跳动）；两句勾 = 117 UseCard 打勾（C-common TipPill）；
// 原声 = 108 大播放组件 BIG 窗 + 原声音频（<Sequence><Audio/>，不走 Sfx 限量），角标关；
// 白毛玻璃 + 胶囊 = 119 FrostLayer(light) + BlackPill（全片 2 处单句毛玻璃之二）；对话框散开、四张卡从中心飞出 = T13 汇聚的反向（中心发散）+ 每步整组居中；结尾四卡收拢成一句总结黑胶囊（BlackPill 中心擦开）、停稳，不加行动号召。
import React from 'react';
import { Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, abs, center, textBase, useT } from '../kit/ui';
import { cue, cueEnd, segSec } from '../lib/shell';
import { BIG, Clip, HeaderStay, ImgCard, moveBox, wd } from '../components/chap';
import { BlackPill, FrostLayer, Label, sinkStyle } from '../components/ep';
import { SourceTag } from '../components/g4';
import { TipPill, Wave, rowLayout } from './C-common';

const EW: Box = { x: 330, y: 160, w: 1260, h: 709 };
const EL: Box = { x: 110, y: 270, w: 860, h: 484 };
const DC: Box = { x: 1030, y: 270, w: 780, h: 484 };
const LINE_LEN = 4.1;
/** 议会远景取景：源像素 800×450 区域（1060,420 起），只有桌面、椅背、笔记本电脑和后脑勺 */
const PARL_VIEW = (box: Box) => ({ fx: 1460, fy: 645, s: box.w / 800 });                      // 原声 4.10s（audio/el-line.wav）

export const S10: React.FC = () => {
  const t = useT();
  const { fps } = useVideoConfig();
  const c = (n: number) => cue('S10', n);
  const seg = segSec('S10');

  // ---------- 时间 ----------
  const winAt = c(1) - 0.2;
  const toLeft = quintic(t, c(2) - 0.05, c(2) + 0.55);
  const wideEnd = winAt + (37.35 - 34.6) / 0.75;              // 远景播完的场景秒，之后冻结在远景末帧
  const partA = q(t, c(4) - 0.35, c(4) + 0.05);
  const bAt = c(4) + 0.05;
  const kB = settle(t, bAt, 0.5);
  const kA = settle(t, wd('S10', 5, '以前') - 0.05, 0.5);
  const kC = settle(t, wd('S10', 5, '重建') - 0.05, 0.5);
  const rowOut = q(t, c(7) - 0.3, c(7) + 0.1);
  const pillOut = q(t, c(8) - 0.45, c(8) - 0.05);
  const lineAt = c(8);
  const bigAt = lineAt - 0.25;
  const bigOut = q(t, lineAt + LINE_LEN, lineAt + LINE_LEN + 0.4);
  const chatAt = c(9) - 0.1, frostAt = c(9) + 0.3, frostOut = c(10) - 0.3;
  const burst = q(t, c(10) - 0.3, c(10) + 0.05);
  const cardAt = [wd('S10', 10, '接箱子') - 0.05, wd('S10', 10, '拧螺母') - 0.05, wd('S10', 10, '走进家里') - 0.05, wd('S10', 11, '把话说出来') - 0.25];
  const gather = quintic(t, c(12) + 0.05, c(12) + 0.55);   // 四卡收拢成总结胶囊
  const sumAt = c(12) + 0.4;
  const brandOff = (t >= winAt && t < c(4) - 0.1) || (t >= bigAt && bigOut < 1);

  // 三步行：A 旧录音 / 箭头 / B ElevenLabs / 箭头 / C 重建的声音
  const PILL_W = textWidth('ElevenLabs', 60) + 60 * 1.85 * 0.9;
  const ws = [420, 64, PILL_W, 64, 420];
  const rx = rowLayout(ws, [kA, kA, kB, kC, kC], 36);
  const RY = 300, RH = 300;

  // 结尾四卡
  const FW = 390, FH = 290;
  const ks = cardAt.map((a) => settle(t, a, 0.55));
  const fx = rowLayout([FW, FW, FW, FW], ks, 34);
  const FY = 300;

  const arrow = (x: number, k: number) => <svg width={64} height={40} style={{ position: 'absolute', left: x, top: RY + RH / 2 - 20, opacity: clamp(k * 2) }}>
    <path d="M4 20 L54 20 M40 6 L56 20 L40 34" stroke={S.faint} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;

  return <Frame brand={false}>
    {!brandOff && <Brand />}
    <HeaderStay t={t} ch={5} opacity={1 - p(t, 0, 0.3)} />

    {/* c0：最后一条 */}
    {t < c(1) + 0.3 && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-q(t, c(1) - 0.35, c(1)) * 240}px)`, opacity: 1 - q(t, c(1) - 0.35, c(1) - 0.05) }}>
      <BlackPill t={t} cx={960} cy={440} text="最后一条" keyWord="最后" size={96} at={0.15} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', ...textBase(48, 900), color: S.ink, opacity: p(t, 1.0, 1.4), transform: `translateY(${(1 - p(t, 1.0, 1.4)) * 20}px)` }}>
        这周我<span style={{ color: S.accent }}>最想让你看到</span>的
      </div>
    </div>}

    {/* c1–c3：议会远景 → 让位，病名卡 + 说话能力条 */}
    {t >= winAt && partA < 1 && <div style={partA > 0 ? sinkStyle(partA) : { position: 'absolute', inset: 0 }}>
      {(() => {
        const e = settle(t, winAt, 0.55);
        const box = moveBox(EW, EL, toLeft);
        return <div style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 90}px)` }}>
          {/* 只取远景里桌面/椅背/笔记本/后脑勺这一块（源 1060–1860 × 420–870），整段与冻结帧都没有可辨认的脸（主会话 10-14 返修） */}
          <Clip src="media/clips/el-parl.mp4" at={winAt} until={wideEnd} from={34.6} rate={0.75} box={box} radius={28} view={PARL_VIEW(box)} />
          <Clip src="media/clips/el-parl.mp4" at={wideEnd} until={c(4) + 0.2} from={37.3} freeze box={box} radius={28} view={PARL_VIEW(box)} />
          <Label t={t} at={c(1) + 0.1} x={box.x + 28} y={box.y + 26} text="英国上议院" size={mix(40, 32, toLeft)} dark />
        </div>;
      })()}
      {t >= c(2) - 0.05 && (() => {
        const e = settle(t, c(2) - 0.05, 0.55);
        const drop = quintic(t, c(3) + 0.05, c(3) + 0.75);
        const v = mix(1, 0.12, drop);
        return <div style={{ ...abs(DC), borderRadius: 32, background: '#fff', boxShadow: S.shadow, opacity: clamp(e * 3), transform: `translateX(${(1 - clamp(e)) * 140}px)` }}>
          <div style={{ position: 'absolute', left: 56, top: 50, ...textBase(30, 600), color: S.muted }}>她患有</div>
          <div style={{ position: 'absolute', left: 56, top: 96, ...textBase(70, 900), color: S.ink }}>脊髓性肌萎缩症</div>
          <div style={{ position: 'absolute', left: 56, top: 252, ...textBase(40, 900), color: S.ink }}>说话能力</div>
          <div style={{ position: 'absolute', left: 56, top: 320, width: DC.w - 112, height: 48, borderRadius: 24, background: '#ececf0' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${v * 100}%`, borderRadius: 24, background: drop > 0.5 ? S.accent : S.dark }} />
          </div>
          <div style={{ position: 'absolute', left: 56, top: 392, ...textBase(40, 900), color: S.accent, opacity: p(t, c(3) + 0.5, c(3) + 0.8) }}>已经很难开口</div>
        </div>;
      })()}
      <SourceTag t={t} at={winAt} out={c(4) - 0.35} text="UK Parliament" />
    </div>}

    {/* c4–c6：旧录音 → ElevenLabs → 重建的声音 */}
    {t >= c(4) - 0.1 && rowOut < 1 && <div style={rowOut > 0 ? sinkStyle(rowOut) : { position: 'absolute', inset: 0 }}>
      {kA > 0 && <div style={{ position: 'absolute', left: rx[0], top: RY, width: ws[0], height: RH, borderRadius: 30, background: '#fff', boxShadow: S.shadow, opacity: clamp(kA * 3), transform: `translateY(${(1 - clamp(kA)) * 50}px)` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', ...textBase(40, 900), color: S.ink }}>以前的录音</div>
        {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 40, top: 104 + i * 58, width: ws[0] - 80, height: 44, borderRadius: 14, background: '#f3f3f5' }}>
          <Wave t={t} box={{ x: 16, y: 6, w: ws[0] - 112, h: 32 }} n={22} color="#b9b9c0" live={0.15} seed={i + 1} minH={0.3} />
        </div>)}
      </div>}
      {arrow(rx[1], kA)}
      {kB > 0 && <BlackPill t={t} cx={rx[2] + PILL_W / 2} cy={RY + RH / 2} text="ElevenLabs" size={60} at={bAt} />}
      {arrow(rx[3], kC)}
      {kC > 0 && <div style={{ position: 'absolute', left: rx[4], top: RY, width: ws[4], height: RH, borderRadius: 30, background: '#fff', boxShadow: `0 ${16 + 10 * kC}px ${30 + 10 * kC}px rgba(0,0,0,0.16)`, opacity: clamp(kC * 3), transform: `translateY(${(1 - clamp(kC)) * 50 - 12 * clamp(kC)}px)` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', ...textBase(40, 900), color: S.accent }}>重建的声音</div>
        <Wave t={t} box={{ x: 46, y: 110, w: ws[4] - 92, h: 150 }} n={18} live={p(t, wd('S10', 5, '重建') + 0.2, wd('S10', 5, '重建') + 0.6)} seed={5} />
      </div>}
      <TipPill t={t} at={c(6) + 0.05} cx={rx[4] + ws[4] / 2} cy={RY + RH + 90} text="议会里完成发言" keyWord="议会" mark="good" size={40} dark />
    </div>}

    {/* c7：两枚勾胶囊 */}
    {t >= c(7) && pillOut < 1 && <div style={pillOut > 0 ? sinkStyle(pillOut) : { position: 'absolute', inset: 0 }}>
      <TipPill t={t} at={c(7) + 0.05} cx={960} cy={390} text="话：她自己写的" keyWord="她自己写的" mark="good" size={66} />
      <TipPill t={t} at={wd('S10', 7, '声音') - 0.05} cx={960} cy={570} text="声音：她自己的" keyWord="她自己的" mark="good" size={66} dark />
    </div>}

    {/* c8：原声（BIG 窗 + 原声音频） */}
    {t >= bigAt && bigOut < 1 && (() => {
      const e = settle(t, bigAt, 0.45);
      return <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 540px', transform: `scale(${mix(0.86, 1, clamp(e)) * mix(1, 0.6, bigOut)}) translateY(${bigOut * bigOut * 700}px)`, opacity: clamp(e * 3) }}>
        <Clip src="media/clips/el-parl.mp4" at={bigAt} until={lineAt} from={37.85} freeze box={BIG} radius={24} />
        <Clip src="media/clips/el-parl.mp4" at={lineAt} until={lineAt + LINE_LEN} from={37.85} box={BIG} radius={24} />
        {/* 原声 4.1s 之后只冻结在最后一帧沉出，不多播一帧 */}
        <Clip src="media/clips/el-parl.mp4" at={lineAt + LINE_LEN} until={lineAt + LINE_LEN + 0.45} from={37.85 + LINE_LEN - 0.04} freeze box={BIG} radius={24} />
        <SourceTag t={t} at={bigAt + 0.2} out={lineAt + LINE_LEN} text="ElevenLabs / UK Parliament" dark />
      </div>;
    })()}
    <Sequence from={Math.round(lineAt * fps)} durationInFrames={Math.round((LINE_LEN + 0.1) * fps)} layout="none">
      <Audio src={staticFile('audio/el-line.wav')} />
    </Sequence>

    {/* c9：空对话框 + 白毛玻璃 + 胶囊 */}
    {t >= chatAt && burst < 1 && (() => {
      const e = settle(t, chatAt, 0.5);
      const CH: Box = { x: 480, y: 190, w: 960, h: 560 };
      const caret = Math.floor(t * 2) % 2 === 0;
      return <div style={{ ...abs(CH), borderRadius: 36, background: '#fff', boxShadow: S.shadow, overflow: 'hidden', opacity: clamp(e * 3) * (1 - burst),
        transform: `translateY(${(1 - clamp(e)) * 60}px) scale(${mix(1, 0.3, burst)})`, transformOrigin: '50% 50%' }}>
        <div style={{ height: 76, background: '#f6f6f8', display: 'flex', alignItems: 'center', gap: 18, paddingLeft: 40 }}>
          {[S.accent, '#bbb', '#ddd'].map((cl) => <span key={cl} style={{ width: 20, height: 20, borderRadius: 10, background: cl }} />)}
        </div>
        <div style={{ position: 'absolute', left: 60, top: 130, width: 420, height: 64, borderRadius: 32, background: '#f1f1f4' }} />
        <div style={{ position: 'absolute', right: 60, top: 220, width: 300, height: 64, borderRadius: 32, background: '#ececf0' }} />
        <div style={{ position: 'absolute', left: 50, right: 50, bottom: 46, height: 110, borderRadius: 34, background: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', display: 'flex', alignItems: 'center', paddingLeft: 40 }}>
          <span style={{ ...textBase(38, 500), color: S.faint }}>问点什么…</span>
          <span style={{ width: 4, height: 44, background: S.ink, marginLeft: 6, opacity: caret ? 1 : 0 }} />
          <div style={{ position: 'absolute', right: 22, top: 22, width: 66, height: 66, borderRadius: 33, background: S.dark }} />
        </div>
      </div>;
    })()}
    <FrostLayer t={t} at={frostAt} out={frostOut} tone="light">
      <BlackPill t={t} cx={960} cy={470} text="不再只是回答你" keyWord="不再只是" size={84} at={frostAt + 0.1} out={frostOut} style={{ zIndex: 88 }} />
    </FrostLayer>

    {/* c10–c12：四张卡从中心飞出，整组居中，结尾轻收停稳 */}
    {t >= cardAt[0] && [0, 1, 2, 3].map((i) => {
      if (t < cardAt[i]) return null;
      const k = clamp(ks[i]);
      if (gather >= 1) return null;
      const x = mix(mix(960 - FW / 2, fx[i], k), 960 - FW / 2, gather), y = mix(mix(470 - FH / 2, FY, k), 470 - FH / 2 - 45, gather);
      const sc = mix(0.35, 1, k) * mix(1, 0.3, gather);
      const lab = ['接箱子', '拧螺母', '走进家里', '把话说出来'][i];
      const box: Box = { x: 0, y: 0, w: FW, h: FH };
      return <div key={i} style={{ position: 'absolute', left: x, top: y, width: FW, height: FH + 90, transform: `scale(${sc})`, opacity: clamp(k * 3) * (1 - p(t, c(12) + 0.3, c(12) + 0.55)), zIndex: 20 + i }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: FW, height: FH, borderRadius: 26, overflow: 'hidden', boxShadow: S.shadow, background: i === 3 ? S.dark : '#fff' }}>
          {i === 0 && <Clip src="media/clips/reflex-5m.mp4" at={cardAt[0]} until={seg + 0.1} from={2.0} freeze box={box} radius={0} view={{ fx: 640, fy: 610, s: 0.55 }} />}
          {i === 1 && <Clip src="media/clips/sgs-nut.mp4" at={cardAt[1]} until={seg + 0.1} from={3.0} freeze box={box} radius={0} />}
          {i === 2 && <ImgCard src="media/stills/hv-knowledge.jpg" box={box} radius={0} fit="cover" pos="50% 30%" shadow="none" />}
          {/* 第四张卡：她在议会里说话的真实画面（Fred 10-14 允许本人上屏），冻结在 39.0s；取景只留她，源画面底部英文字幕在卡外 */}
          {i === 3 && <Clip src="media/clips/el-parl.mp4" at={cardAt[3]} until={seg + 0.1} from={39.0} freeze box={box} radius={0} view={{ fx: 1200, fy: 370, s: 0.5 }} />}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: FH + 22, textAlign: 'center', ...textBase(44, 900), color: i === 3 ? S.accent : S.ink }}>{lab}</div>
      </div>;
    })}

    {/* c12：四卡收拢成一句总结胶囊，落定停稳到段尾（Fred 10-14） */}
    <BlackPill t={t} cx={960} cy={470} text="这周：AI 开始自己动手了" keyWord="自己动手" size={84} at={sumAt} style={{ zIndex: 60 }} />

    <Sfx name="pop" at={0.15} />
    <Sfx name="whoosh-short" at={winAt} />
    <Sfx name="woosh" at={c(2) - 0.05} />
    <Sfx name="slide" at={c(3) + 0.05} volume={0.4} />
    <Sfx name="woosh" at={c(4) - 0.35} />
    <Sfx name="pop" at={bAt} />
    <Sfx name="pop" at={wd('S10', 5, '以前') - 0.05} />
    <Sfx name="pop" at={wd('S10', 5, '重建') - 0.05} />
    <Sfx name="pop" at={c(6) + 0.05} />
    <Sfx name="pop" at={c(7) + 0.05} />
    <Sfx name="pop" at={wd('S10', 7, '声音') - 0.05} />
    <Sfx name="whoosh-short" at={bigAt} volume={0.35} />
    <Sfx name="woosh" at={lineAt + LINE_LEN} volume={0.4} />
    <Sfx name="pop" at={chatAt} />
    <Sfx name="whoosh-short" at={frostAt} />
    <Sfx name="woosh" at={c(10) - 0.3} />
    <Sfx name="pop" at={cardAt[0]} />
    <Sfx name="pop" at={cardAt[1]} />
    <Sfx name="pop" at={cardAt[2]} />
    <Sfx name="pop" at={cardAt[3]} />
    <Sfx name="woosh" at={c(12) + 0.05} volume={0.4} />
    <Sfx name="pop" at={sumAt} />
  </Frame>;
};
