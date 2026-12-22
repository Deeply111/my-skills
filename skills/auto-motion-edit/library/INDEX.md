# FredTalk 组件索引

共 432 项，在用 286 项（会员 185），旧版或归档 146 项（标「旧」，默认不选）。路径相对 `library/`。
选组件用 `python scripts/find.py --query "画面里的对象和动作"`，它按官方同一套规则排序并给出预览缩略图；本表只供浏览。

## 局部放大与标注（37）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| 102-02 | 显示器外壳逐渐退出，录屏窗口持续放大至同一大窗 | 6.0 |  | [看](previews/102-02.jpg) | `public/ep102-selected-20261005/source/` |
| 102-05 | 四人物从实际节点放大归位，再交接三道具，背景按原时钟模糊暗化 | 7.0 |  | [看](previews/102-05.jpg) | `public/ep102-selected-20261005/source/` |
| 109-03 | 录屏真实文字局部提起与连续阅读 | 11.0 |  | [看](previews/109-03.jpg) | `public/ep109-selected-20261006/` |
| CAM01 | 多次左右/上下换焦，浮起输入区域；到位后同步刷出三项并保留阅读停顿。 | 12.8 |  | [看](previews/CAM01.jpg) | `public/screen-camera-selected-20261007/FredTalk-1.5-3D/camera/src/CameraExamples.tsx` |
| CAM02 | 作品、右侧要点与下方说明接力；三项同步刷出，标题与说明成组突出。 | 14.0 |  | [看](previews/CAM02.jpg) | `public/screen-camera-selected-20261007/` |
| CAM03 | 跨上下两组提示词换焦，每组共同蒙版；随后标题与说明同时双框强调。 | 14.0 |  | [看](previews/CAM03.jpg) | `public/screen-camera-selected-20261007/` |
| CAM05 | 上沿退远、下沿靠近的白底后倾透视；从下方移向上方，在阅读目标停住后成组强调。 | 12.0 |  | [看](previews/CAM05.jpg) | `public/screen-camera-selected-20261007/` |
| INT01 | 黄色荧光笔刷出与镜头推进 | 7.0 |  | [看](previews/INT01.jpg) | `public/interaction-components-20261007/interaction-components/src/index.tsx` |
| INT02 | 局部蒙版聚焦与镜头推进 | 7.0 |  | [看](previews/INT02.jpg) | `public/interaction-components-20261007/interaction-components/src/index.tsx` |
| L81-B009-v2 | 提示词全貌与参数关键词聚焦 | 10.9 |  | [看](previews/L81-B009-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/` |
| RC01 | The actual right-hand pane expands locally while page identity stays in place; outside context gets a white wash, then the pane returns to its source position. | 8.0 |  | [看](previews/RC01.jpg) | `public/expansion-selected-20261007/expansion-selected-20261007/src/index.tsx`<br>`public/expansion-selected-20261007/expansion-selected-20261007/src/RecordingScenes.tsx` |
| RC02 | A single camera continuously scales the uninterrupted source around a real ROI; there is no detached duplicate card. Camera positions clamp to source bounds. | 8.0 |  | [看](previews/RC02.jpg) | `public/expansion-selected-20261007/expansion-selected-20261007/src/index.tsx`<br>`public/expansion-selected-20261007/expansion-selected-20261007/src/RecordingScenes.tsx` |
| RC04 | Only the actual paragraph crop is lifted to the central reading card; the complete original page remains behind it, then the crop returns exactly to origin. Both video instances use identical startFrom. | 8.0 |  | [看](previews/RC04.jpg) | `public/expansion-selected-20261007/expansion-selected-20261007/src/index.tsx`<br>`public/expansion-selected-20261007/expansion-selected-20261007/src/RecordingScenes.tsx` |
| T08b | 一张长页面 → 滚到关键段落停下读清 | 6.0 | 会员 | [看](previews/T08b.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T08b-ReadmeScroll.tsx` |
| T08d | 一张界面 → 几个区域按顺序被标出 | 5.0 | 会员 | [看](previews/T08d.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T08d-RegionMarks.tsx` |
| T08i | 真实画面虚化 → 一张毛玻璃卡浮起，写着一个关键事实 | 5.0 | 会员 | [看](previews/T08i.jpg) | `members/fred-wave3-extra2-20261012/fred-wave3-extra2-20261012/src/components/T08i-FrostedFact.tsx` |
| T08k | Fred 的仓库页让到左边，另一仓库页从右进来并排；“记住这几个位置”时两页同一批位置一起被标出，再按口播逐个讲 | 18.6 | 会员 | [看](previews/T08k.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/114/src/scenes/S05.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/114/src/lib/RecWindow.tsx` |
| T08l | 一张很长的页面 → 右侧出现整页缩略条和当前视窗框，口播讲到哪一处，视窗框在缩略条上跳过去、主画面同步跳到并停读 | 6.0 | 会员 | [看](previews/T08l.jpg) | `members/fred-recording-8-20261018/fred-recording-8-20261018/source/src/components/T08l-MinimapJump.tsx` |
| T08n | 一份真实规则文件在大画布上展开全景 → 相机依次推到每条规则、一次只读清一条，每条旁边演一个小动作（音效次数、续传、重试、不爆音） | 18.2 | 会员 | [看](previews/T08n.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/116/src/scenes/S12.tsx` |
| T08o | GitHub 仓库首屏截图升起 → 相机按源像素推近 About 区的 Star 数 → 局部蒙版压暗其余 → “本周涨星”黑胶囊数字滚动落定 | 6.9 | 会员 | [看](previews/T08o.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/118/src/scenes/Projects.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/118/src/components/ep118.tsx` |
| T08p | 白色磨砂卡里放真实架构图，Spotlight 按顺序逐个亮起图中节点，节点名在旁边写清；再切到官网“手机一层层拆开”的图 | 19.3 | 会员 | [看](previews/T08p.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/118/src/scenes/Projects.tsx` |
| T09o | 画面不动 → 一个圆形放大镜移到细节处放大 | 5.0 | 会员 | [看](previews/T09o.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T09o-ZoomLens.tsx` |
| T17a | 配置文件聚焦：关键行提起，密钥全程打码 | 5.0 | 会员 | [看](previews/T17a.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T17a-ConfigFocus.tsx` |
| T17k | 项目目录（README.md…）→ “Key 放在哪里？”胶囊 → 目录里出现 .env，打开成深色编辑器，API_KEY=your_key_here 一行亮出 | 10.0 | 会员 | [看](previews/T17k.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/112/src/NarrationScenes.tsx` |
| T18c | 一张产品官网长页 → 滚到卖点处停住标注 | 6.0 | 会员 | [看](previews/T18c.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T18c-ProductPage.tsx` |
| T22a | 一条真实帖子截图浮起 → 关键句被荧光刷出并放大 | 5.0 | 会员 | [看](previews/T22a.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T22a-PostCard.tsx` |
| X014-v2 | 报告卡局部放大 | 6.0 |  | [看](previews/X014-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N006/src/BatchA.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N008/src/BatchA.tsx` |
| L81-B009 | （旧，已由 L81-B009-v2 替换）提示词全貌与参数关键词聚焦 | 10.8 |  | [看](previews/L81-B009.jpg) | `public/951bdd7fab97/` |
| L81-T06 | （旧）局部放大、横移与回到全貌 | 8.9 |  | [看](previews/L81-T06.jpg) | `public/54d32736e625/` |
| RC03 | （旧）Camera first establishes the real action video, moves directly across the same source page to its written conclusion, then returns. Media time never restarts between the two ROIs. | 8.0 |  | [看](previews/RC03.jpg) | `public/expansion-selected-20261007/expansion-selected-20261007/src/index.tsx`<br>`public/expansion-selected-20261007/expansion-selected-20261007/src/RecordingScenes.tsx` |
| RC05 | （旧）The real scrolling document separates into a tall reading aperture and a page context window. Natural source scrolling is preserved, the context retains its real scrollbar, and the lower edge softly masks content leaving the aperture. Both views return to a single page. | 8.0 |  | [看](previews/RC05.jpg) | `public/expansion-selected-20261007/expansion-selected-20261007/src/index.tsx`<br>`public/expansion-selected-20261007/expansion-selected-20261007/src/RecordingScenes.tsx` |
| SP010 | （旧）文档长页浮在模糊界面前 | 5.0 |  | [看](previews/SP010.jpg) | `public/46d3ccc7f02f/src/library-entry.tsx` |
| V086 | （旧）网格聚焦主画面 | 7.7 |  | [看](previews/V086.jpg) | `public/8d187012e501/src/TalkRoot.tsx` |
| V087 | （旧）荧光笔刷出重点 | 2.0 |  | [看](previews/V087.jpg) | `public/f14691016c16/` |
| V097 | （旧）手绘笔迹标注 | 3.5 |  | [看](previews/V097.jpg) | `public/f14691016c16/` |
| X014 | （旧，已由 X014-v2 替换）报告卡局部放大 | 6.0 |  | [看](previews/X014.jpg) | `public/f8e6405a4d33/src/BatchA.tsx` |
| X025 | （旧）文档推近逐行阅读 | 7.0 |  | [看](previews/X025.jpg) | `public/9db3f6625112/` |

## 列举要点与能力（36）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| 109-05-v2 | 三行重点与左向箭头逐行聚焦 | 3.0 |  | [看](previews/109-05-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/109-05/patch-entry.tsx` |
| L81-B018-v2 | 纵向胶囊清单逐项填入 | 10.0 |  | [看](previews/L81-B018-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/107-01/src/SemanticMotion.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/L81-B018/groups/b/src/RebuiltBRepresentatives.tsx` |
| L81-B042-v2 | 三项业务词错位阶梯排列 | 5.0 |  | [看](previews/L81-B042-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/` |
| SP011-v2 | 30+ 能力四格分类展示 | 5.0 |  | [看](previews/SP011-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/SP011/src/index.tsx` |
| T02e | 几项能力依次建立 → 汇聚成一个长胶囊结论 | 6.0 | 会员 | [看](previews/T02e.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T02e-ThreeMerge.tsx` |
| T02f | 真实界面虚化退后 → 前景逐行点出几种方式 | 5.0 | 会员 | [看](previews/T02f.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T02f-BlurList.tsx` |
| T02h | 几个文件卡依次立起 → 每张翻面露出一句用途 | 6.0 | 会员 | [看](previews/T02h.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T02h-FileTrio.tsx` |
| T02k | “今天给我 5 分钟”黑胶囊收成黑圆点 → 圆点变成 GitHub 标志 → 两张身份卡从标志后向左右展开，每张卡按口播点亮要讲的几件事 | 17.9 | 会员 | [看](previews/T02k.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/114/src/scenes/S03.tsx` |
| T02l | 真实仓库页刷出“runs in your terminal”、推近安装命令 → 三张新工具卡依次落下，每张盖一枚“命令行”章（落下压一下、轻转角、无回弹） | 14.4 | 会员 | [看](previews/T02l.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/117/src/scenes/S13.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/117/src/components/shared.tsx` |
| T02m | 卡片按口播逐张加入一排，每加一张整组平滑重新居中（不预留空位），最后一张抬起变结论 | 9.7 | 会员 | [看](previews/T02m.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/118/src/scenes/ReaCases.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/118/src/components/ep118.tsx` |
| T10a | AI 一大段回复 → 其中几条关键句被拎出来排成清单 | 6.0 | 会员 | [看](previews/T10a.jpg) | `members/fred-wave3-extra2-20261012/fred-wave3-extra2-20261012/src/components/T10a-ChatExtract.tsx` |
| T18a | 工具名片：Logo 展开成名片，能力依次落下 | 5.0 | 会员 | [看](previews/T18a.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T18a-ToolCard.tsx` |
| T21d | 本期要点 → 逐条打勾，整页停住方便截图 | 6.0 | 会员 | [看](previews/T21d.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T21d-SaveChecklist.tsx` |
| T21g | Logo 回到中央 + 问句黑胶囊 → 整页先铺开灰色成绩单条目（各章名），按口播逐条打勾/打叉/半勾，行从灰变墨 | 14.3 | 会员 | [看](previews/T21g.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/120/src/scenes/C-S10.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/120/src/scenes/C-common.tsx` |
| X032-v2 | 手机侧移让出两行输入类型 | 4.5 |  | [看](previews/X032-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N006/src/BatchC.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N008/src/BatchC.tsx` |
| 103-02 | （旧）证据窗让位，说明逐项建立 | 4.0 |  |  | `public/00379fc32fea/src/LibraryClips.tsx` |
| 107-04 | （旧）三项能力按口播建立，汇聚长胶囊 | 7.0 |  | [看](previews/107-04.jpg) | `public/7210437846d3/src/library-entry.tsx` |
| 109-05 | （旧，已由 109-05-v2 替换）三行重点与左向箭头逐行聚焦 | 3.0 |  | [看](previews/109-05.jpg) | `public/ep109-selected-20261006/` |
| 99-09 | （旧）手机侧移，让出三项待判断类别 | 6.8 |  | [看](previews/99-09.jpg) | `public/d14cce645e1b/` |
| C017 | （旧）黑白文字矩阵逐行建立 | 6.5 |  | [看](previews/C017.jpg) | `public/5fa89bc8e570/` |
| L81-B018 | （旧，已由 L81-B018-v2 替换）纵向胶囊清单逐项填入 | 10.0 |  | [看](previews/L81-B018.jpg) | `public/19c745fe58ce/` |
| L81-B042 | （旧，已由 L81-B042-v2 替换）三项业务词错位阶梯排列 | 5.0 |  | [看](previews/L81-B042.jpg) | `public/334719f93900/` |
| L81-C004 | （旧）展开当前项再回到列表 | 9.8 |  | [看](previews/L81-C004.jpg) | `public/470b7b100b0c/groups/ctw/core/src/rebuilt-entry.tsx` |
| L81-R026 | （旧）胶囊列表建立并聚焦 | 5.2 |  | [看](previews/L81-R026.jpg) | `public/594f0c88ee44/groups/r/faithful/src/index.tsx` |
| L81-R053 | （旧）三枚胶囊建立后逐项退出 | 6.8 |  | [看](previews/L81-R053.jpg) | `public/7d25a6f7186d/groups/r/faithful/src/index.tsx` |
| N005 | （旧）三项能力从底部向上逐项核验 | 4.2 |  | [看](previews/N005.jpg) | `public/d2cd2cc84551/src/BatchA.tsx` |
| SP008 | （旧）筹划阶段清单加勾强调 | 6.1 |  | [看](previews/SP008.jpg) | `public/bf97a4a22921/src/library-entry.tsx` |
| SP011 | （旧，已由 SP011-v2 替换）30+ 能力四格分类展示 | 5.0 |  | [看](previews/SP011.jpg) | `public/46d3ccc7f02f/src/library-entry.tsx` |
| SP012 | （旧）手机旁三项能力词逐项呈现 | 15.0 |  | [看](previews/SP012.jpg) | `public/46d3ccc7f02f/src/library-entry.tsx` |
| SP023 | （旧）深色窗口三项任务清单 | 3.2 |  | [看](previews/SP023.jpg) | `public/715f24e6f6f4/` |
| X006 | （旧）三种生成方式清单 | 6.0 |  | [看](previews/X006.jpg) | `public/d2cd2cc84551/src/BatchA.tsx` |
| X009 | （旧）三条基础能力建立 | 7.0 |  | [看](previews/X009.jpg) | `public/d2cd2cc84551/src/BatchA.tsx` |
| X017 | （旧）三模型图标清单 | 7.0 |  | [看](previews/X017.jpg) | `public/f383bd215d85/src/BatchB.tsx`<br>`public/f383bd215d85/src/index.tsx` |
| X022 | （旧）角色虚化前的三项概念 | 2.6 |  | [看](previews/X022.jpg) | `public/9db3f6625112/` |
| X027 | （旧）页面虚化前的三行优势 | 4.0 |  | [看](previews/X027.jpg) | `public/f383bd215d85/src/BatchB.tsx`<br>`public/f383bd215d85/src/RootTextScenes.tsx` |
| X032 | （旧，已由 X032-v2 替换）手机侧移让出两行输入类型 | 4.5 |  | [看](previews/X032.jpg) | `public/30b3c05aa839/src/index.tsx` |

## 并排比较结果（33）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| 102-04 | 双片上下对齐长报告，暗化后以白色连接交接Logo与成品 | 8.0 |  | [看](previews/102-04.jpg) | `public/ep102-selected-20261005/source/` |
| 102-06 | 原声左侧、A/B右侧上下排列，按实际声音播放时钟高亮、显示波形与进度 | 13.0 |  | [看](previews/102-06.jpg) | `public/ep102-selected-20261005/source/` |
| 107-03 | 同尺度版本窗，箭头建立比较 | 7.0 |  | [看](previews/107-03.jpg) | `public/bf89393afeeb/src/LibraryClips.tsx` |
| 109-04 | 画中画扩展为双窗证据对照 | 4.0 |  | [看](previews/109-04.jpg) | `public/ep109-selected-20261006/` |
| 109-06 | 九宫格规划转连续视频并对齐比较 | 5.0 |  | [看](previews/109-06.jpg) | `public/ep109-selected-20261006/` |
| E14-v2 | 多组图片对比、局部特写与完整提示词 | 20.0 |  | [看](previews/E14-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/E14/src/library-material-entry.tsx` |
| L81-B074-v2 | 失败现象用三种图片状态对比 | 8.0 |  | [看](previews/L81-B074-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/` |
| L81-R052 | 两组参考视频各展开三个独立结果，再回到实操 | 6.0 |  | [看](previews/L81-R052.jpg) | `public/fa79d3f87a7f/` |
| T04j | 两行“条件 → 选择”：条件胶囊在左，按口播画出箭头、右侧弹出选择卡（图标+标题+一句说明），第二行同构接上，最后推荐行放大 | 13.6 | 会员 | [看](previews/T04j.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/113/src/scenes/GroupC.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/113/src/scenes/C-common.tsx` |
| T05a | 同一画面 → 滑杆擦过，看到前后差别 | 5.0 | 会员 | [看](previews/T05a.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T05a-SliderCompare.tsx` |
| T05b2 | 以前的多步收起退后 → 现在一句话接管 | 5.0 | 会员 | [看](previews/T05b2.jpg) | `members/fred-wave2-fix5-20261012/fred-wave2-fix5-20261012/src/components/T05b2-BeforeNow.tsx` |
| T05c | 原句改写：旧写法划掉、新写法替换 | 5.0 | 会员 | [看](previews/T05c.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T05c-RewriteLine.tsx` |
| T05d | 工具并排：逐项比较，胜出格翻黑 | 5.0 | 会员 | [看](previews/T05d.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T05d-ToolFaceOff.tsx` |
| T05e | 一组情况 → 分到适合和不适合两边 | 5.0 | 会员 | [看](previews/T05e.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T05e-FitOrNot.tsx` |
| T05f | 一部手机 → 展开成三屏，对照三种状态 | 6.0 | 会员 | [看](previews/T05f.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T05f-PhoneTriptych.tsx` |
| T05g | 两个容易混的概念 → 中间落下不等号，被明确分开 | 3.0 | 会员 | [看](previews/T05g.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T05g-NotEqual.tsx` |
| T05h | 同一个源头更新 → 拷贝的那份停在旧版本，同步的那份跟着更新 | 6.0 | 会员 | [看](previews/T05h.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T05h-SyncVsCopy.tsx` |
| T05i | 两个下载包打开 → 一个直接是能用的软件，一个是一堆代码文件 | 5.0 | 会员 | [看](previews/T05i.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T05i-UnboxResult.tsx` |
| T05q | 桌面版拆成“界面/动画/各种窗口”三层，内存条一层涨一截；终端版是一层文字窗口；终端复制成 4 个并发小窗，内存条冲顶抖一下 | 17.7 | 会员 | [看](previews/T05q.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/117/src/scenes/S12.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/117/src/components/shared.tsx` |
| T16b | 旧版本卡 → 被新版本卡一张张盖上，变化点被点亮 | 5.0 | 会员 | [看](previews/T16b.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T16b-VersionStack.tsx` |
| T18e | 两个 Logo 从两边撞到中间 → VS 落定 | 3.0 | 会员 | [看](previews/T18e.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T18e-LogoVersus.tsx` |
| T20b | 费劲的旧做法 → 一刀切到轻松的结果 | 5.0 | 会员 | [看](previews/T20b.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T20b-PainContrast.tsx` |
| T20u | 五张真实仓库卡第 0 帧落位 → 每张下面挂出付费会员价签并被划掉 → 盖“免费·开源”章 → 五张效果图按口播压上来 → 收成工具卡、Codex 输入框发送后逐张打勾 | 13.4 | 会员 | [看](previews/T20u.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/119/src/scenes/Open6.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/119/src/components/ckit.tsx` |
| T22g | 竖屏信息流卡（9:16）一条条刷过 → 定在一条，旁边查证小卡里的官方视频框弹出，“这不是 AI” | 9.0 | 会员 | [看](previews/T22g.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/125/src/scenes/GroupA.tsx` |
| E14 | （旧，已由 E14-v2 替换）多组图片对比、局部特写与完整提示词 | 20.0 |  | [看](previews/E14.jpg) | `public/0924c67d9d78/src/library-material-entry.tsx` |
| L81-B074 | （旧，已由 L81-B074-v2 替换）失败现象用三种图片状态对比 | 8.0 |  | [看](previews/L81-B074.jpg) | `public/344dbac0fb0f/` |
| L81-R025 | （旧）两张结果从界面浮出，并保持双槽成对更换 | 5.8 |  | [看](previews/L81-R025.jpg) | `public/d314fffeed7f/` |
| L81-R027 | （旧）两张竖图让出中间第三项，再收成重点双图 | 7.1 |  | [看](previews/L81-R027.jpg) | `public/d314fffeed7f/` |
| L81-R042 | （旧）有框竖视频与无框主体并列，再转双横窗 | 7.0 |  | [看](previews/L81-R042.jpg) | `public/88f3f02442a5/` |
| N014 | （旧）三结果归位溯源，再抽离成三窗对照 | 6.8 |  | [看](previews/N014.jpg) | `public/9db3f6625112/` |
| SP001 | （旧）三张人物穿搭图并列展示 | 17.2 |  | [看](previews/SP001.jpg) | `public/46d3ccc7f02f/src/library-entry.tsx` |
| SP018 | （旧）剧本文字与人物参考图并列 | 4.2 |  | [看](previews/SP018.jpg) | `public/46d3ccc7f02f/src/library-entry.tsx` |
| T05b | （旧，已由 T05b2 替换）以前 vs 现在：旧步骤收成一叠，新做法接管 | 5.0 | 会员 | [看](previews/T05b.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T05b-BeforeNow.tsx` |

## 进入章节与案例（32）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| L81-B014-v2 | 对话气泡接力转入新章节 | 19.0 |  | [看](previews/L81-B014-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/` |
| L81-B070 | 阶段标签补齐并交接开发界面 | 6.0 |  | [看](previews/L81-B070.jpg) | `public/0c0cc0dd7ce6/` |
| L81-R001-v2 | 主题文字放大交接日历窗口 | 3.0 |  | [看](previews/L81-R001-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/` |
| L81-R045 | 胶囊标题交接图片墙 | 7.0 |  | [看](previews/L81-R045.jpg) | `public/81cdccba865d/groups/r/faithful/src/index.tsx`<br>`public/81cdccba865d/groups/r/faithful/src/Media.tsx` |
| N006-v2 | 六格规则入口放大成章节并反转底色 | 8.3 |  | [看](previews/N006-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/` |
| N007 | 章节正文退场，实例停在页底 | 3.8 |  | [看](previews/N007.jpg) | `public/9db3f6625112/` |
| N037 | 头像先脉冲，三个行动图标依次跳出 | 2.6 |  | [看](previews/N037.jpg) | `public/9db3f6625112/` |
| T02a | 本期 N 件事：卡片依次立起，当前项抬起 | 5.0 | 会员 | [看](previews/T02a.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T02a-AgendaThree.tsx` |
| T12a | 第 X 部分：点长成黑胶囊，章节名落定（快过渡） | 2.0 | 会员 | [看](previews/T12a.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T12a-PartTitle.tsx` |
| T12b | 大号序号落定 → 接出这一步的名字 | 2.5 | 会员 | [看](previews/T12b.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T12b-StepNumber.tsx` |
| T12c | 讲完道理 → 转进一个具体案例 | 3.0 | 会员 | [看](previews/T12c.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T12c-CaseTurn.tsx` |
| T12d | 整体分成前/中/后几个阶段 → 收到当前要讲的这一段 | 6.0 | 会员 | [看](previews/T12d.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T12d-PhaseCapsules.tsx` |
| T12e | 黑底 → 白条擦出章节标题，再缩成徽标停住 | 2.0 | 会员 | [看](previews/T12e.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T12e-ChapterBar.tsx` |
| T12g | 已讲的划过 → 当前这一章点亮 | 3.0 | 会员 | [看](previews/T12g.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T12g-ChapterRecap.tsx` |
| T12h | 大胶囊里的身份 A → 翻转成身份 B | 2.0 | 会员 | [看](previews/T12h.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T12h-RoleSwitch.tsx` |
| T12u | 空心的本章序号 → 从下往上灌满变实心 → 章节名接出 | 3.0 | 会员 | [看](previews/T12u.jpg) | `members/fred-chapter-transitions-wave2-20261014/fred-chapter-transitions-wave2-20261014/source/src/components/T12u-FillUp.tsx` |
| T12v | 一颗写着序号的键帽 → 被按下 → 章节名从键下推出 | 3.0 | 会员 | [看](previews/T12v.jpg) | `members/fred-chapter-transitions-wave2-20261014/fred-chapter-transitions-wave2-20261014/source/src/components/T12v-KeyPress.tsx` |
| T12w | 进度环停在上一章 → 走到本章这一格 → 环收成徽章领出章节名 | 3.0 | 会员 | [看](previews/T12w.jpg) | `members/fred-chapter-transitions-wave2-20261014/fred-chapter-transitions-wave2-20261014/source/src/components/T12w-RingProgress.tsx` |
| T12x | 上一章那一页 → 像书页一样翻过去 → 背后就是本章 | 3.0 | 会员 | [看](previews/T12x.jpg) | `members/fred-chapter-transitions-wave2-20261014/fred-chapter-transitions-wave2-20261014/source/src/components/T12x-PageTurn.tsx` |
| T12z | 电梯门关着、楼层从上一章跳到本章 → 门向两边打开 → 章节名 | 3.0 | 会员 | [看](previews/T12z.jpg) | `members/fred-chapter-transitions-wave2-20261014/fred-chapter-transitions-wave2-20261014/source/src/components/T12z-Elevator.tsx` |
| T23a | 一份章节目录 → 上一章打勾、高亮移到本章 → 推近到本章名 | 3.0 | 会员 | [看](previews/T23a.jpg) | `members/fred-chapter-transitions-wave2-20261014/fred-chapter-transitions-wave2-20261014/source/src/components/T23a-AgendaTick.tsx` |
| T23b | 标签栏 → 新开一个本章标签 → 标签页撑开成本章标题 | 3.0 | 会员 | [看](previews/T23b.jpg) | `members/fred-chapter-transitions-wave2-20261014/fred-chapter-transitions-wave2-20261014/source/src/components/T23b-NewTab.tsx` |
| T23c | 一条通知从顶部落下 → 展开成整屏本章标题 | 3.0 | 会员 | [看](previews/T23c.jpg) | `members/fred-chapter-transitions-wave2-20261014/fred-chapter-transitions-wave2-20261014/source/src/components/T23c-Notify.tsx` |
| T23d | 一条横线划过画面 → 序号从线上升起、章节名从线下落出 | 3.0 | 会员 | [看](previews/T23d.jpg) | `members/fred-chapter-transitions-wave2-20261014/fred-chapter-transitions-wave2-20261014/source/src/components/T23d-HorizonLine.tsx` |
| X023 | 倾斜目录沿箭头逐项滚动 | 6.3 |  | [看](previews/X023.jpg) | `public/9db3f6625112/` |
| 99-13 | （旧）章节标题交接真实操作录屏 | 12.9 |  |  | `public/da2e041ff7f7/` |
| L81-B014 | （旧，已由 L81-B014-v2 替换）对话气泡接力转入新章节 | 19.0 |  | [看](previews/L81-B014.jpg) | `public/8a6f16629ad2/` |
| L81-B075 | （旧）虚线圆角舞台从标题切入案例 | 16.0 |  | [看](previews/L81-B075.jpg) | `public/51d38fffd57b/` |
| L81-R001 | （旧，已由 L81-R001-v2 替换）主题文字放大交接日历窗口 | 3.0 |  | [看](previews/L81-R001.jpg) | `public/8bb63da6465b/` |
| L81-R002 | （旧）功能文字交接媒体展示 | 13.5 |  | [看](previews/L81-R002.jpg) | `public/412364d3525a/` |
| L81-R009 | （旧）三手机并列交接主题标题 | 3.7 |  | [看](previews/L81-R009.jpg) | `public/7125d6434938/` |
| N006 | （旧，已由 N006-v2 替换）六格规则入口放大成章节并反转底色 | 8.2 |  | [看](previews/N006.jpg) | `public/f8e6405a4d33/src/BatchA.tsx` |

## 强调一句话（31）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| C035 | 选框定位后建立章节标题 | 2.0 |  | [看](previews/C035.jpg) | `public/63391fde9c9b/` |
| L81-B002 | 黑色胶囊展开并强调关键词 | 5.5 |  | [看](previews/L81-B002.jpg) | `public/63e8a4c716d7/` |
| L81-C001 | 逐行建立标题 | 3.5 |  | [看](previews/L81-C001.jpg) | `public/40f2a71df910/groups/ctw/core/src/rebuilt-entry.tsx` |
| NMC01 | 在不同新闻版式中连续看到同一个词：imagegen四宫格生成→字形锚点对齐→轻微放大与柔和阴影→快速硬切与同步短噪声。 | 1.6 |  | [看](previews/NMC01.jpg) | `public/news-keyword-match-cut-20261010/news-keyword-match-cut/src/index.tsx` |
| T01b | 一个术语 → 拆出一句人话定义 | 5.0 | 会员 | [看](previews/T01b.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T01b-TermDefine.tsx` |
| T01c | 几句原则 → 依次落定成一组口诀 | 5.0 | 会员 | [看](previews/T01c.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T01c-PrincipleLines.tsx` |
| T01d | 测评结论：实测作品退后，评分卡与结论落定 | 5.0 | 会员 | [看](previews/T01d.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T01d-VerdictCard.tsx` |
| T01e | 一个条件 → 补上第二个条件，组合成完整前提 | 6.0 | 会员 | [看](previews/T01e.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T01e-ConditionCapsule.tsx` |
| T01f | 一个点 → 长成一句关键句胶囊 | 2.5 | 会员 | [看](previews/T01f.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T01f-DotToLine.tsx` |
| T01h | 一个容易误会的点 → “注意”标签盖下，澄清句落定 | 3.0 | 会员 | [看](previews/T01h.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T01h-CautionTag.tsx` |
| T01j | 实习生工牌卡 + “帮我做个主页” → 各种块一块块砸进主页卡、堆满溢出 → 下方两条能力条：功能满格、审美很低 | 10.4 | 会员 | [看](previews/T01j.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/120/src/scenes/GroupA.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/120/src/components/g4.tsx` |
| T20c | 产品名落定 → 几个更新点快速亮出 | 4.0 | 会员 | [看](previews/T20c.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T20c-UpdateFlash.tsx` |
| T20v | 0 帧就是全屏实拍，0.5–0.9 秒一切本周高光素材；左上节目台标；中央大字黑胶囊砸下并换字；中段黑毛玻璃一句话；结尾三张结果卡一排 | 17.5 | 会员 | [看](previews/T20v.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/A-S01.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/A-common.tsx` |
| T20x | 第 0 帧就是真实画面，大胶囊砸下；跳切+相机关键帧（先盯车 → 拉开露出车队 → 推近翻身）；细线托架从中点向两边刷开，下方大字标出画面里的对象 | 9.6 | 会员 | [看](previews/T20x.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/125/src/scenes/GroupA.tsx` |
| T21a | 本期几条方法 → 收成一句话 | 5.0 | 会员 | [看](previews/T21a.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T21a-MethodRecap.tsx` |
| T21f | 两行清单压成一条路（线）→ 一排灰色小人点在路上，Fred 头像往前跳一大步（回弹落定），结尾停稳 | 11.7 | 会员 | [看](previews/T21f.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/117/src/scenes/S19.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/117/src/components/shared.tsx` |
| C013 | （旧）连续动词按语序接替 | 6.5 |  | [看](previews/C013.jpg) | `public/5fa89bc8e570/` |
| C034 | （旧）章节标题建立与编号反白 | 2.0 |  | [看](previews/C034.jpg) | `public/63391fde9c9b/` |
| E02 | （旧）三行标题进入桌面窗口 | 3.1 |  | [看](previews/E02.jpg) | `public/82f6332699c0/` |
| L81-B016 | （旧）双行主题装入深色窗口 | 4.5 |  | [看](previews/L81-B016.jpg) | `public/334719f93900/` |
| L81-B026 | （旧）工作流退后并突出Skill关键词 | 8.0 |  | [看](previews/L81-B026.jpg) | `public/9f6475aeee22/` |
| L81-B038 | （旧）三层黑色短句概括现场观点 | 11.0 |  | [看](previews/L81-B038.jpg) | `public/793c2539ad42/` |
| L81-B064 | （旧）需求关键词从模糊目录中突出 | 9.0 |  | [看](previews/L81-B064.jpg) | `public/65b6174940b2/` |
| L81-C007 | （旧）公式与关键词之间切换焦点 | 10.9 |  | [看](previews/L81-C007.jpg) | `public/2c1373611323/groups/ctw/core/src/rebuilt-entry.tsx` |
| L81-R003 | （旧）三行文字逐步建立 | 7.1 |  | [看](previews/L81-R003.jpg) | `public/412364d3525a/` |
| SP009 | （旧）“应用逻辑”关键词前置 | 6.5 |  | [看](previews/SP009.jpg) | `public/bf97a4a22921/src/library-entry.tsx` |
| SP024 | （旧）深色窗口两行目标文字 | 4.3 |  | [看](previews/SP024.jpg) | `public/715f24e6f6f4/` |
| X003 | （旧）显存条件黑胶囊 | 7.0 |  | [看](previews/X003.jpg) | `public/d2cd2cc84551/src/BatchA.tsx` |
| X008 | （旧）提示词与能力黑胶囊 | 10.0 |  | [看](previews/X008.jpg) | `public/d2cd2cc84551/src/BatchA.tsx` |
| X039 | （旧）四个风格词建立 | 8.0 |  | [看](previews/X039.jpg) | `public/f383bd215d85/src/BatchC.tsx` |
| X050 | （旧）错误与Token词覆盖虚化界面 | 9.0 |  | [看](previews/X050.jpg) | `public/f383bd215d85/src/BatchC.tsx`<br>`public/f383bd215d85/src/X050TypographyRepair.tsx` |

## 设备与真实操作（31）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| L81-B035-v2 | 四部手机并列展示设计结果 | 5.0 |  | [看](previews/L81-B035-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/` |
| N047-v2 | 手机从局部近景退到全貌，再解锁进入聊天 | 3.7 |  | [看](previews/N047-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N006/src/BatchC.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N008/src/BatchC.tsx` |
| SP013 | 白色应用界面操作展示 | 12.3 |  |  | `public/0992a9bc91b2/src/remaining.tsx` |
| T03h | 四步胶囊在中央一次排开 → 整排缩到顶部常驻成进度轨，下方录屏窗长出；进入每一步时轨上点亮对应胶囊 | 11.6 | 会员 | [看](previews/T03h.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/113/src/scenes/B-ch3.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/113/src/scenes/GroupC.tsx` |
| T09a | 点击路径聚焦：镜头跟光标找到入口并点下 | 5.0 | 会员 | [看](previews/T09a.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T09a-ClickPath.tsx` |
| T09b | 未开通 → 点开授权 → 状态变成已开通 | 5.0 | 会员 | [看](previews/T09b.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T09b-EnableAuth.tsx` |
| T09c | 空表单 → 按顺序填好，关键参数被点亮 | 5.0 | 会员 | [看](previews/T09c.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T09c-FormFill.tsx` |
| T09f | 一列待处理 → 逐项勾选进入队列，计数增加 | 5.0 | 会员 | [看](previews/T09f.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T09f-BatchQueue.tsx` |
| T09g | 录屏让出右侧 → 要点按口播逐条点亮 | 6.0 | 会员 | [看](previews/T09g.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T09g-ScreenSideNotes.tsx` |
| T09i | 一列选项 → 条件胶囊连到匹配的那一行，其余退灰 | 6.0 | 会员 | [看](previews/T09i.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T09i-PickRow.tsx` |
| T09j | 终端里出现一次性验证码 → 码飞进浏览器输入格逐格填好 → 授权成功 | 6.0 | 会员 | [看](previews/T09j.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T09j-DeviceCode.tsx` |
| T09k | 一列待上传文件 → 敏感文件被拦下放到一边，其余传上去 | 6.0 | 会员 | [看](previews/T09k.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T09k-FileFilter.tsx` |
| T09l | 一个地址被复制 → 带着走到对话框里粘贴发送 | 5.0 | 会员 | [看](previews/T09l.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T09l-LinkCarry.tsx` |
| T09n | 一段等待 → 时间胶囊快速翻过，直接到完成 | 3.0 | 会员 | [看](previews/T09n.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T09n-WaitSkip.tsx` |
| T09q | 一段很长的真实录屏 → 下沿时间条上落出 3–4 个关键时刻标记，播放头按口播逐个跳过去，每处窗内推近读清再跳下一处 | 7.0 | 会员 | [看](previews/T09q.jpg) | `members/fred-recording-8-20261018/fred-recording-8-20261018/source/src/components/T09q-JumpCutMarks.tsx` |
| T09r | 真实录屏原速播放 → 角落速度读数从 1× 拉到 8×（画面真的快进、进度条飞走）→ 到结果前回 1×，结果处推近 | 6.0 | 会员 | [看](previews/T09r.jpg) | `members/fred-recording-8-20261018/fred-recording-8-20261018/source/src/components/T09r-SpeedRamp.tsx` |
| T09s | 在真实界面上的几次点击 → 每次点下的位置留下黑色序号点，全部做完后镜头拉回全貌，序号点按顺序连成一条路径，“就点了这几下” | 6.0 | 会员 | [看](previews/T09s.jpg) | `members/fred-recording-8-20261018/fred-recording-8-20261018/source/src/components/T09s-ClickTrail.tsx` |
| T09w | 一个正在跑任务的窗口 → 分裂成 3–4 个同尺寸小窗，各自进度独立推进、先后完成打勾 → 全部完成后收回一个窗口 | 6.0 | 会员 | [看](previews/T09w.jpg) | `members/fred-recording-8-20261018/fred-recording-8-20261018/source/src/components/T09w-ParallelRuns.tsx` |
| T10k | 手机外壳里是真实手机录屏拼成的整段对话长图，按真实滚动位置取景；整台手机推近到能读，毛刷刷亮要读的那句，局部压暗其余 | 18.0 | 会员 | [看](previews/T10k.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/123/src/Ep123.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/123/src/Phone.tsx` |
| T17b | 终端运行：命令执行、输出滚动、结果行点亮 | 5.0 | 会员 | [看](previews/T17b.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T17b-TerminalRun.tsx` |
| T17i | Mac 桌面全屏 → 程序坞里应用图标抬起 + “系统自带”胶囊 → ⌘、空格两颗键帽依次按下 → 聚焦搜索条弹出、打出“终端”、结果行选中回车，窗口弹出 | 7.2 | 会员 | [看](previews/T17i.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/117/src/scenes/S06.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/117/src/components/s06-Mac.tsx` |
| T17j | Codex 回复给命令 → 复制 → 终端粘贴回车输出哗哗上滚 → 终端窗口按 Mac 最小化吸进 Dock，旁边剪辑时间轴快进 → 成片文件卡落进 Finder（全片唯一“叮”） | 11.4 | 会员 | [看](previews/T17j.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/117/src/scenes/S18.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/117/src/components/shared.tsx` |
| E13 | （旧）手机操作与现成日期组件对照 | 9.9 |  | [看](previews/E13.jpg) | `public/a64e4fb5a587/` |
| E15 | （旧）桌面实操接管画面并展示生成结果 | 17.0 |  | [看](previews/E15.jpg) | `public/4576b75c64d0/src/library-material-entry.tsx` |
| L81-B006 | （旧）手机横屏流程转为竖屏与窗口并列 | 11.0 |  | [看](previews/L81-B006.jpg) | `public/63e8a4c716d7/` |
| L81-B007 | （旧）单个手机展开成三种界面布局 | 19.0 |  | [看](previews/L81-B007.jpg) | `public/a7790aabe5f7/` |
| L81-B008 | （旧）操作界面装入黑框并突出操作结果 | 11.0 |  | [看](previews/L81-B008.jpg) | `public/d69aa172c233/` |
| L81-B024 | （旧）单个视频通话扩展成三手机对照 | 6.0 |  | [看](previews/L81-B024.jpg) | `public/08077883af6e/` |
| L81-B035 | （旧，已由 L81-B035-v2 替换）四部手机并列展示设计结果 | 5.0 |  | [看](previews/L81-B035.jpg) | `public/f9f02bb2bc12/` |
| L81-B063 | （旧）四张手机页面并列形成设计全貌 | 7.0 |  | [看](previews/L81-B063.jpg) | `public/48554f176579/` |
| N047 | （旧，已由 N047-v2 替换）手机从局部近景退到全貌，再解锁进入聊天 | 3.7 |  | [看](previews/N047.jpg) | `public/30b3c05aa839/src/index.tsx` |

## 分类、分支与归组（31）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| E08 | 记忆分类分支与重新使用 | 7.2 |  | [看](previews/E08.jpg) | `public/a64e4fb5a587/` |
| L81-B019 | 三张图片卡转为能力分类 | 13.0 |  | [看](previews/L81-B019.jpg) | `public/0c0cc0dd7ce6/` |
| L81-C002-v2 | 从一个起点建立信息矩阵 | 7.4 |  | [看](previews/L81-C002-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/L81-B035/groups/ctw/core/src/rebuilt-entry.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/L81-C002/groups/ctw/core/src/rebuilt-entry.tsx` |
| L81-C005 | 分支树收束为输入输出流程 | 13.5 |  | [看](previews/L81-C005.jpg) | `public/2c1373611323/groups/ctw/core/src/rebuilt-entry.tsx` |
| L81-R005-v2 | 数字展开为分类分支 | 9.5 |  | [看](previews/L81-R005-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/` |
| L81-R006-v2 | 多种输入汇聚为统一入口 | 13.7 |  | [看](previews/L81-R006-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/` |
| T03c | 几个环节 → 连成互通的循环，再落一个结论 | 6.0 | 会员 | [看](previews/T03c.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T03c-Cycle.tsx` |
| T04a | 比喻映射：概念与生活比喻逐行配对再合一 | 5.0 | 会员 | [看](previews/T04a.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T04a-MetaphorMap.tsx` |
| T04b | 一件事 → 拆给几个工具，各管一环 | 5.0 | 会员 | [看](previews/T04b.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T04b-RoleSplit.tsx` |
| T04d | 一个主题 → 展开几类 → 聚焦其中一类开讲 | 4.5 | 会员 | [看](previews/T04d.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T04d-CategoryFocus.tsx` |
| T04e | 一个整体（如仓库）→ 分层拆开，露出里面的几样东西 | 6.0 | 会员 | [看](previews/T04e.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T04e-PackOpen.tsx` |
| T04f | 一把钥匙插入 → 几项能力依次从锁定变成可用 | 5.0 | 会员 | [看](previews/T04f.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T04f-KeyUnlock.tsx` |
| T04g | 一个问题 → 分叉成几条路，按条件落到推荐答案 | 6.0 | 会员 | [看](previews/T04g.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T04g-DecisionTree.tsx` |
| T04k | “我的应用”卡里有地图/天气/支付几个功能，右侧 API 卡（高德地图、天气、微信支付、支付宝…）按口播逐张接上，对应功能点亮 | 17.0 | 会员 | [看](previews/T04k.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/112/src/NarrationScenes.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/112/src/latest/GridScenes.tsx` |
| T13a | 几层从下往上叠起 → 当前讲的那一层被点亮 | 6.0 | 会员 | [看](previews/T13a.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T13a-StackLayers.tsx` |
| T13b | 一个抽象概念 → 变成一个生活里的东西 | 6.0 | 会员 | [看](previews/T13b.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T13b-MetaphorMorph.tsx` |
| T13g | 后厨窗+菜单卡讲“闭源=餐厅”，推近到上锁的菜谱；“开源=菜谱公开”时锁弹开掉下、菜谱翻开，模型文件落到自己的机器 | 17.9 | 会员 | [看](previews/T13g.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/113/src/scenes/B-ch1.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/113/src/scenes/B-icons.tsx` |
| T17c | 一个文件夹 → 逐层展开成目录树，关键文件被点亮并标注 | 5.0 | 会员 | [看](previews/T17c.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T17c-FileTree.tsx` |
| 99-20 | （旧）概念组合交接判断矩阵，再收束结论 | 7.6 |  | [看](previews/99-20.jpg) | `public/4c4d37873f50/src/index.tsx` |
| 99-21 | （旧）三种职责并列，暗色毛玻璃提炼结论 | 7.4 |  | [看](previews/99-21.jpg) | `public/e5d833cd6f39/` |
| C009 | （旧）多个词组成信息结构 | 6.5 |  | [看](previews/C009.jpg) | `public/5fa89bc8e570/` |
| EX08 | （旧）Two compact task carriers expand into grouped responsibilities. First and second rows establish independently with reading holds. Both groups collapse to their names, then one large check statement takes over the combined zone. | 9.0 |  | [看](previews/EX08.jpg) | `public/expansion-selected-20261007/expansion-selected-20261007/src/ExplainScenes.tsx`<br>`public/expansion-selected-20261007/expansion-selected-20261007/src/index.tsx` |
| L81-B027 | （旧）Agent与Skill组合关系建立 | 9.0 |  | [看](previews/L81-B027.jpg) | `public/d69aa172c233/` |
| L81-B036 | （旧）两个胶囊组成想法等于成果 | 6.0 |  | [看](previews/L81-B036.jpg) | `public/ec0c7746e933/` |
| L81-B065 | （旧）用不等号拆开效果与产品概念 | 6.0 |  | [看](previews/L81-B065.jpg) | `public/65b6174940b2/` |
| L81-C002 | （旧，已由 L81-C002-v2 替换）从一个起点建立信息矩阵 | 7.4 |  | [看](previews/L81-C002.jpg) | `public/470b7b100b0c/groups/ctw/core/src/rebuilt-entry.tsx` |
| L81-C003 | （旧）主题展开分支后聚焦其中一项 | 4.5 |  | [看](previews/L81-C003.jpg) | `public/581702d32760/groups/ctw/core/src/rebuilt-entry.tsx` |
| L81-R005 | （旧，已由 L81-R005-v2 替换）数字展开为分类分支 | 9.5 |  | [看](previews/L81-R005.jpg) | `public/d864313852a2/` |
| L81-R006 | （旧，已由 L81-R006-v2 替换）多种输入汇聚为统一入口 | 13.7 |  | [看](previews/L81-R006.jpg) | `public/5673609cc79a/` |
| SP019 | （旧）三个模型胶囊聚合 | 13.3 |  | [看](previews/SP019.jpg) | `public/46d3ccc7f02f/src/library-entry.tsx` |
| SP020 | （旧）模型、脚本、产品图三胶囊 | 10.2 |  | [看](previews/SP020.jpg) | `public/46d3ccc7f02f/src/library-entry.tsx` |

## 多图与作品墙（31）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| 102-01 | 四个真实视频沿已测轨迹聚拢，组合文字显现 | 4.0 |  | [看](previews/102-01.jpg) | `public/ep102-selected-20261005/source/` |
| 102-07 | 四张完整高清分类图依次提起，已出现组向左让位，最终并排保持 | 8.0 |  | [看](previews/102-07.jpg) | `public/ep102-selected-20261005/source/` |
| HD03 | 3×3九作品墙→中央index4的Fred笔电画面抬起、其他画面退后→接同一Fred笔电人物live视频 | 7.0 |  | [看](previews/HD03.jpg) | `public/expansion-selected-20261007/expansion-selected-20261007/src/HandoffScenes.tsx`<br>`public/expansion-selected-20261007/expansion-selected-20261007/src/index.tsx` |
| L81-B020-v2 | 单张作品扩展为多格图片墙 | 17.0 |  | [看](previews/L81-B020-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/L81-B020/groups/b/src/RebuiltBFinalFour.tsx` |
| L81-B044 | 多张参考卡片组成紧凑矩阵 | 8.0 |  | [看](previews/L81-B044.jpg) | `public/0c0cc0dd7ce6/` |
| L81-B066-v2 | 多张竖卡逐个亮起展示重点 | 17.0 |  | [看](previews/L81-B066-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/` |
| L81-B072 | 一张模特图扩展为多张结果图 | 18.0 |  | [看](previews/L81-B072.jpg) | `public/f20b98eb0db2/src/index.tsx` |
| L81-R033-v2 | 六格作品墙交接竖图并列 | 11.0 |  | [看](previews/L81-R033-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/L81-R028/src/index.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/L81-R028/src/Media.tsx` |
| L81-R044 | 一个横向案例缩为首格，依次扩成六格结果墙 | 7.0 |  | [看](previews/L81-R044.jpg) | `public/5e83cd3b18a1/` |
| SP014 | 四格视频素材展示 | 9.1 |  | [看](previews/SP014.jpg) | `public/bf97a4a22921/src/library-entry.tsx` |
| T11c | 几段成果视频 → 同时排开看全貌 | 6.0 | 会员 | [看](previews/T11c.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T11c-FourClips.tsx` |
| T11d | 两组画面 → 轮流清晰、轮流退后 | 6.0 | 会员 | [看](previews/T11d.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T11d-AlternateFocus.tsx` |
| T11n | 章节胶囊倒出一墙旧缩略图 → 不满意的变灰掉下 → 剩下按类别收成几列，空列明显 → 一批新缩略图成批飞进补满 → 每列收成类别标签 | 15.9 | 会员 | [看](previews/T11n.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/116/src/scenes/S13.tsx` |
| T18f | 一墙 Logo 铺开 → 被框成几组，点出其中一组 | 5.0 | 会员 | [看](previews/T18f.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T18f-LogoGrid.tsx` |
| T20a2 | 作品墙 → 推向一张主作品，钩子落定 | 5.0 | 会员 | [看](previews/T20a2.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T20a2-ResultFirstHook.tsx` |
| T20d | 一堆作品汇聚 → 散到四边，中央落出主题 | 5.0 | 会员 | [看](previews/T20d.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T20d-PosterReveal.tsx` |
| T20s | 满屏真实照片硬切、每镜微推 → 最后一镜缩成画布上的一张卡、其余照片从四边飞入；物料按口播一叠叠累计、“卖几个国家”时整叠复制 | 11.9 | 会员 | [看](previews/T20s.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/115/src/scenes/S01.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/115/src/components/mt.tsx` |
| T22b | 几条新闻标题卡 → 快速叠落，最后一张停在最前 | 5.0 | 会员 | [看](previews/T22b.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T22b-NewsStack.tsx` |
| X002 | 多格视频案例墙 | 7.0 |  | [看](previews/X002.jpg) | `public/30b3c05aa839/src/index.tsx` |
| X037-v2 | 插画叠放转四格 | 6.0 |  | [看](previews/X037-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N006/src/BatchC.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N008/src/BatchC.tsx` |
| L81-B011 | （旧）单个媒体窗口扩展成四格作品墙 | 14.0 |  | [看](previews/L81-B011.jpg) | `public/334719f93900/` |
| L81-B020 | （旧，已由 L81-B020-v2 替换）单张作品扩展为多格图片墙 | 17.0 |  | [看](previews/L81-B020.jpg) | `public/d76774c406a7/` |
| L81-B041 | （旧）多列竖图滚动展示模型结果 | 23.0 |  | [看](previews/L81-B041.jpg) | `public/f9f02bb2bc12/` |
| L81-B066 | （旧，已由 L81-B066-v2 替换）多张竖卡逐个亮起展示重点 | 17.0 |  | [看](previews/L81-B066.jpg) | `public/08077883af6e/` |
| L81-R024 | （旧）竖图逐步增加为作品墙 | 17.7 |  | [看](previews/L81-R024.jpg) | `public/4f97a26f45a2/` |
| L81-R033 | （旧，已由 L81-R033-v2 替换）六格作品墙交接竖图并列 | 11.0 |  | [看](previews/L81-R033.jpg) | `public/15fbad51a7a5/groups/r/faithful/src/index.tsx` |
| L81-R051 | （旧）说明面板与图片叠放展开四格 | 8.0 |  | [看](previews/L81-R051.jpg) | `public/ceaeefeb914d/groups/r/faithful/src/index.tsx`<br>`public/ceaeefeb914d/groups/r/faithful/src/Media.tsx` |
| N011 | （旧）单条影片带叠出三行反向流动的作品墙 | 7.5 |  | [看](previews/N011.jpg) | `public/9db3f6625112/` |
| T20a | （旧，已由 T20a2 替换）成果先行开场：作品墙推向主图，钩子落定 | 5.0 | 会员 | [看](previews/T20a.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T20a-ResultFirstHook.tsx` |
| X020 | （旧）四格视频成果 | 8.5 |  | [看](previews/X020.jpg) | `public/9db3f6625112/` |
| X037 | （旧，已由 X037-v2 替换）插画叠放转四格 | 6.0 |  | [看](previews/X037.jpg) | `public/30b3c05aa839/src/index.tsx` |

## 输入、聊天与反馈（28）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| 103-03-v2 | 持续带教：资料补入，状态保留 | 12.0 |  | [看](previews/103-03-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/103-01/src/LibraryClips.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/103-03/src/LibraryClips.tsx` |
| CAM04 | 完整输入同一消息，发送回到对话区，收到回复后镜头靠近并停留。 | 14.0 |  | [看](previews/CAM04.jpg) | `public/screen-camera-selected-20261007/FredTalk-1.5-3D/codex/src/index.tsx` |
| INT03 | Codex全貌、浮起输入、回复与媒体播放 | 14.2 |  | [看](previews/INT03.jpg) | `public/interaction-components-20261007/interaction-components/src/index.tsx` |
| INT04 | 可编辑微信对话与转发卡片推进 | 12.5 |  | [看](previews/INT04.jpg) | `public/interaction-components-20261007/interaction-components/src/index.tsx` |
| N026 | 外部素材卡汇集并交给手机聊天输入 | 7.6 |  | [看](previews/N026.jpg) | `public/30b3c05aa839/src/index.tsx` |
| N030 | 搜索框缩成查询路标，两路结果展开 | 5.5 |  | [看](previews/N030.jpg) | `public/9db3f6625112/` |
| N043 | 长文面板横向展开为背景，手机重新到前景 | 4.1 |  | [看](previews/N043.jpg) | `public/f383bd215d85/src/BatchB.tsx`<br>`public/f383bd215d85/src/MediaScenesB.tsx` |
| N044-v2 | 商品大图压成附件，输入框被提到前景 | 3.4 |  | [看](previews/N044-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N006/src/BatchB.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N006/src/MediaScenesB.tsx` |
| T09d2 | 任务发出 → 每一步按口播依次完成 | 5.0 | 会员 | [看](previews/T09d2.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T09d2-TaskRunStatus.tsx` |
| T09m | 几颗键帽 → 依次按下，组合落成一个动作名 | 3.0 | 会员 | [看](previews/T09m.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T09m-Keycap.tsx` |
| T09t | Finder 窗口里的文件 → 光标按住拖出（文件缩略图跟手、带半透明重影），对话框出现落点高亮，松手后变成框内附件条，计数 +1 | 5.0 | 会员 | [看](previews/T09t.jpg) | `members/fred-recording-8-20261018/fred-recording-8-20261018/source/src/components/T09t-DragIntoChat.tsx` |
| T09v | 输入框/面板上的选择器（模型、模式）→ 展开成选项列表，光标落到目标项，列表收起，原位标签逐字改写成新选项 | 4.0 | 会员 | [看](previews/T09v.jpg) | `members/fred-recording-8-20261018/fred-recording-8-20261018/source/src/components/T09v-PickerSwitch.tsx` |
| T09z | 输入框里打出 @ → 联想列表弹出（技能/文件），选中一项后它缩成框内的一枚标签，后面继续打字 | 4.0 | 会员 | [看](previews/T09z.jpg) | `members/fred-recording-8-20261018/fred-recording-8-20261018/source/src/components/T09z-MentionChip.tsx` |
| T10i | 搜索框打出固定词“awesome”，后面的“领域”槽位快速换词（python / design / audio），按口播落在 video，回车出清单 | 7.4 | 会员 | [看](previews/T10i.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/114/src/scenes/S09.tsx` |
| T10j | 真实输入框里贴入链接后，指令按口播逐句：其余句压暗、当前句毛刷刷亮；“四种图”时四个名词逐个刷亮，最后点发送 | 19.3 | 会员 | [看](previews/T10j.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/115/src/scenes/S04.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/115/src/components/mt.tsx` |
| T17h | README 里的命令块被拎出成深色终端，逐行划掉“不用自己敲” → 终端变形成 Codex 对话框，附上仓库地址、按口播打出提示词并发送 | 17.0 | 会员 | [看](previews/T17h.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/114/src/scenes/S16.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/114/src/components/v2c-kit.tsx` |
| X043 | 聊天消息逐条增加 | 10.0 |  | [看](previews/X043.jpg) | `public/9db3f6625112/` |
| 103-03 | （旧，已由 103-03-v2 替换）持续带教：资料补入，状态保留 | 12.0 |  | [看](previews/103-03.jpg) | `public/d8b2b31f226b/src/library-entry.tsx` |
| L81-R008 | （旧）手机界面推进并展开结果 | 25.2 |  | [看](previews/L81-R008.jpg) | `public/8bb63da6465b/` |
| N031 | （旧）多选标签收回表单，再展开生成段落 | 5.8 |  |  | `public/f383bd215d85/src/BatchC.tsx` |
| N040 | （旧）输入框从页面中浮起，提交后落回双栏结果 | 4.7 |  | [看](previews/N040.jpg) | `public/f383bd215d85/src/BatchB.tsx`<br>`public/f383bd215d85/src/MediaScenesB.tsx` |
| N044 | （旧，已由 N044-v2 替换）商品大图压成附件，输入框被提到前景 | 3.4 |  | [看](previews/N044.jpg) | `public/30b3c05aa839/src/index.tsx` |
| N046 | （旧）大幅结果图收回聊天记录，继续阅读生成说明 | 3.1 |  | [看](previews/N046.jpg) | `public/04f37e579e19/src/index.tsx` |
| SP006 | （旧）手机输入界面聚焦 | 10.8 |  | [看](previews/SP006.jpg) | `public/46d3ccc7f02f/src/library-entry.tsx` |
| T09d | （旧，已由 T09d2 替换）发任务看运行：输入发出后步骤依次完成 | 5.0 | 会员 | [看](previews/T09d.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T09d-TaskRunStatus.tsx` |
| V064 | （旧）提示词输入与发送 | 5.5 |  | [看](previews/V064.jpg) | `public/f14691016c16/` |
| V072 | （旧）聊天消息推进 | 8.7 |  | [看](previews/V072.jpg) | `public/f1c33e46b21b/src/TalkRoot.tsx` |
| X024 | （旧）手机聊天输入并展示回复 | 6.0 |  | [看](previews/X024.jpg) | `public/9db3f6625112/` |

## 窗口与媒体交接（26）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| 102-03 | 三视频排列、缩小送入Logo，Logo放大后交接录屏 | 7.0 |  | [看](previews/102-03.jpg) | `public/ep102-selected-20261005/source/` |
| 109-01 | 白底点击与弹性视频窗展开 | 2.0 |  | [看](previews/109-01.jpg) | `public/ep109-selected-20261006/` |
| 109-02 | 主视频侧移与右侧清单逐项显现 | 7.0 |  | [看](previews/109-02.jpg) | `public/ep109-selected-20261006/` |
| HD02 | 旧片缩小并保留→新片侧向进入→新片落定准确大窗 | 7.0 |  | [看](previews/HD02.jpg) | `public/expansion-selected-20261007/expansion-selected-20261007/src/HandoffScenes.tsx`<br>`public/expansion-selected-20261007/expansion-selected-20261007/src/index.tsx` |
| L81-R038 | 横屏缩小让位给竖屏，再交接下个窗口 | 6.0 |  | [看](previews/L81-R038.jpg) | `public/f8967e2dd9b6/` |
| L81-T08 | 错峰上移与下一窗口接入 | 1.7 |  | [看](previews/L81-T08.jpg) | `public/2c1373611323/groups/ctw/core/src/rebuilt-entry.tsx` |
| N010 | 双结果窗口退出并揭开图文对照脚本 | 5.8 |  | [看](previews/N010.jpg) | `public/9db3f6625112/` |
| OP03 | 圆形作品入口连成完整横向播放窗口 | 4.0 |  | [看](previews/OP03.jpg) | `public/expansion-selected-20261007/expansion-selected-20261007/src/index.tsx`<br>`public/expansion-selected-20261007/expansion-selected-20261007/src/OpeningScenes.tsx` |
| OP09 | 四个真实画面收束，当前主片保持时钟扩展 | 4.0 |  | [看](previews/OP09.jpg) | `public/expansion-selected-20261007/expansion-selected-20261007/src/index.tsx`<br>`public/expansion-selected-20261007/expansion-selected-20261007/src/OpeningScenes.tsx` |
| OP10 | 三段连续鼠标轨迹擦开同一真实视频，最后稳定完整播放 | 4.0 |  | [看](previews/OP10.jpg) | `public/expansion-selected-20261007/expansion-selected-20261007/src/index.tsx`<br>`public/expansion-selected-20261007/expansion-selected-20261007/src/NovelScenes.tsx` |
| T05r | 播放窗绕 Y 轴翻面换成下一段素材；随后一个窗口一分为二，左右两段同时播放对照 | 13.0 | 会员 | [看](previews/T05r.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/A-S02.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/A-common.tsx` |
| T11p | 三张同尺寸视频卡并排 + 下方大字 → 中间卡长成大窗口、两侧卡滑入收进同一个窗口 → 窗内跳切下一段素材 | 10.0 | 会员 | [看](previews/T11p.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/125/src/scenes/F-S09.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/125/src/scenes/F-common.tsx` |
| T18k | 大播放窗里放真实实拍，示意箭头和标注画在源像素坐标上、随相机一起推拉；窗下一行大字说明，必要时整句划掉；右下角“示意”小字 | 11.0 | 会员 | [看](previews/T18k.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/125/src/scenes/GroupC.tsx` |
| T20f | 成品画面全屏 → 缩到一角，标题“这是怎么做的”落定 | 5.0 | 会员 | [看](previews/T20f.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T20f-ResultFirst.tsx` |
| T20w | 品牌 Logo 在口播头 1 秒内弹入亮相（水波），随即交给 108 大播放窗里的真实录屏 | 4.0 | 会员 | [看](previews/T20w.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/122/src/components/LogoIntros.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/122/src/Ep122.tsx` |
| L81-B046 | （旧）全屏影视画面退成错位双窗口 | 7.0 |  | [看](previews/L81-B046.jpg) | `public/08077883af6e/` |
| L81-B059 | （旧）手机中的视频放大为独立横窗 | 12.0 |  | [看](previews/L81-B059.jpg) | `public/0c0cc0dd7ce6/` |
| L81-R004 | （旧）窗口翻转与版本升级 | 5.7 |  | [看](previews/L81-R004.jpg) | `public/412364d3525a/` |
| L81-R014 | （旧）桌面窗口交接手机界面 | 7.7 |  | [看](previews/L81-R014.jpg) | `public/4324e13dad00/` |
| L81-R015 | （旧）多场景窗口连续交接 | 23.9 |  | [看](previews/L81-R015.jpg) | `public/eec08155a389/groups/r/faithful/src/index.tsx`<br>`public/eec08155a389/groups/r/faithful/src/Media.tsx` |
| L81-R016 | （旧）素材与代码窗口交替 | 6.3 |  | [看](previews/L81-R016.jpg) | `public/0c034717ed02/groups/r/faithful/src/index.tsx`<br>`public/0c034717ed02/groups/r/faithful/src/Media.tsx` |
| L81-R017 | （旧）完整提示词窗口收束为一句方法公式 | 3.9 |  | [看](previews/L81-R017.jpg) | `public/fed25a27109c/groups/r/faithful/src/index.tsx` |
| L81-T10 | （旧）载体退后、内部内容放大接管 | 4.0 |  | [看](previews/L81-T10.jpg) | `public/20ed20e4f9f3/groups/ctw/core/src/rebuilt-entry.tsx` |
| N016 | （旧）节点结果抽出为竖横双屏并腾出品牌位 | 5.5 |  | [看](previews/N016.jpg) | `public/9db3f6625112/` |
| OP02 | （旧）两半真实画面让开，后方结果向前接管 | 4.0 |  | [看](previews/OP02.jpg) | `public/expansion-selected-20261007/expansion-selected-20261007/src/index.tsx`<br>`public/expansion-selected-20261007/expansion-selected-20261007/src/OpeningScenes.tsx` |
| OP05 | （旧）完整问题作为同一实体表面翻转，交给视频答案 | 4.0 |  | [看](previews/OP05.jpg) | `public/expansion-selected-20261007/expansion-selected-20261007/src/index.tsx`<br>`public/expansion-selected-20261007/expansion-selected-20261007/src/OpeningScenes.tsx` |

## 提出问题与给出答案（21）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| 103-01-v2 | 资料卡散开，中央聚焦问题 | 3.0 |  | [看](previews/103-01-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/103-01/src/LibraryClips.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/103-03/src/LibraryClips.tsx` |
| 107-01-v2 | 资料卡连续让位，问题窗建立 | 3.0 |  | [看](previews/107-01-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/107-01/src/LibraryClips.tsx` |
| 107-05 | 居中结论让位，两项原因刷入 | 4.0 |  | [看](previews/107-05.jpg) | `public/bf89393afeeb/src/LibraryClips.tsx` |
| N002 | 当前问题写出后斜退进历史队列 | 6.7 |  | [看](previews/N002.jpg) | `public/f383bd215d85/src/BatchA.tsx` |
| N003 | 多条问句挤成疑问墙后被答案推开 | 4.3 |  | [看](previews/N003.jpg) | `public/9db3f6625112/` |
| N008-v2 | 商品旁的三个问题转为执行角色和作品 | 8.0 |  | [看](previews/N008-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N006/src/BatchA.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N008/src/BatchA.tsx` |
| T06b | 大家以为的 → 被划掉，换成真实答案 | 5.0 | 会员 | [看](previews/T06b.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T06b-MythFlip.tsx` |
| T08e | 一张真实评论截图 → 里面的几个问题被框出、拎成大号黑胶囊叠在前景 | 5.0 | 会员 | [看](previews/T08e.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T08e-CommentPull.tsx` |
| T12i | 一个问题 → 大字落定，问号弹出 | 2.0 | 会员 | [看](previews/T12i.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T12i-QuestionBeat.tsx` |
| T19a | 痛点小人：Fred 发愁，烦恼气泡收成一个问题 | 5.0 | 会员 | [看](previews/T19a.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T19a-PainPoint.tsx` |
| T19c | 看到结果 → Fred 惊叹，短评落定 | 4.0 | 会员 | [看](previews/T19c.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T19c-ReactionCard.tsx` |
| T21b | 几个问题胶囊 → 依次被答案接上，问号变对勾 | 6.0 | 会员 | [看](previews/T21b.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T21b-QAResolve.tsx` |
| X010 | 约束示例黑卡 | 6.5 |  | [看](previews/X010.jpg) | `public/9db3f6625112/` |
| 103-01 | （旧，已由 103-01-v2 替换）资料卡散开，中央聚焦问题 | 3.0 |  | [看](previews/103-01.jpg) | `public/00379fc32fea/src/LibraryClips.tsx` |
| 107-01 | （旧，已由 107-01-v2 替换）资料卡连续让位，问题窗建立 | 3.0 |  | [看](previews/107-01.jpg) | `public/d6bbd6cb3df7/src/library-entry.tsx` |
| N008 | （旧，已由 N008-v2 替换）商品旁的三个问题转为执行角色和作品 | 8.0 |  | [看](previews/N008.jpg) | `public/f8e6405a4d33/src/BatchA.tsx` |
| N018 | （旧）透视目录回选两项并抽出组合结论 | 7.8 |  | [看](previews/N018.jpg) | `public/f383bd215d85/src/BatchB.tsx`<br>`public/f383bd215d85/src/RemainingB.tsx` |
| N032 | （旧）条件问号变成答案徽章，人物接住结论 | 5.5 |  | [看](previews/N032.jpg) | `public/f8e6405a4d33/src/BatchA.tsx` |
| N049 | （旧）问题与答案错峰上升接成一句，再交给实操 | 2.8 |  | [看](previews/N049.jpg) | `public/f383bd215d85/src/BatchC.tsx` |
| SP003 | （旧）素材展示与用户痛点并列 · 长段 | 9.5 |  | [看](previews/SP003.jpg) | `public/46d3ccc7f02f/src/library-entry.tsx` |
| X019 | （旧）免费规则窗口 | 9.0 |  | [看](previews/X019.jpg) | `public/f383bd215d85/src/BatchB.tsx`<br>`public/f383bd215d85/src/XScenesB.tsx` |

## 解释步骤与流程（18）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| 107-02 | 三项流程收束，接力真实案例 | 2.0 |  | [看](previews/107-02.jpg) | `public/d6bbd6cb3df7/src/library-entry.tsx` |
| T02g | 两条身份泳道 → 各自的步骤依次排开；回现时当前一步被点亮 | 5.0 | 会员 | [看](previews/T02g.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T02g-RoleRoadmap.tsx` |
| T03d | 一个原因 → 一步步推出结果 | 5.0 | 会员 | [看](previews/T03d.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T03d-CauseChain.tsx` |
| T03e | 一串步骤 → 依次串起并折到下一行，看到完整链路 | 7.0 | 会员 | [看](previews/T03e.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T03e-StepChain.tsx` |
| T03g | 黑色“模型文件”卡下载落下 → 放进机架服务器 → 指示灯依次亮起“跑起来”，收成“这就叫部署”黑胶囊 | 5.9 | 会员 | [看](previews/T03g.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/113/src/scenes/B-ch2.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/113/src/scenes/B-icons.tsx` |
| T03i | 远景窗让到左侧，右侧“说话能力”条从满降到很低；旧录音卡 → ElevenLabs → 重建声音卡逐张加入，声波从灰色静止变成紫色跳动 | 13.5 | 会员 | [看](previews/T03i.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/C-S10.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/C-common.tsx` |
| T03j | 画布上一排 MiSans Heavy 大字流程 A → B → C 逐个加入、每步整排居中，可带勾/叉；配播放窗示意 | 12.0 | 会员 | [看](previews/T03j.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/125/src/scenes/D-s06.tsx` |
| T13d | 你发出的请求 → 沿线到服务器，再带着结果回来 | 6.0 | 会员 | [看](previews/T13d.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T13d-RequestTrip.tsx` |
| T13h | 浏览器卡里先只有文字和结构（骨架块），“需要截图的时候”画面区域自上而下擦出真实画面 | 13.1 | 会员 | [看](previews/T13h.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/118/src/scenes/Projects.tsx` |
| T16a | 一条时间轴 → 节点依次点亮，当前节点展开说明 | 6.0 | 会员 | [看](previews/T16a.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T16a-Timeline.tsx` |
| T18b | 几个工具 Logo → 排成一条工作流 | 5.0 | 会员 | [看](previews/T18b.jpg) | `members/fred-wave2-fix5-20261012/fred-wave2-fix5-20261012/src/components/T18b-ToolChain.tsx` |
| X040 | 图片视频成片三步串联 | 8.0 |  | [看](previews/X040.jpg) | `public/9db3f6625112/` |
| C008 | （旧）前一步引出后一步 | 7.0 |  | [看](previews/C008.jpg) | `public/5fa89bc8e570/` |
| EX05 | （旧）同三词从反应/接触/发力，沿不同弧线交换位置，组成发力/接触/反应 | 8.0 |  | [看](previews/EX05.jpg) | `public/expansion-selected-20261007/expansion-selected-20261007/src/index.tsx`<br>`public/expansion-selected-20261007/expansion-selected-20261007/src/NovelScenes.tsx` |
| N025 | （旧）人物作为固定支点连接素材列与剪辑时间线 | 5.1 |  | [看](previews/N025.jpg) | `public/30b3c05aa839/src/index.tsx` |
| N027 | （旧）流程线绕回下一行，连续建立三排步骤 | 9.3 |  | [看](previews/N027.jpg) | `public/30b3c05aa839/src/index.tsx` |
| SP016 | （旧）素材到结果的连线扩展段 | 13.0 |  | [看](previews/SP016.jpg) | `public/bf97a4a22921/src/library-entry.tsx` |
| SP017 | （旧）三行制作流程文字 | 4.6 |  | [看](previews/SP017.jpg) | `public/715f24e6f6f4/` |

## 内容交接（18）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| T12k | 上一章序号 → 翻页翻到本章序号，章节名接出 |  | 会员 | [看](previews/T12k.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T12k-FlipClock.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T12l | 画面被黑圆接管 → 序号落定 → 序号让位领出章节名 |  | 会员 | [看](previews/T12l.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T12l-IrisBadge.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T12m | 上一章名 → 长条方块向上翻一面 → 本章名 |  | 会员 | [看](previews/T12m.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T12m-CubeTurn.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T12n | 一叠章节卡 → 顶上一张抽走 → 下一张就是本章 |  | 会员 | [看](previews/T12n.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T12n-DeckPull.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T12o | 巨大序号 → 镜头穿过数字的空心 → 本章标题 |  | 会员 | [看](previews/T12o.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T12o-ZoomThrough.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T12p | 黑条依次拼满画面 → 序号和标题在黑底落定 → 黑条依次让开 |  | 会员 | [看](previews/T12p.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T12p-Blinds.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T12q | 一串乱跳的字 → 从左到右逐字锁定 → 本章名 |  | 会员 | [看](previews/T12q.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T12q-Decode.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T12r | 一排章节胶囊 → 横向滑动，本章停在正中放大 |  | 会员 | [看](previews/T12r.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T12r-PillCarousel.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T12s | 序号从左、标题从右 → 在中间合成一枚胶囊 |  | 会员 | [看](previews/T12s.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T12s-MergeHalves.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T12t | 画面劈成黑白两半 → 左边序号滚入，右边标题擦出 |  | 会员 | [看](previews/T12t.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T12t-SplitScreen.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T20h | 一串真实界面连续弹出 → 其它被扫开，只留主角和标题 |  | 会员 | [看](previews/T20h.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T20h-WindowStack.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T20k | 平躺看不清的画面 → 翻起立正、看清正在发生什么 → 标题 |  | 会员 | [看](previews/T20k.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T20k-ScreenRise.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T20l | 一排作品快速扫过 → 停在主卡、放大成主角 |  | 会员 | [看](previews/T20l.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T20l-Coverflow.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T20m | 一枚标题胶囊 → 胶囊撑开成大窗口，里面就是画面 |  | 会员 | [看](previews/T20m.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T20m-PillToWindow.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T20n | Fred 头像冒出 → 气泡问出问题 → 答案胶囊给出本期主题 |  | 会员 | [看](previews/T20n.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T20n-AvatarAsk.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T20o | 数字从 0 狂跳到目标 → 缩到一边，主题落定 |  | 会员 | [看](previews/T20o.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T20o-StatSlam.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T20p | 一片黑方块 → 逐块翻面拼出一张真实画面 → 标题 |  | 会员 | [看](previews/T20p.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T20p-TileFlip.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| T20q | 巨大标题字里透着画面 → 字撑开成满屏画面 |  | 会员 | [看](previews/T20q.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T20q-TextMask.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |

## 卡片展开与作品切换（16）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| 99-05 | 三段视频轮流成为主画面 | 10.7 |  | [看](previews/99-05.jpg) | `public/9a1f9cb7cb1f/` |
| L81-R028-v2 | 多张参考图依次卷入，汇为结果并交接下一轮 | 18.0 |  | [看](previews/L81-R028-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/L81-R028/src/index.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/L81-R033/groups/r/faithful/src/index.tsx` |
| L81-R041 | 三张竖卡错落展开 | 6.0 |  | [看](previews/L81-R041.jpg) | `public/d314fffeed7f/` |
| N004 | 横向曲面视频带停在主片并展平 | 5.8 |  | [看](previews/N004.jpg) | `public/30b3c05aa839/src/index.tsx` |
| N045-v2 | 三张作品错峰上退，重置成两张对照图 | 3.2 |  | [看](previews/N045-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N006/src/BatchB.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N006/src/MediaScenesB.tsx` |
| SP022 | 实拍素材片段 | 4.3 |  | [看](previews/SP022.jpg) | `public/46d3ccc7f02f/src/library-entry.tsx` |
| T09e | 一列产物 → 逐个打开看清，再回到总览 | 5.0 | 会员 | [看](previews/T09e.jpg) | `members/fred-wave2-fix5-20261012/fred-wave2-fix5-20261012/src/components/T09e-ResultBrowse.tsx` |
| T11o | 四宫格同时播放四段演示，按口播逐格点亮：当前格放大抬起、其余压暗 0.6，最后黑胶囊压上总结 | 11.0 | 会员 | [看](previews/T11o.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/A-S03.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/A-common.tsx` |
| T22f | 居中大播放窗 + 上方黑胶囊标题（左侧小圆序号 n/4）+ 窗下要点胶囊逐个弹出、整组居中；条与条之间当前卡左滑缩小、下一张从右滑入 | 20.2 | 会员 | [看](previews/T22f.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/C-S09.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/C-common.tsx` |
| X015-v2 | 三张商品卡片轮换 | 6.9 |  | [看](previews/X015-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N006/src/BatchA.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/N008/src/BatchA.tsx` |
| L81-R007 | （旧）媒体窗口交替展示 | 6.0 |  | [看](previews/L81-R007.jpg) | `public/56d954239b40/` |
| L81-R028 | （旧，已由 L81-R028-v2 替换）多张参考图依次卷入，汇为结果并交接下一轮 | 18.0 |  | [看](previews/L81-R028.jpg) | `public/f8967e2dd9b6/` |
| N038 | （旧）海报错层汇聚后散到四边，中央让出主题 | 6.3 |  | [看](previews/N038.jpg) | `public/30b3c05aa839/src/index.tsx` |
| N045 | （旧，已由 N045-v2 替换）三张作品错峰上退，重置成两张对照图 | 3.1 |  | [看](previews/N045.jpg) | `public/30b3c05aa839/src/index.tsx` |
| X015 | （旧，已由 X015-v2 替换）三张商品卡片轮换 | 6.9 |  | [看](previews/X015.jpg) | `public/30b3c05aa839/src/index.tsx` |
| X029 | （旧）三张竖图依次建立并替换 | 6.7 |  |  | `public/9db3f6625112/` |

## 数值变化与落定（15）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| T13c | 一个容器 → 东西放进去，装得下或溢出 | 6.0 | 会员 | [看](previews/T13c.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T13c-CapacityFit.tsx` |
| T14a2 | 两方同时开跑 → 快的一方先到，倍数落定 | 5.0 | 会员 | [看](previews/T14a2.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T14a2-ABTimeRace.tsx` |
| T14b | 一个参数名 → 数值落定并标出含义 | 4.0 | 会员 | [看](previews/T14b.jpg) | `members/fred-wave2-fix5-20261012/fred-wave2-fix5-20261012/src/components/T14b-SpecLand.tsx` |
| T14c | 价格落定：数字逐位滚动，旧价划掉，差额亮出 | 5.0 | 会员 | [看](previews/T14c.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T14c-PriceLand.tsx` |
| T14d | 旧数值 → 变成新数值，差值亮出 | 5.0 | 会员 | [看](previews/T14d.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T14d-ValueShift.tsx` |
| T14e | 几项指标 → 数字同时滚动、依次落定成一排 | 5.0 | 会员 | [看](previews/T14e.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T14e-StatTriplet.tsx` |
| T14f | 一个仪表盘 → 指针走到读数，所在区间被点亮 | 5.0 | 会员 | [看](previews/T14f.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T14f-Gauge.tsx` |
| T14k | 终端里真实流程逐行完成（进度条→✓）；“一分 Token 都不花”时终端让到左边，右侧 Token 计量卡数字始终是 0，每完成一步轻跳一下 | 11.4 | 会员 | [看](previews/T14k.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/117/src/scenes/S03.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/117/src/components/shared.tsx` |
| T14l | 四个作品小窗同时在播并打勾 → 大窗播音乐制作器 → 一条进度：标记“能玩”停在左边，后面一长段虚线才到“真正好用的软件” | 8.4 | 会员 | [看](previews/T14l.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/120/src/scenes/GroupB.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/120/src/components/g4.tsx` |
| T14m | 达芬奇窗口底部一条时间条“1 小时 30 分”压缩成“10 分钟”，再放大成 5 个片段块，光标拖动、替换其中一块 | 10.5 | 会员 | [看](previews/T14m.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/120/src/scenes/C-S09.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/120/src/scenes/C-common.tsx` |
| T14n | 视频窗旁一排计数点按真实节奏逐个点亮（黑），最后一个点亮成紫色，配“连续七个” | 6.0 | 会员 | [看](previews/T14n.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/B-s0405.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/B-parts.tsx` |
| T15d | 一项项费用 → 累计成合计 | 5.0 | 会员 | [看](previews/T15d.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T15d-CostLedger.tsx` |
| T16f | 大号版本号整数位固定，小数位按口播逐格上翻（6.0→6.4，每格 0.12 秒），落定最后一格 | 7.3 | 会员 | [看](previews/T16f.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/B-s0607.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/B-parts.tsx` |
| T20t | 旧物料被一刀切走只剩一条链接 → 成品套图/视频依次浮起 → “给我三分钟”时计时圆盘画出 3 分钟扇区并落定 | 10.7 | 会员 | [看](previews/T20t.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/115/src/scenes/S02.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/115/src/components/mt.tsx` |
| T14a | （旧，已由 T14a2 替换）A/B 耗时：两条轨道计时赛跑，倍数落定 | 5.0 | 会员 | [看](previews/T14a.jpg) | `members/fred-native-16-20261012/fred-native-16-20261012/src/components/T14a-ABTimeRace.tsx` |

## 表格与图表对比（12）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| T15a | 几个对象 → 按分数长出条形，主角被点亮 | 5.0 | 会员 | [看](previews/T15a.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T15a-ScoreBars.tsx` |
| T15b | 一张完整表格 → 聚焦关键一行读清 | 5.0 | 会员 | [看](previews/T15b.jpg) | `members/fred-wave2-fix5-20261012/fred-wave2-fix5-20261012/src/components/T15b-TableRowFocus.tsx` |
| T15e | 一条折线逐段画出 → 关键点落下数值标签 | 6.0 | 会员 | [看](previews/T15e.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T15e-TrendLine.tsx` |
| T15f | 一个圆环 → 各部分依次长出，主角那块抽出并亮出比例 | 5.0 | 会员 | [看](previews/T15f.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T15f-DonutShare.tsx` |
| T15g | 名次从后往前一行行翻上来 → 第一名最后揭晓 | 6.0 | 会员 | [看](previews/T15g.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T15g-RankReveal.tsx` |
| T15h | 一张多列测评表 → 逐格落下对错和数值，最后一行合计亮出赢家 | 7.0 | 会员 | [看](previews/T15h.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T15h-BenchmarkTable.tsx` |
| T15i | 几个套餐并排 → 价格落定，推荐的那个抬起 | 6.0 | 会员 | [看](previews/T15i.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T15i-PlanTable.tsx` |
| T15p | 榜单两行（名次圆+Logo+模型名+分数）→ 横向对比条从 0 长出、数字滚动落定（成片为 1729 / 1515），两条长度差直观呈现“前面一截” | 7.0 | 会员 | [看](previews/T15p.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/120/src/scenes/GroupA.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/120/src/components/g4.tsx` |
| T16g | 视频窗缩成 2026 节点卡 → 时间轴从右往左擦出到 2017，再落 2020（“量产”被划掉）→ “一拖 9 年 / 交付 0 辆”大字数字落定 | 9.1 | 会员 | [看](previews/T16g.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/125/src/scenes/B-S02.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/125/src/scenes/B-common.tsx` |
| L81-B062 | （旧）人物与AI柱状图数值对照 | 9.0 |  | [看](previews/L81-B062.jpg) | `public/65b6174940b2/` |
| L81-B069 | （旧）从表格信息切到立体饼图 | 8.5 |  | [看](previews/L81-B069.jpg) | `public/f9f02bb2bc12/` |
| SP007 | （旧）数据表格前置展示 | 15.9 |  | [看](previews/SP007.jpg) | `public/46d3ccc7f02f/src/library-entry.tsx` |

## 对象让位与聚合（7）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| L81-R036 | 三枚竖胶囊合为横向窗口 | 5.0 |  | [看](previews/L81-R036.jpg) | `public/ceaeefeb914d/groups/r/faithful/src/index.tsx`<br>`public/ceaeefeb914d/groups/r/faithful/src/Media.tsx` |
| L81-T05 | 单主体向左右展开为并列组 | 2.5 |  | [看](previews/L81-T05.jpg) | `public/3042a082b45b/` |
| T18d | 一个项目地址打出 → Star 数、语言、更新时间作为徽标依次落下 | 5.0 | 会员 | [看](previews/T18d.jpg) | `members/fred-wave3-40-20261012/fred-wave3-40-20261012/src/components/T18d-RepoCard.tsx` |
| T18j | 透明底产品图落定 → 尺寸标注线先画出、“7 英寸”胶囊后落；再用 Spotlight 逐个亮起画面里认出的人 | 10.0 | 会员 | [看](previews/T18j.jpg) | `members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/C-S08.tsx`<br>`members/episode-scenes-112-125-20261018/episode-scenes-112-125-20261018/episodes/121/src/scenes/C-common.tsx` |
| L81-T02 | （旧）侧移让位与回中 | 6.3 |  | [看](previews/L81-T02.jpg) | `public/581702d32760/groups/ctw/core/src/rebuilt-entry.tsx` |
| L81-T03 | （旧）圆点展开为胶囊 | 2.2 |  | [看](previews/L81-T03.jpg) | `public/2c1373611323/groups/ctw/core/src/rebuilt-entry.tsx` |
| L81-T09 | （旧）多对象聚拢并归为一个概念 | 3.1 |  | [看](previews/L81-T09.jpg) | `public/20ed20e4f9f3/groups/ctw/core/src/rebuilt-entry.tsx` |

## 讲解段落（4）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| R011-v2 | 功能文字交接媒体展示 | 13.5 |  | [看](previews/R011-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/` |
| R017-v2 | 代码窗口退后交接结论 | 3.9 |  | [看](previews/R017-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/L81-R028/src/index.tsx`<br>`public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/L81-R033/groups/r/faithful/src/index.tsx` |
| T20j | 三个关键词逐个砸出 → 收成一句主题胶囊 |  | 会员 | [看](previews/T20j.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T20j-KineticWords.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |
| V037-v2 | 对焦框头像轮换 | 5.2 |  | [看](previews/V037-v2.jpg) | `public/fred-legacy-fix-20261018/fred-legacy-fix-20261018/sources/V037/src/registry.tsx` |

## 文字出现与退场（4）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| L81-W01 | 逐字输出与光标推进 | 3.6 |  | [看](previews/L81-W01.jpg) | `public/470b7b100b0c/groups/ctw/core/src/rebuilt-entry.tsx` |
| T01g | 界面退后 → 黑窗里逐行打出几条规则 | 6.0 | 会员 | [看](previews/T01g.jpg) | `members/fred-wave2-42-20261012/fred-wave2-42-20261012/src/components/T01g-DarkWindowType.tsx` |
| L81-W04 | （旧）文字流整体上卷 | 2.0 |  | [看](previews/L81-W04.jpg) | `public/01823a57f268/groups/ctw/core/src/rebuilt-entry.tsx` |
| L81-W05 | （旧）文字淡入与淡出 | 1.9 |  | [看](previews/L81-W05.jpg) | `public/581702d32760/groups/ctw/core/src/rebuilt-entry.tsx` |

## 录屏与视频入场（1）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| T20i | 一个看不懂的局部 → 拉远成完整界面 → 标题落定 |  | 会员 | [看](previews/T20i.jpg) | `members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/T20i-PullBack.tsx`<br>`members/fred-chapter-transitions-20-20261014/fred-chapter-transitions-20-20261014/src/components/_shared.ts` |

## 自建组件（5）

| 编号 | 做什么 | 秒 | 会员 | 预览 | 源码 |
|---|---|---|---|---|---|
| M001 | 多张图片或视频卡在三维空间里绕中心转圈、上下错层起伏轻摆；近大远小、按远近前后遮挡，离焦越远越虚，远处融进背景，地面有接触阴影；中心可放标题，卡片从它前后绕过；焦点可移（移焦）；一圈首尾无缝循环 | 12.0 |  | [看](previews/M001.jpg) | `mine/src/M001/Orbit3D.tsx` |
| M002 | 素材卡沿一条上升的螺旋排开，螺旋上一串小点连成线、走过的点亮紫；相机绕螺旋边转边升，逐张停到当前卡面前（当前卡最大最清晰），前一张落到左下虚掉，后面的沿螺旋往右上远处退；真透视、景深、雾化 | 14.0 |  | [看](previews/M002.jpg) | `mine/src/M002/Helix3D.tsx`<br>`mine/src/M002/space3d.tsx` |
| M003 | 素材卡沿纵深一张张排开、左右错落，地面有透视网格和接触阴影；相机向前推，逐张停到面前（停住时仍缓缓前移），经过的卡从镜头边擦过去虚掉；焦点从当前卡拉到下一张（移焦） | 11.0 |  | [看](previews/M003.jpg) | `mine/src/M003/DepthPush.tsx`<br>`mine/src/M003/space3d.tsx` |
| M004 | 一大片素材卡平铺在地面上一直延伸到远处，轻轻起伏；相机低角度从上面滑过；到 pickAt 时其中一张从平面里立起、转向镜头、升到半空，加紫框和胶囊字，相机推过去，其余压暗虚掉 | 8.0 |  | [看](previews/M004.jpg) | `mine/src/M004/PlanePick.tsx`<br>`mine/src/M004/space3d.tsx` |
| M005 | 素材卡均匀贴在球面上，从中心炸开成球后整球自转、相机缓缓绕；前半球清晰，后半球透过空隙看得见、虚掉；中心可放标题，卡片从它前后转过；diveAt 时相机冲进球里，卡片从镜头四周掠过（出场或转场） | 12.0 |  | [看](previews/M005.jpg) | `mine/src/M005/Sphere3D.tsx`<br>`mine/src/M005/space3d.tsx` |
