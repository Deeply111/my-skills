> 改写自 FredTalk fred-remotion-output/references/interaction-components.md（MIT）。

# 新闻聚焦、Codex 操作、可编辑微信（INT01–INT04）

适合：截图上指定句子的高亮/蒙版聚焦、Codex 输入框提起和聊天操作演示、微信文字和转发卡片对话。全部可用。

| 编号 | 组件 | 动作 |
|---|---|---|
| INT01 | `NewsBrushFocus` | 荧光笔刷出 + 镜头推进；两种顺序：同时，或先推进再刷出 |
| INT02 | `NewsSpotlightFocus` | 推进 + 黑色蒙版突出；同样两种顺序 |
| INT03 | `CodexFullWindowFlow` | 完整 Codex 窗口 → 输入框提起、背景退后 → 约 1 秒连续输入 → 发送回落 → 右上用户消息 → 下方回复 → 点击媒体播放 |
| INT04 | `WeChatConversation` | 可编辑左右消息、日期、系统提示和转发卡片；新消息进入，旧行上滚 |

源码：`library/public/interaction-components-20261007/interaction-components/src/`（`NewsFocus.tsx`、`CodexFullWindowFlow.tsx`、`WeChatConversation.tsx`、`components/FullscreenVideoWindow.tsx`）。查单条 `python scripts/find.py --label INT04`，预览 `library/previews/INT04.jpg`。按 [plan.md](../plan.md) 的规矩，在本段 `src/scenes/Sxx.tsx` 里按本期内容重写，不直接 import 库文件。

## 新闻聚焦：顺序和真实选区

原接口示意（参数名在本段重写时可沿用）：

```tsx
<NewsBrushFocus src="article.png" sourceWidth={2958} sourceHeight={1508}
  regions={[{x:.2245,y:.2788,width:.376,height:.0332}]}
  order="camera-first" />
<NewsSpotlightFocus src="article.png" sourceWidth={2958} sourceHeight={1508}
  regions={[{x:.2245,y:.2788,width:.376,height:.0332}]}
  order="parallel" dimOpacity={.76} />
```

- `order` 有 `parallel` 和 `camera-first`。后者在镜头完全停稳后 **0.25 秒**再开始强调；强调时刻可以指定，但 camera-first 不能早于镜头落点。推进时刻、镜头时长、刷出时长、回退时刻、放大倍数都按本期口播用 `cue('Sxx', n)` 定。
- 选区用原图的 0–1 坐标，可以多行。字的像素、高亮和蒙版必须**共用同一个镜头变换**，不拉伸截图。
- **颜色改动**：原样例用黄色 `#FFE949`。按 [style.md](../style.md)「不加第四种主色」，我们的荧光刷底用浅紫 `S.accentDark`（#D6BEFF），字保持原截图的颜色；作者自己也说黄色只是那套样例的选择，不改变其他组件的强调色规则。

## Codex 操作：截图驱动

- 沿用 N040 的真实"提起/回落"核心。参数 `desktopSrc/playbackSrc/prompt/typingSeconds`。
- 这是**截图驱动**：输入框位置、右上消息、回复的像素都来自同一张截图。换 prompt 必须同时换匹配的消息/回复图并复核几何；只改输入框文字不算完整换稿，也不要以为任意长度都放得下。原作者只验证过 15 字单行、1 秒连续输入、无标点停顿。
- 播放窗用 `FullscreenVideoWindow`，原视频从开窗那一帧开始连续推进；不要扩窗后又倒回 0，也不要用封面图代替播放。
- 音效：连续打字配 `typing.wav`，两次点击配 `click.wav`，不加 BGM。

## 可编辑微信

- 默认内容是中性示例（"项目沟通/参考资料/拍摄说明"），头像是匿名字头像，不依赖私人聊天截图。改 `messages` 数组即可，不要再从旧截图里截不可编辑的字。

```tsx
<WeChatConversation contactName="项目沟通" selfInitial="我" peerInitial="林"
  messages={[
    {id:'request',kind:'outgoing',text:'把这次拍摄的参考资料发我一下',appearAt:1},
    {id:'reply',kind:'incoming',text:'好的，参考图已经上传。',appearAt:2.4},
    {id:'card',kind:'incoming-card',title:'项目沟通记录',
      lines:['小林：参考图已经上传。','小周：开场用近景，镜头再慢慢拉远。'],appearAt:4},
  ]}/>
```

- `kind` 支持 outgoing / incoming / incoming-card / system / date；`appearAt` 必须递增，我们写成 `cue('Sxx', n)` 加减秒。
- 正文按实际字体量宽、自动换行、算高度。最长行、卡片底栏、头像要按渲出来的帧检查，编译通过不等于画面合格。
- 字体：原默认 macOS 的 PingFang SC；我们用 MiSans（`S.body`），换字体后要重新检查换行。界面要像真实微信布局、写真字（见 [style.md](../style.md)「内容」一节）。
- 音效：新消息只响一次，用 `message.wav`；日期行、旧行上卷不加声。

## 验收边界

新素材、新时刻、新消息组合，都要自己渲关键帧、按正常速度看，并检查音效。原作者认可的是黄色原动作、蒙版动作、Codex V3 和微信推进方式本身，不覆盖新内容。
