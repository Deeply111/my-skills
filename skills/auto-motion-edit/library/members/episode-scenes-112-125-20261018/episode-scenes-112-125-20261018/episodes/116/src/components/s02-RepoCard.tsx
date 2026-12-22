// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// s02-RepoCard：T18d-RepoCard 的本期适配版（照 114 v2c-RepoCard 改）。S02 用；S18 要呼应同一张卡时直接 import（repoLayout116 + RepoCard116）。
// 改动：① 时间由外部传 t；② 徽标改成口播里有的说法（开源 / 打磨 3 个月 / 自动剪视频），不放 Star 数（不写死旧值）；
//       ③ 新增 open：白卡从一条黑线向下展开（S01 胶囊压扁成的线 → 仓库卡），黑线贴着展开边沿走、最后收没；
//       ④ 去掉 Frame/Handoff 外壳与内置音效（音效由段文件挂）；可加 extra 徽标（S18 的紫字“2.0”）。
//       ⑤ Fred 10-13 晚：仓库已到 140 Star（GitHub 实际值，2026-10-13 核对），卡片右侧加 GitHub 式黑色“★ Star 140”，与第一枚徽标同时弹出（不加音效）。
import React from 'react';
import { S, clamp, mix, p, springAt, textWidth } from '../kit/theme';
import { Box, Pill, textBase } from '../kit/ui';

export type RepoBadge116 = { label: string; value: string; highlight?: boolean };
export const REPO116 = {
  owner: 'njrhts2kvv-star',
  repo: 'FredTalk',
  stars: '140',   // 2026-10-13 GitHub 实际 Star 数
  badges: [
    { label: '已经', value: '开源', highlight: true },
    { label: '打磨', value: '3 个月' },
    { label: '用途', value: '自动剪视频' },
  ] as RepoBadge116[],
};

/** 版式：卡片顶边 = top（默认接 S01 那条线的中心 420） */
export function repoLayout116(top = 420) {
  const address = `${REPO116.owner}/${REPO116.repo}`;
  const badges = REPO116.badges;
  const n = badges.length;
  // 地址 + 间距 + Star 胶囊一起放进 1440 宽（单位 = 地址字号）；S18 的“2.0”贴在卡右上角，卡不能再变宽
  const starU = 0.34 + 0.46 + 0.16 + textWidth('Star', 0.4) + 0.2 + textWidth(REPO116.stars, 0.52) + 0.34;
  const size = Math.min(100, 1440 / Math.max(1, textWidth(address, 1) + 0.5 + starU));
  const addrW = textWidth(address, size);
  const starW = starU * size, starH = 0.86 * size;
  const cardW = addrW + 0.5 * size + starW + 150;
  const cardH = size * 1.16 + 120;
  const lab = 44, val = 60, padX = 48;
  const badgeW = (b: RepoBadge116) => textWidth(b.label, lab) + 24 + textWidth(b.value, val) + padX * 2;
  const sumW = badges.reduce((w, b) => w + badgeW(b), 0);
  const fit = Math.min(1, (cardW - 36 * (n - 1)) / sumW);
  const bh = 124 * fit;
  const gap = n > 1 ? (cardW - sumW * fit) / (n - 1) : 0;
  const cardX = 960 - cardW / 2;
  const card: Box = { x: cardX, y: top, w: cardW, h: cardH };
  return { address, size, starW, starH, cardW, cardH, lab, val, badgeW, fit, bh, gap, cardX, card, badgeY: top + cardH + 64 };
}

/**
 * t：段内秒。open：0→1 白卡从顶边那条线向下展开（line=起始黑线框，宽度同步过渡到卡宽）。
 * typeAt/typeDur：地址逐字打出；at[i]：第 i 枚徽标落下。
 */
export function RepoCard116({ t, open = 1, line, typeAt = 0.3, typeDur = 0.9, at = [1.3, 1.9, 2.5], top = 420, starAt }: {
  t: number; open?: number; line?: Box; typeAt?: number; typeDur?: number; at?: number[]; top?: number; starAt?: number;
}) {
  const L = repoLayout116(top);
  const chars = Array.from(L.address);
  const slashAt = REPO116.owner.length;
  const shown = Math.floor(clamp((t - typeAt) / typeDur) * chars.length);
  const lb = line ?? { x: L.cardX, y: top - 4, w: L.cardW, h: 8 };
  // 展开：宽度从线宽到卡宽（同一进度），高度从 0 往下长；黑线贴着下沿、越走越薄
  const w = mix(lb.w, L.cardW, clamp(open * 1.25));
  const x = 960 - w / 2;
  const h = L.cardH * open;
  const barH = mix(lb.h, 0, clamp((open - 0.45) / 0.55));
  let bx = L.cardX;
  const sAt = starAt ?? at[0];
  const sPop = t >= sAt ? springAt(t, sAt, 0.55) : 0;
  return <>
    {open > 0 && <div style={{ position: 'absolute', left: x, top: lb.y + lb.h / 2, width: w, height: h, borderRadius: Math.min(S.radius, h / 2), background: '#fff', boxShadow: S.shadow, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 75 - (x - L.cardX), top: 0, height: L.cardH, display: 'flex', alignItems: 'center' }}>
        {chars.map((ch, i) => <span key={i} style={{ ...textBase(L.size, 900), color: i >= shown ? 'transparent' : i <= slashAt ? S.faint : S.ink, whiteSpace: 'pre' }}>{ch}</span>)}
      </div>
      {/* GitHub 式 Star 胶囊（右对齐、竖直居中） */}
      {sPop > 0 && <div style={{
        position: 'absolute', left: L.cardW - 75 - L.starW - (x - L.cardX), top: (L.cardH - L.starH) / 2, width: L.starW, height: L.starH,
        borderRadius: L.starH / 2, background: S.dark, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.16 * L.size,
        opacity: clamp((t - sAt) / 0.1), transform: `scale(${mix(0.6, 1, Math.min(1, sPop)) * (sPop > 1 ? sPop : 1)})`,
      }}>
        <svg width={0.46 * L.size} height={0.46 * L.size} viewBox="0 0 16 16" style={{ flex: 'none' }}>
          <path d="M8 .9l2.2 4.5 4.9.7-3.6 3.5.9 4.9L8 12.2l-4.4 2.3.9-4.9L.9 6.1l4.9-.7z" fill={S.accentDark} />
        </svg>
        <span style={{ ...textBase(0.4 * L.size, 500), color: 'rgba(255,255,255,.62)', marginRight: 0.04 * L.size }}>Star</span>
        <span style={{ ...textBase(0.52 * L.size, 900), color: '#fff' }}>{REPO116.stars}</span>
      </div>}
    </div>}
    {barH > 0.3 && <div style={{ position: 'absolute', left: x, top: lb.y + lb.h / 2 + h - barH / 2, width: w, height: barH, borderRadius: barH / 2, background: S.dark }} />}
    {REPO116.badges.map((b, i) => {
      const bw = L.badgeW(b) * L.fit;
      const px = bx; bx += bw + L.gap;
      if (t < at[i]) return null;
      const land = springAt(t, at[i], 0.62);
      const y = mix(L.badgeY - 100, L.badgeY, land);
      return <Pill key={i} box={{ x: px, y, w: bw, h: L.bh }} style={{ opacity: clamp((t - at[i]) / 0.12), gap: 24 * L.fit }}>
        <span style={{ ...textBase(L.lab * L.fit, 500), color: 'rgba(255,255,255,.62)' }}>{b.label}</span>
        <span style={{ ...textBase(L.val * L.fit, 900), color: b.highlight ? S.accentDark : '#fff' }}>{b.value}</span>
      </Pill>;
    })}
  </>;
}

/** 徽标出现进度（给外部做“落定后再动”的判断） */
export const repoBadgeLanded = (t: number, at: number) => p(t, at, at + 0.5);
