// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S17（v2）：换到上传者。
// 首帧 = S16 末帧：大胶囊“开始做视频”（锐字真言 170，中心 960,450）→ 翻成“使用者”→ 上方小字 → 翻成“上传者”（T12h RoleSwitch 动作，整体上移）
// → 胶囊扩成全屏露出 B-roll（做小工具→收进盒子，1.25 倍速，全屏+角标）→ B-roll 收成 RepoCard 白卡（“就像我分享的这个 Skill”）
// → 末尾 RepoCard 向后退（景深），交给 S18 从近处压上来的上传录屏窗口。
import React from 'react';
import { Freeze, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { S, clamp, mix, p, q, textWidth } from '../kit/theme';
import { Box, Brand, Frame, Sfx, between, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { Shot } from '../components/v2c-kit';
import { ROLE, roleH, roleW } from '../components/v2c-handoff';
import { RepoCardV, repoLayout } from '../components/v2c-RepoCard';

const ID = 'S17';
const c = (n: number) => cue(ID, n);
const NOTE = '讲完使用者，换个身份';

function Broll({ dur, rate }: { dur: number; rate: number }) {
  const f = useCurrentFrame();
  const last = Math.round(dur * 60) - 1;
  return <Freeze frame={last} active={f >= last}>
    <OffthreadVideo src={staticFile('broll/S17.mp4')} playbackRate={rate} volume={0.25} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
  </Freeze>;
}

export const S17: React.FC = () => {
  const t = useT();
  const END = segSec(ID);
  const H = roleH();
  const words = ['开始做视频', '使用者', '上传者'];
  const flips = [0.15, c(1)];
  const f1 = q(t, flips[0], flips[0] + 0.46), f2 = q(t, flips[1], flips[1] + 0.46);
  const wNow = mix(mix(roleW(words[0]), roleW(words[1]), p(t, flips[0], flips[0] + 0.5)), roleW(words[2]), p(t, flips[1], flips[1] + 0.5));
  const bump = (a: number) => p(t, a + 0.12, a + 0.42) - q(t, a + 0.42, a + 0.72);
  const w = wNow * (1 + 0.05 * (bump(flips[0]) + bump(flips[1])));
  const h = H * (1 + 0.02 * (bump(flips[0]) + bump(flips[1])));
  const noteIn = p(t, 0.55, 0.95);
  const pill: Box = { x: 960 - w / 2, y: ROLE.cy - h / 2, w, h };

  // B-roll
  const bAt = c(2) - 0.1;                                 // 3.41
  const bOpen = q(t, bAt, bAt + 0.55);
  const L = repoLayout();
  const shrinkAt = c(8);                                  // 14.79 就像我分享的这个 Skill
  const sh = q(t, shrinkAt, shrinkAt + 0.55);
  const fullB: Box = { x: 0, y: 0, w: 1920, h: 1080 };
  const vb = t < shrinkAt ? between(pill, fullB, bOpen) : between(fullB, L.card, sh);
  const vr = t < shrinkAt ? mix(h / 2, 0, bOpen) : mix(0, S.radius, sh);
  const rate = 14.2 / (shrinkAt - bAt + 0.05);
  const cardT = t - (shrinkAt + 0.4);
  const recede = q(t, END - 0.42, END);

  const inRole = t < bAt + 0.6;
  const inB = t >= bAt && t < shrinkAt + 0.6;
  const inCard = t >= shrinkAt + 0.3;

  const roleStyle = (dy: number, rot: number, color: string, o: number): React.CSSProperties => ({
    ...textBase(ROLE.size, 400, S.display), position: 'absolute', left: 0, right: 0, top: h / 2 - ROLE.size * 0.58,
    textAlign: 'center', color, opacity: o, lineHeight: 1.16, transform: `perspective(${H * 3}px) translateY(${dy}px) rotateX(${rot}deg)`,
  });
  const travel = H * 0.78;

  return <Frame brand={false}>
    {inRole && <>
      <div style={{ ...textBase(52, 900), position: 'absolute', left: 0, right: 0, top: ROLE.cy - H / 2 - 120, textAlign: 'center', color: S.ink,
        opacity: noteIn * (1 - q(t, bAt, bAt + 0.25)), clipPath: `inset(0 ${50 * (1 - noteIn)}% 0 ${50 * (1 - noteIn)}%)` }}>{NOTE}</div>
      <div style={{ position: 'absolute', left: pill.x, top: pill.y, width: pill.w, height: pill.h, borderRadius: h / 2, background: S.dark, boxShadow: S.capsuleShadow, overflow: 'hidden', opacity: t < bAt ? 1 : 1 - q(t, bAt + 0.25, bAt + 0.5) }}>
        {f1 < 1 && <div style={roleStyle(-f1 * travel, f1 * 62, '#fff', 1 - clamp((f1 - 0.55) / 0.4))}>{words[0]}</div>}
        {f1 > 0 && f2 < 1 && <div style={roleStyle((1 - f1) * travel - f2 * travel, -(1 - f1) * 62 + f2 * 62, '#fff', clamp(f1 / 0.45) * (1 - clamp((f2 - 0.55) / 0.4)))}>{words[1]}</div>}
        {f2 > 0 && <div style={roleStyle((1 - f2) * travel, -(1 - f2) * 62, S.accentDark, clamp(f2 / 0.45) * (1 - clamp((t - bAt) / 0.2)))}>{words[2]}</div>}
      </div>
    </>}

    {inB && <div style={{ position: 'absolute', left: vb.x, top: vb.y, width: vb.w, height: vb.h, borderRadius: vr, overflow: 'hidden', background: S.dark, zIndex: 10,
      boxShadow: sh > 0 ? S.shadow : undefined, opacity: 1 - q(t, shrinkAt + 0.35, shrinkAt + 0.6) }}>
      {/* 视频始终按全屏排版，外框只做裁切 */}
      <div style={{ position: 'absolute', left: -vb.x, top: -vb.y, width: 1920, height: 1080, transformOrigin: `${vb.x + vb.w / 2}px ${vb.y + vb.h / 2}px`, transform: `scale(${t < shrinkAt ? 1 : mix(1, Math.max(L.card.w / 1920, L.card.h / 1080), sh)})` }}>
        <Shot from={bAt} to={shrinkAt + 0.6}><Broll dur={shrinkAt - bAt + 0.05} rate={rate} /></Shot>
      </div>
      <div style={{ position: 'absolute', inset: 0, background: S.dark, opacity: 1 - clamp(bOpen * 2.5) }} />
    </div>}

    {inCard && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 500px', transform: `scale(${mix(1, 0.86, recede)})`, filter: recede > 0 ? `blur(${recede * 6}px)` : undefined }}>
      <RepoCardV t={cardT} />
    </div>}

    {(() => {
      // Fred：动画（B-roll）全屏用白字角标，全程不切换
      const full = t >= bAt + 0.55 && t < shrinkAt;
      const dark = full;
      return dark ? <Brand dark /> : <Brand />;
    })()}

    <Sfx name="woosh" at={flips[0]} volume={0.4} />
    <Sfx name="woosh" at={flips[1]} volume={0.45} />
    <Sfx name="whoosh-short" at={bAt} volume={0.45} />
    <Sfx name="woosh" at={shrinkAt} volume={0.45} />
    <Sfx name="typing" at={shrinkAt + 0.5} duration={45} volume={0.4} />
    <Sfx name="pop" at={shrinkAt + 0.4 + 0.95} volume={0.4} />
    <Sfx name="pop" at={shrinkAt + 0.4 + 1.25} volume={0.4} />
    <Sfx name="pop" at={shrinkAt + 0.4 + 1.55} volume={0.4} />
  </Frame>;
};
