> 改写自 FredTalk fred-remotion-output/references/fred-native-components.md（MIT）。

# 新做组件 16 条（参数化）

FredTalk 作者为补过往 19 期里"需求高、组件少"的场景专门新做的一批组件：做了 17 条，认可 16 条（T21c 行动号召不要，本库未收）。源码在 `library/members/fred-native-16-20261012/fred-native-16-20261012/`：

- `src/components/<编号>-<名字>.tsx`：组件源码，每条导出组件函数、`<name>Defaults` 和 Props 类型；
- `src/kit/`：这批组件用的共享基础库（和模板 `src/kit` 同源）；
- 预览：`library/previews/<编号>.jpg`。

查单条：`python scripts/find.py --label T05c`。

## 和场景快照的区别

这批全部由 props 驱动：文字、数量、素材、强调词都从参数传入，文字宽度按 `textWidth` 估算后自适应。我们用的时候读组件源码，在本期 `src/scenes/Sxx.tsx` 里按本期内容重写，用模板 `src/kit`，**不改 kit 的值**——它是这批组件和其他组件保持同一质感的根据。不要直接 import 库里的文件。

作者认可的是这 16 条的原样成片。换文案、素材、项数或对接口播 `cue()` 后，仍要按 [关卡](../gate.md) 出帧检查容量、可读性和右上角台标避让。

## 组件

| 编号 | 场景 | 观众要看懂的变化 | 主要 props |
| --- | --- | --- | --- |
| T09a | 真实操作录屏 | 镜头跟光标找到入口点下，焦点交给下一个入口 | `image` `imageSize` `clicks[]` `timing` `maxZoom` |
| T09d | 真实操作录屏 | 输入框提起、发送，步骤从"运行中"变"完成"（已被 T09d2 替换） | `image` `inputBox` `prompt` `steps[]` `runningLabel` `doneLabel` |
| T05b | 对比 | 以前的多步收成一叠退后，现在一句话接管（已被 T05b2 替换） | `beforeSteps[]` `nowText` `highlight` |
| T05c | 对比 | 同一行原位改写：旧写法划掉，新写法逐字替换（质量标杆） | `lines[]` `target` `oldText` `newText` `badge` |
| T05d | 对比 | 两个工具逐项比，胜出格翻黑，赢家整列抬起 | `left` `right` `rows[]` |
| T20a | 开场 | 真实作品墙推向主图，钩子大字落定（已被 T20a2 替换） | `media[]` `heroIndex` `hook` `highlight` |
| T12a | 章节（2 秒快过渡） | 点长成黑胶囊，"第N部分"和锐字真言标题落定 | `index` `label` `title` `dark` |
| T02a | 章节 | 本期 N 件事依次立起，当前项抬起 | `items[]` `current` `mode` |
| T14c | 数字 | 数字逐位滚动落定，旧价划掉，差额亮出 | `value` `decimals` `prefix` `unit` `compareValue` `deltaText` |
| T14a | 数字 | 两条轨道计时赛跑，倍数胶囊落定（已被 T14a2 替换） | `a` `b` `resultText` |
| T01d | 观点 | 实测作品退后，评分卡与结论落定 | `media[]` `dimensions[]` `verdict` `highlight` |
| T04a | 流程关系 | 概念与生活比喻逐行配对，再合成一句 | `concept` `metaphor` `pairs[]` `summary` |
| T17b | 代码 | 命令执行、输出滚动，结果行推近点亮 | `command` `outputLines[]` `resultIndex` |
| T17a | 配置 | 关键行逐条提起，密钥从第一帧起打码，结论行拎成胶囊 | `lines[]` `focusLines[]` `maskKeys[]` `calloutLine` |
| T18a | 产品 | Logo 方卡展开成名片，能力胶囊依次落下 | `logo` `name` `tagline` `capabilities[]` |
| T19a | 人物 | 3D 人物形象发愁，烦恼气泡收成一个问题 | `character` `pains[]` `summary` |

T19a 原版用的是 FredTalk 作者本人的 3D 形象，我们不能用；要用这个动作，`character` 换成本期自己的人物素材或中性形象。

## 已知局限

- T05b：旧步骤叠成一摞后文字不易辨认（T05b2 改成左右对齐）。
- T14a：轨道条可以更长。
- T09d：步骤节奏是固定间隔，没对接口播 cue（T09d2 已改成按口播）。
- T20a：默认主图是一张拼图，换成单张作品更干净。
- T17a：只给 `maskKeys` 命中的键打码；本期配置里有其他敏感键时，要先加进 `maskKeys`。

## 这批组件的做法（重写场景时照着做）

1. 每段先写一句"观众要看懂的变化"（就是表里第三列的写法），写进 `分镜.json` 的 `query`；
2. 只用 kit 里的值和 kit 组件，不另起颜色、字号、曲线；
3. 用真实素材；
4. 逐帧看静帧自查，并用本期最长和最短的文案各测一次。
