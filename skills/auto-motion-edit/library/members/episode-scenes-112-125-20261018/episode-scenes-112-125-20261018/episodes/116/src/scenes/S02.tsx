// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S02：T18d RepoCard（本期适配 s02-RepoCard：地址打出 + 徽标落下）+ FullscreenVideoWindow 几何的主页录屏（v2c Plate 镜头，s02-Home）。
// 首帧 = S01 末帧那条黑线：线向下展开成仓库卡（黑线贴着展开边沿走、收没）→ 地址逐字打出 → “开源 / 打磨 3 个月 / 自动剪视频”三枚徽标依次落下。
// “用 Codex 做了三四十期”：仓库卡往后退（缩小 + 失焦），主页录屏大窗从近处压上来（1.12→1），作品墙匀速一直滚到段尾（Fred 10-13：滚多一些），
//   约 1s 后整窗盖上黑色半透明毛玻璃，白胶囊“用 Codex 做了三四十期”落在其上，背后继续滚；“蛮好用”：胶囊向右长出“，蛮好用”。
// 末 0.5s：窗口连同胶囊整体退到 0.86（交给 S03，S03 的“吃力”胶囊从近处压上来）。录屏作主内容时不叠角标。
import React from 'react';
import { mix, q, clamp } from '../kit/theme';
import { Brand, Frame, Sfx, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { H_S01_S02_LINE, H_S02_S03_SCALE } from '../components/handoff';
// Fred 10-13：仓库卡整组再往上挪——线在展开的同时上移，卡顶落在 y=300（首帧仍是 S01 的那条线）
const CARD_TOP = 300;
import { RepoCard116 } from '../components/s02-RepoCard';
import { HomeGroup, HOME_PLAY } from '../components/s02-Home';

const ID = 'S02';

export const S02: React.FC = () => {
  const t = useT();
  const END = segSec(ID);
  const c1 = cue(ID, 1), c2 = cue(ID, 2);

  // 仓库卡
  const open = q(t, 0, 0.5);
  const TYPE_A = 0.32, TYPE_D = 0.9;
  const BADGES = [1.32, 1.95, 2.6];                  // 开源 / 打磨 3 个月 / 自动剪视频（跟口播）

  // 主页录屏
  const PLAY = HOME_PLAY;                            // 3.55：窗口压上来同时开始匀速滚动（一直滚到段尾）
  const press = q(t, PLAY, PLAY + 0.5);
  const MARK = c1 + 1.05;                            // 黑色毛玻璃盖上（录屏在下面继续滚）
  const PILL = MARK + 0.2;
  const MORE = c2 + 0.42;                            // “蛮好用”
  const back = q(t, END - 0.5, END - 1 / 60);   // 末帧正好 0.86                 // 整体退到 0.86

  const cardOut = press;
  return <Frame brand={false}>
    {/* 仓库卡：被录屏窗压上来时往后退 */}
    {t < PLAY + 0.55 && <div style={{
      position: 'absolute', inset: 0, transformOrigin: '960px 560px', transform: `scale(${mix(1, 0.86, cardOut)})`,
      filter: cardOut > 0.01 ? `blur(${14 * cardOut}px)` : undefined, opacity: 1 - cardOut,
    }}>
      <RepoCard116 t={t} open={open} line={{ ...H_S01_S02_LINE, y: mix(H_S01_S02_LINE.y, CARD_TOP - H_S01_S02_LINE.h / 2, open) }} typeAt={TYPE_A} typeDur={TYPE_D} at={BADGES} top={mix(H_S01_S02_LINE.y + H_S01_S02_LINE.h / 2, CARD_TOP, open)} />
    </div>}

    {/* 主页录屏 + 胶囊：末尾整体退到 0.86 */}
    {t >= PLAY && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 540px', transform: `scale(${mix(1, H_S02_S03_SCALE, back)})`, opacity: clamp((t - PLAY) / 0.08) }}>
      <HomeGroup t={t} playAt={PLAY} markAt={MARK} pillAt={PILL} moreAt={MORE} press={press} />
    </div>}

    {/* 角标：仓库卡阶段在，录屏全屏时撤掉 */}
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - clamp((t - PLAY) / 0.2) }}><Brand /></div>

    <Sfx name="whoosh-short" at={0} volume={0.4} />
    <Sfx name="typing" at={TYPE_A} duration={Math.round(TYPE_D * 60) + 6} volume={0.4} />
    {BADGES.map((a, i) => <Sfx key={i} name="pop" at={a} volume={0.45} />)}
    <Sfx name="woosh" at={PLAY} volume={0.5} />
    <Sfx name="pop" at={PILL} volume={0.45} />
    <Sfx name="whoosh-short" at={MORE} volume={0.35} />
  </Frame>;
};
