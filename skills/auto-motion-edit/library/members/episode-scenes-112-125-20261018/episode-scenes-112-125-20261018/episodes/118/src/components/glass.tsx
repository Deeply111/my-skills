// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 黑色半透明毛玻璃（v3 返修新增）：背景素材保持可辨、继续动，压一层 rgba(0,0,0,0.45) + backdrop blur。
// a 0..1 为出现程度（模糊量和黑度同步）；box 不传则铺满父级。zIndex 40：胶囊 50、段标题 60 在它上面保持清晰。
import React from 'react';
import { Box, abs } from '../kit/ui';

export function Glass({ a, box, radius = 0, blur = 20, dark = 0.45, white = false }: { a: number; box?: Box; radius?: number; blur?: number; dark?: number; white?: boolean }) {
  if (a <= 0.003) return null;
  const f = `blur(${(blur * a).toFixed(2)}px)`;
  return <div style={{ ...(box ? abs(box) : { position: 'absolute', inset: 0 }), borderRadius: radius, zIndex: 40, background: white ? `rgba(255,255,255,${(0.55 * a).toFixed(3)})` : `rgba(0,0,0,${(dark * a).toFixed(3)})`, backdropFilter: f, WebkitBackdropFilter: f }} />;
}

/** 毛玻璃上的居中大字（白字，keyWord 用深底紫），zIndex 55。 */
export function GlassTitle({ cx = 960, cy = 470, text, keyWord, size = 130, e, out = 0, family = 'Fred RuiZi', weight = 400 }: {
  cx?: number; cy?: number; text: string; keyWord?: string; size?: number; e: number; out?: number; family?: string; weight?: number;
}) {
  if (e <= 0 || out >= 1) return null;
  const ki = keyWord ? text.indexOf(keyWord) : -1;
  const sc = e > 1 ? e : 0.82 + 0.18 * Math.min(1, e);
  return <div style={{ position: 'absolute', left: 0, width: 1920, top: cy - size * 0.7, height: size * 1.4, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 55,
    opacity: Math.min(1, e * 3) * (1 - out), transform: `translateY(${out * out * 700}px) scale(${sc})`, whiteSpace: 'nowrap', fontFamily: family, fontSynthesis: 'none', fontWeight: weight, fontSize: size, lineHeight: 1.1, color: '#fff',
    textShadow: '0 6px 30px rgba(0,0,0,0.35)' }}>
    {ki >= 0 ? <span>{text.slice(0, ki)}<span style={{ color: '#D6BEFF' }}>{keyWord}</span>{text.slice(ki + keyWord!.length)}</span> : text}
  </div>;
}
