// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S01–S07 组内接缝的共享几何（首末态必须一致）。
import type { Box } from '../kit/ui';
// S02 末 / S03 首：黑胶囊“今天给我 5 分钟”
export const S03_PILL_SIZE = 150;
export const S03_PILL: Box = { x: 960 - 1365 / 2, y: 450 - 267 / 2, w: 1365, h: 267 };
// INSERT 末帧黑卡外框（第 361 帧实测：外边 x103–1808, y89–986）
export const INSERT_CARD: Box = { x: 103, y: 89, w: 1706, h: 898 };
// S05 末 / S06 首：水平黑线
export const LINE: Box = { x: 160, y: 536, w: 1600, h: 8 };
// S06 末 / S07 首：搜索框
export const SEARCH: Box = { x: 670, y: 325, w: 580, h: 150 };   // 宽度贴合占位文字“按要做的事去搜”（54px）
// S04 末 / S05 首：仓库页镜头（推近到左上“用户名 / 项目名”与文件列表，字约 26px）
export const REPO_CAM_END = { fx: 1130, fy: 560, z: 1.7 };
