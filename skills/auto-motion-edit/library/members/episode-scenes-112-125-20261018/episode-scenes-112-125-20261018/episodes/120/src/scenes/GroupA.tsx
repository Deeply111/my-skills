// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// A 组：S01 开场、S02–S03 第一块“前端”。本期场景级定制，动作来源逐段写在各场景上方。
// 交接：S01 末 = 五张章节卡轻压（直切 INSERT）；S02 首帧 = INSERT 末帧大黑卡；S02 末 = 五张 d01-v1 卡一排（CARDS5）= S03 首帧；
//       S03 末 0.4s 内容沉出，只剩白底 + 左上 ChapterHeader(1)（= S04 首帧）。
import React from 'react';
import { Img, staticFile } from 'remotion';
import { S, clamp, mix, p, q, quintic, settle, textWidth, typed } from '../kit/theme';
import { Box, Brand, ClickRing, Cursor, Frame, Sfx, Spotlight, abs, between, center, textBase, useT } from '../kit/ui';
import { cue, page, segSec } from '../lib/shell';
import { BlackPill, FrostFocus, FrostLayer, Label, Shot, View, sinkStyle, viewAt } from '../components/ep';
import { CHAPTERS, ChapterHeader, ClipWindow, INSERT_LAST_CARD, MarkIcon, ModelChip, SourceTag, VerdictChip, modelChipWidth } from '../components/g4';

// ---------- 小工具 ----------
/** 句内词卡点：本段第 n 句里 word 的大致起点（按字宽在句首尾之间插值；口播重配后自动跟上，不手填秒数） */
const wd = (id: string, n: number, word: string) => {
  const c = page(id).cues[n];
  const w = (s: string) => Array.from(s).reduce((a, ch) => a + (/[\u0000-\u00ff]/.test(ch) ? (ch === ' ' ? 0.15 : 0.5) : 1), 0);
  const i = c.text.indexOf(word);
  if (i < 0) throw new Error(`wd: “${word}” not in ${id}#${n} “${c.text}”`);
  return c.start + (c.end - c.start) * w(c.text.slice(0, i)) / w(c.text);
};
/** 无过冲的“砸下”：从 k 倍落到 1 */
const slam = (t: number, at: number, d = 0.28, k = 1.55) => {
  const e = p(t, at, at + d);
  return { s: mix(k, 1, e), o: clamp((t - at) / 0.06), e };
};
const RED = '#8a8a92';

/** 提示词输入框（S02 测试方法、S03 提意见同一个对象）：白底大圆角、打字机 + 光标、右下黑色发送钮。不画任何产品品牌。 */
function PromptBox({ box, text, t, fs = 40, caret = true, sendAt = 1e9, placeholder = '' }: {
  box: Box; text: string; t: number; fs?: number; caret?: boolean; sendAt?: number; placeholder?: string;
}) {
  const blink = Math.floor(t * 2.4) % 2 === 0;
  const press = t >= sendAt && t < sendAt + 0.16 ? 1 : 0;
  const B = 64;
  return <div style={{ ...abs(box), background: '#fff', borderRadius: 40, boxShadow: '0 16px 34px rgba(0,0,0,0.12), 0 0 0 1.5px rgba(0,0,0,0.06)' }}>
    <div style={{ position: 'absolute', left: 40, right: 120, top: box.h / 2 - fs * 0.7, ...textBase(fs, 600), lineHeight: 1.4, color: text ? S.ink : '#b9b9be' }}>
      {text || placeholder}
      {caret && <span style={{ display: 'inline-block', width: 3, height: fs * 1.05, marginLeft: 3, verticalAlign: 'middle', background: blink ? S.ink : 'transparent' }} />}
    </div>
    <div style={{ position: 'absolute', right: 26, top: box.h / 2 - B / 2, width: B, height: B, borderRadius: B / 2, background: S.dark, ...center, transform: `scale(${1 - 0.1 * press})` }}>
      <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" /></svg>
    </div>
  </div>;
}

/** 静帧卡（白底圆角阴影 + 图片 cover） */
function ImgCard({ src, box, style, radius = 22, pos = 'center top', inner }: { src: string; box: Box; style?: React.CSSProperties; radius?: number; pos?: string; inner?: string }) {
  return <div style={{ ...abs(box), borderRadius: radius, overflow: 'hidden', background: '#fff', boxShadow: '0 18px 34px rgba(0,0,0,0.16)', ...style }}>
    <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: inner }} />
  </div>;
}

// ======================================================================
// S01 开场（19.0s）
// 动作来源：c0 = T20g 发布会式揭示（logo 旋转放射 + 名字逐字揭开 + 模型名黑胶囊砸下；116 S01 写法，入场改 settle 无过冲）；
// c1 = T20j 黑底快切（黑胶囊反向撑满成黑幕 → 关键词砸出）+ T18f 卡片倒出（Flash 小胶囊一个个堆上来）；
// c2 = T05 划掉/盖章的“跌落”：黑幕收成神坛台座（T20j 黑面变形同一对象），logo 从台座上掉下，豆包 logo 并排 + 盖章胶囊；
// c3 = T20i 细节拉远（官方博客首屏从标题局部拉到全貌）+ T01f 黑胶囊砸下；c4 = FrostLayer（白）上 logo + 问题胶囊；
// c5–6 = 119 TILE 章节卡一排（按口播逐张点亮）。
// ======================================================================
const CH_CARD = (i: number): Box => { const w = 300, gap = 40; return { x: 960 - (5 * w + 4 * gap) / 2 + i * (w + gap), y: 300, w, h: 330 }; };

function ChapterCard({ i, box, lit, t, at }: { i: number; box: Box; lit: number; t: number; at: number }) {
  const e = settle(t, at, 0.5);
  if (t < at) return null;
  const ch = CHAPTERS[i];
  return <div style={{ ...abs(box), borderRadius: 34, background: lit > 0.5 ? S.dark : '#fff', boxShadow: S.shadow, ...center, flexDirection: 'column', gap: 30,
    opacity: clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 70}px)` }}>
    <div style={{ width: 92, height: 92, borderRadius: 46, background: lit > 0.5 ? '#fff' : S.dark, ...center }}>
      <span style={{ ...textBase(50, 900), color: lit > 0.5 ? S.ink : '#fff' }}>{ch.n}</span>
    </div>
    <span style={{ ...textBase(ch.name.length > 3 ? 54 : 62, 900), color: lit > 0.5 ? '#fff' : S.ink }}>{ch.name}</span>
  </div>;
}

export const S01: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S01', n);
  const END = segSec('S01');
  // ---- 时间点（词级）----
  const LOGO = 0.0, WM_A = 0.3, WM_B = 1.0, ARGON = wd('S01', 0, '4'), DONE = wd('S01', 0, '终于');
  const BLACK = c(1) - 0.32;                     // 黑胶囊撑满成黑幕
  const GOD = c(1) + 0.02;                       // “曾经的神”
  const FLASH0 = wd('S01', 1, '只');                // Flash 小胶囊开始堆
  const PED = c(2) - 0.2;                        // 黑幕收成台座
  const FALL = wd('S01', 2, '跌落');                  // 跌落
  const DOUBAO = Math.max(wd('S01', 2, '被') + 0.15, FALL + 1.0);         // 豆包 logo 并排；盖章在“美国”
  const BLOG = c(3) + 0.15;                      // 博客窗口
  const GOOGLE = wd('S01', 3, '谷歌'), FLAG = wd('S01', 3, '新一代');
  const ASK = c(4);
  const CARDS = c(5);
  const CARD_AT = [wd('S01', 5, '前端'), wd('S01', 5, '游戏'), wd('S01', 5, '照图复刻'), wd('S01', 5, '长任务'), wd('S01', 5, '写作')];
  const SPLIT = wd('S01', 6, '拆');

  // ---- A：发布会揭示（白底）----
  const ROW_CY = 380;
  const logoIn = p(t, LOGO, LOGO + 0.5);
  const glow = clamp((t - 0.05) / 1.0);
  // 文字标：Gemini wordmark（1920×709，星形在右上）按宽 900 显示，左→右逐步揭开
  const WMW = 900, WMH = WMW * 709 / 1920;
  const reveal = p(t, WM_A, WM_B);
  const argon = slam(t, ARGON, 0.3, 1.6);
  // 字标后面直接接一个“4”（同字标大字、渐变），整行居中；黑幕从这个“4”撑满
  const FOUR_FS = 300, FOUR_W = 190, ROW_W = WMW + 24 + FOUR_W;
  const WM_X = 960 - ROW_W / 2, FOUR_X = WM_X + WMW + 24;
  const WM_BASE = ROW_CY - WMH / 2 + WMH * 0.985;   // 字标字母底线
  const FOURBOX: Box = { x: FOUR_X - 10, y: WM_BASE - FOUR_FS * 0.78, w: FOUR_W + 20, h: FOUR_FS * 0.82 };
  // 黑胶囊撑满成黑幕（同一对象）
  const fill = q(t, BLACK, BLACK + 0.34);
  const pillBox: Box = between(FOURBOX, { x: 0, y: 0, w: 1920, h: 1080 }, fill);
  // ---- B：黑幕 + 曾经的神 + Flash ----
  const god = slam(t, GOD, 0.26, 1.35);
  const godUp = quintic(t, FLASH0 - 0.25, FLASH0 + 0.3);
  const FL = [0, 1, 2, 3, 4, 5, 6].map((i) => FLASH0 + i * 0.17);
  const FL_POS = [[-560, 0, -7], [-180, 70, 5], [230, 10, -4], [600, 80, 8], [-380, 180, 4], [60, 200, -6], [470, 210, 3]];
  // ---- C：黑幕收成台座 ----
  const ped = q(t, PED, PED + 0.45);
  const PEDBOX: Box = { x: 960 - 330, y: 600, w: 660, h: 120 };
  const blackBox: Box = between({ x: 0, y: 0, w: 1920, h: 1080 }, PEDBOX, ped);
  const fallT = clamp((t - FALL) / 0.75);
  const GLOGO_PED = { x: 960, y: 600 - 150 };   // 台座上 logo 中心
  // 一行居中：星形(220) + “=”(100) + “美国豆包”胶囊(520)，间距 60
  const EQ_L = { x: 960 - 480 + 110, y: 470 }, EQ_X = 960 - 480 + 220 + 60 + 50, PILL_CX = 960 + 480 - 260;
  const land = quintic(t, FALL + 0.75, FALL + 1.2);
  const gx = mix(GLOGO_PED.x, mix(GLOGO_PED.x + 120, EQ_L.x, land), clamp(fallT * 1.4));
  const gyFall = GLOGO_PED.y + fallT * fallT * 560;
  const gy = t < FALL + 0.75 ? gyFall : mix(GLOGO_PED.y + 560, EQ_L.y, land);
  const grot = t < FALL ? 0 : mix(0, 200, clamp(fallT)) * (1 - land) + land * 360;
  const pedOut = q(t, FALL + 0.5, FALL + 0.9);
  const dbE = settle(t, DOUBAO - 0.35, 0.5);
  const STAMP = wd('S01', 2, '美国') - 0.1;
  const stamp = slam(t, STAMP, 0.25, 1.7);
  // ---- D：官方博客 ----
  const blogIn = settle(t, BLOG, 0.6);
  const sceneCOut = q(t, BLOG - 0.1, BLOG + 0.3);
  const WIN: Box = { x: 210, y: 120, w: 1500, h: 844 };
  const blogView: View = viewAt(t, { fx: 925, fy: 245, s: 2.4 }, [{ t: BLOG + 0.35, to: { fx: 960, fy: 540, s: WIN.w / 1920 }, dur: 0.75 }, { t: FLAG - 0.1, to: { fx: 930, fy: 330, s: 1.05 }, dur: 0.6 }]);
  // ---- E：问题 ----
  // ---- F：章节卡 ----
  const blogOut = q(t, CARDS - 0.2, CARDS + 0.25);
  const split = quintic(t, SPLIT, SPLIT + 0.5);
  const press = q(t, END - 0.32, END - 0.05);

  const darkCorner = t >= BLACK + 0.15 && t < PED + 0.2;
  const clipOn = t >= BLOG + 0.2 && t < CARDS;   // 博客截图作主内容时关角标

  return <Frame brand={false}>
    {/* A：logo + 文字标 +“4”（口播只念 Gemini 4） */}
    {t < BLACK + 0.4 && <>
      {glow < 1 && <div style={{ position: 'absolute', left: 960 - 300, top: ROW_CY - 300, width: 600, height: 600, borderRadius: 300,
        background: 'radial-gradient(circle, #4e8cf3aa 0%, #9b72cb55 38%, #ffffff00 70%)', transform: `scale(${mix(0.3, 2.6, p(t, 0.05, 0.95))})`, opacity: 1 - glow * glow }} />}
      <div style={{ position: 'absolute', left: WM_X, top: ROW_CY - WMH / 2, width: WMW, height: WMH, opacity: 1 - fill,
        clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`, zIndex: 2 }}>
        <Img src={staticFile('media/logo-gemini-wordmark.png')} style={{ width: WMW, height: WMH }} />
      </div>
      {/* 星形先到：中央旋转放射，再飞进文字标右上星的位置（之后由文字标自带的星接替） */}
      {(() => {
        const fly = quintic(t, WM_A - 0.05, WM_A + 0.45);
        const SX = WM_X + WMW * 0.69, SY = ROW_CY - WMH / 2 + WMH * 0.205, SS = WMW * 0.146;
        const size = mix(240, SS, fly), x = mix(960, SX, fly), y = mix(ROW_CY + 40, SY, fly);
        const o = logoIn * (1 - clamp((reveal - 0.66) / 0.08));
        if (o <= 0) return null;
        return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, zIndex: 3,
          transform: `rotate(${mix(-150, 0, logoIn)}deg) scale(${mix(0.2, 1, logoIn)})`, opacity: o }}>
          <Img src={staticFile('media/logo-gemini.png')} style={{ width: size, height: size }} />
        </div>;
      })()}
    </>}
    {t >= ARGON && fill < 1 && <div style={{ position: 'absolute', left: FOUR_X, top: WM_BASE - FOUR_FS * 0.86, width: FOUR_W, height: FOUR_FS, zIndex: 4,
      transform: `scale(${argon.s})`, transformOrigin: '50% 80%', opacity: argon.o * (1 - clamp(fill * 3)) }}>
      <span style={{ ...textBase(FOUR_FS, 900), lineHeight: 1, display: 'block', background: 'linear-gradient(180deg, #8f6fd6 0%, #c9607f 100%)',
        WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>4</span>
    </div>}
    {t >= BLACK && ped < 1 && <div style={{ ...abs(pillBox), borderRadius: mix(30, 0, fill), background: S.dark, opacity: clamp(fill * 4), zIndex: 5 }} />}
    {t >= DONE && fill < 0.3 && <div style={{ position: 'absolute', left: 0, right: 0, top: ROW_CY + WMH / 2 + 60, textAlign: 'center', zIndex: 6,
      opacity: p(t, DONE, DONE + 0.25) * (1 - clamp(fill * 4)), transform: `translateY(${(1 - p(t, DONE, DONE + 0.3)) * 24}px)` }}>
      <span style={{ ...textBase(96, 900), color: S.ink }}>终于<span style={{ color: S.accent }}>发布</span>了</span>
    </div>}

    {/* B：黑幕（由胶囊撑满）→ C：收成台座 */}
    {t >= BLACK + 0.33 && pedOut < 1 && <div style={{ ...abs(blackBox), background: S.dark, borderRadius: mix(0, 26, ped), zIndex: 4,
      boxShadow: ped > 0.5 ? '0 20px 34px rgba(0,0,0,0.22)' : 'none', opacity: 1 - pedOut, transform: `translateY(${pedOut * 200}px)` }} />}
    {t >= GOD && ped < 1 && <div style={{ position: 'absolute', inset: 0, zIndex: 6, opacity: 1 - clamp(ped * 2.5) }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: mix(540, 250, godUp) - 120, height: 240, ...center }}>
        <span style={{ ...textBase(mix(240, 150, godUp), 400, S.display), color: '#fff', transform: `scale(${god.s})`, opacity: god.o, lineHeight: 1 }}>曾经的<span style={{ color: S.accentDark }}>神</span></span>
      </div>
      {FL.map((a, i) => {
        if (t < a) return null;
        const e = settle(t, a, 0.35);
        const [dx, dy, r] = FL_POS[i];
        return <div key={i} style={{ position: 'absolute', left: 960 + dx - 150, top: 470 + dy - 52, width: 300, height: 104, borderRadius: 52, background: '#fff', ...center, gap: 14,
          transform: `translateY(${(1 - clamp(e)) * 420}px) rotate(${r}deg)`, opacity: clamp(e * 3), boxShadow: '0 12px 24px #0006' }}>
          <Img src={staticFile('media/logo-gemini.png')} style={{ width: 46, height: 46 }} />
          <span style={{ ...textBase(50, 900), color: S.ink }}>Flash</span>
        </div>;
      })}
    </div>}
    {/* C：台座上的 Gemini logo 掉下 → 与豆包并排“=” */}
    {t >= PED + 0.25 && t < BLOG + 0.4 && <div style={{ position: 'absolute', inset: 0, zIndex: 7, opacity: 1 - sceneCOut, transform: `translateY(${sceneCOut * 120}px)` }}>
      {pedOut < 1 && <div style={{ position: 'absolute', left: PEDBOX.x, top: PEDBOX.y + 26 + pedOut * 200, width: PEDBOX.w, textAlign: 'center', opacity: p(t, PED + 0.35, PED + 0.6) * (1 - pedOut) }}>
        <span style={{ ...textBase(56, 400, S.display), color: '#fff' }}>神坛</span>
      </div>}
      <div style={{ position: 'absolute', left: gx - 110, top: gy - 110, width: 220, height: 220, transform: `rotate(${grot}deg) scale(${mix(0.4, 1, settle(t, PED + 0.25, 0.5))})` }}>
        <Img src={staticFile('media/logo-gemini.png')} style={{ width: 220, height: 220 }} />
      </div>
      {t >= DOUBAO - 0.35 && <>
        <div style={{ position: 'absolute', left: EQ_X - 50, top: EQ_L.y - 50, width: 100, height: 100, ...center, opacity: clamp(dbE * 3) }}>
          <span style={{ ...textBase(110, 900), color: S.ink, lineHeight: 1 }}>=</span>
        </div>
      </>}
      {t >= STAMP && <div style={{ position: 'absolute', left: PILL_CX - 260, top: EQ_L.y - 80, width: 520, height: 160, borderRadius: 80, background: S.dark, boxShadow: S.capsuleShadow, ...center,
        transform: `rotate(-4deg) scale(${stamp.s})`, opacity: stamp.o }}>
        <span style={{ ...textBase(96, 400, S.display), color: '#fff' }}>美国<span style={{ color: S.accentDark }}>豆包</span></span>
      </div>}
    </div>}

    {/* D：官方博客首屏（标题局部 → 拉远全貌 → 推回标题），“新一代旗舰”砸下；E：白磨砂 + logo + 问题胶囊 */}
    {t >= BLOG && blogOut < 1 && <div style={{ position: 'absolute', inset: 0, zIndex: 9, opacity: 1 - blogOut, transform: `translateY(${blogOut * 140}px) scale(${mix(1, 0.94, blogOut)})` }}>
      <div style={{ position: 'absolute', inset: 0, opacity: clamp(blogIn * 3), transform: `translateY(${(1 - clamp(blogIn)) * 160}px)` }}>
        <Shot src="media/web/google-blog.png" w={1920} h={1080} box={WIN} view={blogView} radius={28} />
      </div>
      {t >= GOOGLE && <div style={{ position: 'absolute', left: WIN.x + 34, top: WIN.y + 30, width: 92, height: 92, borderRadius: 46, background: '#fff', boxShadow: '0 10px 22px #0002', ...center,
        transform: `scale(${mix(0.6, 1, settle(t, GOOGLE, 0.45))})`, opacity: clamp(settle(t, GOOGLE, 0.45) * 3) * (1 - q(t, ASK - 0.1, ASK + 0.2)) }}>
        <Img src={staticFile('media/logo-google.png')} style={{ width: 62, height: 62 }} />
      </div>}
      <BlackPill t={t} cx={960} cy={760} text="新一代旗舰" keyWord="旗舰" size={92} at={FLAG} out={ASK - 0.1} />
      <FrostLayer t={t} at={ASK} tone="light">
        {(() => {
          const e = settle(t, ASK + 0.08, 0.5), e2 = settle(t, ASK + 0.3, 0.5);
          const w = textWidth('能不能重振威风？', 96) + 200;
          return <>
            <div style={{ position: 'absolute', left: 960 - 95, top: 250, width: 190, height: 190, opacity: clamp(e * 3), transform: `scale(${mix(0.6, 1, clamp(e))}) rotate(${mix(-60, 0, clamp(e))}deg)` }}>
              <Img src={staticFile('media/logo-gemini.png')} style={{ width: 190, height: 190 }} />
            </div>
            <div style={{ position: 'absolute', left: 960 - w / 2, top: 500, width: w, height: 176, borderRadius: 88, background: S.dark, boxShadow: S.capsuleShadow, ...center,
              opacity: clamp(e2 * 3), transform: `translateY(${(1 - clamp(e2)) * 50}px)` }}>
              <span style={{ ...textBase(96, 400, S.display), color: '#fff' }}>能不能<span style={{ color: S.accentDark }}>重振威风</span>？</span>
            </div>
          </>;
        })()}
      </FrostLayer>
    </div>}
    {clipOn && <SourceTag t={t} at={BLOG + 0.3} out={CARDS - 0.2} text="blog.google · 2026-10-13" />}

    {/* F：五张章节卡，按口播逐张点亮；“拆”时整组拉开；末尾轻压交给 INSERT */}
    {t >= CARDS - 0.05 && <div style={{ position: 'absolute', inset: 0, zIndex: 12, transform: `scale(${1 - 0.04 * press})`, transformOrigin: '960px 470px' }}>
      {CHAPTERS.map((_, i) => {
        const b = CH_CARD(i);
        const dx = (i - 2) * 36 * split;
        const lift = i === 2 ? 0 : 0;
        return <ChapterCard key={i} i={i} t={t} at={CARDS + 0.2 + i * 0.06} lit={t >= CARD_AT[i] && t < SPLIT ? 1 : 0} box={{ ...b, x: b.x + dx, y: b.y - lift - split * 10 }} />;
      })}
      {t >= SPLIT && <div style={{ position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', opacity: p(t, SPLIT, SPLIT + 0.3) }}>
        <span style={{ ...textBase(60, 900), color: S.ink }}>一块一块<span style={{ color: S.accent }}>拆</span>给你看</span>
      </div>}
    </div>}

    <Brand dark={darkCorner} />
    {!clipOn && null}
    <Sfx name="woosh" at={0.02} volume={0.45} />
    <Sfx name="whoosh-short" at={ARGON} volume={0.45} />
    <Sfx name="pop" at={GOD} volume={0.5} />
    {FL.map((a, i) => i % 2 === 0 ? <Sfx key={i} name="pop" at={a} volume={0.3} /> : null)}
    <Sfx name="woosh" at={FALL} volume={0.45} />
    <Sfx name="pop" at={STAMP} volume={0.55} />
    <Sfx name="whoosh-short" at={BLOG} volume={0.4} />
    <Sfx name="pop" at={FLAG} volume={0.45} />
    <Sfx name="slide" at={ASK} volume={0.35} />
    {CARD_AT.map((a, i) => <Sfx key={`c${i}`} name="pop" at={a} volume={0.32} />)}
  </Frame>;
};

// ======================================================================
// S02 第一块：前端（37.5s）
// 动作来源：首帧 = INSERT 末帧大黑卡（119 Upscayl 写法），黑卡撑满成 T12k 翻页序号的黑窗（00→01 翻页，章节名逐行上推）→ 黑窗收成左上 ChapterHeader；
// c1–3 = T05 前后对比（以前 / 这次两栏，旧卡压暗）；c4–6 = INT03 输入框打字 + T18f 卡片分发（一个提示词分给四个模型）+ T05 划掉；
// c7–10 = 108 大播放窗 + 117 v2b 窗内推近 + Spotlight（INT02）；c11–13 = T20l 卡片快扫 → 五张一排 + T01f 黑胶囊盖章。
// ======================================================================
const FC_W = 270, FC_H = 380, FC_GAP = 26, FC_DIGIT = 330;
function FlipHalf({ d, part, style }: { d: string; part: 'top' | 'bottom'; style?: React.CSSProperties }) {
  return <div style={{ position: 'absolute', left: 0, top: part === 'top' ? 0 : FC_H / 2, width: FC_W, height: FC_H / 2, overflow: 'hidden', background: '#fff',
    borderRadius: part === 'top' ? `${S.radius}px ${S.radius}px 0 0` : `0 0 ${S.radius}px ${S.radius}px`, backfaceVisibility: 'hidden', ...style }}>
    <div style={{ position: 'absolute', left: 0, top: part === 'top' ? 0 : -FC_H / 2, width: FC_W, height: FC_H, ...center }}>
      <span style={{ ...textBase(FC_DIGIT, 900), lineHeight: 1, color: S.ink }}>{d}</span>
    </div>
  </div>;
}
function FlipCard({ from, to, flip }: { from: string; to: string; flip: number }) {
  const a = clamp(flip * 2), b = clamp(flip * 2 - 1), same = from === to;
  return <div style={{ position: 'relative', width: FC_W, height: FC_H, borderRadius: S.radius, boxShadow: '30px 22px 25px #0009' }}>
    <FlipHalf d={to} part="top" />
    <FlipHalf d={same || b >= 1 ? to : from} part="bottom" />
    {!same && a < 1 && <FlipHalf d={from} part="top" style={{ transformOrigin: '50% 100%', transform: `perspective(1400px) rotateX(${-90 * a}deg)`, zIndex: 2, filter: `brightness(${mix(1, 0.72, a)})` }} />}
    {!same && b > 0 && b < 1 && <FlipHalf d={to} part="bottom" style={{ transformOrigin: '50% 0%', transform: `perspective(1400px) rotateX(${90 * (1 - b)}deg)`, zIndex: 2, filter: `brightness(${mix(0.72, 1, b)})` }} />}
    <div style={{ position: 'absolute', left: 0, right: 0, top: FC_H / 2 - 2, height: 4, background: S.dark, zIndex: 3 }} />
  </div>;
}
/** 章节头宽度（与 ep.tsx ToolHeader 同算法，无 logo） */
const headerW = (name: string) => 14 + 64 + 18 + textWidth(name, 40) * 1.03 + 36;
const HEADER_BOX = (name: string): Box => ({ x: 70, y: 46, w: headerW(name), h: 92 });

/** T12k 翻页序号（本期适配）：黑窗由 fromBox 撑满 → 两张翻页卡 00→01 → 章节名上推 → 黑窗收成左上章节头。返回是否已交给常驻章节头。 */
function ChapterFlip({ t, ch, fromBox, flipAt, titleAt, collapseAt }: { t: number; ch: number; fromBox: Box; flipAt: number; titleAt: number; collapseAt: number }) {
  const name = CHAPTERS[ch - 1].name;
  const grow = q(t, 0.02, 0.42);
  const col = quintic(t, collapseAt, collapseAt + 0.5);
  const full: Box = { x: 0, y: 0, w: 1920, h: 1080 };
  const box = col > 0 ? between(full, HEADER_BOX(name), col) : between(fromBox, full, grow);
  const r = col > 0 ? mix(0, 46, col) : 0;
  if (col >= 1) return null;
  const cardsIn = p(t, 0.25, 0.6), flip = q(t, flipAt, flipAt + 0.56);
  const lift = p(t, titleAt - 0.08, titleAt + 0.5);
  const TS = 150, LAB = 52;
  const stackH = FC_H + 64 + LAB * 1.16 + 16 + TS * 1.12;
  const topEnd = (1080 - stackH) / 2;
  const cardsTop = mix(540 - FC_H / 2, topEnd, lift);
  const textTop = topEnd + FC_H + 64;
  const lab = p(t, titleAt, titleAt + 0.4), ti = p(t, titleAt + 0.08, titleAt + 0.56);
  const inner = 1 - clamp(col * 2.2);
  // 接 INSERT 末帧（119 Upscayl 写法）：整张 insert-last.png（含卡外人物）跟大黑卡做同一个变换——卡区域始终对齐当前黑卡；
  // 卡内画面 0–0.3s 淡成黑，卡外人物随整张图一起放大移出并淡出。第 0 帧变换为恒等 = INSERT 末帧原样。
  const kx = box.w / fromBox.w, ky = box.h / fromBox.h;
  const imgStyle: React.CSSProperties = { position: 'absolute', width: 1920 * kx, height: 1080 * ky, maxWidth: 'none' };
  const showImg = col <= 0 && t < 0.45;
  return <>
    {showImg && <Img src={staticFile('media/insert-last.png')} style={{ ...imgStyle, left: box.x - fromBox.x * kx, top: box.y - fromBox.y * ky, opacity: 1 - q(t, 0.04, 0.34), zIndex: 69 }} />}
    <div style={{ ...abs(box), background: S.dark, borderRadius: r, overflow: 'hidden', zIndex: 70 }}>
    {showImg && <Img src={staticFile('media/insert-last.png')} style={{ ...imgStyle, left: -fromBox.x * kx, top: -fromBox.y * ky, opacity: 1 - q(t, 0, 0.3) }} />}
    <div style={{ position: 'absolute', left: -box.x, top: -box.y, width: 1920, height: 1080, opacity: inner }}>
      <div style={{ position: 'absolute', left: 960 - (FC_W * 2 + FC_GAP) / 2, top: cardsTop, display: 'flex', gap: FC_GAP, opacity: cardsIn, transform: `translateY(${(1 - cardsIn) * 70}px)` }}>
        {[0, 1].map((i) => <FlipCard key={i} from={'00'[i]} to={String(ch).padStart(2, '0')[i]} flip={flip} />)}
      </div>
      <div style={{ ...textBase(LAB, 600), position: 'absolute', left: 0, right: 0, top: textTop, textAlign: 'center', color: S.accentDark, letterSpacing: 4, opacity: lab, transform: `translateY(${(1 - lab) * 18}px)` }}>第一块</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: textTop + LAB * 1.16 + 16, height: TS * 1.12, overflow: 'hidden', textAlign: 'center' }}>
        <div style={{ ...textBase(TS, 400, S.display), lineHeight: 1.12, color: '#fff', transform: `translateY(${(1 - ti) * TS * 1.12}px)` }}>{name}</div>
      </div>
    </div>
    </div>
  </>;
}

// 五张 d01-v1 卡一排（S02 末 = S03 首）
const ROW5 = (i: number): Box => { const w = 340, h = 197, gap = 20; return { x: 960 - (5 * w + 4 * gap) / 2 + i * (w + gap), y: 400 - 197 / 2, w, h }; };   // 整组中心 y≈400（S02 末 = S03 首）
const D01V1 = [1, 2, 3, 4, 5].map((i) => `media/clips/d01-v1-${i}.png`);
const D01V2 = [1, 2, 3].map((i) => `media/clips/d01-v2-${i}.png`);
// 测试用的四个模型
const TEST_MODELS: { key?: 'opus' | 'gpt' | 'gemini'; name: string }[] = [{ key: 'opus', name: 'Opus 5.5' }, { key: 'gpt', name: 'GPT-6 Astra' }, { key: 'gemini', name: 'Gemini 4' }, { name: 'Muse' }];
const TM_X = (i: number) => 960 + (i - 1.5) * 400;
const TM_Y = 540;
// 主视频窗（留出左上章节头）
const WIN: Box = { x: 250, y: 160, w: 1420, h: 799 };
const HALF_L: Box = { x: 100, y: 250, w: 840, h: 473 };
const HALF_R: Box = { x: 980, y: 250, w: 840, h: 473 };

export const S02: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S02', n);
  const END = segSec('S02');
  const FLIP = c(0) + 0.08, TITLE = wd('S02', 0, '前端') - 0.05, COLLAPSE = c(1) - 0.35;
  // c1–3 以前 / 这次
  const OLD = c(1), GEM = c(2), BEST = wd('S02', 2, '最强'), NOW = c(3), MORE = wd('S02', 3, '有没有');
  const OLD_OUT = c(4) - 0.25;
  const colSplit = quintic(t, NOW - 0.05, NOW + 0.55);
  // c4–6 测试方法
  const BOX_IN = c(4), TYPE_A = wd('S02', 4, '同一句话'), TYPE_B = wd('S02', 5, '重新'), SEND = wd('S02', 5, '重新') + 0.05;
  const FAN = wd('S02', 5, '几个'), PAGES_AT = wd('S02', 5, '设计'), NOREF = c(6), NOREF_X = wd('S02', 6, '参考');
  const testOut = q(t, c(7) + 0.25, c(7) + 0.6);
  // c7–8 Gemini 页
  const G_IN = c(7) + 0.15;
  // c9–10 Astra
  const SPLITLR = c(9) - 0.1, A_IN = wd('S02', 9, 'Astra') - 0.3, A_BIG = c(10) - 0.05, TAG = wd('S02', 10, '标语'), SUB = wd('S02', 10, '订阅框');
  // c11–13 五风格
  const FLOW = c(11) - 0.05, ROW = c(13) - 0.1, STAMP = wd('S02', 13, '密密麻麻');
  const winOut = q(t, FLOW - 0.15, FLOW + 0.25);

  // Gemini 窗：从 Gemini 那页缩略卡长出来（同一对象）→ 大窗 → 退到左半
  const thumb = (i: number): Box => ({ x: TM_X(i) - 150, y: TM_Y + 80, w: 300, h: 190 });
  const gGrow = quintic(t, G_IN, G_IN + 0.6);
  const gHalf = quintic(t, SPLITLR, SPLITLR + 0.6);
  const aBig = quintic(t, A_BIG, A_BIG + 0.6);
  const gBox = gHalf > 0 ? between(WIN, HALF_L, gHalf) : between(thumb(2), WIN, gGrow);
  const aBox = between(HALF_R, WIN, aBig);
  const gView: View = viewAt(t, { fx: 960, fy: 540, s: gBox.w / 1920 }, []);
  // 窗内取景：Gemini 页推到文字最密处（c8），再回全貌；具体坐标按 clips 联系表定
  const gCam = (box: Box): View => {
    const s0 = box.w / 1920;
    const k1 = quintic(t, c(8) - 0.05, c(8) + 0.55), k2 = quintic(t, wd('S02', 8, '能塞'), wd('S02', 8, '能塞') + 0.6), k3 = quintic(t, SPLITLR - 0.1, SPLITLR + 0.4);
    const v1 = { fx: G_DENSE[0].fx, fy: G_DENSE[0].fy, s: s0 * G_DENSE[0].z }, v2 = { fx: G_DENSE[1].fx, fy: G_DENSE[1].fy, s: s0 * G_DENSE[1].z };
    let v = { fx: 960, fy: 540, s: s0 };
    v = { fx: mix(v.fx, v1.fx, k1), fy: mix(v.fy, v1.fy, k1), s: mix(v.s, v1.s, k1) };
    v = { fx: mix(v.fx, v2.fx, k2), fy: mix(v.fy, v2.fy, k2), s: mix(v.s, v2.s, k2) };
    return { fx: mix(v.fx, 960, k3), fy: mix(v.fy, 540, k3), s: mix(v.s, s0, k3) };
  };
  const aCam = (box: Box): View => {
    const s0 = box.w / 1920, k = quintic(t, SUB - 0.3, SUB + 0.3);
    return { fx: mix(960, A_EMAIL.fx, k), fy: mix(540, A_EMAIL.fy, k), s: mix(s0, s0 * A_EMAIL.z, k) };
  };

  // 五风格卡片流
  const flowE = p(t, FLOW, ROW - 0.2);         // 0→1 扫过五张，越来越慢
  const rowE = quintic(t, ROW, ROW + 0.6);
  const stampOut = q(t, END - 0.35, END - 0.08);
  const clipOn = t >= G_IN + 0.3 && t < FLOW + 0.2;
  const d01On = t >= FLOW;

  return <Frame brand={false}>
    {/* 首帧 = INSERT 末帧 */}
    <ChapterFlip t={t} ch={1} fromBox={INSERT_LAST_CARD} flipAt={FLIP} titleAt={TITLE} collapseAt={COLLAPSE} />
    {t >= COLLAPSE + 0.5 && <ChapterHeader t={t} ch={1} at={-5} />}

    {/* c1–3：以前 / 这次 —— 两张等大并排卡（同尺寸、顶对齐、整组居中）：小标题 → 大 logo（皇冠在星形上方）→ 一行大字 */}
    {t >= OLD && t < OLD_OUT + 0.4 && (() => {
      const o = q(t, OLD_OUT, OLD_OUT + 0.35);
      const e = settle(t, OLD, 0.55);
      const CW = 720, CH = 640, GAP = 60, TOP = 220;
      const L: Box = between({ x: 960 - CW / 2, y: TOP, w: CW, h: CH }, { x: 960 - GAP / 2 - CW, y: TOP, w: CW, h: CH }, colSplit);
      const R: Box = { x: 960 + GAP / 2, y: TOP, w: CW, h: CH };
      const re = settle(t, NOW + 0.1, 0.55);
      const LOGO = 230, LOGO_TOP = 230;     // 卡内：小标题 60–110，皇冠 124–220，logo 230–460，大字 520–590
      const ge = p(t, GEM - 0.1, GEM + 0.35), cr = p(t, BEST, BEST + 0.3), mr = slam(t, MORE, 0.25, 1.4);
      const title = (txt: string, dark: boolean) => <div style={{ position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center', ...textBase(44, 600), color: dark ? '#c9c9cf' : S.muted }}>{txt}</div>;
      return <div style={{ position: 'absolute', inset: 0, ...sinkStyle(o) }}>
        <div style={{ ...abs(L), borderRadius: 40, background: '#fff', boxShadow: S.shadow, opacity: clamp(e * 3) * mix(1, 0.6, colSplit), filter: colSplit > 0.01 ? `grayscale(${colSplit})` : undefined,
          transform: `translateY(${(1 - clamp(e)) * 60}px)` }}>
          {title('以前', false)}
          {t >= BEST && <svg width={130} height={96} viewBox="0 0 24 18" style={{ position: 'absolute', left: CW / 2 - 65, top: 124 + (1 - cr) * -36, opacity: cr }}>
            <path d="M2 16 L3.5 5 L8.5 10 L12 2 L15.5 10 L20.5 5 L22 16 Z" fill={S.ink} />
          </svg>}
          <div style={{ position: 'absolute', left: CW / 2 - LOGO / 2, top: LOGO_TOP, width: LOGO, height: LOGO, opacity: ge, transform: `scale(${mix(0.6, 1, ge)})` }}>
            <Img src={staticFile('media/logo-gemini.png')} style={{ width: LOGO, height: LOGO }} />
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', opacity: p(t, OLD + 0.1, OLD + 0.4) }}>
            <span style={{ ...textBase(54, 900), color: S.ink }}>AI 写前端{t >= BEST && <span style={{ opacity: cr }}><span style={{ color: S.accent }}>最强</span>的那一档</span>}</span>
          </div>
        </div>
        {t >= NOW + 0.1 && <div style={{ ...abs(R), borderRadius: 40, background: S.dark, boxShadow: S.capsuleShadow, opacity: clamp(re * 3), transform: `translateX(${(1 - clamp(re)) * 300}px)` }}>
          {title('这次', true)}
          <div style={{ position: 'absolute', left: CW / 2 - LOGO / 2, top: LOGO_TOP, width: LOGO, height: LOGO }}>
            <Img src={staticFile('media/logo-gemini.png')} style={{ width: LOGO, height: LOGO }} />
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 500, height: 120, ...center }}>
            {t >= MORE && <span style={{ ...textBase(110, 400, S.display), color: S.accentDark, transform: `scale(${mr.s})`, opacity: mr.o, lineHeight: 1 }}>更强？</span>}
          </div>
        </div>}
      </div>;
    })()}

    {/* c4–6：同一句话 → 四个模型；不给参考 */}
    {t >= BOX_IN && testOut < 1 && (() => {
      const e = settle(t, BOX_IN, 0.55);
      const up = quintic(t, FAN - 0.2, FAN + 0.4);
      const bx: Box = { x: 960 - 520, y: mix(440, 200, up), w: 1040, h: 150 };
      return <div style={{ position: 'absolute', inset: 0, opacity: 1 - (gGrow > 0 ? 0 : 0) }}>
        <div style={{ position: 'absolute', inset: 0, opacity: (1 - testOut) * clamp(e * 3), transform: `translateY(${(1 - clamp(e)) * 80}px)` }}>
          <PromptBox box={bx} t={t} text={typed('重新设计我的个人主页', t, TYPE_A, TYPE_B)} sendAt={SEND} />
          <Label t={t} at={TYPE_A - 0.2} x={bx.x} y={bx.y - 76} text="同一句话" size={36} dark out={FAN + 0.6} />
          {/* 参考图图标：被划掉 */}
          {t >= NOREF - 0.1 && (() => {
            const ie = settle(t, NOREF - 0.1, 0.45), sk = p(t, NOREF_X, NOREF_X + 0.3);
            return <div style={{ position: 'absolute', left: bx.x + bx.w + 40, top: bx.y + 5, width: 190, height: 140, borderRadius: 22, background: '#fff', boxShadow: S.shadow, ...center, flexDirection: 'column', gap: 6,
              opacity: clamp(ie * 3), transform: `scale(${mix(0.7, 1, clamp(ie))})` }}>
              <svg width={70} height={56} viewBox="0 0 24 19" fill="none" stroke={S.muted} strokeWidth={1.8} strokeLinejoin="round"><rect x="1.5" y="1.5" width="21" height="16" rx="3" /><circle cx="8" cy="7" r="2" /><path d="M2 16 L9 10 L14 14 L17 11 L22 15" /></svg>
              <span style={{ ...textBase(30, 900), color: S.ink }}>参考图</span>
              {sk > 0 && <div style={{ position: 'absolute', left: 14, top: 66, width: 162 * sk, height: 10, borderRadius: 5, background: S.accent, transform: 'rotate(-18deg)', transformOrigin: '0 50%' }} />}
            </div>;
          })()}
          {/* 分发线 + 四个模型 */}
          {TEST_MODELS.map((m, i) => {
            const at = FAN + i * 0.12;
            if (t < at) return null;
            const me = settle(t, at, 0.45);
            const x = TM_X(i);
            const ln = p(t, at - 0.05, at + 0.3);
            const pe = settle(t, PAGES_AT + i * 0.1, 0.45);
            const hideThumb = i === 2 && gGrow > 0;
            return <React.Fragment key={i}>
              <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
                <path d={`M960 ${bx.y + bx.h} C 960 ${bx.y + bx.h + 60}, ${x} ${TM_Y - 110}, ${x} ${TM_Y - 46}`} stroke="#cfcfd6" strokeWidth={4} fill="none" strokeDasharray="600" strokeDashoffset={600 * (1 - ln)} />
              </svg>
              <div style={{ position: 'absolute', inset: 0, opacity: clamp(me * 3), transform: `translateY(${(1 - clamp(me)) * 40}px)` }}>
                {m.key ? <ModelChip m={m.key} cx={x} cy={TM_Y} size={36} short={m.key !== 'gpt'} /> :
                  <div style={{ position: 'absolute', left: x - 90, top: TM_Y - 34, width: 180, height: 68, borderRadius: 34, background: '#fff', boxShadow: '0 10px 24px rgba(0,0,0,0.14)', ...center }}>
                    <span style={{ ...textBase(36, 900), color: S.ink }}>{m.name}</span>
                  </div>}
              </div>
              {t >= PAGES_AT + i * 0.1 && !hideThumb && <div style={{ ...abs(thumb(i)), borderRadius: 18, background: '#fff', boxShadow: S.shadow, opacity: clamp(pe * 3), transform: `translateY(${(1 - clamp(pe)) * 50}px)`, overflow: 'hidden' }}>
                {/* 空白页骨架：观众知道“每个模型交一张主页” */}
                <div style={{ position: 'absolute', left: 18, top: 16, right: 18, height: 14, borderRadius: 7, background: '#ececf0' }} />
                <div style={{ position: 'absolute', left: 18, top: 52, width: 150, height: 22, borderRadius: 8, background: '#dcdce2' }} />
                <div style={{ position: 'absolute', left: 18, top: 86, width: 210, height: 12, borderRadius: 6, background: '#ececf0' }} />
                <div style={{ position: 'absolute', left: 18, top: 108, width: 180, height: 12, borderRadius: 6, background: '#ececf0' }} />
                <div style={{ position: 'absolute', left: 18, top: 140, width: 90, height: 30, borderRadius: 15, background: '#dcdce2' }} />
              </div>}
            </React.Fragment>;
          })}
        </div>
      </div>;
    })()}

    {/* c7–10：Gemini 主页大窗 → 左半；Astra 从右压上 → 放大 + Spotlight */}
    {t >= G_IN && winOut < 1 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(winOut) }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - quintic(t, A_BIG, A_BIG + 0.5) }}>
        <ClipWindow src="media/clips/y01-home-gemini.mp4" box={gBox} from={G_FROM} view={gCam(gBox)} />
        {t >= G_IN + 0.5 && <ModelChip m="gemini" cx={gBox.x + modelChipWidth('gemini', 34) / 2 + 20} cy={gBox.y + 50} size={34} />}
      </div>
      <Label t={t} at={c(8) + 0.25} x={960} y={WIN.y + 30} text="一屏全是字" size={54} dark anchor="center" out={SPLITLR - 0.1} />
      {t >= A_IN && (() => {
        const ae = settle(t, A_IN, 0.6);
        const tg = p(t, TAG - 0.1, TAG + 0.3) * (1 - p(t, SUB - 0.35, SUB - 0.1));
        return <div style={{ position: 'absolute', inset: 0, opacity: clamp(ae * 3), transform: `translateX(${(1 - clamp(ae)) * 700}px)` }}>
          <ClipWindow src="media/clips/y01-home-astra.mp4" box={aBox} from={A_FROM} view={aCam(aBox)}>
            {/* 标语 / 订阅框：按源像素坐标映射进窗 */}
            <div style={{ position: 'absolute', inset: 0, transform: `scale(${aBox.w / 1920})`, transformOrigin: '0 0', width: 1920, height: 1080 }}>
              <Spotlight rects={[A_TAGLINE]} amount={tg} />
            </div>
          </ClipWindow>
          <ModelChip m="gpt" cx={aBox.x + modelChipWidth('gpt', 34) / 2 + 20} cy={aBox.y + 50} size={34} />
        </div>;
      })()}
      <Label t={t} at={TAG - 0.05} x={960} y={WIN.y + 30} text="一句标语" size={50} dark anchor="center" out={SUB - 0.15} />
      <Label t={t} at={SUB + 0.1} x={960} y={WIN.y + 30} text="一个订阅框" size={50} dark anchor="center" out={FLOW - 0.2} />
    </div>}
    {clipOn && <SourceTag t={t} at={G_IN + 0.3} out={FLOW} text="YouTube · Peter Yang" />}

    {/* c11–13：五个风格的个人网站（T20l 卡片快扫）→ 五张一排 → 盖章 */}
    {d01On && (() => {
      const CW = 900, CH = 562, cy = 470;
      const pos = flowE * 4.0;           // 0..4：当前在第几张
      const labels = p(t, c(12), c(12) + 0.3) * (1 - q(t, ROW - 0.2, ROW));
      return <div style={{ position: 'absolute', inset: 0, perspective: 2000 }}>
        {D01V1.map((src, i) => {
          const d = i - pos, ad = Math.abs(d), sg = Math.sign(d);
          const near = Math.min(ad, 1);
          const fx = 960 + sg * (near * 600 + Math.max(0, ad - 1) * 240);
          const flow: Box = { x: fx - CW / 2, y: cy - CH / 2, w: CW, h: CH };
          const row = ROW5(i);
          const b = between(flow, row, rowE);
          const rot = mix(-sg * near * 50, 0, rowE);
          const sc = mix(mix(1, 0.74, near), 1, rowE);
          const op = mix(ad > 2.6 ? 0 : 1, 1, rowE) * clamp((t - FLOW) / 0.15 + (ad < 1.5 ? 1 : 0));
          if (op <= 0.01) return null;
          return <div key={i} style={{ ...abs(b), zIndex: Math.round(100 - ad * 10), transform: `rotateY(${rot}deg) scale(${sc})`, opacity: op }}>
            <ImgCard src={src} box={{ x: 0, y: 0, w: b.w, h: b.h }} />
            <div style={{ position: 'absolute', inset: 0, borderRadius: 22, background: '#000', opacity: near * 0.28 * (1 - rowE) }} />
          </div>;
        })}
        {labels > 0 && <div style={{ position: 'absolute', inset: 0, zIndex: 150 }}>
          <Label t={t} at={wd('S02', 12, '有动效')} x={960 - 210} y={cy + CH / 2 - 40} text="有动效" size={44} dark anchor="center" out={ROW - 0.25} />
          <Label t={t} at={wd('S02', 12, '导出')} x={960 + 210} y={cy + CH / 2 - 40} text="能导出" size={44} dark anchor="center" out={ROW - 0.25} />
        </div>}
        {/* 盖章（五张一排后） */}
        {t >= STAMP && stampOut < 1 && <div style={{ position: 'absolute', left: 960 - 470, top: 600, width: 940, height: 170, borderRadius: 85, background: S.dark, boxShadow: S.capsuleShadow, ...center, zIndex: 120,
          transform: `rotate(-3deg) scale(${slam(t, STAMP, 0.26, 1.6).s * mix(1, 0.85, stampOut)})`, opacity: slam(t, STAMP).o * (1 - stampOut) }}>
          <span style={{ ...textBase(84, 400, S.display), color: '#fff' }}>密密麻麻 · <span style={{ color: S.accentDark }}>没有留白</span></span>
        </div>}
      </div>;
    })()}
    {d01On && <SourceTag t={t} at={FLOW + 0.1} text="抖音 · 神烦老狗" />}

    {!clipOn && !d01On && t > COLLAPSE + 0.3 && <Brand />}
    <Sfx name="whoosh-short" at={FLIP} volume={0.45} />
    <Sfx name="pop" at={FLIP + 0.5} volume={0.4} />
    <Sfx name="woosh" at={COLLAPSE} volume={0.35} />
    <Sfx name="pop" at={BEST} volume={0.4} />
    <Sfx name="slide" at={NOW + 0.1} volume={0.35} />
    <Sfx name="pop" at={MORE} volume={0.45} />
    <Sfx name="typing" at={TYPE_A} volume={0.3} duration={Math.round((TYPE_B - TYPE_A) * 60)} />
    <Sfx name="click" at={SEND} volume={0.4} />
    <Sfx name="whoosh-short" at={FAN} volume={0.35} />
    <Sfx name="pop" at={NOREF_X} volume={0.4} />
    <Sfx name="woosh" at={G_IN} volume={0.4} />
    <Sfx name="whoosh-short" at={A_IN} volume={0.4} />
    <Sfx name="woosh" at={FLOW} volume={0.4} />
    <Sfx name="whoosh-short" at={ROW} volume={0.35} />
    <Sfx name="pop" at={STAMP} volume={0.55} />
  </Frame>;
};
// —— 片段内取景参数（按 clips.json / 联系表核对后填）——
const G_FROM = 1.5;               // y01-home-gemini：跳过开头的四宫格总览，从首屏开始（clips.json moments 0.5 首屏）
const A_FROM = 0;                 // y01-home-astra：只用 0–7.5s 蓝色首屏（10s 起有真人照片卡，不能播到）
const G_DENSE = [{ fx: 1300, fy: 450, z: 1.8 }, { fx: 560, fy: 640, z: 1.8 }];   // 右侧终端卡 → 左侧小字区
const A_TAGLINE: Box = { x: 40, y: 150, w: 1620, h: 780 };
const A_EMAIL = { fx: 1440, fy: 810, z: 2.0 };    // 推到首屏右下（邮箱订阅框在右下角；2 倍时取景中心不越界）

// ======================================================================
// S03 前端（续，36.3s）
// 动作来源：c0–2 = INT03 输入框浮起 + 打字机 + 发送（S02 同一个提示框对象）；c3 = T05 卡片翻面换版本 + 117 UseCard 打勾；
// c4 = T09 交互演出（光标拖动、画面一顿一顿）；c5–6 = 108 大播放窗 + Spotlight（INT02）；c7 = FrostFocus（黑，全片 2 处之一）+ VerdictChip；
// c8–9 = 真实榜单截图推近 + Spotlight 一行 + T14 数字落定的条形对比；c10–15 = T18f 卡片倒出（块一块块砸进主页卡、溢出）+ T14f 读数条。
// ======================================================================
export const S03: React.FC = () => {
  const t = useT();
  const c = (n: number) => cue('S03', n);
  const END = segSec('S03');
  const BOXUP = c(0) - 0.05, YES = c(1), TYPE_A = wd('S03', 2, '太密了'), TYPE_B = wd('S03', 2, '高级') + 0.35, SEND = wd('S03', 2, '高级') + 0.5;
  const FLIP = c(3) - 0.05, CK1 = wd('S03', 3, '留白'), CK2 = wd('S03', 3, '蓝紫');
  const LAG = c(4), LAG2 = wd('S03', 4, '还是卡');
  const SCN = c(5) - 0.15, FLOAT = wd('S03', 5, '小人'), TREE = c(6);
  const VERD = c(7), VERD2 = wd('S03', 7, '不太行');
  const BOARD = c(8) - 0.1, NINE = wd('S03', 8, '第九') - 0.2, OPUS = c(9) + 0.25, GAP = wd('S03', 9, '前面一截');
  const WHY = c(10), PLEASE = c(11) + 0.25, INTERN = c(12), ASK = c(13), PILE = wd('S03', 14, '恨不得'), FUNC = c(15), AES = wd('S03', 15, '审美');
  const SINK = END - 0.42;

  // 五张卡：上移缩小 → 翻面成第二版（3 张放大）
  const up = quintic(t, BOXUP, BOXUP + 0.55);
  const flipK = (i: number) => q(t, FLIP + i * 0.09, FLIP + i * 0.09 + 0.42);
  const reflow = quintic(t, FLIP + 0.55, FLIP + 1.1);
  const ROW3 = (j: number): Box => { const w = 540, h = 338, gap = 30; return { x: 960 - (3 * w + 2 * gap) / 2 + j * (w + gap), y: 400 - 338 / 2 - 40, w, h }; };
  const big = quintic(t, LAG - 0.1, LAG + 0.45);
  const BIGCARD: Box = { x: 960 - 600, y: 170, w: 1200, h: 750 };
  const cardsOut = q(t, SCN - 0.1, SCN + 0.3);
  const boxOut = q(t, FLIP + 0.2, FLIP + 0.55);

  // 3D 场景窗
  const scnE = settle(t, SCN, 0.6);
  const scnOut = q(t, BOARD - 0.15, BOARD + 0.25);
  // 榜单
  const bE = settle(t, BOARD, 0.6);
  const SB: Box = { x: 960 - 640, y: 165, w: 1280, h: 740 };
  const sv: View = viewAt(t, { fx: 668, fy: 490, s: Math.min(SB.w / 1336, SB.h / 980) }, [{ t: c(8) + 0.25, to: { fx: 600, fy: 688, s: 1.8 } }]);   // 左缘取到源 x≈245（模型图标 260 前留 ≥24px），右缘含分数列
  const toBars = quintic(t, OPUS - 0.05, OPUS + 0.5);
  const boardOut = q(t, WHY - 0.15, WHY + 0.25);
  // 实习生
  const iOut = q(t, SINK, SINK + 0.38);

  return <Frame brand={false}>
    <ChapterHeader t={t} ch={1} at={-5} />

    {/* 卡片 + 提示框 */}
    {cardsOut < 1 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(cardsOut) }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const r0 = ROW5(i);
        const rUp: Box = r0;   // 不再上移：卡组保持中心 y≈400，输入框贴在下方
        const fk = flipK(i);
        const keep = i >= 1 && i <= 3;           // 中间三张换成第二版
        const j = i - 1;
        let b = rUp;
        if (keep) b = between(rUp, ROW3(j), reflow);
        if (keep && j === 1) b = between(b, BIGCARD, big);
        const otherOut = keep ? (j === 1 ? 0 : big) : reflow;
        if (otherOut >= 1) return null;
        const showV2 = fk > 0.5;
        const rot = fk < 0.5 ? fk * 180 : (fk - 1) * 180;
        // 动效还是卡：画面一顿一顿地移动（每 0.22s 跳一次）
        const stepT = Math.floor(Math.max(0, t - LAG) / 0.22) * 0.22;
        const jit = keep && j === 1 && t >= LAG + 0.3 ? Math.min(stepT, 2.0) : 0;
        // 卡顿：画面放大后按 0.22s 一跳地挪动（拖动不跟手）
        const inner = keep && j === 1 && t >= LAG ? `scale(1.45) translate(${-8 + Math.sin(jit * 2.6) * 7}%, ${-6 + jit * 4}%)` : undefined;
        return <div key={i} style={{ ...abs(b), transform: `perspective(1600px) rotateY(${rot}deg) translateY(${(keep ? 0 : reflow) * 300}px)`, opacity: 1 - otherOut, zIndex: keep && j === 1 ? 20 : 10 }}>
          <ImgCard src={showV2 ? D01V2[keep ? j : 0] : D01V1[i]} box={{ x: 0, y: 0, w: b.w, h: b.h }} inner={inner} />
          {keep && j === 1 && t >= LAG + 0.3 && <Cursor x={b.w * 0.3 + Math.min(stepT, 2.0) * 160} y={b.h * 0.6 + Math.sin(stepT * 4) * 20} press={1} />}
        </div>;
      })}
      {/* 提示框（S02 同一个对象从下方浮起） */}
      {boxOut < 1 && (() => {
        const e = settle(t, BOXUP, 0.55);
        const bx: Box = { x: 960 - 560, y: mix(1100, 700 - 75, clamp(e)), w: 1120, h: 150 };
        return <div style={{ position: 'absolute', inset: 0, opacity: 1 - boxOut, transform: `translateY(${boxOut * 200}px)` }}>
          <PromptBox box={bx} t={t} text={typed('太密了，没有留白，不够高级', t, TYPE_A, TYPE_B)} placeholder="给它提意见…" sendAt={SEND} />
          {t >= YES && <div style={{ position: 'absolute', left: bx.x + bx.w - 230, top: bx.y - 92, height: 76, padding: '0 30px', borderRadius: 38, background: S.dark, ...center,
            opacity: p(t, YES, YES + 0.25) * (1 - q(t, TYPE_A - 0.2, TYPE_A)), transform: `translateY(${(1 - p(t, YES, YES + 0.3)) * 20}px)` }}>
            <span style={{ ...textBase(40, 900), color: '#fff' }}>有用吗？<span style={{ color: S.accentDark }}>有一点</span></span>
          </div>}
        </div>;
      })()}
      {/* 两个勾 */}
      {t >= CK1 - 0.1 && big < 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: 400 + 338 / 2 - 40 + 40, display: 'flex', justifyContent: 'center', gap: 40, opacity: 1 - big }}>
        {[{ at: CK1 - 0.1, s: '有留白了' }, { at: CK2 - 0.1, s: '不再蓝紫配色' }].map((k, i) => t >= k.at && <div key={i} style={{ height: 100, padding: '0 40px 0 24px', borderRadius: 50, background: '#fff', boxShadow: S.shadow,
          display: 'flex', alignItems: 'center', gap: 20, opacity: clamp(settle(t, k.at, 0.4) * 3), transform: `translateY(${(1 - clamp(settle(t, k.at, 0.4))) * 40}px)` }}>
          <MarkIcon mark="good" r={30} t={t} at={k.at + 0.1} />
          <span style={{ ...textBase(48, 900), color: S.ink }}>{k.s}</span>
        </div>)}
      </div>}
      <Label t={t} at={LAG2 - 0.1} x={960} y={BIGCARD.y + BIGCARD.h - 130} text="动效还是卡" size={56} dark anchor="center" out={SCN - 0.2} />
    </div>}
    {t >= FLIP && t < SCN && <SourceTag t={t} at={FLIP} out={SCN - 0.1} text="抖音 · 神烦老狗" />}

    {/* 3D 场景：小人飘在半空、树乱长 */}
    {t >= SCN && scnOut < 1 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(scnOut), opacity: clamp(scnE * 3) }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - clamp(scnE)) * 200}px)` }}>
        {t < TREE ? <ClipWindow src="media/clips/y05-scene-gemini.mp4" box={WIN} from={SCN_FROM}
          view={viewAt(t, { fx: 960, fy: 540, s: WIN.w / 1920 }, [{ t: FLOAT - 0.2, to: SCN_FLOAT }])} />
          : <ClipWindow src="media/clips/y05-islands-gemini.mp4" box={WIN} from={ISL_FROM}
          view={viewAt(t, { fx: 960, fy: 540, s: WIN.w / 1920 }, [{ t: TREE + 0.5, to: ISL_PUSH }])} />}
        <ModelChip m="gemini" cx={WIN.x + modelChipWidth('gemini', 34) / 2 + 20} cy={WIN.y + 50} size={34} />
      </div>
      <Label t={t} at={FLOAT + 0.15} x={960} y={WIN.y + 30} text="小人飘在半空" size={54} dark anchor="center" out={TREE - 0.1} />
      <Label t={t} at={TREE + 0.1} x={960} y={WIN.y + 30} text="树长得乱七八糟" size={54} dark anchor="center" out={VERD - 0.1} />
      <FrostFocus t={t} at={VERD} out={BOARD - 0.25} text="前端：不太行" keyWord="不太行" size={96} cy={440} />
      {t >= VERD2 && t < BOARD && <VerdictChip t={t} at={VERD2} cx={960} cy={620} ch={1} size={52} dark={false} out={BOARD - 0.25} style={{ zIndex: 90 }} />}
    </div>}
    {t >= SCN + 0.2 && t < VERD && <SourceTag t={t} at={SCN + 0.2} out={VERD} text="YouTube · Arena" />}

    {/* 榜单：真实截图推到第 9 行 → 抽出两行变成条形对比 */}
    {t >= BOARD && boardOut < 1 && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(boardOut) }}>
      <div style={{ position: 'absolute', inset: 0, opacity: clamp(bE * 3) * (1 - toBars), transform: `translateY(${(1 - clamp(bE)) * 160}px) scale(${mix(1, 0.9, toBars)})`, transformOrigin: '960px 540px' }}>
        <Shot src="media/web/arena-webdev-top14.png" w={1336} h={980} box={SB} view={sv} radius={28} bg="#fbfaf8">
          <Spotlight rects={[{ x: 0, y: 662, w: 1336, h: 52 }]} amount={p(t, NINE - 0.05, NINE + 0.3) * (1 - toBars)} dim={0.45} />
        </Shot>
      </div>
      {t >= NINE && toBars < 1 && <div style={{ position: 'absolute', left: 960 - 150, top: SB.y + SB.h - 175, width: 300, height: 150, borderRadius: 75, background: S.dark, boxShadow: S.capsuleShadow, ...center,
        transform: `scale(${slam(t, NINE, 0.26, 1.5).s})`, opacity: slam(t, NINE).o * (1 - toBars) }}>
        <span style={{ ...textBase(84, 400, S.display), color: '#fff' }}>第 <span style={{ color: S.accentDark }}>9</span></span>
      </div>}
      {toBars > 0 && <BarsCard t={t} at={OPUS} gapAt={GAP} k={toBars} />}
    </div>}
    {t >= BOARD && t < WHY && <SourceTag t={t} at={BOARD} out={WHY} text="Arena WebDev · 2026-10-13（初步排名）" />}

    {/* 实习生类比 */}
    {t >= WHY && <div style={{ position: 'absolute', inset: 0, ...sinkStyle(iOut) }}>
      <Intern t={t} WHY={WHY} PLEASE={PLEASE} INTERN={INTERN} ASK={ASK} PILE={PILE} FUNC={FUNC} AES={AES} />
    </div>}

    {t >= WHY - 0.1 && <Brand />}
    <Sfx name="slide" at={BOXUP} volume={0.35} />
    <Sfx name="typing" at={TYPE_A} volume={0.3} duration={Math.round((TYPE_B - TYPE_A) * 60)} />
    <Sfx name="click" at={SEND} volume={0.4} />
    <Sfx name="whoosh-short" at={FLIP} volume={0.4} />
    <Sfx name="pop" at={CK1} volume={0.35} />
    <Sfx name="pop" at={CK2} volume={0.35} />
    <Sfx name="woosh" at={SCN} volume={0.4} />
    <Sfx name="slide" at={VERD} volume={0.35} />
    <Sfx name="pop" at={VERD2} volume={0.45} />
    <Sfx name="whoosh-short" at={BOARD} volume={0.4} />
    <Sfx name="pop" at={NINE} volume={0.5} />
    <Sfx name="whoosh-short" at={OPUS} volume={0.35} />
    <Sfx name="woosh" at={WHY} volume={0.35} />
    <Sfx name="pop" at={INTERN} volume={0.4} />
    <Sfx name="whoosh-short" at={PILE} volume={0.35} />
    <Sfx name="pop" at={AES} volume={0.45} />
    <Sfx name="woosh" at={SINK} volume={0.35} />
  </Frame>;
};
const SCN_FROM = 19.4;            // y05-scene-gemini：塔内脚手架上的彩色小人（moments 16–26s）
const SCN_FLOAT: View = { fx: 900, fy: 520, s: 1.05 };
const ISL_FROM = 10.5;            // y05-islands-gemini：近景岛体，树和果实乱长（moments 12s）
const ISL_PUSH: View = { fx: 820, fy: 560, s: 1.0 };

/** 榜单两行 → 条形对比（T14 数字落定）：Opus 5.5 1811 / Gemini 4 Argon 1678，中间标出“一截”= 133 分 */
function BarsCard({ t, at, gapAt, k }: { t: number; at: number; gapAt: number; k: number }) {
  const B: Box = { x: 960 - 720, y: 250, w: 1440, h: 520 };
  const rows = [{ m: 'opus' as const, name: 'Claude Opus 5.5', rank: 1, v: 1811, hl: false }, { m: 'gemini' as const, name: 'Gemini 4', rank: 9, v: 1678, hl: true }];
  const MIN = 1500, MAX = 1830, BX = 690, BW = 620;
  const grow = (i: number) => p(t, at + 0.1 + i * 0.15, at + 0.8 + i * 0.15);
  const gp = p(t, gapAt, gapAt + 0.4);
  return <div style={{ ...abs(B), borderRadius: 40, background: '#fff', boxShadow: S.shadow, opacity: clamp(k * 3), transform: `translateY(${(1 - k) * 80}px)`, zIndex: 20 }}>
    <div style={{ position: 'absolute', left: 60, top: 40, ...textBase(40, 600), color: S.muted }}>前端榜单 · WebDev 分数</div>
    {rows.map((r, i) => {
      const y = 140 + i * 170, g = grow(i);
      const w = BW * (r.v - MIN) / (MAX - MIN) * g;
      return <React.Fragment key={i}>
        <div style={{ position: 'absolute', left: 60, top: y, width: 90, height: 90, borderRadius: 45, background: r.hl ? S.dark : '#f0f0f3', ...center }}>
          <span style={{ ...textBase(44, 900), color: r.hl ? '#fff' : S.ink }}>{r.rank}</span>
        </div>
        <div style={{ position: 'absolute', left: 175, top: y + 10, display: 'flex', alignItems: 'center', gap: 14 }}>
          <Img src={staticFile(r.m === 'opus' ? 'media/claude-mark.png' : 'media/logo-gemini.png')} style={{ width: 64, height: 64, objectFit: 'contain' }} />
          <span style={{ ...textBase(44, 900), color: S.ink }}>{r.name}</span>
        </div>
        <div style={{ position: 'absolute', left: BX, top: y + 14, width: w, height: 62, borderRadius: 31, background: r.hl ? S.accent : S.dark }} />
        <div style={{ position: 'absolute', left: BX + w + 20, top: y + 14, height: 62, ...center }}>
          <span style={{ ...textBase(56, 900), color: S.ink }}>{Math.round(MIN + (r.v - MIN) * g)}</span>
        </div>
      </React.Fragment>;
    })}
    {/* 一截：两根条的末端差距 */}
    {gp > 0 && (() => {
      const x1 = BX + BW * (1678 - MIN) / (MAX - MIN), x2 = BX + BW * (1811 - MIN) / (MAX - MIN);
      return <>
        <div style={{ position: 'absolute', left: x1, top: 140 + 14, width: (x2 - x1) * gp, height: 232, borderRadius: 12, background: 'rgba(133,84,232,0.12)', borderLeft: `4px dashed ${S.accent}` }} />
        <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 150, top: 430, width: 300, height: 74, borderRadius: 37, background: S.dark, ...center, opacity: gp }}>
          <span style={{ ...textBase(38, 900), color: '#fff' }}>前面一截 <span style={{ color: S.accentDark }}>133 分</span></span>
        </div>
      </>;
    })()}
  </div>;
}

/** 实习生类比：“太想讨好你” → 实习生卡 + “帮我做个主页” → 各种块一块块砸进主页卡、堆满溢出 → 功能条满 / 审美条低 */
function Intern({ t, WHY, PLEASE, INTERN, ASK, PILE, FUNC, AES }: { t: number; WHY: number; PLEASE: number; INTERN: number; ASK: number; PILE: number; FUNC: number; AES: number }) {
  const q1 = settle(t, WHY, 0.5);
  const qOut = q(t, INTERN - 0.25, INTERN + 0.1);
  const iE = settle(t, INTERN, 0.55);
  const PAGE: Box = { x: 860, y: 190, w: 760, h: 640 };
  const pE = settle(t, ASK + 0.3, 0.55);
  const BLOCKS = ['课程', '播客', '个人简介', '订阅', '作品集', '时间线', '评价', '价格', 'FAQ', '联系我', '徽章', '更多按钮'];
  const meter = (at: number, v: number) => p(t, at, at + 0.6) * v;
  const showMeters = t >= FUNC - 0.1;
  const pileOut = quintic(t, FUNC - 0.15, FUNC + 0.4);   // 主页卡左移给读数条让位
  const dx = -380 * pileOut;
  return <>
    {/* 问题 → 太想讨好你 */}
    {qOut < 1 && <div style={{ position: 'absolute', inset: 0, ...center, flexDirection: 'column', gap: 40, opacity: (1 - qOut) * clamp(q1 * 3), transform: `translateY(${(1 - clamp(q1)) * 50}px)` }}>
      <span style={{ ...textBase(84, 900), color: S.ink }}>问题出在哪？</span>
      {t >= PLEASE && <div style={{ height: 170, padding: '0 70px', borderRadius: 85, background: S.dark, boxShadow: S.capsuleShadow, ...center, transform: `scale(${slam(t, PLEASE, 0.26, 1.4).s})`, opacity: slam(t, PLEASE).o }}>
        <span style={{ ...textBase(96, 400, S.display), color: '#fff' }}>太想<span style={{ color: S.accentDark }}>讨好你</span></span>
      </div>}
    </div>}
    {/* 实习生工牌 */}
    {t >= INTERN && <div style={{ position: 'absolute', left: 230 + dx * 0.6, top: 270, width: 460, height: 500, borderRadius: 40, background: '#fff', boxShadow: S.shadow, ...center, flexDirection: 'column', gap: 26,
      opacity: clamp(iE * 3) * (1 - pileOut), transform: `translateY(${(1 - clamp(iE)) * 80}px) rotate(${mix(-6, -2, clamp(iE))}deg)` }}>
      <div style={{ position: 'absolute', top: -34, left: 200, width: 60, height: 60, borderRadius: 14, background: '#dcdce2' }} />
      <div style={{ width: 170, height: 170, borderRadius: 85, background: '#f2f2f6', ...center }}>
        <Img src={staticFile('media/logo-gemini.png')} style={{ width: 120, height: 120 }} />
      </div>
      <span style={{ ...textBase(64, 900), color: S.ink }}>实习生</span>
      <div style={{ height: 70, padding: '0 30px', borderRadius: 35, background: S.dark, ...center }}>
        <span style={{ ...textBase(38, 900), color: '#fff' }}>特别<span style={{ color: S.accentDark }}>拼</span></span>
      </div>
    </div>}
    {/* 气泡 */}
    {t >= ASK && <div style={{ position: 'absolute', left: PAGE.x + 60 + dx, top: PAGE.y - 120, height: 92, padding: '0 40px', borderRadius: 46, background: S.dark, ...center,
      opacity: clamp(settle(t, ASK, 0.45) * 3) * (1 - pileOut), transform: `translateY(${(1 - clamp(settle(t, ASK, 0.45))) * 30}px)` }}>
      <span style={{ ...textBase(46, 900), color: '#fff' }}>帮我做个主页</span>
    </div>}
    {/* 主页卡 + 块 */}
    {t >= ASK + 0.3 && <div style={{ ...abs({ ...PAGE, x: PAGE.x + dx }), borderRadius: 30, background: '#fff', boxShadow: S.shadow, opacity: clamp(pE * 3), transform: `translateY(${(1 - clamp(pE)) * 80}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 56, borderBottom: '2px solid #eee', display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 24 }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 16, height: 16, borderRadius: 8, background: '#dcdce2' }} />)}
        <span style={{ ...textBase(28, 600), color: S.muted, marginLeft: 16 }}>我的主页</span>
      </div>
      {BLOCKS.map((b, i) => {
        const at = PILE + i * 0.16;
        if (t < at) return null;
        const e = p(t, at, at + 0.22);
        const col = i % 3, row = Math.floor(i / 3);
        const w = 220, h = 118;
        const x = 22 + col * (w + 18) + (row % 2) * 14, y = 76 + row * (h + 14) + (i > 8 ? 36 : 0);
        return <div key={i} style={{ position: 'absolute', left: x, top: mix(-200, y, e), width: w, height: h, borderRadius: 16, background: i % 4 === 0 ? S.dark : '#f0f0f3',
          ...center, transform: `rotate(${(i % 5 - 2) * 2.2}deg)`, boxShadow: '0 6px 14px #0002' }}>
          <span style={{ ...textBase(36, 900), color: i % 4 === 0 ? '#fff' : S.ink }}>{b}</span>
        </div>;
      })}
    </div>}
    {/* 读数条 */}
    {showMeters && <div style={{ position: 'absolute', left: 1320, top: 330, width: 480, opacity: p(t, FUNC - 0.1, FUNC + 0.25) }}>
      {[{ s: '功能', v: 1, at: FUNC + 0.1, col: S.dark }, { s: '审美', v: 0.22, at: AES, col: RED }].map((m, i) => <div key={i} style={{ marginBottom: 70 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
          <span style={{ ...textBase(60, 900), color: S.ink }}>{m.s}</span>
          <span style={{ ...textBase(60, 900), color: m.col }}>{t >= m.at + 0.3 ? (m.v > 0.5 ? '有了' : '没跟上') : ''}</span>
        </div>
        <div style={{ height: 46, borderRadius: 23, background: '#ececf0', overflow: 'hidden' }}>
          <div style={{ width: `${meter(m.at, m.v) * 100}%`, height: '100%', borderRadius: 23, background: m.col }} />
        </div>
      </div>)}
    </div>}
  </>;
}
