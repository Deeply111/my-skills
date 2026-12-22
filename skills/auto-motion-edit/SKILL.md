---
name: auto-motion-edit
description: 全自动动效口播剪辑，复刻抖音博主 FredTalk 的剪辑风格和制作方法：横屏，全程动效配口播；用户给了出镜画面时，在关键句用圆窗露脸，没给就不出真人；默认米白底（虚化实拍、有质感的深底看情况用），紫色强调，锐字真言大字和窄长数字，底部黑条字幕，右上角台标（默认"苏格拉丁"）。底层用 FredTalk 开源的 Remotion 套件、整期骨架和全部 432 项组件源码（含会员，MIT）。输入配音和逐字稿：逐字对时、分段、写简报；每段按"画面里的对象和动作"检索组件库、看预览、记录候选取舍，过组件关卡；按本期内容重写场景代码；看帧验收后过第二道关卡；跑动态和可读性检查；1080p30 预览，正式出 4K60，可选 BGM。用户说"FredTalk 风格""照 FredTalk 那样剪""全自动剪辑 skill""紫色动效口播""auto-motion-edit""把这段配音做成动效视频"时使用；用户只有配音或稿子、不出镜、想要信息密集的科技或知识类横屏动效时，也优先考虑这个。
---

# 全自动动效口播剪辑（FredTalk 风格）

输入一段配音和它的逐字稿，产出横屏动效成片（1080p30 预览，正式 4K60）。出预览之前不停下来等用户确认，由助手自己按关卡和看帧验收；**预览出来后停下，把预览交给用户，等用户确认了才出 4K60**（用户 2026-12-21 定）。中途只有缺配音、素材判断为只有用户才有（route=user）、要从表外网站下载文件、要原创画面时才问用户（免费图库自动检索下载；公开网页截图用户已授权，自己判断截哪页、截多大，见 `references/media.md`）。

代码画骨架和动作，真实素材撑起画面。文字、数字、卡片、窗口、图表、所有动作由代码做；画面里要看的东西先看这句在讲什么：特指的人、事、数据、原话，用网页截图、自媒体图、经典图、用户素材、真实照片（同等优先）；泛指的人和场景，实拍视频优先于照片，AI 图最后；道理、流程、数字由代码画，挂在真实画面上。台词里出现具体的人、物、事件、数字，默认要配真实素材或代码生成的素材，不配的要写理由。

底层是 FredTalk 作者开源的东西（MIT，版权声明保留在 `template/src/kit/` 和 `library/` 各包里）：
- 套件：颜色、字体、曲线、`Frame`、`MacWindow`、`Sfx` 等；整期骨架：按字幕切段、口播切片、字幕、整片拼接。
- 组件库 `library/`：432 项组件的源码（在用 286 项，会员 + 公开），每项有用途、动作描述、源码路径，427 项带 4 帧预览条。另有自建组件（编号 M 开头，`library/mine/`），和 FredTalk 的组件一起检索、一样能 `borrow.py` 搬。
- 制作方法：照他的 fred-remotion-output（FredTalk 2.5）搬来并改写成全自动流程：每段先检索候选、看预览、记录取舍，再按本期改写场景（可以直接拿原组件代码改），两道关卡，动态和可读性检查。

## 铁规矩
- **画面目标**（`references/style.md`「画面目标」）：画面丰富、素材丰富、一直有变化、不廉价、动效贴合含义、新鲜抓眼球。靠判断，不设数量；关卡过了不等于达到，看帧时逐条对照。
- **用库里的组件，不脱离组件库原创。** 每段至少用一个组件的动作。可以直接拿原组件代码改（`scripts/borrow.py` 搬进工程，保留它调好的动作拍子，换内容、时刻、素材），也可以只借动作重写（用户 2026-12-21 允许直接用原代码）；纯大字页、通用模板、找不到来源动作的新风格都不行。确实没有能借的，要有用户原话允许，记在 `分镜.json` 的 `original`。
- 底层一律照用模板 `src/kit`（字体、颜色、阴影、曲线、音效），不手写近似值；风格以 `references/style.md` 为准（和他的原规则冲突时按我们的）。
- 关卡只证明"按流程选了、看过了"，不证明画面好。画面好不好靠自己逐张看帧和质量检查。**没看过不许盖章。**
- 人声到这里已经定稿，不再处理：剪口误、调肤色、人声清晰度都在前一步 `koubo-roughcut` 做完。这里只管音效和音乐，给人声让位，不改人声。拿到的是没经过粗剪的配音，就原样用；用户觉得不够清晰，先按 `koubo-roughcut` 的人声那一步（或直接用 `voice-polish`）处理好、他听过点头，再换进工程，原声留着。

## 先读（按阶段）
| 阶段 | 读 |
|---|---|
| 开工前 | `references/style.md`（我们的风格）、`references/design.md`（固定值）、`references/paired-examples.md`（同一句做对做错的样子） |
| 分段、写简报 | `references/assembly.md`（整期编排）、`references/storyboard.md`、`references/brief-template.md` |
| 选组件 | `references/plan.md`（分镜.json 格式）、`references/content-to-component.md`、`references/reuse-map.md`、`references/visual-usage.md`、`references/distribution.md`；检索到某个编号时翻 `references/library/README.md` 里它那一批的说明 |
| 备素材 | `references/media.md`（判断路线、整期风格表和统一调色、从口播推检索词、渠道和许可、挑选标准、Pinterest 只当参考） |
| 写代码 | `references/motion-craft.md`、`references/text-presentation.md`、`references/object-transitions.md`、`references/typography.md`、`references/sound-effects.md`、`references/library/shot-language.md` |
| 检查、出片 | `references/gate.md`、`references/visual-quality.md`、`references/checks-and-output.md` |

只读当前阶段要用的，不通读全部。

## 流程

1. **环境**（第一次用时）：Node 18+、`ffmpeg`；Python 包 `faster-whisper`、`pillow`、`playwright`、`numpy`、`winrt`（Windows 自带中文 OCR，可读性检查用；不行就 `rapidocr-onnxruntime`）。渲台标要用 Edge 或 Chromium。

2. **定输入**：配音（wav、mp3、mp4 都行）和逐字稿（一行一句，按实际念的写）；有出镜画面就一起收，按「真人出镜」用。只有稿子、没有配音时，先问用户用什么声音。

3. **逐字对时**：
   ```
   python scripts/make_caps.py --video 配音.wav --script 逐字稿.txt --out caps.json
   ```
   对上的字低于八成时，先对照识别结果改稿子再跑。

4. **建工程**：
   ```
   python scripts/new_episode.py <工程目录> --voice 配音.wav --caps caps.json --brand 苏格拉丁
   ```
   拷模板、转出 `voice.srt`、生成一句一段的 `episode.json`、出台标、`npm ci`、切时间。

5. **分段、写简报**：通读全稿，按 `references/assembly.md` 把句子并成 10–25 段，每段 2–20 秒，在一个意思说完的地方切。
   - 改 `episode.json` 的 `segments`（`[段号, 首句序号, 末句序号]`），跑 `python tools/build_timing.py`。
   - 按 `references/brief-template.md` 写工程根的 `简报.md`：**逐句素材地图**（每句有哪些具体的人/物/事/数字、观众主要看到什么素材、是截图/照片/实拍视频/经典图/代码生成/AI 图哪一类、对应哪个 media 槽、不配真实素材的理由）、逐句动作表（对象 → 变化 → 证据在哪 → 观众看哪 → 交给谁）、段间交接表、全片规则，过完它的自查再往下。素材地图先写，`分镜.json` 的 `media` 按它展开；`gate.py --stage plan` 会对表查。
   - `python <skill>/scripts/plan.py init <工程>` 生成 `分镜.json`，每段填 `query`（画面里看得见的对象和动作，不是口播原文）、`role`、`text`、`media`、`handoff`。每个素材在 `media` 里写成需求对象，按素材地图，再按 `references/media.md` 第 0 节（真实性优先）判断走哪条路：网络获取 web、代码画 code、AI 生图 ai、用户提供 user、网页截图 shot。再写对应哪句原文、要观众看到什么，以及这条路要的字段（检索词、prompt、draw、ask 加 fallback、url 加 shot）。有网图或 AI 图时，顶层先写整期素材风格表 `look`（调子、调色预设、网图要什么样、AI 统一画风、代码画界面用哪套模板），见 `references/media.md`「整期一家人」。演示用的界面、封面、图表走代码，按 `look.ui` 一套模板画；真实存在的那一页（新闻、本人帖子、官网说法、论文、数据页）走 shot 截原页；先找中文版或中文报道，只有原文即证据（论文、本人帖子、产品页）才截英文，并在画面上配中文要点（`lang`/`enWhy`/`zh`）。

6. **选组件**（每段都做，不跳步）：
   - **先看组件，再定画面**（用户 2026-12-22 定）：先弄清这段要让观众看懂什么，然后去库里广泛翻预览（不只看 `query` 检索的前 3 个，用下一条的 `--browse` 按用途整类翻，也看 `library/mine` 里的自建组件），挑最有冲击力、最能演出这段意思的组件，再围绕它定这段的画面。不要先在脑子里想好画面、再去库里找个编号挂上——那样组件只是名义借用，画面是自己的平均水平。简报的逐句动作表和逐段做法在选定组件后写。
   - 除了按 `query` 检索，用 `python <skill>/scripts/find.py --browse --use <用途> [--scene-type …] --sheet <图>` 像翻参考片一样翻一整类组件的预览条（按原件时长从长到短，一页 12 个），找关键词搜不到的好动作。
   - `python <skill>/scripts/plan.py candidates <工程> [Sxx]` 按 `query` 列候选（同 `python scripts/find.py --query ...`，可加 `--use`、`--scene-type`、`--collection`）。
   - **逐个看前几个候选的预览条**（`library/previews/<编号>.jpg`，用 Read 看图）；没有预览的读源码时间线判断。再按 `references/content-to-component.md` 决定。
   - 前 3 个候选都要在 `candidates` 里记 `selected`/`rejected` 和具体理由；选中的写进 `refs`（理由、保留、改动、范围、看到了什么）。都不合适就换个说法再查（拆成对象 + 动作、换 `--use`），仍没有就报告缺口，不退成大字页。
   - 看过后写 `accept.plan` 三项，盖章：`python <skill>/scripts/gate.py <工程> --stage plan --stamp Sxx`。
   - **全部段落过 `gate.py --stage plan`（PASS）才写代码。** 它还查整期分配：相邻两段主动作不重复、同一组件全片不超过 3 次（有意呼应写 `echo`）。

7. **备素材**（`references/media.md`）：
   - `python <skill>/scripts/media.py route <工程>` 看每条需求现在能不能做；做不了的先走 fallback，并记下要告诉用户补什么。
   - `python <skill>/scripts/media.py search <工程>` 按每个需求去免费可商用的图库自动检索，用 CLIP 按画面和检索词打分，出 `素材候选/<段>_<槽>/sheet.jpg`。渠道有 Pexels、Unsplash、Pixabay（这三个要密钥）、Mixkit、Openverse、Wikimedia。
   - **逐张看联系表**，挑对得上 `meaning` 的：`media.py pick <工程> Sxx 槽 编号 --why "..."`。它会下载到 `public/media/auto/`、写回分镜、登记 `素材来源.md`。都不合适就改检索词重搜，不将就。
   - 虚化背景用实拍视频；封面墙放 `public/media/wall/`（模板里是占位，换成本期自己的）；界面用真实布局、真实文字。
   - 网页截图（route=shot）：讲到具体的人、事、数据、报道、原话时，优先用 WebSearch 找原始出处（本人帖子、官方页、权威新闻），`media.py shot <工程>` 截原页（2 倍清晰度，可按元素/区域/整页截）。打开 `素材候选/<段>_<槽>/page.jpg` 看红框截对了没有、有没有被浮层挡住，不对改 `selector`/`clip`/`hide` 再 `--force`。截之前不用问用户，截多大按观众要看到什么定；被拦截、要登录付费的不绕过，换来源。成片里用 `SourceCard` 放，出处一行不能去。
   - 点名的人、书、机构只要一张图时走 `kind: real`（Wikimedia）。从表外网站下载文件、要登录或付费的素材，先问；交片时说清用的是哪张、出自哪。
   - AI 生图（route=ai）：`media.py gen <工程>` 出 3 版，看 sheet 再 `pick`。真人、品牌、证据不能用 AI 画，图里不放字。
   - 用户提供（route=user）：用户给了就 `media.py provide`；没给先用 fallback，交片时列出来。
   - Pinterest 只能用你自己的官方令牌读自己的板，当风格参考，不进成片。
   - 挑中的网图和 AI 图会按 `look.grade` 自动统一调色（原图留在 `auto/raw/`；证据和用户给的不调）。全部挑完跑 `media.py family <工程>`，**打开 `素材候选/_一家人.jpg` 看整期并排**：颜色离群的会标红；质感、光线、景别不合群的换一张，调色救不回来。
   - `media.py check <工程>` 通过再写场景；`gate.py --stage build` 也会查素材挑过、登记过、在代码里用上。

8. **写场景**：每段一个 `src/scenes/Sxx.tsx`，在 `src/scenes/index.ts` 登记（没写的段显示"待写"占位）。
   - **拿原组件代码改**（用户 2026-12-22 定）：选中的每个组件都读源码，用 `python <skill>/scripts/borrow.py <工程> 编号` 把源码连同它依赖的本地文件拷进 `src/borrowed/<编号>/`（kit、shell 自动指向本工程），在上面改内容、文字、时刻、素材和配色字体，保留它的动作、质感和镜头；本段 `Sxx.tsx` import 并调用它。几个组件拼一段就各自拷进来改。不用自己写的通用件（比如上一期的输入框、胶囊）顶替组件的动作——那样只剩名义借用。
   - 原件结构和本段确实差得太远、拷进来改不动时，才读源码（`find.py --label 编号` 给出路径）只借动作、按本期重写。删掉原件自带的开场收尾，末态交给下一段。不要直接 import `library/` 里的文件（关卡会拦），要先搬进工程。
   - 原组件多是 60fps / 4K / 1280×720 画布写的，按秒换算到 1920×1080 舞台；时刻一律 `cue('Sxx', n)`（本段第 n 句开口）加减零点几秒，段内时钟用 `useT()`。
   - **动作照搬，配色和字体按我们的规矩**：库里源码和本风格规矩冲突时（绿色对勾、灰色删除线、该用锐字真言的地方用了 MiSans、弹簧过冲而规矩要求停稳、落点压到字幕区），按 `references/design.md` 改。
   - 几段共用的东西（交接对象的盒子、整页末态）放 `src/components/`，各段 import；交接要"上一段整页翻走、推走"时，把上一段末态导出成组件（如 `export function S15Page`）在下一段重画，不要截静态图。
   - 文件开头注释写明借的是哪个组件（编号 + 库里源码路径）；`分镜.json` 的 `refs` 补上 `source`（库里源码文件和符号）和 `implementation`（本段实现这个动作的函数名，必须定义并调用）。
   - 写完 `npx tsc --noEmit -p .`。先做一段、看帧满意了再铺全片。

9. **看帧验收**：`REF=none node tools/cmp.mjs S01 S02 …` 每段抽帧到 `out/cmp/<段>/`，自己逐张看，按 `references/visual-quality.md` 和 `references/assembly.md` 的看帧清单查：说到才出现、字不压字幕和台标、没有空画面、相邻两段不太像、接缝（上一段末帧和下一段首帧）。
   - 看过后写 `accept.build`（三项 + 看过的帧路径），盖章 `gate.py <工程> --stage build --stamp Sxx`。
   - 反复改同一段时用 `node tools/stills.mjs <输出目录> S03:1.2,4.5 S04:0.5`：一次打包、按指定秒数出帧，比每轮重跑 `cmp.mjs`（每次都重新打包）快得多；定稿再用 `cmp.mjs` 出均匀帧。
   - **全部段落过 `gate.py --stage build`（PASS，含 tsc）才出片。** 段文件、它 import 的共享件或帧再改，章会失效，要重看。
   - 复刻已有片子时，先跑 `python scripts/ref_frames.py 参考.mp4 ref`，再用 `REF=ref` 出左右对照图逐段对齐。

10. **预览和质量检查**（在工程根跑）：
    ```
    python <skill>/scripts/render.py preview [--bgm 音乐文件]
    ```
    用户给了音乐，预览就带上（大节点怎么对音乐见 `references/checks-and-output.md` 的 BGM 一节）。出 1080p30 预览并自动跑 `motion_audit.py`（慢推、纯滚动、定格）和 `readability_audit.py`（满屏小字读不清）。阻止级发现要改；确属有意（如原片也这样的一瞥）才按 `references/checks-and-output.md` 用 `--allow 段:区间` 豁免并写明理由。按原速看一遍开场、一次章节转场和一段流程。
    **然后停下**：把 `out/预览.mp4` 发给用户，说清每段画面、素材出处、检查结果和只看了抽帧的地方，等用户确认。用户提了修改就改完重出预览、再等确认。

11. **正式出片**（用户确认预览之后）：
    ```
    python <skill>/scripts/render.py final --approved "用户确认的原话" [--bgm 音乐文件]
    ```
    整片 final 不带 `--approved` 会被拒；预览比工程代码旧（确认后又改过）也会被拒，要重出预览再请用户确认。只试一段（`--comp`/`--seconds`/`--frames`）不需要。
    4K60（3840×2160，60fps），在副本里把时间换算到 60fps、分块渲染再拼接，混音只做一次，最后核对规格并再跑两项检查。中途断了，用同样的命令再跑一次就接着渲。195 秒的片子约 2 小时，放后台跑。BGM 只在用户给了音乐时加（`bgm.py`：音乐压在人声下、说话时闪避，人声不动）。

12. **交付时说清楚**：
    - 成片、预览和工程路径。改字、改时间：改对应的 `Sxx.tsx`，重新过关卡、重渲。
    - 按段讲每段借了哪个组件的什么动作、改了什么（照 `分镜.json`）。
    - 哪些素材是网图和截图（附出处，出处只在交片说明和 素材来源.md 里，画面上不标），哪些是代码画的界面，哪些段只看了抽帧；质量检查的结果和豁免理由；峰值等没过的项及原因。

## 真人出镜
用户交来了出镜画面（比如 `koubo-roughcut` 的成片），就要用上，不能因为原风格不出真人而略过；只给了配音，就不出真人，也不用问。

目标：让观众在最需要"有个人在跟我说话"的那几句看见他，其余时间把画面完整留给内容。
- **放在哪**：开头立住人、全片转折、核心结论、对观众说的贴心话或重话，这类有分量的句子。只有几个字的短句、画面已经很满的演示和操作段不放。写进简报的逐句动作表和 `分镜.json`，选组件、排版时就给他留位置，不等画面做完再找空贴上去。
- **什么样**：圆窗，细白边，和方卡片、黑胶囊区分开；紫色留给重点字。要大到看得清表情，话越重越大，最大也不满屏；框永远水平。每次出现的位置和大小跟着画面变，不总在同一角。
- **跟着说话走，不跟着画面走**：开口前人已经到位，整句说完才退场；进退时刻按配音里真正开口和收声的地方定，不按画面动作的空档定。
- **不要匆忙**：一次出镜要够观众看清他、听完一层意思，不到三秒没有意义。一句太短，就和前后句连成一次；连不起来就不出镜。两次离得近也连成一次，中间换位置，不退场再进场。
- **次数**：全片出镜的次数不得高于四次。
- **第一眼仍归主视觉**：开头先让冲击画面占满，人出不出现看情况。
- **取景**：头发和下巴都在圆里。人离镜头太近、画宽不够时，两侧背景用原画面往外补，不硬裁。他说话时头会动，出现的整段都要抽帧看，不只看一帧。
- **口型**：画面取自粗剪成片，起播点按整片时间算，和配音对齐；画面静音，声音只用配音轨。
- **进出**：有来有去，不在切点凭空出现或消失；跨段出镜时前后两段的位置和大小接上；不压字幕、台标和要读的字，背景里有别人的脸时先虚化。

## 音效
目标：声音像画面里那个东西本身，长度跟动作一样长，对准碰到、落地、切换的那一帧；一个时刻只留一个主角，其他声音让位或不响，人声永远最清楚；有 BGM 时大节点跟音乐。模板 `public/sfx/` 带 FredTalk 原版 11 个，不够就去免费音效库（Mixkit、Pixabay 音效、freesound CC0）按画面找，下到本期 `public/sfx/` 并登记出处。`Sfx` 支持 `len`（按动作截长）、`from`（取尾段让顶点落在命中帧）。开关是 `src/scenes/lib.tsx` 的 `SFX_ON`。详见 `references/sound-effects.md`。

## 品牌
- 台标用 `python scripts/brand.py scripts/assets/YouSheBiaoTiHei.ttf public/brand 新名字` 重出。
- CTA、回顾段里的名字也一起换。

## 自建组件
参考库里组件的做法自己做的组件，登记后和 FredTalk 的组件一起被 `find.py` 检索、按类翻看，用 `borrow.py` 搬进工程。
1. 在一个工程（或单独的实验工程）里写好组件，底层只用 `src/kit`（import `./kit/theme`、`./kit/ui`），做成传参调用（素材、文字、时刻、焦点等都是参数）。
2. 出一段演示视频，逐帧看过、满意。
3. 登记：`python scripts/mine.py add 组件.tsx --label M00x --title … --action … --use … --scene-type … --concept … --tags … --objects … --seconds … --video 演示.mp4 --usage "怎么调用"`。它把源码放进 `library/mine/src/<编号>/`（kit 的 import 自动改写）、从演示视频抽 4 帧出预览条、并进 `INDEX.json` 和 `INDEX.md`。`--action`、`--tags` 写画面里看得见的对象和动作，检索靠它们。
4. `python scripts/find.py --query …` 确认能搜到。改了组件再 `add … --force` 重登记。
`pack_library.py` 重打包组件库时会保留 `library/mine/` 并重新并入索引。

## 更新组件库
`library/` 已经带了全部源码，通常不用再下。FredTalk 出了新组件、要更新时：
1. `git clone https://github.com/njrhts2kvv-star/FredTalk.git FredTalk_src`。
2. `python scripts/member_dl.py FredTalk_src`：下载前先征得用户同意。脚本不带任何令牌，跳转只跟 `*.fred-fu.com`，逐个核大小和 sha256。仍在抢先期的包服务器会拒绝（计为 fail）：那要用户自己开会员，不要绕过，也不要替用户登录。
3. `cd FredTalk_src && python scripts/assets.py materialize --members`，源码装到 `.artifacts/member-components/`。
4. `python scripts/pack_library.py FredTalk_src .`（在 skill 目录跑）重新打包源码、检索数据和预览条，重出索引。

## 文件

| 位置 | 内容 |
|---|---|
| `template/` | Remotion 工程模板：FredTalk 套件 `src/kit`、骨架 `src/lib/shell.tsx` 和 `tools/build_timing.py`（支持 `--fps`）、共用件 `src/scenes/lib.tsx`、字体、音效、台标；`tools/cmp.mjs`、`pair.py` 逐段抽帧和对照图 |
| `library/` | FredTalk 全部组件源码（`members/`、`public/`）、预览条 `previews/`、索引 `INDEX.json`、`INDEX.md` |
| `references/` | 风格、设计固定值、编排、分镜格式、选组件、关卡、画面手艺、质量检查与输出；`library/` 下是各批组件的说明 |
| `scripts/find.py` | 检索组件（官方同一套排序）；`--label` 看单个组件详情；`--browse --sheet` 按类翻看预览条 |
| `scripts/borrow.py` | 把组件原代码连同依赖搬进工程 `src/borrowed/`，在原代码上改 |
| `scripts/mine.py` | 登记自建组件（源码、预览条、并入索引）；`list` 看已登记的，`sync` 重新并入 |
| `scripts/plan.py` | 生成 `分镜.json`、列每段候选 |
| `scripts/media.py` | 素材搜集：判断路线；按需求自动检索 Pexels/Unsplash/Pixabay/Mixkit/Openverse/Wikimedia、打分出联系表、挑选下载、登记出处；网页截图（shot）；AI 生图；按整期风格表统一调色、出整期并排图；检查；Pinterest 只读自己的板当参考 |
| `scripts/gate.py` | 组件关卡（plan / build 两阶段，盖章） |
| `scripts/motion_audit.py`、`readability_audit.py` | 动态检查、可读性检查（Windows OCR） |
| `scripts/render.py`、`bgm.py` | 预览 1080p30 / 正式 4K60；可选 BGM |
| `scripts/make_caps.py`、`new_episode.py` | 逐字对时；建工程 |
| `scripts/ref_frames.py`、`brand.py`、`sheet.py`、`motion_energy.py` | 参考帧；台标；联系表；运动量对比 |
| `scripts/pack_library.py`、`member_dl.py` | 重新打包组件库；下载会员包 |
| `legacy/` | 旧版 HTML/GSAP 引擎，只留在开发仓库，不装 |

开发仓库在 `D:\claude项目\口播\复刻_FredTalk\skill\`。用这套方法复刻 FredTalk 原片的完整工程在 `D:\claude项目\口播\复刻_FredTalk\ep_fredtalk\`（不随 skill 分发）。
