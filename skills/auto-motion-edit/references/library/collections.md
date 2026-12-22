> 改写自 FredTalk fred-remotion-output/references/component-collections.md（MIT）。

# 组件集合索引

库里所有组件集合的总表：编号段、说明文档、源码位置。选组件时先用 `python scripts/find.py --query "画面里的对象和动作"`（或 `scripts/plan.py candidates <工程> Sxx`）按内容检索，默认覆盖下表全部集合，已归档项排在后面；只想看某一批时，读对应说明文档。单条详情一律 `python scripts/find.py --label <编号>`。

| 集合 | 编号 | 说明 | 源码位置（相对 skill 根） |
| --- | --- | --- | --- |
| Library 新 10 期复刻 | N/X | [新 10 期](new10.md) | `library/public/<哈希>/`（以 `--label` 给出的为准） |
| Library 旧库 81 条 | L81-* | [旧库 81 条](legacy81.md) | `library/public/<哈希>/` |
| Library 自选 24 条 | SP001–SP024 | [自选 24 条](selfpick24.md) | `library/public/<哈希>/` |
| 第 99 期精选 | 99-* | [第 99 期](ep99.md) | `library/public/<哈希>/` |
| 第 102 期精选 | 102-01…07 | [第 102 期](ep102.md) | `library/public/ep102-selected-20261005/` |
| 第 103 期精选 | 103-01…03 | [第 103 期](ep103.md) | `library/public/<哈希>/` |
| 第 107 期精选 | 107-01…05 | [第 107 期](ep107.md) | `library/public/<哈希>/` |
| 第 109 期精选 | 109-01…06 | [第 109 期](ep109.md) | `library/public/ep109-selected-20261006/` |
| 新增精选 14 条 | OP/EX/RC/HD | [新增精选](expansion.md) | `library/public/expansion-selected-20261007/` |
| 交互组件（参数化） | INT01–INT04 | [交互组件](interaction.md) | `library/public/interaction-components-20261007/` |
| 3D 录屏运镜（参数化） | CAM01–CAM05 | [3D 录屏运镜](screen-camera.md) | `library/public/screen-camera-selected-20261007/` |
| 新闻关键词快闪 | NMC01 | [新闻快闪](news-match-cut.md) | `library/public/news-keyword-match-cut-20261010/` |
| 新做组件（参数化） | T01d–T20a 共 16 条 | [新做组件](native.md) | `library/members/fred-native-16-20261012/` |
| 第二轮组件（参数化，kit v2） | 42 条 | [第二轮组件](wave2.md) | `library/members/fred-wave2-42-20261012/` |
| 第二轮返修 5 条 | T05b2/T09e/T14b/T15b/T18b | [第二轮组件](wave2.md) | `library/members/fred-wave2-fix5-20261012/` |
| 第三轮精选组件（参数化） | 40 条 | [第三轮组件](wave3.md) | `library/members/fred-wave3-40-20261012/` |
| 第三轮补充精选（参数化） | T08i、T10a | [补充组件](wave3-extra.md) | `library/members/fred-wave3-extra2-20261012/` |
| 116 期场景组件 | T20g/T19e/T12j/T18g/T09p | [116 期场景](ep116-scenes.md) | **本库未收** |
| 章节动画与内容过渡 | T12k–T12t、T20h–T20q 共 20 条 | [章节与过渡](chapter-transitions.md) | `library/members/fred-chapter-transitions-20-20261014/` |
| 章节过渡第二批 | T12u–T12x、T12z、T23a–T23d 共 9 条 | [章节过渡第二批](chapter-transitions-wave2.md) | `library/members/fred-chapter-transitions-wave2-20261014/` |
| 录屏与界面操作（参数化） | T08l、T09q–T09t、T09v、T09w、T09z 共 8 条 | [录屏新组件](recording.md) | `library/members/fred-recording-8-20261018/` |
| 112–125 期场景（原样） | T01j–T22g 共 47 条 | [112–125 期场景](ep112-125-scenes.md) | `library/members/episode-scenes-112-125-20261018/` |
| 历史组件返修版 | `<原编号>-v2` 共 32 条（替换原版） | [历史返修版](legacy-fix.md) | `library/public/fred-legacy-fix-20261018/` |
| 原版精选 / Library→FredTalk | C/B/V/E | [精选参考库](selected-references.md) | `library/public/<哈希>/` |

`<哈希>` 目录名没有意义，一律以 `find.py --label` 或 `INDEX.json` 的 `files` 给出的路径为准。

要参考 Library 原片的对象交接、镜头尺度、录屏拆层或文字接力，读 [Library 镜头语言](shot-language.md)。

## 归档与替换

归档项保留源码和预览，`INDEX.json` 里 `archived: true`，检索排在后面，默认不选。归档的原因有三种：

- **被新版替换**（`replacedBy` 有值）：同一个动作只留能换内容的那一版。第二轮 42 条里 18 条替换了旧版，历史返修 32 条替换了原版。看到旧编号就用 `replacedBy` 指向的新版。
- **作者逐条取舍后不要**：两批共 44 条、后来又 51 条、11 条。归档清单见 [精选参考库](selected-references.md)。
- **有同动作的更好版本**：例如 PG-Adobe-01、N054、N023、SP021 归档后指向 109-01/02/04/05。

## 各批一句话

按内容检索不够时，下面帮你判断该翻哪一篇：

- **参数化标准件**（换 props 即可，改写成本最低）：[新做组件](native.md)、[第二轮](wave2.md)、[第三轮](wave3.md)、[补充](wave3-extra.md)、[录屏新组件](recording.md)、[章节与过渡](chapter-transitions.md)、[章节过渡第二批](chapter-transitions-wave2.md)、[交互组件](interaction.md)、[3D 录屏运镜](screen-camera.md)。
- **场景快照**（内容和时刻绑定原期口播，要做"场景级定制"）：[112–125 期场景](ep112-125-scenes.md)、[历史返修版](legacy-fix.md)、各期精选（[99](ep99.md)、[102](ep102.md)、[103](ep103.md)、[107](ep107.md)、[109](ep109.md)）、[新增精选](expansion.md)、[新闻快闪](news-match-cut.md)。
- **Library 复刻**（学镜头组织）：[新 10 期](new10.md)、[旧库 81 条](legacy81.md)、[自选 24 条](selfpick24.md)、[复刻复用](remakes-reuse.md)。
- **OP 组**（新增精选里）是画面呈现与交接效果，不当作已认可的开头吸睛方案。
- **3D 录屏运镜**：3D 用来让平面内容的位置、层次和操作关系更直观；每次移动都要有信息落点，阅读处停稳、路过处连续通过，源录屏滚动与成组突出绑定真实口播。示例角度、次数、时长不要固定照套。
- **新闻快闪 NMC01**：新词需要重新做新闻四宫格并量测字形锚点，换时序要重建切点音效。
