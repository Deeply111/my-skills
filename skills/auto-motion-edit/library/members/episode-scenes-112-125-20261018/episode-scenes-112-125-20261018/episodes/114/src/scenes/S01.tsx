// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S01 开头·评论区（v2）
// 手机 3D 快速入场（0.45s，旋转回正+轻微过冲）→ 真实录屏：视频播放中点开评论区 → 镜头推近到评论能读清，正常速度往下滑
// → “而是说地址在哪”整台手机左移、侧转，右侧三个黑胶囊问题依次从手机边拎出
// → 末尾“能不能帮我部署？”胶囊放大铺满成黑幕（T04），交给 S02。
// 评论原样不打码；含“群聊/进群/群满了”的几行已在长图里整行删去（v2a-comments-long.jpg），滚动轨迹取自原录屏。
import React from 'react';
import { Freeze, Img, OffthreadVideo, staticFile } from 'remotion';
import { S, accentOn, clamp, mix, p, q } from '../kit/theme';
import { Brand, Frame, Sfx, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { COMMENT_SCROLL } from '../components/v2a-comment-scroll';
import { dUnits, overshoot } from '../components/v2a-kit';

const ID = 'S01';
const SRC_W = 1320, SRC_H = 2868;
const SH = 950, k = SH / SRC_H, SW = SRC_W * k, BEZ = 16;
const PW = SW + BEZ * 2, PH = SH + BEZ * 2;
const PX = 960 - PW / 2, PY = 540 - PH / 2;           // 手机在舞台上的基准位置
const LIST_Y0 = 1045, LIST_Y1 = 2610;                   // 评论列表在源画面中的区域
const SRC_IN = 2.45;
const MID = 450;                                         // 退到左侧后：评论卡与三个胶囊共用的垂直中线（卡 y 30–870）                                     // 源入点：视频正在播放，0.4s 后点开评论区
const LIST_AT = 3.0333 - SRC_IN;                          // 评论区完全展开（长图第 0 帧 = 此刻源画面）
const FREEZE_AT = 10.95 - SRC_IN;                        // 源 11.1s 后评论区关闭，之前停住顶部小窗

// 先慢后快的铺满（ease-in 尾段收住）
const wipeIn = (t: number, a: number, b: number) => { const v = clamp((t - a) / (b - a)); return v * v * (3 - 2 * v); };

const QS = [
  { text: '地址在哪？' },
  { text: '怎么下载？' },
  { text: '能不能帮我部署？' },
];

function scrollAt(t: number) {
  const f = (t - LIST_AT) * 30;
  if (f <= 0) return 0;
  const i = Math.min(COMMENT_SCROLL.length - 1, Math.floor(f));
  const j = Math.min(COMMENT_SCROLL.length - 1, i + 1);
  return mix(COMMENT_SCROLL[i], COMMENT_SCROLL[j], f - Math.floor(f));
}

function QText({ text, size }: { text: string; size: number }) {
  const body = text.replace(/[？?]$/, '');
  return <span style={{ ...textBase(size, 400, S.display), color: '#fff', lineHeight: 1 }}>
    {body}<span style={{ fontFamily: S.body, fontWeight: 900, color: accentOn(true) }}>?</span>
  </span>;
}

export const S01: React.FC = () => {
  const t = useT();
  const end = segSec(ID);
  const moveAt = cue(ID, 3);                 // 而是说地址在哪
  const qAt = [moveAt + 0.32, cue(ID, 4) + 0.08, cue(ID, 4) + 0.78];
  const coverAt = end - 0.42;               // 最后一个胶囊铺满

  // —— 手机入场：3D 旋转回正 + 过冲 ——
  const e = overshoot(t + 0.1, 0, 0.42, 0.22, 0.045);
  const ent = clamp(p(t + 0.1, 0, 0.45));
  const rotY = mix(-48, 0, e), rotX = mix(22, 0, ent), rotZ = mix(-9, 0, e);
  const entS = mix(0.52, 1, e), entY = mix(520, 0, ent);

  // —— 镜头：全貌 → 推近读评论 → 拉回并整台左移 ——
  const push = q(t, LIST_AT - 0.05, LIST_AT + 0.5);
  const side = q(t, moveAt, moveAt + 0.55);
  // 退到左侧：仍保持评论可读（列表区 840px 高，字约 23px），按列表区裁成一张圆角卡，避开字幕
  const ZS = 840 / ((LIST_Y1 - LIST_Y0) * k);
  const Z = mix(mix(1, 1.75, push), ZS, side);
  const fx = 960, fy = mix(mix(540, PY + BEZ + 1700 * k, push), PY + BEZ + ((LIST_Y0 + LIST_Y1) / 2) * k, side);
  const cardW = SW * ZS, cardL = 110;
  const cx = mix(960, cardL + cardW / 2, side), cy = mix(mix(540, 470, push), MID, side);
  const tilt = 0;
  const clipT = mix(0, MID - 420, side), clipB = mix(0, 1080 - MID - 420, side), clipL = mix(0, cardL, side), clipR = mix(0, 1920 - cardL - cardW, side);

  const off = scrollAt(t);

  // —— 三个问题胶囊 ——
  const size = 78;
  const pillH = size * 1.78, GAP = 34;
  const pills = QS.map((qq, i) => {
    const w = dUnits(qq.text) * size + size * 1.3;
    return { w, x: 1000, y: MID - (3 * pillH + 2 * GAP) / 2 + i * (pillH + GAP) };   // 胶囊组与评论卡同一中线
  });
  const gone = q(t, coverAt - 0.2, coverAt + 0.05);
  const cov = wipeIn(t, coverAt, end - 0.04);
  const textOut = clamp((t - coverAt + 0.08) / 0.14);

  return <Frame brand={false}>
    {/* 手机 */}
    <div style={{ position: 'absolute', inset: 0, filter: side > 0.05 ? `drop-shadow(0 16px 25px rgba(0,0,0,${0.16 * side}))` : undefined }}>
    <div style={{ position: 'absolute', inset: 0, clipPath: side > 0 ? `inset(${clipT}px ${clipR}px ${clipB}px ${clipL}px round ${36 * side}px)` : undefined }}>
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${cx}px, ${cy}px) scale(${Z}) translate(${-fx}px, ${-fy}px)` }}>
      <div style={{ position: 'absolute', inset: 0, perspective: 1800, perspectiveOrigin: '960px 540px' }}>
        <div style={{
          position: 'absolute', left: PX, top: PY, width: PW, height: PH, borderRadius: 70, background: S.ink,
          boxShadow: '30px 30px 50px rgba(0,0,0,0.22)', transformOrigin: '50% 60%',
          transform: `translateY(${entY}px) rotateX(${rotX}deg) rotateY(${rotY + tilt}deg) rotateZ(${rotZ}deg) scale(${entS})`,
        }}>
          <div style={{ position: 'absolute', left: BEZ, top: BEZ, width: SW, height: SH, borderRadius: 56, overflow: 'hidden', background: '#000' }}>
            <Freeze frame={Math.round(FREEZE_AT * 60)} active={t >= FREEZE_AT}>
              <OffthreadVideo muted src={staticFile('media/v2a-comment-327.mp4')} startFrom={Math.round(SRC_IN * 60)}
                style={{ width: SW, height: SH, display: 'block' }} />
            </Freeze>
            {t >= LIST_AT && <div style={{ position: 'absolute', left: 0, top: LIST_Y0 * k, width: SW, height: (LIST_Y1 - LIST_Y0) * k, overflow: 'hidden', background: '#fff' }}>
              <Img src={staticFile('media/v2a-comments-long.jpg')} style={{ position: 'absolute', left: 0, top: 0, width: SW, transform: `translateY(${-off * k}px)` }} />
            </div>}
          </div>
        </div>
      </div>
    </div>
    </div>
    </div>

    {/* 右侧问题胶囊：从手机右缘拎出，落位过冲 */}
    {pills.map((b, i) => {
      const a = qAt[i];
      const s = overshoot(t, a, 0.38, 0.2, 0.05);
      const mv = p(t, a, a + 0.42);
      if (t < a) return null;
      const isLast = i === QS.length - 1;
      const fromX = 760;
      const w0 = b.w * clamp(s, 0, 2), h0 = pillH * mix(0.4, 1, clamp(s, 0, 2));
      const cy0 = mix(540, b.y + pillH / 2, mv);
      let x = mix(fromX, b.x, mv), y = cy0 - h0 / 2, w = w0, h = h0, r = h0 / 2;
      if (!isLast && gone > 0) {   // 前两个先收进第三个胶囊
        const L = pills[2];
        const tx = mix(x + w / 2, L.x + L.w / 2, gone), ty = mix(y + h / 2, L.y + pillH / 2, gone);
        w = w * (1 - 0.6 * gone); h = h * (1 - 0.4 * gone); x = tx - w / 2; y = ty - h / 2; r = h / 2;
      }
      if (isLast && cov > 0) {   // 第三个胶囊原位长大：中心移向画面中心，宽高长到盖满，圆角随后收掉
        const ccx = mix(x + w / 2, 960, cov), ccy = mix(y + h / 2, 540, cov);
        w = mix(w, 1960, cov); h = mix(h, 1120, Math.pow(cov, 0.8)); x = ccx - w / 2; y = ccy - h / 2; r = Math.min(h / 2, mix(h / 2, 0, cov * cov));
      }
      return <div key={i} style={{
        position: 'absolute', left: x, top: y, width: w, height: h, opacity: !isLast ? 1 - clamp((gone - 0.7) / 0.3) : 1, borderRadius: r, background: S.dark,
        boxShadow: S.capsuleShadow, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20 + i,
      }}>
        <div style={{ opacity: clamp((t - a - 0.12) / 0.2) * (isLast ? 1 - textOut : 1), whiteSpace: 'nowrap', transform: `scale(${mix(0.7, 1, clamp(s, 0, 1.1))})` }}>
          <QText text={QS[i].text} size={size} />
        </div>
      </div>;
    })}

    <div style={{ opacity: 1 - cov }}><Brand /></div>
    <Sfx name="whoosh-short" at={0} volume={0.45} />
    <Sfx name="woosh" at={LIST_AT - 0.05} volume={0.35} />
    <Sfx name="slide" at={moveAt} volume={0.4} />
    {qAt.map((a, i) => <Sfx key={i} name="pop" at={a + 0.05} volume={0.45} />)}
    <Sfx name="woosh" at={coverAt} volume={0.45} />
  </Frame>;
};
