> 改写自 FredTalk fred-remotion-output/references/visual-usage.md（MIT）。

# 按制作任务检索组件库

`python scripts/find.py` 用的是官方视觉库同一套用途标注（`library/INDEX.json` 的 `useIds`）。用途来自组件**实际的载体、动作和输入**，不是从示例口播推出来的，也不等于它出自哪一批。一个组件可以同时承担几个任务。

## `--use` 六个取值

| `--use` | 制作任务 | 选的时候核对 |
| --- | --- | --- |
| `explain` | 讲解一段 15–20 秒的内容 | 分几步建立、阅读、收束；原片时长和本期 cue 是两回事 |
| `recording-focus` | 录屏的蒙版、放大、失焦、高亮 | 真实关注区域、素材时间是否连续、前景和背景的关系 |
| `images` | 图片、作品展示 | 横竖比例、裁切、作品顺序、每张的阅读时间 |
| `video-entry` | 录屏/视频入场 | 全屏、窗口、设备之间的内容交接，音轨要不要 |
| `handoff` | 前后内容交接 | 上段末态、下段首态、是不是同一个对象 |
| `data` | 数值、图表 | 真实数据、单位、共同尺度；只有数据真在承担解释时才用 |

```bash
python scripts/find.py --use explain --query "三步建立 逐步阅读 最后收束" --limit 5
python scripts/find.py --use recording-focus --query "录屏 局部放大 其余压暗" --limit 5
python scripts/find.py --use images --query "竖图作品 横向轮换" --limit 5
python scripts/find.py --label T05b     # 单个组件：源码、预览、限制、适配说明
```

`--query` 仍然写画面里的对象和动作；`--use` 只是缩小范围。还可以加 `--scene-type`：`summary`（总结）、`image-comparison`（图像对比）、`relationship`（关系）、`device-demo`（设备演示）、`prompt-reading`（提示词/文本阅读）、`metric-change`（数值变化）、`search-process`（搜索过程）、`frosted-focus`（毛玻璃聚焦）、`custom`。场景类型不是能力的硬边界，空结果时换一个试。

`--label` 的详情里有 `inputObjects`、`action`、`seconds`（原片时长）、`reuse`、`limitations`、`adaptation`。这说明它承担什么任务、有哪些已知限制，**不代表**任意内容都能直接传参。3–6 秒的短片不能当现成的 20 秒模板：按本期口播重排阅读停留和 cue，保留完整成熟的动作。

## 来源和版本

- 官方还能按来源批次筛（第 103 期、第 107 期、旧 81 条等），`find.py` 没有这个参数。想看某一批，读 [library/README.md](library/README.md) 找到对应目录文档，或在 `library/INDEX.md` 里搜。
- 同一动作的不同修订（例如 B062 / L81-B062、B069 / L81-B069、W08 / L81-W08）默认只返回当前主代表；`INDEX.md` 里标"已替换"的是旧版，优先用 `replacedBy` 指向的那一项。
- 官方作者归档过一批组件（"不建议使用"），默认检索排除，`--all` 才会出现。需要查第 99 期 Decisions 这类已归档的历史参考时才加。归档不等于源码不能读，但不要选来当主动作。

## 颜色

组件源码里的颜色按承载面换成 style.md 的：浅底上的强调用 `S.accent`（#8554E8），深底上的数字和强调词用 `S.accentDark`（#D6BEFF）。只改可编辑的前景；图片、录屏等媒体像素保持原样。
