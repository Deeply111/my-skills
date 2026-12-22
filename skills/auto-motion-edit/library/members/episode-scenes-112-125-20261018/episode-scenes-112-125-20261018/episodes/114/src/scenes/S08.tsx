// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S08 第二个方法：让 AI 帮你找（Fred 已认可 v1 的 Codex 录屏，本版按新时长重排 + 补音效 + 首尾交接）
// 首：Codex 窗口从近处压上来（1500 宽居中窗，scale 1.12 → 1，0.5s，woosh，第 0 帧完整不裁）——接 S07 的“搜索结果窗口退后到 0.86”。
// A 段：真实界面静帧（录屏第 27 帧），输入框推近到能读，原提示词按打字节奏逐字露出（真实像素），光标点发送。
//       点发送后相机拉回全景，接录屏发送后的全景帧（1.9s）。
// B 段：录屏正常播放（约 1.28×）：回复进来（message）。
// C 段：停在回复里“我推荐 Buzz…”这一行（录屏第 432 帧），推近；其余失焦 + 白蒙版，这一行原位浮起（软阴影）+ 黄色荧光笔刷出（Fred：不用黑框）；
//       最后 0.5s 页面退成纯白、角标出现，只剩这张白卡交给 S09 的搜索框。
import React from 'react';
import { Sequence } from 'remotion';
import { segSec } from '../lib/shell';
import { S, clamp, mix, p, q, textWidth } from '../kit/theme';
import { Brand, Cursor, Frame, Sfx, useT } from '../kit/ui';
import { ClickRingK, H_S08_S09, MarkBox, MaskRect, PageView, WIN, cursorAt, maskAt, toScreen, viewAt, type MaskFrame, type View } from '../components/v2b-kit';
import maskAsk from '../masks/ask-codex.json';
import { Spotlight } from '../components/v2-Spotlight';

const ID = 'S08';
const SW = 2560, SH = 1440;
const S0 = Math.max(WIN.w / SW, WIN.h / SH);
const FULL: View = { box: WIN, fx: SW / 2, fy: SH / 2, s: S0 };
const MASKS = (maskAsk as { frames: MaskFrame[] }).frames;

// 提示词在第 27 帧里的真实位置（OCR 实测）
const PROMPT = '帮我去 GitHub 上找几个能把录音转成字幕的项目，告诉我哪个最适合我';
const TX0 = 878, TX1 = 1738, TY = 1252, TH = 54;
const SEND = { x: 2220, y: 1375 };

// 时间线（段内秒）
const TYPE_A = 1.05, TYPE_B = 3.85;
const CLICK = 4.0;
const TA = 4.45;                       // 切到录屏（发送后的全景）
const SRC_A = 1.9, SRC_B = 7.2;        // 录屏入点（录屏自身已拉回全景）/ 停点
const TB = 8.6;                        // 停在推荐句
const RATE = (SRC_B - SRC_A) / (TB - TA);
const OUT = segSec(ID) - 0.5;          // 页面退后开始（最后 0.25s 已是纯白 + 角标）

// 推荐句（第 432 帧，源像素）
const LINE = { x: 290, y: 960, w: 1120, h: 72 };
const BRUSH = { x: 292, y: 966, w: 1106, h: 58 };   // 荧光笔：整句（源像素）
const PUSH_S = 1.0;
// 开场窗口：1500 宽居中，放大 1.12 时（1680×945）也完整不裁
const B0 = { x: 210, y: 118.125, w: 1500, h: 843.75 };

export const S08: React.FC = () => {
  const t = useT();
  const D = segSec(ID);
  const enter = q(t, 0, 0.5);
  const outer = `scale(${mix(1.12, 1, enter)})`;

  // —— A 段：静帧 + 打字 ——
  const vA = viewAt(t, { box: B0, fx: SW / 2, fy: SH / 2, s: B0.w / SW }, [
    { t: 0.45, dur: 0.6, to: { box: WIN, fx: 1561, fy: 1310, s: S0 * 1.6 } },
    { t: 4.05, dur: 0.4, to: { fx: SW / 2, fy: SH / 2, s: S0 } },   // 发送后拉回全景，接录屏全景
  ]);
  const units = textWidth(PROMPT, 1);
  const chars = Array.from(PROMPT);
  const nTyped = Math.floor(clamp((t - TYPE_A) / (TYPE_B - TYPE_A)) * chars.length);
  const typedW = (TX1 - TX0) * textWidth(chars.slice(0, nTyped).join(''), 1) / units;
  const caretOn = t < TYPE_A || t > TYPE_B ? Math.floor(t * 2.2) % 2 === 0 : true;
  const send = toScreen(vA, SEND.x, SEND.y);
  const cur = cursorAt(t, [{ t: 0, x: 1560, y: 1000 }, { t: CLICK - 0.06, x: send.x - 8, y: send.y - 6, dur: 0.5 }]);
  const press = clamp(1 - Math.abs(t - CLICK) / 0.1);
  const cursorOp = clamp((t - 3.45) / 0.15) * (1 - clamp((t - 4.3) / 0.12));

  // —— C 段：推荐句 ——
  const vC = viewAt(t, FULL, [{ t: TB + 0.05, dur: 0.55, to: { fx: LINE.x + LINE.w / 2, fy: LINE.y + LINE.h / 2, s: PUSH_S } }]);
  const markAt = TB + 0.5;
  const out = q(t, OUT, D - 0.25);
  const veil = q(t, markAt - 0.1, markAt + 0.3);
  const lift = p(t, markAt - 0.1, markAt + 0.3) * (1 - out);
  const brush = q(t, markAt + 0.15, markAt + 0.55);
  const brandIn = clamp((t - (D - 0.25)) / 0.1);
  // 黑框在屏幕上的位置（推近后）→ 最后对齐到 S09 搜索框的起始框
  const a = toScreen(vC, LINE.x, LINE.y);
  const b = toScreen(vC, LINE.x + LINE.w, LINE.y + LINE.h);
  const markBox = { x: a.x - 10, y: a.y - 10, w: b.x - a.x + 20, h: b.y - a.y + 20 };
  const fb = { x: mix(markBox.x, H_S08_S09.x, out), y: mix(markBox.y, H_S08_S09.y, out), w: mix(markBox.w, H_S08_S09.w, out), h: mix(markBox.h, H_S08_S09.h, out) };

  return <Frame brand={false}>
    <div style={{ position: 'absolute', inset: 0, transform: outer, transformOrigin: '960px 540px' }}>
      {t < TA && <PageView src="media/v2b-ask-f27.png" srcW={SW} srcH={SH} view={vA} bg="#fcfcfc">
        <MaskRect m={maskAt(MASKS, 27)} srcW={SW} srcH={SH} />
        {/* 还没“打出来”的部分用输入框底色盖住，露出的就是真实像素 */}
        <div style={{ position: 'absolute', left: TX0 - 4 + typedW, top: TY - 8, width: TX1 - TX0 + 40 - typedW, height: TH + 16, background: '#fff' }} />
        {t < TYPE_B + 0.3 && caretOn && <div style={{ position: 'absolute', left: TX0 + typedW, top: TY + 2, width: 3, height: TH - 6, background: S.ink }} />}
      </PageView>}
      {t >= TA && t < TB && <Sequence from={Math.round(TA * 60)} layout="none">
        <RecPlay />
      </Sequence>}
      {t >= TB && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 540px', transform: `translateY(${1150 * out * out}px) scale(${mix(1, 0.8, out)})` }}>
        {/* Fred：不要白色模糊蒙版——改成局部蒙版聚焦：整页压暗，只留推荐句原亮度；收尾时页面整张往下沉出画面（不半透明、不模糊），推荐句白卡上移成 S09 的搜索框 */}
        <PageView src="media/v2b-ask-f432.png" srcW={SW} srcH={SH} view={vC} bg="#fcfcfc">
          <Spotlight rects={[out > 0 ? { x: -9999, y: -9999, w: 1, h: 1 } : { x: LINE.x, y: LINE.y, w: LINE.w, h: LINE.h }]} amount={veil} dim={0.6} pad={14} radius={16} feather={8} />
        </PageView>
      </div>}
    </div>
    {/* 推荐句：原位轻轻浮起（白卡 + 软阴影），荧光笔从左往右刷出；最后只剩这张白卡交给 S09 的搜索框 */}
    {t >= TB && veil > 0 && <div style={{
      position: 'absolute', left: fb.x, top: fb.y, width: fb.w, height: fb.h, borderRadius: 16, overflow: 'hidden', background: '#fff',
      boxShadow: `0 ${mix(4, 16, veil)}px ${mix(8, 25, veil)}px rgba(0,0,0,${mix(0.05, 0.1333, veil)})`,
      transform: `scale(${mix(1, 1.03, lift)})`, transformOrigin: 'center',
    }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - out }}>
        <PageView src="media/v2b-ask-f432.png" srcW={SW} srcH={SH} view={{ ...vC, box: { ...WIN, x: WIN.x - markBox.x, y: WIN.y - markBox.y } }} bg="#fff" shadow="none" style={{ borderRadius: 0 }}>
          <div style={{ position: 'absolute', left: BRUSH.x, top: BRUSH.y, width: BRUSH.w * brush, height: BRUSH.h, background: '#FFE949', opacity: 0.65, mixBlendMode: 'multiply',
            borderRadius: '9px 4px 7px 3px / 4px 7px 3px 6px' }} />
        </PageView>
      </div>
    </div>}
    {brandIn > 0 && <div style={{ position: 'absolute', inset: 0, opacity: brandIn }}><Brand /></div>}
    {t < TA && <>
      <ClickRingK x={send.x} y={send.y} t={t} at={CLICK} />
      {cursorOp > 0 && <Cursor x={cur.x} y={cur.y} scale={1.05} press={press} style={{ opacity: cursorOp }} />}
    </>}

    <Sfx name="woosh" at={0} volume={0.45} />
    <Sfx name="typing" at={TYPE_A} volume={0.4} duration={Math.round(2.0 * 60)} />
    <Sfx name="typing" at={TYPE_A + 2.0} volume={0.4} duration={Math.round((TYPE_B - TYPE_A - 2.0) * 60)} />
    <Sfx name="click" at={CLICK} volume={0.5} />
    <Sfx name="message" at={TA + (4.0 - SRC_A) / RATE} volume={0.4} />
    <Sfx name="whoosh-short" at={TB + 0.05} volume={0.4} />
    <Sfx name="slide" at={markAt + 0.15} volume={0.35} />
  </Frame>;
};

/** B 段：录屏正常播放（带“完全访问”逐帧遮挡） */
function RecPlay() {
  const t = useT();
  const n = Math.round(SRC_A * 60 + t * RATE * 60);
  return <PageView src="media/ep114-ask-codex.mp4" srcW={SW} srcH={SH} view={FULL} from={SRC_A} rate={RATE} bg="#fcfcfc">
    <MaskRect m={maskAt(MASKS, n)} srcW={SW} srcH={SH} />
  </PageView>;
}
