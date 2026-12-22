> 改写自 FredTalk fred-remotion-output/references/library.md（MIT）。

# 组件库总览

组件库在 skill 的 `library/` 下，全部源码随 skill 带着走，不访问外部私人项目或旧任务目录：

- `library/members/`：会员包源码（参数化组件、章节过渡、录屏组件、112–125 期场景等）；
- `library/public/`：公开组件源码（Library 复刻、各期精选、历史返修版等）；
- `library/previews/<编号>.jpg`：每条 4 帧预览条；
- `library/INDEX.json` / `INDEX.md`：编号、做什么、用途、时长、源码路径（路径都相对 `library/`）、已知局限、是否已被替换。

```bash
python scripts/find.py --query "两张卡左右分开，旧的变灰" --limit 5      # 按画面里的对象和动作检索
python scripts/find.py --query "录屏里输入框提起" --use recording-focus    # 限定用途
python scripts/find.py --label SP024                                      # 看单条详情：源码、限制、适配说明
```

每条记录写了表达用途、输入对象、动作、时长、源码文件和适配边界。`files` 列出的是这条动作真正所在的文件；有多个文件时，入口组件和它 import 的共享件（如 `_shared.ts`）都要读，不按同名猜别的工程。

## 成熟度不同，用法不同

组件分三种成熟度：

1. **完整参数组件**（会员包的大多数 T 编号）：文字、数量、素材、强调词都从 props 传入；
2. **部分参数化场景**：有些值能传，有些写死在源码常量里；
3. **准确场景快照**（112–125 期场景、历史返修版、Library 复刻）：内容和时间点绑定原期口播。

有源码不等于文字数量、比例和时长都能自动适配。不论哪种，我们的做法都一样：**读源码、看预览，在本期 `src/scenes/Sxx.tsx` 里按本期内容重写**，用模板 `src/kit` 的同一套值，时刻用 `cue('Sxx', n)`，不直接 import 库里的文件（`gate.py --stage build` 会拦）。改写时保留原有的动作关系，再用本期真实文字和素材检查三件事：**第一个可读状态、完整运动范围、出口**（最后一帧怎么交给下一段）。

## 素材

库里只带代码和说明，不带素材。源码里 `staticFile()` 引用的截图、录屏、Logo 都要换成本期自己的素材；原作者的个人媒体（头像、作品、私人录屏）不能拿来用。

## 已替换与归档

被新版替换的旧条目在 `INDEX.json` 里 `archived: true`，`replacedBy` 指向新版，检索默认排在后面；优先用新版。编号历史只用于查询和追溯，不代表组件的推荐程度。

各批组件是什么、何时读，见同目录 [README](README.md)。
