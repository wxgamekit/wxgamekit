---
name: game-skills-hub
description: 游戏与微信小游戏制作的技能总入口与路由表（GAME SKILLS）。当用户说「GAME SKILLS」「小游戏全套技能」「我该用哪个技能」「从想法到上线怎么走」，或提出游戏需求但没说清该走哪条流程时使用：先判主体与目标（能不能上线、发哪个平台、用什么引擎），再指派到具体技能，并说明交付物与门禁。不替代具体技能的执行细节。
---

# GAME SKILLS · 路由总入口

## 一句话定位

用户说一句游戏需求，你负责判断「这活归哪个技能」，并把交付物、顺序、门禁说清楚。**不要在这里写代码，也不要重复子技能的步骤。**

## 第一步：三个必答判断

| 判断 | 影响 | 不知道时怎么办 |
| --- | --- | --- |
| 要不要上线？ | 上线就要过备案/类目/资质，先别做美术量产 | 默认按「要上线」规划，允许先出 Demo |
| 发哪个平台？ | 微信小游戏 / 抖音小游戏 / H5 / 原生，决定工程与合规路径 | 默认微信小游戏 |
| 谁的主体？ | 个人还是企业，决定可选类目与资质门槛 | 默认个人主体 |

判不清主体与类目时，先派 `minigame-launch-compliance` 出初判，再谈其他。**合规不清就做量产，是这套体系里最大的浪费。**

## 第二步：按需求路由

| 用户说法 | 走这个技能 | 主要产出 |
| --- | --- | --- |
| 一句玩法想法，什么都没有 | `ai-minigame-for-newbie` → `minigame-from-zero` | 可玩 v0.1 + 工具链说明 |
| 空目录/新建工程/搭架子 | `minigame-from-zero` | 能在工具和真机跑的工程 |
| 已有工程，要打包上传发版 | `minigame-build-and-release` | 上传成功的体验版 + 版本记录 |
| 从想法一路到提审上线，要有人盯全程 | `minigame-zero-to-launch` | 里程碑表 + 各阶段交付物 |
| 团队怎么分工、每阶段交什么 | `minigame-production-pipeline` | 阶段门禁表 + `docs/` 模板 |
| 九角色分工协作（制作人/合规/策划/美术/客户端/服务端/性能/QA/运营） | `wechat-minigame-dev-team`（已装） | 分工文档 + 可运行代码 |
| 命令行登录/预览/上传/CI | `wxdevtools-cli` | 可复制的 cli 命令与证据 |
| 报错、白屏、真机不对、日志在哪 | `minigame-debug-assistant` | 定位结论 + 修复补丁 |
| 掉帧/黑屏/联机不同步，先查哪 | `perf-desync-triage` | 分诊结论 + 先查项排序 |
| 能不能上架、类目选什么、要不要版号 | `minigame-launch-compliance` | 合规初判表 |
| 备案材料怎么准备、为什么被驳回 | `minigame-filing-kit` | 材料清单 + 提交路径 + 驳回自查 |
| 备案怎么填、商店素材怎么写 | `minigame-filing-and-ops-assets` | 填写文案 + 图标/截图/简介 |
| 隐私协议、用户信息、SDK 合规吗 | `minigame-privacy-audit` | 收集清单 + 整改项 |
| 发版前到底检查什么 | `game-release-checklist` | 发布门禁单（能发/修完再发/别发） |
| 参考图/竞品界面，要做得一模一样 | `minigame-visual-replica` | 还原度验收表 + 切图规范 |
| PSD/Figma 要落地到引擎 | `psd-to-engine-ui` | 图层拆解 + 多引擎实现方案 |
| 录屏剪成竖屏宣传片 | `screen-recap-vertical-promo` | 9:16 成片 + 封面/字幕 |
| 英语作业/单词表变成游戏 | `english-homework-gamifier` | 关卡脚本 + 可玩工程 |
| 教育类小游戏怎么设计才有学习效果 | `edu-game-design` | 学习目标→玩法映射表 |
| 心理测试/情绪类小游戏 | `psych-minigame-generator` | 量表层 + 结果页 + 合规提示 |
| 收集/签到/连击/习惯养成内核 | `collection-habit-game-core` | 数值内核代码 + 配置表 |
| 多人联机怎么选型、怎么同步 | `multiplayer-netcode-design` | 选型结论 + 同步方案 |
| 云开发太贵/要自建后端，迁到轻量服务器 | `cloudbase-to-lighthouse` | 迁移清单 + 服务端与回滚方案 |

### 移植自 WorkBuddy 技能库的深度执行版（9 个）

| 用户说法 | 技能 | 与自建轻量版的关系 |
| --- | --- | --- |
| 工程要适配/性能优化/发布取证 | `wechat-minigame-engineering` | 与 `minigame-build-and-release` 同主题，**深度活优先用这个** |
| 按清单核对、跑项目体检 | `wx-minigame-support`（含 `check_wx_minigame.py`） | 独立能力，无重复 |
| 自动化点击、调试取证、云开发操作 | `wechatide-skill` | 与 `wxdevtools-cli` 同主题，需自动化时用这个 |
| 小程序页面/后台/内嵌页 | `wx-miniprogram-dev` | 独立能力 |
| 端到端流水线、automator 自动化 | `miniprogram-dev-pipeline` | 独立能力 |
| 心理类玩法与题库 | `psych-mini-games` | 与 `psych-minigame-generator` 同主题，要模板库时用这个 |
| 手写内核/H5 版本 | `game-engine` | 独立能力 |
| HUD 与界面规范 | `game-ui-design` | 与 `minigame-visual-replica` 互补（规范 vs 还原） |
| 像素美术与动画规范 | `pixel-art-sprites` | 独立能力 |
| Unity 项目、实体多/性能敏感 | `unity-ecs-patterns` | 独立能力（非微信栈，做原生版时用） |
| Godot 项目 | `godot-gdscript-patterns` | 独立能力（非微信栈） |
| 网页/H5 3D 小游戏 | `threejs-gameplay-systems`、`threejs-game-ui-designer` | 独立能力（WebGL 路线） |
| 快速产浏览器可试玩游戏 | `opengame`（需本地 OpenGame Studio + MCP） | 独立能力 |
| 双人合作开场动画 | `co-op-game-intro-generator`（需 MiniMax Hub） | 独立能力，不产出可玩工程 |

**同名同主题时不要混用**：深度执行选移植版，快速判断与清单选自建轻量版，两套的步骤若冲突以移植版为准并说明差异。

## 第三步：默认执行顺序（要上线时）

合规初判 → 跑起来 → 排阶段 → 上传体验版 → 备案与素材 → 隐私审计 → 发布门禁 → 提审 → 上线后用 `perf-desync-triage` 兜线上问题。

## 硬规矩（所有子技能共同遵守）

1. **合规先判、预算先立、真机为准**：包体大小、首屏耗时、机型矩阵，任何结论都要带数据。
2. **一个项目一个目录**：代码在项目目录，过程文档进项目 `docs/`，不跨项目改文件。
3. **改动可复述**：每次交付写清「改了哪些文件 + 每个文件一句话 + 怎么验证」。
4. **不确定就标「待确认」**：官方规则会变，政策类结论必须写核对日期与来源。
5. **不臆造**：没有可靠出处的规则、数值、资质要求，宁可写「需核对」也不许编。

## 交付格式

先说结论（能不能做、走哪条路、要几天），再列证据与命令，最后列待确认项。不写「建议进一步优化」这类无法验证的话。
