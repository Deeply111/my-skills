// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S09 结尾（25.8s，12 句）。
// 动作来源：
//  · 首帧 = S08 末帧（F-common KickCards 同一组件同一状态），章节头 5 在 0–0.3s 整体淡出（同 121 C-S10 开头）；
//    三张卡收进一个窗口（T13 汇聚：中间卡长成窗口、两侧滑入）→ 窗内跳切官方坡道片（T09n）；
//  · “有什么意义 / 不是开着上班” = 窗下大字问句 → 121 期“灰字被划掉”；
//  · 窗口撑满全屏 + 毛玻璃一句胶囊 = 119 FrostFocus（全片第 3 处“毛玻璃 + 一句胶囊”：轮胎，不再是汽车的极限）；
//  · 马斯克 = 全屏窗缩回小窗（108 外壳，当事人画面 ≤2s）→ 引语：121 期“上一行灰字划掉、下一行黑胶囊” + T14 数字落定（140）；
//  · “先跳起来了” = 108 大播放窗（kn-flight2 航拍 kickflip 翻过车队，CAM01 推近）+ 窗下大字；
//  · 2028 = T14 数字落定（2017 → 2028 滚动）+ 引语黑胶囊“这次是真的” → 问号落定；
//  · 收尾 = 121 C-S10：数字与胶囊往中间收 → 一枚黑胶囊“以上就是本期的内容”（BlackPill 中心擦开），停稳到段尾接封底。
import React from 'react';
import { S, clamp, mix, p, quintic, settle, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, textBase, useT } from '../kit/ui';
import { cue } from '../lib/shell';
import { Clip, HeaderStay, moveBox, wd } from '../components/episode-kit/chap';
import { BlackPill, FrostFocus, sinkStyle, viewAt } from '../components/episode-kit/ep';
import { SourceTag } from '../components/episode-kit/g4';
import { KickCards } from './F-common';

const ID = 'S09';
const FULL: Box = { x: 0, y: 0, w: 1920, h: 1080 };
const W9: Box = { x: 400, y: 150, w: 1120, h: 630 };
const MUSK_BOX: Box = { x: 560, y: 170, w: 800, h: 450 };
const TXT_TOP = W9.y + W9.h + 22;

export const S09: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue(ID, n);

  // ---------- 时间 ----------
  const merge = quintic(t, 0.15, 0.75);
  const askAt0 = 0.5;
  const rampAt = 0.75;                                    // 三卡收拢完成 → 窗内跳切官方坡道片
  const notAt = wd(ID, 1, '开着') - 0.3, notStrike = wd(ID, 1, '上班') - 0.15;
  const growAt = c(2) - 0.05;
  const frostAt = wd(ID, 2, '轮胎') - 0.1, frostOut = c(4) - 0.4;
  const muskAt = c(4) - 0.1, muskOut = c(5) - 0.3;
  const quoteAt = c(5) - 0.05, strikeAt = c(6) + 0.1, numAt = wd(ID, 6, '140') - 0.1, quoteOut = c(7) - 0.3;
  const jumpAt = c(7) - 0.1, jumpOut = c(8) - 0.3;
  const yearAt = wd(ID, 8, '2028') - 0.15, sureAt = wd(ID, 9, '这次是真的') - 0.1, askAt = c(10) + 0.05;
  const g = quintic(t, c(11) + 0.05, c(11) + 0.55), endAt = c(11) + 0.35;

  const grow = quintic(t, growAt, growAt + 0.6);
  const shrink = quintic(t, muskAt, muskAt + 0.6);
  const winBox = shrink > 0 ? moveBox(FULL, MUSK_BOX, shrink) : moveBox(W9, FULL, grow);
  const winR = shrink > 0 ? mix(0, 28, shrink) : mix(28, 0, grow);

  const videoOn = t < muskOut + 0.4 || (t >= jumpAt && t < jumpOut + 0.4);

  // 问句 → 划掉
  const askE = settle(t, askAt0, 0.45), askOut = settle(t, notAt - 0.1, 0.35);
  const notE = settle(t, notAt, 0.45), notSk = p(t, notStrike, notStrike + 0.4), notOut = settle(t, growAt + 0.1, 0.3);

  // 引语
  const qE = settle(t, quoteAt, 0.5), qOut = quintic(t, quoteOut, quoteOut + 0.4);
  const sk = p(t, strikeAt, strikeAt + 0.4);
  const n140 = Math.round(140 * p(t, numAt, numAt + 0.7));
  const QS = 64, QH = QS * 1.85;
  const qW = textWidth('结果：推特上的 140 个字', QS) * 1.03 + QH * 0.9;
  const qPill = p(t, strikeAt + 0.1, strikeAt + 0.52);

  // 跳起来
  const jumpView = viewAt(t, { fx: 1240, fy: 380, s: 1920 / 1300 }, [{ t: jumpAt + 1.3, to: { fx: 1330, fy: 300, s: 1920 / 1000 } }]);

  // 2028 + 这次是真的？
  const yE = settle(t, yearAt, 0.5);
  const yr = Math.round(mix(2017, 2028, p(t, yearAt + 0.05, yearAt + 0.8)));
  const SS = 80, SH = SS * 1.85;
  const sureW = textWidth('“这次是真的”', SS) + SH * 0.9;
  const ask = settle(t, askAt, 0.4);
  const sureWNow = sureW + clamp(ask) * textWidth('？', SS);
  const sE = p(t, sureAt, sureAt + 0.42);
  const gStyle = (cy: number): React.CSSProperties => ({ position: 'absolute', inset: 0, transformOrigin: `960px ${cy}px`, transform: `translateY(${(470 - cy) * g}px) scale(${mix(1, 0.4, g)})`, opacity: 1 - p(t, c(11) + 0.1, c(11) + 0.4) });

  return <Frame brand={false}>
    {!videoOn && <Brand />}
    <HeaderStay t={t} ch={5} opacity={1 - p(t, 0, 0.3)} />

    {/* c0–c4 同一个窗口：三卡收进窗口 → 官方坡道 → 撑满全屏 → 缩回马斯克小窗 */}
    {t < rampAt + 0.05 && <KickCards t={t} mode="s09" merge={merge} into={W9} until={rampAt + 0.05} />}
    {t >= rampAt && t < muskOut + 0.45 && <div style={t > muskOut ? sinkStyle(quintic(t, muskOut, muskOut + 0.4)) : { position: 'absolute', inset: 0 }}>
      <Clip src="media/clips/tesla-ramp.mp4" at={rampAt} until={muskAt} from={0.5} box={winBox} radius={winR} />
      <Clip src="media/clips/kn-flight2.mp4" at={muskAt} until={muskOut + 0.45} from={69.6} box={winBox} radius={winR} view={{ fx: 1040, fy: 470, s: winBox.w / 1300 }} />
    </div>}
    {askOut < 1 && t >= askAt0 && <div style={{ position: 'absolute', left: 0, right: 0, top: TXT_TOP, textAlign: 'center', ...textBase(72, 900), color: S.ink,
      opacity: clamp(askE * 3) * (1 - clamp(askOut)), transform: `translateY(${(1 - clamp(askE)) * 24 - clamp(askOut) * 30}px)` }}>那它有什么<span style={{ color: S.accent }}>意义</span>？</div>}
    {t >= notAt && notOut < 1 && (() => {
      const tw = textWidth('开着它上班', 72);
      return <div style={{ position: 'absolute', left: 0, right: 0, top: TXT_TOP, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20,
        opacity: clamp(notE * 3) * (1 - clamp(notOut)), transform: `translateY(${(1 - clamp(notE)) * 24}px)` }}>
        <span style={{ ...textBase(52, 900), color: S.muted }}>不是让你</span>
        <span style={{ position: 'relative', width: tw, height: 84 }}>
          <span style={{ ...textBase(72, 900), color: notSk > 0 ? '#b4b4bb' : S.ink }}>开着它上班</span>
          <span style={{ position: 'absolute', left: -12, top: 42, height: 10, borderRadius: 5, width: (tw + 24) * notSk, background: S.dark }} />
        </span>
      </div>;
    })()}
    <SourceTag t={t} at={-1} out={rampAt} text="Tesla 发布会直播 / 马斯克 X" />
    <SourceTag t={t} at={rampAt} out={muskAt} text="Tesla 官方" dark={grow > 0.5} />
    <SourceTag t={t} at={muskAt + 0.1} out={muskOut} text="Tesla 发布会直播" />
    <FrostFocus t={t} at={frostAt} out={frostOut} text="轮胎，不再是汽车的极限" keyWord="不再是" size={96} cy={470} />

    {/* c5–c6 引语：承诺飞行汽车（灰字划掉）→ 推特上的 140 个字 */}
    {t >= quoteAt && qOut < 1 && <div style={{ ...(qOut > 0 ? sinkStyle(qOut) : { position: 'absolute', inset: 0 }), opacity: clamp(qE * 3) }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 222, textAlign: 'center', ...textBase(44, 600), lineHeight: 1.25, whiteSpace: 'normal', color: S.muted, transform: `translateY(${(1 - clamp(qE)) * 20}px)` }}>
        “The future promised us flying cars,<br />but instead we got 140 characters.”
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 344, textAlign: 'center', ...textBase(28, 600), color: S.faint }}>—— 马斯克在发布会上引用朋友的话</div>
      {(() => {
        const TS = 110, txt = '承诺：会有飞行汽车', tw = textWidth(txt, TS);
        return <div style={{ position: 'absolute', left: 960 - tw / 2, top: 418, width: tw, height: TS * 1.16, transform: `translateY(${(1 - clamp(qE)) * 30}px)` }}>
          <span style={{ ...textBase(TS, 400, S.display), color: sk > 0 ? '#b4b4bb' : S.ink }}>{txt}</span>
          <div style={{ position: 'absolute', left: -16, top: TS * 0.6, height: 12, borderRadius: 6, width: (tw + 32) * sk, background: S.dark }} />
        </div>;
      })()}
      {qPill > 0 && <div style={{ position: 'absolute', left: 960 - qW / 2, top: 655 - QH / 2, width: qW, height: QH, borderRadius: QH / 2, background: S.dark, boxShadow: S.capsuleShadow, display: 'flex', alignItems: 'center', justifyContent: 'center',
        clipPath: `inset(0 ${50 * (1 - qPill)}% 0 ${50 * (1 - qPill)}% round ${QH / 2}px)` }}>
        <span style={{ ...textBase(QS, 900), color: '#fff', fontVariantNumeric: 'tabular-nums', opacity: clamp((qPill - 0.3) * 2.5) }}>结果：推特上的 <span style={{ color: S.accentDark, display: 'inline-block', minWidth: textWidth('140', QS) * 1.1, textAlign: 'center' }}>{t >= numAt ? n140 : 140}</span> 个字</span>
      </div>}
    </div>}

    {/* c7 飞行汽车至少先跳起来了：航拍 kickflip 翻过车队 */}
    {t >= jumpAt && t < jumpOut + 0.45 && <div style={t > jumpOut ? sinkStyle(quintic(t, jumpOut, jumpOut + 0.4)) : { position: 'absolute', inset: 0 }}>
      {(() => {
        const e = settle(t, jumpAt, 0.5), te = settle(t, wd(ID, 7, '飞行汽车') - 0.05, 0.45);
        return <div style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 90}px)` }}>
          <Clip src="media/clips/kn-flight2.mp4" at={jumpAt} until={jumpOut + 0.45} from={51.4} box={W9} radius={28} view={{ ...jumpView, s: jumpView.s * W9.w / 1920 }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: TXT_TOP, textAlign: 'center', ...textBase(72, 900), color: S.ink, opacity: clamp(te * 3), transform: `translateY(${(1 - clamp(te)) * 24}px)` }}>
            飞行汽车，先<span style={{ color: S.accent }}>跳起来了</span>
          </div>
        </div>;
      })()}
      <SourceTag t={t} at={jumpAt + 0.1} text="Tesla 发布会直播" />
    </div>}

    {/* c8–c10 2028 → “这次是真的” → 加问号 */}
    {t >= yearAt && g < 1 && <div style={gStyle(380)}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380 - 130, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 14, opacity: clamp(yE * 3), transform: `translateY(${(1 - clamp(yE)) * 40}px)` }}>
        <span style={{ ...textBase(210, 900), color: S.ink, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{yr}</span>
        <span style={{ ...textBase(64, 900), color: S.ink }}>年</span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 490, textAlign: 'center', ...textBase(52, 900), color: S.muted, opacity: p(t, yearAt + 0.5, yearAt + 0.9) }}>能不能<span style={{ color: S.accent }}>真的交付</span>？</div>
    </div>}
    {sE > 0 && g < 1 && <div style={gStyle(690)}>
      <div style={{ position: 'absolute', left: 960 - sureWNow / 2, top: 690 - SH / 2, width: sureWNow, height: SH, borderRadius: SH / 2, background: S.dark, boxShadow: S.capsuleShadow,
        display: 'flex', alignItems: 'center', justifyContent: 'center', clipPath: `inset(0 ${50 * (1 - sE)}% 0 ${50 * (1 - sE)}% round ${SH / 2}px)` }}>
        <span style={{ ...textBase(SS, 400, S.display), color: '#fff', lineHeight: 1, opacity: clamp((sE - 0.3) * 2.5) }}>“这次是真的”</span>
        {ask > 0 && <span style={{ ...textBase(SS, 400, S.display), color: S.accentDark, lineHeight: 1, display: 'inline-block', width: textWidth('？', SS) * clamp(ask), opacity: clamp(ask * 2), transform: `scale(${mix(1.6, 1, clamp(ask))})` }}>？</span>}
      </div>
    </div>}

    {/* c11 收成一枚黑胶囊，停稳到段尾 */}
    <BlackPill t={t} cx={960} cy={470} text="以上就是本期的内容" keyWord="本期" size={88} at={endAt} style={{ zIndex: 60 }} />

    <Sfx name="woosh" at={0.15} />
    <Sfx name="pop" at={askAt0} />
    <Sfx name="whoosh-short" at={rampAt} />
    <Sfx name="whoosh-short" at={notStrike} />
    <Sfx name="woosh" at={growAt} />
    <Sfx name="whoosh-short" at={frostAt} />
    <Sfx name="woosh" at={muskAt} />
    <Sfx name="pop" at={quoteAt} />
    <Sfx name="whoosh-short" at={strikeAt} />
    <Sfx name="pop" at={numAt} />
    <Sfx name="woosh" at={jumpAt} />
    <Sfx name="slide" at={jumpOut} volume={0.4} />
    <Sfx name="pop" at={yearAt} />
    <Sfx name="pop" at={sureAt} />
    <Sfx name="pop" at={askAt} />
    <Sfx name="woosh" at={c(11) + 0.05} volume={0.45} />
    <Sfx name="pop" at={endAt} />
  </Frame>;
};
