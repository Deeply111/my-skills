# my-skills

个人常用 AI Agent Skills 收藏与备份仓库，采用标准 `skills/<skill-name>/SKILL.md` 目录结构，兼容 Antigravity、Claude Code、Codex 等支持 `SKILL.md` 的工具。

## 已收录 Skills

| Skill | 简介 | 来源 |
| --- | --- | --- |
| [`hand-drawn-cover`](skills/hand-drawn-cover/SKILL.md) | 口播视频封面：默认日系暗调木质（人在深色木屋里、侧光、粗宋体竖排标题），也可做手绘风：暖米纸底 + 排线马克笔大标题 + 白边虚线真人抠图 + 手绘流程图/截图，支持 3:4、4:3、16:9 三尺寸。 | [jeszhou/hand-drawn-cover](https://github.com/jeszhou/hand-drawn-cover) |
| [`auto-motion-edit`](skills/auto-motion-edit/SKILL.md) | 全自动动效口播剪辑（横屏）：输入配音和逐字稿，逐字对时、分段、按画面检索组件库、改写场景、两道看帧关卡、动态和可读性检查，1080p30 预览，确认后出 4K60。 | 本地；套件、骨架和组件库来自 [FredTalk](https://github.com/njrhts2kvv-star/FredTalk)（MIT） |
| [`paper-popup`](skills/paper-popup/SKILL.md) | 纸面立体书：米白纸面上的 2D + 2.5D 横屏口播动画（HyperFrames + CSS 3D），概念做成从纸上翻起的纸片，镜头在俯视平面和立体场景间切换；先写逐句动作表再写代码；主持人只用照片/圆贴纸、不抠像。 | 本地 `template/paper` |
| [`depth-explainer`](skills/depth-explainer/SKILL.md) | 有层次感的插画口播动效（横屏）：真人大框开场，镜头甩进 AI 插画搭成的三层纵深世界（远景 0.4 / 中景 / 前景 1.5 视差、接触阴影、景深），一个贯穿的"你"在演比喻；先写素材地图、逐句动作表、冷读测试；纸卡逐字点亮字幕；video-explainer（HyperFrames + GSAP）渲染并自带质检。 | 本地（合并 illus-ae + video-explainer + paper-popup 方法） |
| [`illus-ae`](skills/illus-ae/SKILL.md) | 插画素材 + AE 代码动画的口播包装：AI 按统一水粉丝网画风画白底素材拼图、脚本抠图，After Effects 脚本（aftereffects-plus MCP）逐帧写关键帧，跟口播逐字对齐，aerender 出横屏或竖屏成片。 | 本地 |
| [`ai-topics`](skills/ai-topics/SKILL.md) | AI 口播选题：从 X、YouTube、Reddit、HN、GitHub、官方博客抓海外 AI 热点，用抖音和小红书查国内讲过没有，按用法玩法、项目、AI 人文哲学、重磅新闻四个方向挑题，写成带角度、钩子和出处的选题单，可推送微信。需 TikHub 密钥。 | 本地 |
| [`douyin-publish`](skills/douyin-publish/SKILL.md) | 把视频和封面发到抖音：从口播稿拟标题、简介、话题和视频章节，用专用 Chrome 在创作者中心自动上传填表（横竖封面、声明、可见范围、定时），截图停在"发布"前，用户同意才提交，再去作品列表查实。网页自动化，非官方接口；需 Python + Playwright、Chrome、ffprobe。 | 本地 |
| [`concept-short`](skills/concept-short/SKILL.md) | 把成长类文案做成 2D + Three.js 3D 动画短片（横屏 1920×1080 为主、竖屏为辅，含画面卡 → 样张 → 前 20 秒 → 成片完整工作流与素材库）。 | 本地 `skill-v4` |
| [`koubo-script`](skills/koubo-script/SKILL.md) | 写口播稿：先读选题和原始材料，采访用户，再写成沉静、好念、说得准、有用的稿子，自查加冷读后交稿，并从用户的改动里学。初稿阶段。 | 本地 |
| [`koubo-roughcut`](skills/koubo-roughcut/SKILL.md) | 口播原片粗剪（全程本机）：查人声、逐字识别、剪口误重说和长停顿、肤色对齐基准不过曝、轻磨皮、人声先听后定、自动查漏句和同步，成片可接 `auto-motion-edit`。需 ffmpeg、NVIDIA 显卡和 `voice-polish`。 | 本地 |
| [`voice-polish`](skills/voice-polish/SKILL.md) | 口播人声一键后期：高通、降噪、EQ、压缩、去齿音、响度标准化到 -14 LUFS；视频画面原样复制，只换声音。只需 ffmpeg 和 Python。 | 本地 |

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
