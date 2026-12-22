// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S03 今天给我 5 分钟 · 两个身份（v2，替换 v1 的 GitHub 滚屏 + 路线图）
// 首：S02 收成的黑胶囊（同位置同尺寸）写出“今天给我 5 分钟”
// → 胶囊收成黑圆点、圆点变成 GitHub 标志 → 两张身份卡从标志后向左右展开（使用者 / 上传者）
// → 口播讲到哪条，哪条在卡里出现并点亮（黑底白字），当前身份卡在前、另一张退后
// → “建议大家先收藏点赞”：两张卡和标志聚拢，弹出“收藏 + 点赞”胶囊，图标点亮（ding）
// 末：胶囊收成一个点（whoosh-short），硬切 109 过渡。
import React from 'react';
import { S, accentOn, clamp, mix, p, q } from '../kit/theme';
import { Box, Frame, Sfx, abs, between, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { DisplayText, GitHubMark, dUnits, overshoot } from '../components/v2a-kit';
import { S03_PILL, S03_PILL_SIZE } from '../components/v2a-handoff';

const ID = 'S03';
const LOGO = { cx: 960, cy: 200, d: 150 };
const CARD_W = 760, CARD_H = 520, CARD_Y = 330, GAP = 80;
const CARDS: Box[] = [
  { x: 960 - GAP / 2 - CARD_W, y: CARD_Y, w: CARD_W, h: CARD_H },
  { x: 960 + GAP / 2, y: CARD_Y, w: CARD_W, h: CARD_H },
];
const ROLES = [
  { role: '使用者', items: ['怎么找项目', '下载哪个工具', '一句话让 AI 跑起来'] },
  { role: '上传者', items: ['把做好的东西传上去', '让别人也能用'] },
];

function Star({ size, color }: { size: number; color: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24"><path fill={color} d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>;
}
function Thumb({ size, color }: { size: number; color: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24"><path fill={color} d="M2 21h4V9H2v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L15.17 1 7.59 8.59C7.22 8.95 7 9.45 7 10v9c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z" /></svg>;
}

export const S03: React.FC = () => {
  const t = useT();
  const end = segSec(ID);
  const textAt = cue(ID, 0);            // 今天给我 5 分钟
  const roleAt = cue(ID, 1);            // 我分两个身份…
  const itemAt = [[cue(ID, 2), cue(ID, 3), cue(ID, 4)], [cue(ID, 6), cue(ID, 7)]];
  const sideAt = [cue(ID, 2), cue(ID, 5)];   // 作为使用者 / 作为上传者
  const saveAt = cue(ID, 8);            // 建议大家先收藏点赞

  // —— 1. 黑胶囊写字 ——
  const wipe = p(t, textAt, textAt + 0.5);
  const textOut = q(t, roleAt - 0.05, roleAt + 0.1);
  // —— 2. 胶囊收成圆点 → GitHub 标志 ——
  const col = q(t, roleAt, roleAt + 0.5);
  const dotBox: Box = { x: LOGO.cx - LOGO.d / 2, y: LOGO.cy - LOGO.d / 2, w: LOGO.d, h: LOGO.d };
  const pill = between(S03_PILL, dotBox, col);
  const mark = q(t, roleAt + 0.42, roleAt + 0.6);
  const markPop = overshoot(t, roleAt + 0.42, 0.3, 0.2, 0.08);
  // —— 3. 身份卡左右展开 ——
  const spreadAt = roleAt + 0.85;
  const spread = q(t, spreadAt, spreadAt + 0.6);
  const cardIn = p(t, spreadAt, spreadAt + 0.35);
  // 当前身份：0=使用者，1=上传者，-1=都不突出
  const focus = (i: number) => {
    const a = q(t, sideAt[0], sideAt[0] + 0.4), b = q(t, sideAt[1], sideAt[1] + 0.4);
    return i === 0 ? a * (1 - b) : b;
  };
  const dimOf = (i: number) => {
    const a = q(t, sideAt[0], sideAt[0] + 0.4), b = q(t, sideAt[1], sideAt[1] + 0.4);
    return i === 0 ? b : a * (1 - b);
  };
  // —— 4. 收藏点赞 ——
  const gather = q(t, saveAt - 0.1, saveAt + 0.4);
  const likeAt = saveAt + 0.3;
  const like = overshoot(t, likeAt, 0.4, 0.22, 0.055);
  const lit = overshoot(t, saveAt + 0.95, 0.25, 0.2, 0.18);
  const endAt = end - 0.45;
  const dotOut = q(t, endAt, end - 0.04);

  const likeText = '先收藏 + 点赞';
  const likeSize = 96, iconS = 96;
  const likeW = dUnits(likeText) * likeSize + iconS * 2 + 36 * 2 + likeSize * 1.3;
  const likeH = likeSize * 1.85;
  const likeBox: Box = { x: 960 - likeW / 2, y: 460 - likeH / 2, w: likeW, h: likeH };
  const pointBox: Box = { x: 960 - 6, y: 460 - 6, w: 12, h: 12 };

  const groupS = mix(1, 0.2, gather), groupO = 1 - clamp(gather * 1.3);

  return <Frame>
    {/* 黑胶囊 → 圆点 → GitHub 标志 */}
    {t < roleAt + 0.62 && <div style={{
      ...abs(pill), borderRadius: Math.min(pill.w, pill.h) / 2, background: S.dark, boxShadow: S.capsuleShadow, overflow: 'hidden',
      display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - mark,
    }}>
      <div style={{ clipPath: `inset(0 ${100 * (1 - wipe)}% 0 0)`, opacity: 1 - textOut, whiteSpace: 'nowrap' }}>
        <DisplayText text="今天给我 5 分钟" size={S03_PILL_SIZE} hl="5 分钟" />
      </div>
    </div>}
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 460px', transform: `scale(${groupS})`, opacity: groupO }}>
      {mark > 0 && <div style={{ position: 'absolute', left: LOGO.cx - LOGO.d / 2, top: LOGO.cy - LOGO.d / 2, width: LOGO.d, height: LOGO.d, opacity: mark, transform: `scale(${markPop})`, filter: 'drop-shadow(20px 16px 18px #0004)', zIndex: 5 }}>
        <GitHubMark size={LOGO.d} />
      </div>}

      {/* 身份卡：从标志后面向左右展开 */}
      {spread > 0 && ROLES.map((r, i) => {
        const from: Box = { x: LOGO.cx - 160, y: LOGO.cy - 40, w: 320, h: 200 };
        const b = between(from, CARDS[i], spread);
        const f = focus(i), d = dimOf(i);
        const sc = 1 + 0.035 * f - 0.05 * d;
        return <div key={i} style={{
          ...abs(b), borderRadius: S.radius, background: '#fff', boxShadow: S.shadow, overflow: 'hidden', opacity: cardIn * (1 - 0.5 * d),
          transform: `scale(${sc})`, transformOrigin: 'center', filter: d > 0.01 ? `blur(${3 * d}px)` : undefined,
        }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: CARD_W, height: CARD_H, transformOrigin: '0 0', transform: `scale(${b.w / CARD_W})` }}>
            {/* 身份名：黑胶囊 */}
            <div style={{ position: 'absolute', left: 48, top: 44, height: 112, padding: '0 46px', borderRadius: 56, background: S.dark, display: 'flex', alignItems: 'center', boxShadow: S.capsuleShadow }}>
              <DisplayText text={r.role} size={68} />
            </div>
            {/* 条目：讲到才出现并点亮 */}
            {r.items.map((it, j) => {
              const a = itemAt[i][j];
              const e = p(t, a - 0.05, a + 0.3);
              if (e <= 0) return null;
              const next = j + 1 < r.items.length ? itemAt[i][j + 1] : (i === 0 ? sideAt[1] : saveAt);
              const on = 1 - q(t, next - 0.05, next + 0.25);
              const y = 196 + j * 104;
              return <div key={j} style={{
                position: 'absolute', left: 40, top: y, width: CARD_W - 80, height: 88, borderRadius: 20,
                background: `rgba(25,25,28,${on})`, display: 'flex', alignItems: 'center', paddingLeft: 30,
                opacity: e, transform: `translateY(${(1 - e) * 24}px)`,
              }}>
                <span style={{ ...textBase(48, 900), color: on > 0.5 ? '#fff' : S.ink }}>{it}</span>
              </div>;
            })}
          </div>
        </div>;
      })}
    </div>

    {/* 收藏 + 点赞 胶囊 → 收成一点 */}
    {t >= likeAt && (() => {
      const g = clamp(like, 0, 2);
      const b0: Box = { x: 960 - (likeW * g) / 2, y: likeBox.y + likeH * (1 - mix(0.4, 1, Math.min(1, g))) / 2, w: likeW * g, h: likeH * mix(0.4, 1, Math.min(1, g)) };
      const b = dotOut > 0 ? between(likeBox, pointBox, dotOut) : b0;
      const iconColor = lit > 0.5 ? accentOn(true) : '#fff';
      const iconScale = 1 + 0.14 * Math.sin(Math.PI * clamp((t - saveAt - 0.95) / 0.35));
      return <div style={{ ...abs(b), borderRadius: Math.min(b.w, b.h) / 2, background: S.dark, boxShadow: S.capsuleShadow, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap', opacity: clamp((t - likeAt - 0.12) / 0.2) * (1 - clamp(dotOut * 3)), transform: `scale(${b.w / likeW < 1 ? Math.max(0.01, b.w / likeW) : 1})` }}>
          <div style={{ transform: `scale(${iconScale})`, display: 'flex' }}><Star size={iconS} color={iconColor} /></div>
          <DisplayText text={likeText} size={likeSize} />
          <div style={{ transform: `scale(${iconScale})`, display: 'flex' }}><Thumb size={iconS * 0.9} color={iconColor} /></div>
        </div>
      </div>;
    })()}

    <Sfx name="pop" at={textAt} volume={0.4} />
    <Sfx name="gather" at={roleAt} volume={0.4} />
    <Sfx name="pop" at={roleAt + 0.45} volume={0.45} />
    <Sfx name="slide" at={spreadAt} volume={0.4} />
    {itemAt.flat().map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.32} />)}
    <Sfx name="woosh" at={sideAt[1]} volume={0.35} />
    <Sfx name="gather" at={saveAt - 0.1} volume={0.4} />
    <Sfx name="ding" at={saveAt + 0.95} volume={0.45} keep />
    <Sfx name="whoosh-short" at={endAt} volume={0.4} />
  </Frame>;
};
