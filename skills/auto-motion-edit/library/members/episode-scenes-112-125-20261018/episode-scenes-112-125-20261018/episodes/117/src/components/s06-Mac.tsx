// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S05 收卡 / S06 用的 Mac 桌面：浅色渐变壁纸 + 顶部菜单栏 + 程序坞（访达、终端、活动监视器等真实系统图标，Claude / Codex 官方图标）
// + 聚焦搜索条（N030 搜索框的弹出节奏：条先弹出，打字，结果行展开、选中行变黑）。全部在 1920×1080 逻辑坐标里画，外面按卡尺寸缩放。
import React from 'react';
import { S, clamp, mix } from '../kit/theme';
import { Box, MacWindow, abs, textBase } from '../kit/ui';
import { FileIcon } from './v2c-kit';
import { ICON, Icon } from './shared';

export const DOCK_ICONS: (keyof typeof ICON)[] = ['finder', 'terminal', 'activity', 'claude', 'codex'];
export const TERM_ICON_I = 1;
const ICON_S = 108, GAP = 24, PADD = 22;
export const DOCK: Box = (() => {
  const w = DOCK_ICONS.length * ICON_S + (DOCK_ICONS.length - 1) * GAP + PADD * 2;
  return { x: 960 - w / 2, y: 768, w, h: ICON_S + PADD * 2 };
})();
export const dockIcon = (i: number) => ({ x: DOCK.x + PADD + i * (ICON_S + GAP) + ICON_S / 2, y: DOCK.y + PADD + ICON_S / 2, s: ICON_S });
const MENU = ['访达', '文件', '编辑', '显示', '前往', '窗口', '帮助'];


/** 桌面上打开的访达窗口（右上；底边 600，在“系统自带”胶囊和程序坞之上，不叠压） */
export const FINDER: Box = { x: 1010, y: 140, w: 790, h: 460 };
const SIDE = ['桌面', '下载', '文稿', '应用程序'];
const ITEMS = ['项目', '视频素材', '02_最终输出', '字幕'];
function FinderWindow() {
  return <MacWindow box={FINDER} light bar={66} radius={26} title="文稿">
    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 230, background: '#f7f7f9', paddingTop: 26 }}>
      <div style={{ ...textBase(22, 900), color: S.faint, paddingLeft: 30, marginBottom: 14 }}>个人收藏</div>
      {SIDE.map((n, i) => <div key={n} style={{ height: 54, display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 30, margin: '0 12px', borderRadius: 12, background: i === 2 ? 'rgba(25,25,28,0.07)' : 'transparent' }}>
        <FileIcon folder size={28} color={S.muted} /><span style={{ ...textBase(28, 500), color: S.ink }}>{n}</span>
      </div>)}
    </div>
    <div style={{ position: 'absolute', left: 270, top: 30, right: 30, display: 'flex', flexWrap: 'wrap', rowGap: 34 }}>
      {ITEMS.map((n) => <div key={n} style={{ width: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <FileIcon folder size={110} color="#9a9aa3" /><span style={{ ...textBase(26, 500), color: S.ink }}>{n}</span>
      </div>)}
    </div>
  </MacWindow>;
}

/** 纯白桌面（Fred 10-13：背景不要紫色）。lift：终端图标抬起；running：运行点；chrome：菜单栏、程序坞、访达在场（0 = 退出画面）；finderOut：访达窗口提前向右滑出画面（给键帽、搜索条让位，不穿过程序坞） */
export function MacDesktop({ lift = 0, running = 0, chrome = 1, finderOut = 0 }: { lift?: number; running?: number; chrome?: number; finderOut?: number }) {
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'hidden', background: '#fff' }}>
    {/* 访达窗口：桌面退场时一起沉出画面 */}
    <div style={{ position: 'absolute', inset: 0, transform: `translate(${finderOut * 1000}px, ${(1 - chrome) * 1100}px)` }}><FinderWindow /></div>
    {/* 菜单栏 */}
    <div style={{ position: 'absolute', left: 0, top: -50 * (1 - chrome), width: 1920, height: 46, background: 'rgba(255,255,255,0.72)', boxShadow: '0 1px 0 rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: 34, paddingLeft: 44 }}>
      {MENU.map((m, i) => <span key={m} style={{ ...textBase(24, i === 0 ? 900 : 500), color: S.ink }}>{m}</span>)}
    </div>
    {/* 程序坞 */}
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - chrome) * 420}px)` }}>
      <div style={{ ...abs(DOCK), borderRadius: 34, background: 'rgba(255,255,255,0.66)', boxShadow: S.shadow }} />
      {DOCK_ICONS.map((n, i) => {
        const c = dockIcon(i);
        const up = i === TERM_ICON_I ? lift : 0;
        return <div key={n} style={{ position: 'absolute', left: c.x - ICON_S / 2, top: c.y - ICON_S / 2, width: ICON_S, height: ICON_S,
          transform: `translateY(${-up * 34}px) scale(${1 + up * 0.28})`, transformOrigin: '50% 100%', filter: up > 0.05 ? `drop-shadow(0 ${14 * up}px ${16 * up}px rgba(0,0,0,${0.28 * up}))` : undefined }}>
          <Icon name={n} size={ICON_S} style={{ borderRadius: n === 'codex' || n === 'claude' ? 24 : 0 }} />
        </div>;
      })}
      {running > 0 && <div style={{ position: 'absolute', left: dockIcon(TERM_ICON_I).x - 5, top: DOCK.y + DOCK.h - 13, width: 10, height: 10, borderRadius: 5, background: S.ink, opacity: running }} />}
    </div>
  </div>;
}

/** 把 1920×1080 的桌面缩进一张 w×h 的卡 */
export const DesktopIn = ({ w, h, ...rest }: { w: number; h: number } & React.ComponentProps<typeof MacDesktop>) =>
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${w / 1920}, ${h / 1080})`, transformOrigin: '0 0' }}><MacDesktop {...rest} /></div>;

// ---------- 聚焦搜索 ----------
export const SEARCH: Box = { x: 430, y: 236, w: 1060, h: 124 };
export const RESULT_H = 128;
const Glass = ({ size, color }: { size: number; color: string }) =>
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 L20.5 20.5" /></svg>;

/** pop：搜索条弹出；text：已打出的字；res：结果区展开；sel：结果行选中（变黑） */
export function SpotlightSearch({ pop, text, res, sel, caret }: { pop: number; text: string; res: number; sel: number; caret: boolean }) {
  const h = SEARCH.h + res * (RESULT_H + 24);
  return <div style={{ position: 'absolute', left: SEARCH.x, top: SEARCH.y, width: SEARCH.w, height: h, borderRadius: 34, background: 'rgba(255,255,255,0.94)', boxShadow: S.shadow,
    overflow: 'hidden', transform: `scale(${mix(0.86, 1, pop)})`, transformOrigin: '50% 0%', opacity: clamp(pop * 2) }}>
    <div style={{ position: 'absolute', left: 40, top: 0, height: SEARCH.h, display: 'flex', alignItems: 'center', gap: 26 }}>
      <Glass size={56} color={S.muted} />
      <span style={{ ...textBase(58, 500), color: text ? S.ink : S.faint }}>{text || '聚焦搜索'}</span>
      {caret && <span style={{ width: 4, height: 62, background: S.accent, marginLeft: -18 }} />}
    </div>
    {res > 0 && <div style={{ position: 'absolute', left: 18, right: 18, top: SEARCH.h + 6, height: RESULT_H, borderRadius: 22, background: sel > 0.5 ? S.dark : 'transparent', opacity: res, display: 'flex', alignItems: 'center', gap: 26, paddingLeft: 26 }}>
      <Icon name="terminal" size={92} />
      <span style={{ ...textBase(54, 900), color: sel > 0.5 ? '#fff' : S.ink }}>终端</span>
      <span style={{ ...textBase(34, 500), color: sel > 0.5 ? '#a3a3ab' : S.muted, marginLeft: 'auto', marginRight: 40 }}>应用程序</span>
    </div>}
  </div>;
}
export const resultIconCenter = () => ({ x: SEARCH.x + 18 + 26 + 46, y: SEARCH.y + SEARCH.h + 6 + RESULT_H / 2 });
