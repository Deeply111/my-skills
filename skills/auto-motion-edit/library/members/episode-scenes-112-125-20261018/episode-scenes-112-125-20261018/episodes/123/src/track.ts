// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// 关键帧轨道：每个关键帧从上一状态用 quintic（CAM01 相机曲线）在 d 秒内到位
import { quintic } from './kit/theme';

export type KF<T> = T & { t: number; d?: number };

export function track<T extends Record<string, number>>(keys: KF<T>[], t: number, fields: (keyof T)[]): T {
  const lerp = (a: T, b: T, v: number) => {
    const o = { ...a };
    for (const f of fields) (o as Record<keyof T, number>)[f] = (a[f] as number) + ((b[f] as number) - (a[f] as number)) * v;
    return o;
  };
  if (t <= keys[0].t) return { ...keys[0] };
  let from: T = { ...keys[0] };
  let idx = 0;
  for (let j = 1; j < keys.length; j++) {
    if (keys[j].t > t) break;
    const pk = keys[j - 1];
    const pv = j - 1 === 0 ? 1 : quintic(keys[j].t, pk.t, pk.t + (pk.d ?? 0.6));
    from = lerp(from, pk, pv);
    idx = j;
  }
  const k = keys[idx];
  const v = idx === 0 ? 1 : quintic(t, k.t, k.t + (k.d ?? 0.6));
  return lerp(from, k, v);
}
