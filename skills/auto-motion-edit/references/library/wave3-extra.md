> 改写自 FredTalk fred-remotion-output/references/fred-wave3-extra-components.md（MIT）。

# 第三轮补充组件 2 条

第三轮 44 条候选里，最后补完的 4 条又选了 2 条：T08i 与 T10a，和 [第三轮 40 条](wave3.md) 合起来共 42 条。源码在 `library/members/fred-wave3-extra2-20261012/fred-wave3-extra2-20261012/`，查单条：`python scripts/find.py --label T08i`。

| 编号 | 用途与动作 | 可编辑内容 |
| --- | --- | --- |
| T08i | 毛玻璃要点卡：真实录屏持续播放，背景退后，同一媒体构成玻璃卡，关键事实擦入 | media、start、fact、highlight、note、brand、cues、进出场 |
| T10a | 长回复拎要点：真实句条从截图原位提起，飞入侧边编号清单，最后推荐项变黑 | image、imageSize、maskBoxes、maskColor、items（name/note/box）、cues、进出场 |

## 改写要点

- 读组件源码，在本期场景文件里重写，用模板 `src/kit`；内容和动作时刻按本期口播走 `cue()`。
- **T08i**：卡内外必须是同一个媒体时钟（同一段视频、同一个起点），不然玻璃卡里外画面对不上；`fact` 只写一行，`highlight` 必须是 `fact` 里真有的词。
- **T10a**：换图要重新量 `imageSize`、原句的 `box` 和遮挡用的 `maskBoxes`；常规 2–4 条，最后一条表示推荐；空 `items` 不能用。示例里的产品建议不能当成本期事实。
- 换内容后检查容量、读字、原文像素位置与时序。

原作时长：T08i 5 秒，T10a 6 秒，都带音效。同批 T17d（报错到修好）、T19d（人物指向内容）没选，T08h（文档原文）、T22c（原话引用）没定，四条本库都未收。
