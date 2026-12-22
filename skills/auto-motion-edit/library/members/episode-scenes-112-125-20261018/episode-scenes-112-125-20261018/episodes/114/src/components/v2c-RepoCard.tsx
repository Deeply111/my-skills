// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// v2c-RepoCard：T18d-RepoCard 的本期副本（S17 用、S18 开头作为退后背景）。
// 改动：时间由外部传入 t（便于两段共用同一终态）；导出版式 repoLayout()；去掉 Frame/Handoff 外壳与内置音效（音效由段文件挂）。
import React from 'react';
import { S, clamp, mix, p, springAt, textWidth } from '../kit/theme';
import { Pill, Surface, textBase } from '../kit/ui';

export type RepoBadge = { label: string; value: string | number; highlight?: boolean };
export const REPO = {
  owner: 'njrhts2kvv-star',
  repo: 'FredTalk',
  badges: [
    { label: 'Star', value: 24, highlight: true },
    { label: '语言', value: 'TypeScript' },
    { label: '公开', value: '人人可用' },
  ] as RepoBadge[],
};

export function repoLayout() {
  const address = `${REPO.owner}/${REPO.repo}`;
  const badges = REPO.badges;
  const n = badges.length;
  const size = Math.min(118, 1560 / Math.max(1, textWidth(address, 1)));
  const addrW = textWidth(address, size);
  const cardW = addrW + 150;
  const cardH = size * 1.16 + 130;
  const lab = 46, val = 64, padX = 50;
  const badgeW = (b: RepoBadge) => textWidth(b.label, lab) + 26 + textWidth(typeof b.value === 'number' ? Math.round(b.value).toLocaleString('en-US') : b.value, val) + padX * 2;
  const sumW = badges.reduce((w, b) => w + badgeW(b), 0);
  const fit = Math.min(1, (cardW - 36 * (n - 1)) / sumW);
  const bh = 140 * fit;
  const gap = n > 1 ? (cardW - sumW * fit) / (n - 1) : 0;
  const total = cardH + 76 + bh;
  const top = 480 - total / 2;
  const cardX = 960 - cardW / 2;
  return { address, size, cardW, cardH, lab, val, badgeW, fit, bh, gap, top, cardX, badgeY: top + cardH + 76, card: { x: cardX, y: top, w: cardW, h: cardH } };
}

const fmt = (v: string | number, e: number) => (typeof v === 'number' ? Math.round(v * e).toLocaleString('en-US') : v);

/** t：本组件内秒；typeAt 起打地址，at[i] 徽标落下。 */
export function RepoCardV({ t, typeAt = 0.1, typeDur = 0.75, at = [0.95, 1.25, 1.55], cardOpacity = 1 }: { t: number; typeAt?: number; typeDur?: number; at?: number[]; cardOpacity?: number }) {
  const L = repoLayout();
  const chars = Array.from(L.address);
  const slashAt = REPO.owner.length;
  const shown = Math.floor(clamp((t - typeAt) / typeDur) * chars.length);
  let x = L.cardX;
  return <>
    <Surface box={L.card} style={{ opacity: cardOpacity }}>
      <div style={{ position: 'absolute', left: 75, top: 0, height: L.cardH, display: 'flex', alignItems: 'center' }}>
        {chars.map((ch, i) => <span key={i} style={{ ...textBase(L.size, 900), color: i >= shown ? 'transparent' : i <= slashAt ? S.faint : S.ink, whiteSpace: 'pre' }}>{ch}</span>)}
      </div>
    </Surface>
    {REPO.badges.map((b, i) => {
      const w = L.badgeW(b) * L.fit;
      const bx = x; x += w + L.gap;
      if (t < at[i]) return null;
      const land = springAt(t, at[i], 0.62);
      const y = mix(L.badgeY - 110, L.badgeY, land);
      const roll = p(t, at[i] + 0.1, at[i] + 0.8);
      return <Pill key={i} box={{ x: bx, y, w, h: L.bh }} style={{ opacity: clamp((t - at[i]) / 0.12), gap: 26 * L.fit }}>
        <span style={{ ...textBase(L.lab * L.fit, 500), color: 'rgba(255,255,255,.62)' }}>{b.label}</span>
        <span style={{ ...textBase(L.val * L.fit, 900), color: b.highlight ? S.accentDark : '#fff' }}>{fmt(b.value, roll)}</span>
      </Pill>;
    })}
  </>;
}
