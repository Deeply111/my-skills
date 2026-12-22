# my-skills

个人常用 AI Agent Skills 收藏与备份仓库，采用标准 `skills/<skill-name>/SKILL.md` 目录结构，兼容 Antigravity、Claude Code、Codex 等支持 `SKILL.md` 的工具。

## 已收录 Skills

| Skill | 简介 | 来源 |
| --- | --- | --- |
| [`motion-explainer`](skills/motion-explainer/SKILL.md) | 用代码（`skia-canvas` + Python 合成配乐）制作 30–60 秒动效短片，默认竖版 9:16、支持横版 16:9，有/无口播皆可。 | [jeszhou/motion-explainer](https://github.com/jeszhou/motion-explainer) |
| [`hand-drawn-cover`](skills/hand-drawn-cover/SKILL.md) | 口播视频封面：默认日系暗调木质（人在深色木屋里、侧光、粗宋体竖排标题），也可做手绘风：暖米纸底 + 排线马克笔大标题 + 白边虚线真人抠图 + 手绘流程图/截图，支持 3:4、4:3、16:9 三尺寸。 | [jeszhou/hand-drawn-cover](https://github.com/jeszhou/hand-drawn-cover) |
| [`auto-motion-edit`](skills/auto-motion-edit/SKILL.md) | 全自动动效口播剪辑（横屏）：输入配音和逐字稿，逐字对时、分段、按画面检索组件库、改写场景、两道看帧关卡、动态和可读性检查，1080p30 预览，确认后出 4K60。 | 本地；套件、骨架和组件库来自 [FredTalk](https://github.com/njrhts2kvv-star/FredTalk)（MIT） |
| [`paper-popup`](skills/paper-popup/SKILL.md) | 纸面立体书：米白纸面上的 2D + 2.5D 横屏口播动画（HyperFrames + CSS 3D），概念做成从纸上翻起的纸片，镜头在俯视平面和立体场景间切换；先写逐句动作表再写代码；主持人只用照片/圆贴纸、不抠像。 | 本地 `template/paper` |
| [`depth-explainer`](skills/depth-explainer/SKILL.md) | 有层次感的插画口播动效（横屏）：真人大框开场，镜头甩进 AI 插画搭成的三层纵深世界（远景 0.4 / 中景 / 前景 1.5 视差、接触阴影、景深），一个贯穿的"你"在演比喻；先写素材地图、逐句动作表、冷读测试；纸卡逐字点亮字幕；video-explainer（HyperFrames + GSAP）渲染并自带质检。 | 本地（合并 illus-ae + video-explainer + paper-popup 方法） |
| [`illus-ae`](skills/illus-ae/SKILL.md) | 插画素材 + AE 代码动画的口播包装：AI 按统一水粉丝网画风画白底素材拼图、脚本抠图，After Effects 脚本（aftereffects-plus MCP）逐帧写关键帧，跟口播逐字对齐，aerender 出横屏或竖屏成片。 | 本地 |
| [`ai-topics`](skills/ai-topics/SKILL.md) | AI 口播选题：从 X、YouTube、Reddit、HN、GitHub、官方博客抓海外 AI 热点，用抖音和小红书查国内讲过没有，挑出能照着做的题，写成带角度、钩子和出处的选题单，可推送微信。需 TikHub 密钥。 | 本地 |
| [`concept-short`](skills/concept-short/SKILL.md) | 把成长类文案做成 2D + Three.js 3D 动画短片（横屏 1920×1080 为主、竖屏为辅，含画面卡 → 样张 → 前 20 秒 → 成片完整工作流与素材库）。 | 本地 `skill-v4` |
| [`openfilm`](skills/openfilm/SKILL.md) | OpenFilm 入口：把视频做成网页（film.html），用 Studio 编辑和渲染 MP4；运行 `npx -y openfilm@latest` 获取完整说明。 | [openfilm/openfilm](https://github.com/openfilm/openfilm) |
| [`beat-cut`](skills/beat-cut/SKILL.md) | OpenFilm 踩点/卡点剪辑：测音乐节拍、规划镜头，在节拍上切换、推镜和抖动。 | [WEBGRS/openfilm-beat-cut](https://github.com/WEBGRS/openfilm-beat-cut) |
| [`replicate`](skills/replicate/SKILL.md) | OpenFilm 复刻视频：照参考视频逐镜头做同款，只换指定内容。 | [openfilm/skill-replicate](https://github.com/openfilm/skill-replicate) |
| [`explainer-shorts`](skills/explainer-shorts/SKILL.md) | OpenFilm 科普讲解短片规范示例（1–3 分钟横屏）。 | [WEBGRS/openfilm-skill-template](https://github.com/WEBGRS/openfilm-skill-template) |
| [`my-video-spec`](skills/my-video-spec/SKILL.md) | OpenFilm 视频规范空白模板（待填写）。 | [WEBGRS/openfilm-skill-template](https://github.com/WEBGRS/openfilm-skill-template) |
| [`my-series`](skills/my-series/SKILL.md) | OpenFilm 系列片模板，含片头、片尾、字幕（待填写）。 | [WEBGRS/openfilm-skill-template](https://github.com/WEBGRS/openfilm-skill-template) |

## 快速安装 / 同步到本机

### Windows (PowerShell)
```powershell
git clone https://github.com/Deeply111/my-skills.git
cd my-skills
.\install.ps1
```
默认会将 `skills/` 下的全部 skill 同步到 `~\.gemini\config\skills\`；也可以指定目标目录：
```powershell
.\install.ps1 -Target "$HOME\.claude\skills"
```

### macOS / Linux
```bash
git clone https://github.com/Deeply111/my-skills.git
cp -R my-skills/skills/* ~/.gemini/config/skills/
```

## 后续新增 Skill
把新 skill 文件夹放进 `skills/<skill-name>/`（包含 `SKILL.md`），然后提交推送即可：
```bash
git add .
git commit -m "feat: add <skill-name>"
git push
```
