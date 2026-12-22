// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S01：T20b PainContrast（痛点反差开场）的反差节奏 + shared TermWindow + kit Cursor/ClickRing。
// 0 帧起终端从画面中心带回弹砸进 TERM_MAIN → 终端里像命令一样打出“不会用终端 = 还没入门 AI”，镜头推近这一行
// → “你是不是也这样想”：终端整窗缩成左下小黑框 → 两张桌面版卡（Codex 真实截图 / Claude 官方图标）从右侧压上来
// → “点点鼠标”：光标各点一下 → “谁还碰这个黑框框”：光标抓住小黑框往左一甩，小黑框飞出画面，问句黑胶囊落在两卡下方正中。
// 末态（交给 S02）：只有两张卡 + 问句胶囊 ASK_PILL（小黑框已被光标甩出画面左侧 EDGE_POSE，光标已退场）。
import React from 'react';
import { S, clamp, mix, p, q, springAt } from '../kit/theme';
import { ClickRing, Cursor, Frame, Sfx, useT } from '../kit/ui';
import { cue } from '../lib/shell';
import { TERM_MAIN } from '../components/handoff';
import { TermWindow } from '../components/shared';
import { FS, MAIN_POSE, Pose, Posed, Segs, Seg, cursorPath, posePt, poseMix, rich, segLen, tipToCursor, typedN } from '../components/s01-Term';
import { APP_CARDS, ASK_PILL, AppCard, AskPill, EDGE_POSE, SMALL_POSE } from '../components/s01-Desktop';

const ID = 'S01';
export const S01_LINE: Seg[] = [{ s: '不会用终端 = ' }, { s: '还没入门', c: S.accentDark }, { s: ' AI' }];
const PUSH: Pose = { cx: 1389, cy: 902, k: 1.6 };   // 把这一行（中心约 692,259）推到画面中央、放大 1.6

export const S01: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue(ID, n);

  // —— 砸入 ——
  const slam = springAt(t, 0, 0.55);
  const slamK = mix(0.42, 1, slam);
  // —— 打字 ——
  const TY0 = c(1) + 0.05, TY1 = c(2) - 0.05;
  const n = typedN(segLen(S01_LINE), t, TY0, TY1);
  // —— 镜头：推近 → 回来同时缩成小黑框 → 拖到左缘 ——
  const push = q(t, c(2) + 0.05, c(2) + 0.65);
  const shrink = q(t, c(3), c(3) + 0.62);
  const DRAG0 = c(6) + 0.3, DRAG1 = DRAG0 + 0.25;
  const THROW: Pose = { ...SMALL_POSE, cx: SMALL_POSE.cx - 130 };
  let pose: Pose = poseMix(MAIN_POSE, PUSH, push);
  pose = poseMix(pose, SMALL_POSE, shrink);
  pose = poseMix(pose, THROW, q(t, DRAG0, DRAG1));
  pose = poseMix(pose, EDGE_POSE, p(t, DRAG1 - 0.03, DRAG1 + 0.32));
  if (t < 0.6) pose = { ...MAIN_POSE, k: slamK };

  // —— 两张卡压上来 ——
  const cardIn = (i: number) => p(t, c(4) + i * 0.14, c(4) + i * 0.14 + 0.55);
  // —— 光标：点两张卡，再抓小黑框 ——
  const CL1 = c(5) + 0.12, CL2 = c(5) + 0.62;
  const grab = posePt(SMALL_POSE, TERM_MAIN.x + 700, TERM_MAIN.y + 330);
  const tip = cursorPath(t, [
    { t: 0, x: 1500, y: 960 },
    { t: c(5) - 0.55, x: APP_CARDS[0].x + 600, y: APP_CARDS[0].y + 455, dur: 0.5 },   // 先移到“Codex 桌面版”黑条上
    { t: CL1, x: APP_CARDS[0].x + 420, y: APP_CARDS[0].y + 240, dur: 0.5 },
    { t: CL2, x: APP_CARDS[1].x + 400, y: APP_CARDS[1].y + 250, dur: 0.38 },
    { t: DRAG0, x: grab.x, y: grab.y, dur: 0.5 },
    { t: DRAG1, x: grab.x - 130, y: grab.y, dur: 0.25 },
  ]);
  const curOn = clamp((t - (c(5) - 1.1)) / 0.15) * (1 - clamp((t - DRAG1 - 0.25) / 0.2));
  const press = (a: number) => clamp(1 - Math.abs(t - a) / 0.12);
  const holding = t > DRAG0 - 0.05 && t < DRAG1 ? 1 : 0;
  // —— 问句胶囊 ——
  const ASK = c(6) + 0.55;
  const ask = springAt(t, ASK, 0.6);

  const cmd = t < TY0 ? '' : rich(<Segs segs={S01_LINE} n={n} />);
  const cp = tipToCursor(tip.x, tip.y);
  return <Frame>
    {/* 两张桌面版卡（在小黑框之下） */}
    {APP_CARDS.map((b, i) => cardIn(i) > 0 && <AppCard key={i} i={i} box={b} press={press(i === 0 ? CL1 : CL2)}
      style={{ transform: `translateX(${(1 - cardIn(i)) * 1100}px) scale(${mix(1.08, 1, cardIn(i)) * mix(1, 0.965, press(i === 0 ? CL1 : CL2))})`, opacity: clamp(cardIn(i) * 3) }} />)}

    {/* 主角：同一个终端 */}
    <Posed pose={pose}>
      <TermWindow box={TERM_MAIN} t={t} fontSize={FS} lines={[{ text: cmd, kind: 'cmd' }]} />
    </Posed>

    {ask > 0 && <AskPill box={ASK_PILL} style={{ transform: `translateY(${(1 - Math.min(1, ask)) * -60}px) scale(${mix(0.85, 1, Math.min(1, ask))})`, opacity: clamp((t - ASK) / 0.08) }} />}

    {curOn > 0 && <Cursor x={cp.x} y={cp.y} press={Math.max(press(CL1), press(CL2), holding)} style={{ opacity: curOn }} />}
    <ClickRing x={APP_CARDS[0].x + 420} y={APP_CARDS[0].y + 240} t={t} at={CL1} />
    <ClickRing x={APP_CARDS[1].x + 400} y={APP_CARDS[1].y + 250} t={t} at={CL2} />

    <Sfx name="whoosh-short" at={0} volume={0.45} />
    <Sfx name="pop" at={0.3} volume={0.4} />
    <Sfx name="typing" at={TY0} duration={Math.round((TY1 - TY0) * 60)} volume={0.4} />
    <Sfx name="woosh" at={c(2) + 0.05} volume={0.4} />
    <Sfx name="slide" at={c(3)} volume={0.4} />
    <Sfx name="woosh" at={c(4)} volume={0.45} />
    <Sfx name="click" at={CL1} volume={0.45} />
    <Sfx name="click" at={CL2} volume={0.45} />
    <Sfx name="whoosh-short" at={DRAG0} volume={0.35} />
    <Sfx name="pop" at={ASK} volume={0.45} />
  </Frame>;
};
