// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S08 AI 进家：HomeView + 千问耳夹。
// 动作来源：开头 T12o ChapterZoom（穿过序号 03→04，收成左上章节头）；
// HomeView 产品卡 = ImgCard 落定（settle）+ 尺寸标注线（T14 数字落定的“线先画出、胶囊后落”）；
// 认出不同的人 = 117 PageView 按源像素取景 + INT02 Spotlight 逐个亮起头像；
// 屏幕操作 = 108 大播放组件外壳（ClipWindow）+ T09n 跳切（Siri 屏 → 手指点控家电），窗内推近到设备；
// 预订→发货 = T14 时间线两点依次落定；三款产品 = 118 S07 卡片逐张加入、每步整组居中 + C-common StampPill 盖章；
// 耳夹 → 语音气泡 = INT03 输入框打字机（跟口播打出两行，typing 音）；手机日程 = 竖屏 108 外壳（手机外框）+ INT02 Spotlight 亮“会议 12:00”，ding keep。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth, typed } from '../kit/theme';
import { Box, Brand, Frame, Sfx, Spotlight, abs, center, textBase, useT } from '../kit/ui';
import { cue, segSec } from '../lib/shell';
import { ChapterZoom, ImgCard, Clip, moveBox, sinkK, wd } from '../components/chap';
import { BlackPill, Check, Label, Shot, sinkStyle } from '../components/ep';
import { SourceTag } from '../components/g4';
import { CropImg, Phone, PHONE_BEZEL, StampPill, VClip, Wave, rowLayout } from './C-common';

const HERO_C: Box = { x: 610, y: 175, w: 700, h: 560 };
const HERO_L: Box = { x: 140, y: 300, w: 520, h: 416 };
const RC: Box = { x: 740, y: 190, w: 1020, h: 681 };
const HV_W: Box = { x: 140, y: 200, w: 1180, h: 664 };
// hv-knowledge.jpg（980×784）里屏幕的左上、右下角（源像素）
const SCR_A = { x: 264, y: 114 }, SCR_B = { x: 714, y: 584 };
// 千问三款产品图（透明底，按主体 bbox 裁）
const QW = [
  { src: 'media/stills/qwen-n1.png', w: 1600, h: 1200, crop: { x: 140, y: 290, w: 1410, h: 690 }, name: 'AI 眼镜' },
  { src: 'media/stills/qwen-n1pro.png', w: 1600, h: 1200, crop: { x: 140, y: 290, w: 1410, h: 690 }, name: 'AI 眼镜 Pro' },
  { src: 'media/stills/qwen-earbuds.png', w: 900, h: 900, crop: { x: 160, y: 120, w: 620, h: 690 }, name: '耳夹耳机' },
];
const QC_W = 470, QC_H = 400, QC_Y = 270, QC_GAP = 40;
// 耳夹 + 气泡 + 手机
// 气泡：左右内边距相等（BP），宽度按最长一行自适应
const L1 = '今天中午 12 点半有个会', L2 = '麻烦 12 点提醒我';
const BP = 40, BUB_W = Math.ceil(Math.max(textWidth(L1, 54), textWidth(L2, 54)) * 1.03) + BP * 2 + 16;
const EB_W = 400, PH_W = 380, PH_H = 740, G1 = 50, G2 = 60;
const PH_VIEW = { fx: 320, fy: 1150, s: 0.72 };

export const S08: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S08', n);
  const seg = segSec('S08');
  const endK = sinkK(t, seg);

  // ---------- 时间 ----------
  const heroAt = Math.min(c(1) - 0.2, 1.85);          // 章节胶囊收向左上时产品卡就开始落定，不留空白
  const dimAt = c(2) + 0.05;
  const leftK = quintic(t, c(3) - 0.1, c(3) + 0.5);
  const recAt = c(3) - 0.05;
  const partA = q(t, c(4) - 0.35, c(4) + 0.05);           // HomeView 静图组沉出
  const winAt = c(4) - 0.15;
  const winOut = q(t, c(5) - 0.35, c(5) + 0.05);
  const touchAt = wd('S08', 4, '帮你') - 0.15;
  const tlAt = c(5) - 0.05;
  const tlOut = q(t, c(6) - 0.35, c(6) + 0.05);
  const lineAt = wd('S08', 5, '十一月') - 0.15;
  const cardAt = [c(6) + 0.05, wd('S08', 6, '眼镜') + 0.05, wd('S08', 6, '耳夹') - 0.05];
  const stampAt = c(7) + 0.2;
  const focusK = quintic(t, c(8) + 0.05, c(8) + 0.65);       // 只留耳夹，移到左侧
  const bubAt = c(8) + 0.9;
  const phAt = c(12) - 0.1;
  const phK = quintic(t, phAt, phAt + 0.6);
  const spotAt = c(12) + 1.15;
  const clipOn = (t >= winAt && winOut < 1) || (t >= phAt && t < seg - 0.15);

  // ---------- 产品卡布局 ----------
  const ks = cardAt.map((a) => settle(t, a, 0.5));
  const xs = rowLayout([QC_W, QC_W, QC_W], ks, QC_GAP);
  // 第二阶段：耳夹卡 + 气泡 (+ 手机)
  const tot1 = EB_W + G1 + BUB_W, tot2 = tot1 + G2 + PH_W;
  const x0 = mix(960 - tot1 / 2, 960 - tot2 / 2, phK);
  const EB: Box = { x: x0, y: 300, w: EB_W, h: EB_W };
  const BUB: Box = { x: x0 + EB_W + G1, y: 350, w: BUB_W, h: 300 };
  const PH: Box = { x: x0 + tot1 + G2, y: 140, w: PH_W, h: PH_H };
  const ebBox = moveBox({ x: xs[2], y: QC_Y, w: QC_W, h: QC_H }, EB, focusK);

  // 屏幕内坐标：源像素 → 屏幕像素（手机屏）
  const scrW = PH_W - PHONE_BEZEL * 2, scrH = PH_H - PHONE_BEZEL * 2;
  const toScr = (sx: number, sy: number) => ({ x: PH.x + PHONE_BEZEL + scrW / 2 + (sx - PH_VIEW.fx) * PH_VIEW.s, y: PH.y + PHONE_BEZEL + scrH / 2 + (sy - PH_VIEW.fy) * PH_VIEW.s });
  const rowA = toScr(70, 1185), rowB = toScr(760, 1320);

  // hero 屏幕对角线（屏幕坐标）
  const hero = moveBox(HERO_C, HERO_L, leftK);
  const hk = hero.w / 980;
  const dA = { x: hero.x + SCR_A.x * hk, y: hero.y + SCR_A.y * hk }, dB = { x: hero.x + SCR_B.x * hk, y: hero.y + SCR_B.y * hk };
  const dimDraw = p(t, dimAt, dimAt + 0.5);
  const dimOut = q(t, c(3) - 0.25, c(3) + 0.05);

  // 认出不同的人：头像逐个亮，最后落在屏内头像 + 问候
  const AV = [{ x: 375, y: 62 }, { x: 470, y: 62 }, { x: 556, y: 97 }, { x: 597, y: 174 }, { x: 597, y: 258 }];
  const avStep = 0.22;
  const avI = Math.floor((t - (recAt + 0.45)) / avStep);
  const finalAt = recAt + 0.45 + AV.length * avStep;
  const spotRects = t < finalAt ? (avI >= 0 ? [{ x: AV[Math.min(avI, 4)].x - 26, y: AV[Math.min(avI, 4)].y - 26, w: 52, h: 52 }] : [])
    : [{ x: 420, y: 176, w: 52, h: 52 }, { x: 110, y: 180, w: 135, h: 40 }];
  const spotAmt = p(t, recAt + 0.4, recAt + 0.6) * (1 - p(t, c(4) - 0.4, c(4) - 0.2));

  return <Frame brand={false}>
    {!clipOn && <Brand />}
    <ChapterZoom t={t} prev={3} now={4} at={0} />

    <div style={endK > 0 ? sinkStyle(endK) : { position: 'absolute', inset: 0 }}>
      {/* c1–c3：HomeView 产品卡 + 7 英寸 + 认出不同的人 */}
      {t >= heroAt && partA < 1 && <div style={partA > 0 ? sinkStyle(partA) : { position: 'absolute', inset: 0 }}>
        {(() => {
          const e = settle(t, heroAt, 0.55);
          return <div style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 70}px)` }}>
            <ImgCard src="media/stills/hv-knowledge.jpg" box={hero} radius={32} />
          </div>;
        })()}
        <BlackPill t={t} cx={mix(960, HERO_L.x + HERO_L.w / 2, leftK)} cy={mix(815, HERO_L.y + HERO_L.h + 70, leftK)} text="Apple HomeView" size={mix(60, 44, leftK)} at={heroAt + 0.3} />
        {/* 7 英寸：对角标注线 + 胶囊 */}
        {t >= dimAt && dimOut < 1 && <>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - dimOut, zIndex: 40 }}>
            <line x1={dA.x} y1={dA.y} x2={mix(dA.x, dB.x, dimDraw)} y2={mix(dA.y, dB.y, dimDraw)} stroke={S.accent} strokeWidth={7} strokeLinecap="round" strokeDasharray="18 12" />
            <circle cx={dA.x} cy={dA.y} r={11} fill={S.accent} />
            {dimDraw > 0.98 && <circle cx={dB.x} cy={dB.y} r={11} fill={S.accent} />}
          </svg>
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - dimOut }}>
            <BlackPill t={t} cx={HERO_C.x + HERO_C.w + 190} cy={(dA.y + dB.y) / 2} text="7 英寸" keyWord="7" size={72} at={dimAt + 0.35} />
          </div>
        </>}
        {/* 认出不同的人：hv-recog 推近 + 头像逐个亮 */}
        {t >= recAt && (() => {
          const e = settle(t, recAt, 0.55);
          const v = { fx: 326.5, fy: 218, s: RC.w / 653 };
          return <div style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3), transform: `translateX(${(1 - clamp(e)) * 160}px)` }}>
            <Shot src="media/stills/hv-recog.jpg" w={653} h={436} box={RC} view={v} radius={32}>
              {/* 屏内“照片”小组件里是真人照片：磨砂盖住 */}
              <div style={{ position: 'absolute', left: 300, top: 238, width: 172, height: 172, borderRadius: 16, backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', background: 'rgba(240,226,220,0.55)' }} />
              <Spotlight rects={spotRects} amount={spotAmt} dim={0.55} pad={4} radius={26} feather={4} />
            </Shot>
          </div>;
        })()}
        <Label t={t} at={recAt + 0.5} x={HERO_L.x + HERO_L.w / 2} y={HERO_L.y - 112} anchor="center" text="认出家里不同的人" size={44} dark />
      </div>}

      {/* c4：屏幕操作（Siri 屏 → 手指点控家电），窗内推近到设备 */}
      {t >= winAt && winOut < 1 && <div style={winOut > 0 ? sinkStyle(winOut) : { position: 'absolute', inset: 0 }}>
        {(() => {
          const e = settle(t, winAt, 0.55);
          const s0 = HV_W.w / 1920;
          return <div style={{ position: 'absolute', inset: 0, opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 90}px)` }}>
            <Clip src="media/clips/homeview.mp4" at={winAt} until={touchAt} from={22.05} box={HV_W} radius={28}
              view={{ fx: mix(960, 965, quintic(t, winAt + 0.2, winAt + 0.8)), fy: mix(540, 500, quintic(t, winAt + 0.2, winAt + 0.8)), s: mix(s0, 1.55, quintic(t, winAt + 0.2, winAt + 0.8)) }} />
            <Clip src="media/clips/homeview.mp4" at={touchAt} until={c(5) + 0.1} from={139.42} rate={0.9} box={HV_W} radius={28}
              view={{ fx: 760, fy: 520, s: 0.95 }} />
          </div>;
        })()}
        <Label t={t} at={c(4) + 0.15} x={1560} y={360} anchor="center" text="Siri 聊天" size={52} dark />
        <Label t={t} at={wd('S08', 4, '控家电') - 0.05} x={1560} y={520} anchor="center" text="控家电" size={52} dark />
      </div>}

      {/* c5：预订 → 发货 时间线 */}
      {t >= tlAt && tlOut < 1 && <div style={tlOut > 0 ? sinkStyle(tlOut) : { position: 'absolute', inset: 0 }}>
        {(() => {
          const e = settle(t, tlAt, 0.5);
          const L = 560, R = 1360, Y = 560;
          const ln = quintic(t, lineAt, lineAt + 0.6);
          const d2 = settle(t, lineAt + 0.55, 0.45);
          const dot = (x: number, k: number, dark: boolean) => <div style={{ position: 'absolute', left: x - 30, top: Y - 30, width: 60, height: 60, borderRadius: 30, background: dark ? S.accent : S.dark,
            boxShadow: '0 8px 18px rgba(0,0,0,0.2)', transform: `scale(${mix(0.3, 1, clamp(k))})`, opacity: clamp(k * 3) }} />;
          const lab = (x: number, k: number, date: string, what: string, hl: boolean) => <>
            <div style={{ position: 'absolute', left: x - 200, width: 400, top: Y - 190, textAlign: 'center', ...textBase(104, 900), color: hl ? S.accent : S.ink, opacity: clamp(k * 3), transform: `translateY(${(1 - clamp(k)) * 30}px)`, fontVariantNumeric: 'tabular-nums' }}>{date}</div>
            <div style={{ position: 'absolute', left: x - 200, width: 400, top: Y + 60, textAlign: 'center', ...textBase(56, 900), color: S.ink, opacity: clamp(k * 3) }}>{what}</div>
          </>;
          return <>
            <div style={{ position: 'absolute', left: L, top: Y - 7, width: (R - L) * ln, height: 14, borderRadius: 7, background: S.dark }} />
            <div style={{ position: 'absolute', left: L, top: Y - 4, width: R - L, height: 8, borderRadius: 4, background: '#e6e6ea', opacity: clamp(e * 3), zIndex: -1 }} />
            {dot(L, e, false)}{lab(L, e, '10.13', '开放预订', false)}
            {dot(R, d2, true)}{t >= lineAt + 0.55 && lab(R, d2, '11.13', '才发货', true)}
            {/* 小产品图跟着走（第二个变化） */}
            <div style={{ position: 'absolute', left: mix(L, R, ln) - 110, top: Y - 420, width: 220, height: 176, opacity: clamp(e * 3) }}>
              <Img src={staticFile('media/stills/hv-touch.jpg')} style={{ width: 220, height: 176, objectFit: 'cover', borderRadius: 18, boxShadow: S.shadow }} />
            </div>
          </>;
        })()}
      </div>}

      {/* c6–c7：千问三款产品，逐张加入、整组居中；c7 盖章 */}
      {t >= cardAt[0] && QW.map((m, i) => {
        if (t < cardAt[i]) return null;
        const k = ks[i];
        const isEb = i === 2;
        const out = isEb ? 0 : q(t, c(8) - 0.05, c(8) + 0.4);
        if (out >= 1) return null;
        const b: Box = isEb ? ebBox : { x: xs[i], y: QC_Y, w: QC_W, h: QC_H };
        return <div key={i} style={{ ...abs(b), borderRadius: 32, background: '#fff', boxShadow: S.shadow, opacity: clamp(k * 3), overflow: 'hidden',
          transform: `translateY(${(1 - clamp(k)) * 60 + out * out * 700}px)`, zIndex: isEb ? 30 : 20 }}>
          <CropImg src={m.src} w={m.w} h={m.h} crop={m.crop} box={{ x: 30, y: 26, w: b.w - 60, h: b.h - 120 }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center', ...textBase(40, 900), color: S.ink }}>{m.name}</div>
        </div>;
      })}
      {t >= stampAt && focusK < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - q(t, c(8) - 0.1, c(8) + 0.15) }}>
        <StampPill t={t} at={stampAt} cx={960} cy={QC_Y + QC_H + 100} text="10.13 开卖" keyWord="开卖" size={60} rot={-4} />
      </div>}

      {/* c9–c11：语音气泡，跟口播打字 */}
      {t >= bubAt && (() => {
        const e = settle(t, bubAt, 0.5);
        const l1 = L1, l2 = L2;
        const s1 = typed(l1, t, c(10) + 0.05, c(10) + 1.25), s2 = typed(l2, t, c(11) + 0.05, c(11) + 1.15);
        const listening = t < c(12) ? 1 : 1 - p(t, c(12), c(12) + 0.3);
        const hl = (s: string, key: string) => { const i = s.indexOf(key); return i < 0 ? s : <>{s.slice(0, i)}<span style={{ color: S.accent }}>{key}</span>{s.slice(i + key.length)}</>; };
        return <div style={{ ...abs(BUB), borderRadius: 36, background: '#fff', boxShadow: S.shadow, opacity: clamp(e * 3), transform: `translateX(${(1 - clamp(e)) * -60}px)`, transformOrigin: '0 50%', zIndex: 30 }}>
          {/* 气泡尾巴指向耳夹 */}
          <div style={{ position: 'absolute', left: -18, top: 130, width: 40, height: 40, background: '#fff', transform: 'rotate(45deg)', borderRadius: 6 }} />
          <div style={{ position: 'absolute', left: BP, top: 36, height: 60, display: 'flex', alignItems: 'center', gap: 18 }}>
            <svg width={40} height={40} viewBox="0 0 24 24"><rect x={8} y={2} width={8} height={13} rx={4} fill={S.ink} /><path d="M5 11 a7 7 0 0 0 14 0 M12 18 L12 22" stroke={S.ink} strokeWidth={2.2} fill="none" strokeLinecap="round" /></svg>
            <span style={{ ...textBase(34, 600), color: S.muted }}>对着耳机说</span>
          </div>
          <div style={{ opacity: 0.25 + 0.75 * listening }}><Wave t={t} box={{ x: BUB_W - BP - 190, y: 36, w: 190, h: 60 }} n={12} live={listening} seed={3} /></div>
          {t >= c(9) + 0.6 && t < c(10) + 0.05 && <div style={{ position: 'absolute', left: BP, top: 116, ...textBase(54, 900), color: S.faint, opacity: p(t, c(9) + 0.6, c(9) + 0.9) }}>“哎，”</div>}
          <div style={{ position: 'absolute', left: BP, top: 116, ...textBase(54, 900), color: S.ink }}>{hl(s1, '12 点半')}</div>
          <div style={{ position: 'absolute', left: BP, top: 196, ...textBase(54, 900), color: S.ink }}>{hl(s2, '12 点')}</div>
        </div>;
      })()}

      {/* c12：手机日程 */}
      {t >= phAt && (() => {
        const e = clamp(settle(t, phAt, 0.55));
        const spot = p(t, spotAt, spotAt + 0.3);
        return <>
          <Phone box={PH} style={{ opacity: clamp(e * 3), transform: `translateX(${(1 - e) * 220}px)` }}>
            <VClip src="media/clips/qwen-clip.mp4" box={{ x: 0, y: 0, w: scrW, h: scrH }} at={phAt} until={seg + 0.1} from={21.0} rate={0.85} view={PH_VIEW} />
            <Spotlight rects={[{ x: rowA.x - PH.x - PHONE_BEZEL, y: rowA.y - PH.y - PHONE_BEZEL, w: rowB.x - rowA.x, h: rowB.y - rowA.y }]} amount={spot} dim={0.55} radius={20} pad={6} />
          </Phone>
          {e >= 1 && <Check x={PH.x + PH.w - 4} y={(rowA.y + rowB.y) / 2} r={34} t={t} at={spotAt + 0.15} dark />}
        </>;
      })()}
    </div>

    <SourceTag t={t} at={heroAt} out={c(5) - 0.3} text="Apple" />
    <SourceTag t={t} at={cardAt[0]} out={phAt - 0.2} text="千问官网" />
    <SourceTag t={t} at={phAt} out={seg - 0.4} text="三湘都市报" />

    <Sfx name="woosh" at={0.05} />
    <Sfx name="pop" at={1.05} />
    <Sfx name="whoosh-short" at={1.75} />
    <Sfx name="whoosh-short" at={heroAt} />
    <Sfx name="pop" at={heroAt + 0.3} />
    <Sfx name="slide" at={dimAt} volume={0.4} />
    <Sfx name="pop" at={dimAt + 0.35} />
    <Sfx name="woosh" at={c(3) - 0.1} />
    <Sfx name="pop" at={recAt + 0.5} />
    <Sfx name="whoosh-short" at={winAt} />
    <Sfx name="pop" at={c(4) + 0.15} />
    <Sfx name="pop" at={wd('S08', 4, '控家电') - 0.05} />
    <Sfx name="woosh" at={tlAt} />
    <Sfx name="slide" at={lineAt} volume={0.4} />
    <Sfx name="pop" at={lineAt + 0.55} />
    <Sfx name="pop" at={cardAt[0]} />
    <Sfx name="pop" at={cardAt[1]} />
    <Sfx name="pop" at={cardAt[2]} />
    <Sfx name="click" at={stampAt} />
    <Sfx name="woosh" at={c(8) + 0.05} />
    <Sfx name="pop" at={bubAt} />
    <Sfx name="typing" at={c(10) + 0.05} duration={72} volume={0.4} />
    <Sfx name="typing" at={c(11) + 0.05} duration={66} volume={0.4} />
    <Sfx name="whoosh-short" at={phAt} />
    <Sfx name="ding" at={spotAt} keep duration={90} />
  </Frame>;
};
