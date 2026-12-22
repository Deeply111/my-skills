> 改写自 FredTalk fred-remotion-output/references/fred-chapter-transitions-wave2-20261014.md（MIT）。

# 章节过渡第二批 9 条

源码在 `library/members/fred-chapter-transitions-wave2-20261014/fred-chapter-transitions-wave2-20261014/source/src/components/`，共享件 `_shared.ts` 在同目录；预览 `library/previews/<编号>.jpg`；单条详情 `python scripts/find.py --label T23c`。

10 条候选里，T23c 按要求去掉头像后重做，T12y（终端 cd 进章节）不要，本库未收，编号不复用。9 条都是章节过渡，主用途 handoff，原长 3 秒，带音效。

## 编号说明

T12 的字母后缀 a–t 已用完，前 5 条用 T12u–T12z（缺 T12y），后 4 条用新场景码 T23a–T23d，同属"章节与节奏"，不代表新的用途类别。

| 编号 | 动作 | 底色 |
| --- | --- | --- |
| T12u-FillUp | 空心的本章序号 → 从下往上灌满变实心 → 章节名接出 | 黑 |
| T12v-KeyPress | 一排数字键 → 本章那颗被按下 → 章节名接出 | 白 |
| T12w-RingProgress | 进度环停在上一章 → 走到本章这一格 → 环收成徽章领出章节名 | 黑 |
| T12x-PageTurn | 上一段画面像书页一样翻过去 → 背后就是本章 | 截图转黑 |
| T12z-Elevator | 楼层从上一章跳到本章 → 门向两边打开 → 章节名 | 白 |
| T23a-AgendaTick | 章节目录 → 上一章打勾、高亮移到本章 → 推近成大黑胶囊 | 白 |
| T23b-NewTab | 标签栏新开一个本章标签 → 页里换成本章标题、窗口撑大 | 白加深窗 |
| T23c-Notify | 小通知卡从顶部落下 → 同一张卡原地撑大成中央大卡，只有标签"第N部分"和章节名，无头像 | 白 |
| T23d-HorizonLine | 一条横线划过画面 → 序号从线上升起、章节名从线下落出 | 黑 |

## T23c 的改法（可借鉴的排版规则）

去掉头像后，卡片宽度按文字算：小卡最宽 900、大卡最宽 1680，标签与标题同一左边界，文字块在卡内水平居中；动作和 Props（`index/label/title/cues`）不变。长标题、2 字短标题都要看过：不出画、不压右上角台标。

## 改写要点

- 额外 props：`total`（T12v/T12w）、`fromImage`/`fromDark`（T12x）、`chapters`（T23a）、`previous`（T23b）。T12x 的"被翻走的页面"应该是上一段的末帧：用 `npx remotion still` 出上一段最后一帧当 `fromImage`，交接才连贯。
- 读源码时连 `_shared.ts` 一起读，在本期场景文件里重写，用模板 `src/kit`、字体和 `template/public/sfx` 里的音效。
- 新文案、序号、媒体检查容量、可读性和运动中间态；cues 和进出场按真实口播与前后段交接适配。
- 作者认可的是原样成片，没有人做过连续播放或听审；我们用的时候自己按正常速度看一遍、听一遍。

章节页要轮换着用，规则见 [章节与过渡 20 条](chapter-transitions.md)。
