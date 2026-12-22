// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// s14-Charts：S14 后半段“图表”四个展示窗（T15e 折线 / T15f 圆环 / T15g 排行 / T15h 测评表）。
// S14 末 = S15 首：S15 import 同一份配置，组件时钟按 S14 段长平移（from - segSec('S14')），接缝处每个窗的画面完全相同。
import React from 'react';
import { TrendLine } from './s14-T15e-TrendLine';
import { DonutShare } from './s14-T15f-DonutShare';
import { RankReveal } from './s14-T15g-RankReveal';
import { BenchmarkTable } from './s14-T15h-BenchmarkTable';
import { GRID4 } from './s14-Shelf';

/** 四个图表窗：emerge=从“图表”标签抽出的时刻（S14 段内秒），from=组件第 0 秒（S14 段内秒） */
export const CHART_WINS = [
  { box: GRID4[0], emerge: 3.66, from: 3.86, el: <TrendLine /> },
  { box: GRID4[1], emerge: 3.76, from: 3.96, el: <DonutShare /> },
  { box: GRID4[2], emerge: 3.86, from: 4.06, el: <RankReveal /> },
  { box: GRID4[3], emerge: 3.96, from: 4.16, el: <BenchmarkTable /> },
] as const;
