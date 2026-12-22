# 分镜.json：每段的选组件记录和验收

每期工程根目录一份 `分镜.json`，是选组件、关卡、验收的唯一记录。`python scripts/plan.py init <工程>` 按 `episode.json` 的分段生成骨架，口播原文自动填好。

```json
{
  "libraryRevision": "library/INDEX.json 的 sha256，plan.py 自动写",
  "look": {"tone": "整期调子", "grade": "fredtalk", "photo": "网图要什么样", "ai": "AI 图统一画风", "ui": "代码画界面用的模板"},
  "segments": [
    {
      "id": "S03",
      "narration": "本段口播原文（自动）",
      "query": "画面里看得见的对象和动作，例如：两张卡左右分开，左边旧流程变灰，右边新流程点亮",
      "role": "开场 | 讲解 | 数据 | 对比 | 流程 | 章节 | 收尾 | 其他",
      "candidates": [
        {"label": "T05b", "decision": "selected", "reason": "以前/现在左右对照，正好是本句的对比关系"},
        {"label": "L81-T05", "decision": "rejected", "reason": "单主体展开，没有两侧对照"},
        {"label": "T06b", "decision": "rejected", "reason": "是划掉常识，不是并排对比"}
      ],
      "refs": [
        {
          "label": "T05b",
          "reason": "本句为什么要这个动作",
          "preserve": "保留的动作或对象关系（左右两卡、旧侧压暗退后保留对照）",
          "change": "改了什么（场景代码重写，去掉组件自带开场，按 cue 对齐口播，末态交给下一段）",
          "useScope": "用在本段哪一截（全段 / 第 2–3 句）",
          "inspected": {"preview": "previews/T05b.jpg", "observations": "看到的对象和动作，写具体"},
          "source": {"file": "members/fred-native-16-20261012/fred-native-16-20261012/src/components/T05b-BeforeNow.tsx", "symbol": "BeforeNow"},
          "implementation": {"symbol": "Split"},
          "echo": ""
        }
      ],
      "text": ["上屏的字和数字"],
      "media": ["已有素材写字符串；要取的写需求对象 {slot, route, routeWhy, kind, use, line, meaning, queries|prompt|draw|ask|url+shot, pick}，route 是 web/code/ai/user/shot，见 references/media.md"],
      "handoff": "末态交给下一段什么（哪个对象留下、怎么让位）",
      "accept": {
        "plan":  {"semanticFit": "", "corePreserved": "", "visualQuality": "", "sig": ""},
        "build": {"semanticFit": "", "corePreserved": "", "visualQuality": "", "frames": [], "sig": ""}
      },
      "original": null
    }
  ]
}
```

## 字段规矩


- 约定：`cue('Sxx', n)` 的 n 从 0 数（本段第一句是 0）；`refs[0]` 是本段**主动作**，关卡的"相邻两段主动作不重复"只比 `refs[0]`；`inspected.preview` 写相对 `library/` 的路径（`previews/T14d.jpg`），源码路径同理（`members/...`）。
- 关卡认的“前 3 个”是 `find.py --query <query>` 不加 `--use`/`--scene-type` 时的前 3；用 `--use` 换方向查到的选中项照样记进 `candidates`，但不顶替前 3。query 写成短的“对象 + 动作”（像组件标题那样），整段长句检索会跑偏。
- 一段借几个动作时：`query` 写主动作的对象和动作；其他动作另写 query 查到后，也作为 `selected` 记进 `candidates`（前 3 个照样都要有决定和理由）。

- `query` 写**画面里看得见的对象和动作**，不是照抄口播。和口播原文一样会被关卡拦下。
- `candidates`：`python scripts/plan.py candidates <工程> S03` 按 `query` 列出当前排在前面的候选（带预览缩略图路径）。**前 3 个必须都记下来**，每个写 `selected` 或 `rejected` 和具体理由（不少于 8 个字，不写"不合适"这种空话）。`query` 改了，候选跟着变，要重记。
- `refs`：真正借了动作的组件，一段可以借几个。每个都要先看预览缩略图（没有缩略图就读源码），把看到的写进 `observations`。
  - `source`、`implementation` 到了写代码以后再填：`source.file` 是库里源码路径（相对 `library/`），`symbol` 是源码里那个组件或函数名；`implementation.symbol` 是实现这个动作的函数名：定义在本段 `src/scenes/S03.tsx`，或定义在本段 import 的本工程共享件（`src/components/`、`src/scenes/` 下的文件，不含 kit、lib）里，并在本段被调用。几段共用一个动作时放共享件，不用为过关卡再包一层。
  - `echo`：同一个组件在相邻两段当主动作、或全片用超过 3 次时，要在这里写为什么是有意呼应，否则关卡拦。
- `original`：库里确实没有任何能借的动作时才用，写 `{"quote": "用户允许原创的原话", "gap": "缺什么表达能力"}`。没有用户原话不能用；纯大字页、通用模板不能借这个口子。
- `accept`：自己真的看过之后才填。
  - `plan` 阶段看的是候选预览和分镜：`semanticFit` 写本句和组件动作具体怎么对上；`corePreserved` 写保留了哪些构图、对象关系或动作，二创边界在哪；`visualQuality` 写字阶、底色、材质、容量打算怎么处理。
  - `build` 阶段看的是本段渲出来的帧：三项按实际画面重写，`frames` 列出看过的帧图路径（相对工程根）。
  - 三项都填好后运行 `python scripts/gate.py <工程> --stage plan --stamp S03`（或 `--stage build`），它把当前这段内容的指纹写进 `sig`。之后这段再改，指纹对不上，关卡就要求重看。**不许没看就盖章。**
  - 哪些改动会让章失效：`plan` 章——改 `query`、`candidates`、`refs`（`source`、`implementation` 除外）、`text`、`media`、`handoff`；`build` 章——改本段 `.tsx`、它 import 的本工程共享件（递归）、`frames` 里的任何一张图，或 `accept.build` 的三项。改了共享件，用到它的每一段都要重渲重看。
  - 用 `plan.py set` 写 `accept` 时，`sig` 会被忽略、原来的章保留在文件里；内容变了关卡自然判它过期，所以写完要重新 `--stamp`。

## 关卡

```
python scripts/gate.py <工程> --stage plan     # 写代码前
python scripts/gate.py <工程> --stage build    # 出整片前
```

- `plan` 查：每段有 `query` 且不等于口播；前 3 个候选都有决定和理由；至少一个 `refs`，组件在用、没被替换；`refs` 的理由、保留、改动、范围、观察都写了；整期分配（相邻两段主动作不重复、同一组件不超过 3 次，除非写了 `echo`）；`accept.plan` 已盖章且没过期。
- `build` 再查：`src/scenes/Sxx.tsx` 存在并已登记；文件第一行注释写了借用的组件编号；`source.file` 在库里、`symbol` 在源码里；`implementation.symbol` 在本段文件或它 import 的共享件里定义、在本段被调用；时刻用 `cue()`；没用全片帧号（`globalStartFrame`）或 `<Sequence from={0}>`；没有直接 import 库里的文件；`frames` 存在且比段文件和它用到的共享件都新；`accept.build` 已盖章且没过期；`npx tsc --noEmit` 通过。
- 几个组并行做同一期时：各组只用 `python scripts/plan.py set <工程> Sxx 字段.json` 写自己的段（带文件锁，按字段合并），不要整份重写 `分镜.json`；`gate.py --stamp` 也带锁。各组自查用 `gate.py <工程> --stage plan --only S05 S06 …`，整期分配（相邻重复、同组件次数）由主会话不带 `--only` 跑。
- 退出码 0 且打印 PASS 才能往下走。关卡只证明"按流程选了组件、看过了"，**不证明画面好**，画面好不好靠自己逐张看帧和质量检查。
