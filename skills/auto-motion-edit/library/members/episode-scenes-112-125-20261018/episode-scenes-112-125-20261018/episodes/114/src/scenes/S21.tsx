// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S21（v2）：结尾。首帧 = S20 末帧（一条黑线，x210–1710，y440–450）→ 线展开成 Fred 的仓库页窗口（真实截图 13-结尾Star）
// → 大号地址胶囊 github.com/njrhts2kvv-star/FredTalk（地址取自截图与录屏-自动 README）→ 推到 Star，光标点下，星标变实心、24→25
// → 回到页面停稳结束。网页为主内容，不加角标。
import React from 'react';
import { S, clamp, mix, p, q, springAt } from '../kit/theme';
import { Brand, Cursor, Frame, Sfx, between, center, textBase, useT } from '../kit/ui';
import { LINE } from '../components/v2c-handoff';
import { cue } from '../lib/shell';
import { GitHubMark, Plate, Ring, W0, camAt, plateMap } from '../components/v2c-kit';

const ID = 'S21';
const c = (n: number) => cue(ID, n);
const IMG = 'media/ep114-star.png';
const IW = 3840, IH = 2160;
const STAR = { x: 2945, y: 384, w: 191, h: 56 };
const ADDR = 'github.com/njrhts2kvv-star/FredTalk';

function StarIcon({ size, fill }: { size: number; fill: number }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" style={{ display: 'block' }}>
    <path d="M8 .9l2.16 4.38 4.84.7-3.5 3.41.83 4.82L8 11.94l-4.33 2.27.83-4.82L1 5.98l4.84-.7z" fill={fill > 0.5 ? S.ink : 'none'} stroke={S.ink} strokeWidth={1.2} strokeLinejoin="round"
      style={{ transformOrigin: '8px 8px', transform: `scale(${1 + 0.35 * Math.sin(Math.PI * clamp(fill))})` }} />
  </svg>;
}

export const S21: React.FC = () => {
  const t = useT();
  const open = q(t, 0, 0.55);
  const line = LINE;
  const clip = between(line, W0, open);
  const cams = [
    { t: c(1) + 0.05, x: 0.824, y: 0.17, z: 2.84 },
    { t: c(2) + 0.1, x: 0.5, y: 0.5, z: 1.48 },
  ];
  const cam = camAt(t, { x: 0.5, y: 0.5, z: 1.48 }, cams);
  const m = plateMap(IW, IH, cam);
  const addrIn = springAt(t, 0.5, 0.6);
  const addrA = clamp((t - 0.5) * 6);
  const clickAt = c(1) + 1.05;                           // 3.69
  const starred = p(t, clickAt + 0.05, clickAt + 0.35);
  const s0 = m.at(STAR.x, STAR.y);
  const sw = STAR.w * m.k, sh = STAR.h * m.k;
  const target = { x: s0.x + sw * 0.3, y: s0.y + sh * 0.55 };
  const g = p(t, clickAt - 0.6, clickAt - 0.05);
  const curX = mix(1500, target.x, g), curY = mix(900, target.y, g);
  const press = clamp(1 - Math.abs(t - clickAt - 0.06) / 0.1);
  const curA = clamp((t - clickAt + 0.6) * 6) * (1 - q(t, clickAt + 0.6, clickAt + 0.9));
  const plus = p(t, clickAt + 0.15, clickAt + 0.5) * (1 - q(t, clickAt + 1.2, clickAt + 1.5));

  const AFS = 56;
  const addrW = ADDR.length * AFS * 0.6 + 76 + 150;

  return <Frame brand={false}>
    <Plate src={IMG} srcW={IW} srcH={IH} cam={cam} clip={clip} clipRadius={mix(LINE.h / 2, 24, open)} shadow={open > 0.25} tint={{ color: S.dark, a: 1 - clamp(open * 1.8) }}>
      {/* Star 按钮：点下后变实心、24→25 */}
      {starred > 0 && <div style={{ position: 'absolute', left: s0.x, top: s0.y, width: sw, height: sh, borderRadius: 6 * m.k, background: '#f6f8fa', border: `${Math.max(1, m.k)}px solid #d1d9e0`, boxSizing: 'border-box',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 * m.k }}>
        <StarIcon size={26 * m.k} fill={starred} />
        <span style={{ ...textBase(25 * m.k, 600), color: S.ink }}>Starred</span>
        <span style={{ ...textBase(23 * m.k, 600), color: S.ink, background: '#e7ebef', borderRadius: 20 * m.k, padding: `${2 * m.k}px ${10 * m.k}px` }}>25</span>
      </div>}
      {plus > 0 && <div style={{ position: 'absolute', left: s0.x + sw - 40, top: s0.y - 90 - plus * 30, width: 110, height: 72, borderRadius: 36, background: S.dark, boxShadow: S.capsuleShadow, ...center, opacity: clamp(plus * 3) }}>
        <span style={{ ...textBase(42, 900), color: '#fff' }}>+1</span>
      </div>}
    </Plate>

    {/* 地址胶囊 */}
    {t >= 0.5 && <div style={{ position: 'absolute', left: 960 - addrW / 2, top: 740, width: addrW, height: 130, borderRadius: 65, background: S.dark, boxShadow: S.capsuleShadow, ...center, gap: 26,
      opacity: addrA, transform: `scale(${mix(0.6, 1, addrIn)})` }}>
      <GitHubMark size={68} color="#fff" />
      <span style={{ ...textBase(AFS, 600, S.mono), color: '#fff' }}>github.com/<span style={{ color: S.accentDark }}>njrhts2kvv-star/FredTalk</span></span>
    </div>}

    {t < 0.6 && <div style={{ position: 'absolute', inset: 0, zIndex: 950, opacity: 1 - q(t, 0.3, 0.55) }}><Brand /></div>}
    <Ring x={target.x} y={target.y} t={t} at={clickAt} />
    {curA > 0 && <Cursor x={curX - 6} y={curY - 4} scale={1.1} press={press} style={{ opacity: curA }} />}

    <Sfx name="whoosh-short" at={0} volume={0.45} />
    <Sfx name="pop" at={0.5} volume={0.45} />
    <Sfx name="woosh" at={c(1) + 0.05} volume={0.4} />
    <Sfx name="click" at={clickAt} volume={0.5} />
    <Sfx name="ding" at={clickAt + 0.2} volume={0.4} keep />
    <Sfx name="woosh" at={c(2) + 0.1} volume={0.35} />
  </Frame>;
};
