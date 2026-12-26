# 微游工坊 · WXGameKit

**微信小游戏从想法到上线的全流程技能套件**：开发、合规备案、发布检查、视觉素材与玩法内核。

给 AI 助手装上这套技能，它就知道微信小游戏**先判什么、按什么顺序做、哪一步会卡、怎么留证据**——而不是每次都从头猜。

- 套件名：`wxgamekit`　版本：`1.1.0`　技能数：32
- 适用对象：独立开发者、一人工作室、用 AI 做小游戏的外行
- 平台重心：微信小游戏（商城上架、备案、IAA/IAP），兼容小程序页面与 H5 版本

## 为什么需要它

小游戏做不完，通常不是因为不会写代码，而是因为：**合规判晚了、包体管晚了、真机测得晚**。

这套技能把这三件事做成硬门禁：

| 原则 | 落地方式 |
| --- | --- |
| 合规先判 | `minigame-launch-compliance` 在写第一行美术资源前出初判表 |
| 预算先立 | 主包/整包、首屏耗时从第一天就记账，不是上线前夜删图 |
| 真机为准 | 所有性能结论必须带机型与数字，模拟器结论不算 |

## 安装

技能就是「一个目录 + 一份 SKILL.md」。把 `skills/` 下的目录整份复制到你的助手技能目录即可。

**豆包 / Doubao Office**

```powershell
Copy-Item .\skills\* "<Doubao>\agent_mode\workspace\.user_skills\" -Recurse -Force
```

**WorkBuddy**

```powershell
Copy-Item .\skills\* "$env:USERPROFILE\.workbuddy\skills\" -Recurse -Force
```

**Claude Code / 其他支持 Agent Skills 的宿主**

```bash
cp -r skills/* ~/.claude/skills/
```

装完直接说需求就会命中，例如「用 GAME SKILLS 规划霓虹解谜下一步」「备案被驳回了怎么办」「掉帧了先查哪」。

## 24 个技能

### 流程与总控
| 技能 | 作用 |
| --- | --- |
| `game-skills-hub` | 总入口与路由表：一句需求判该走哪个技能 |
| `minigame-production-pipeline` | G0~G6 阶段与门禁、每阶段交付物 |
| `minigame-zero-to-launch` | 端到端总控：里程碑、卡点、排期 |
| `ai-minigame-for-newbie` | 零基础最短路径与提问模板 |

### 开发与发布
| 技能 | 作用 |
| --- | --- |
| `minigame-from-zero` | 空目录搭出能在工具和真机跑的工程 |
| `minigame-build-and-release` | 包体计算、分包、上传体验版、版本记录 |
| `wxdevtools-cli` | 开发者工具命令行：登录、预览、上传、排错 |
| `miniprogram-dev-pipeline` | 小程序端到端流水线 + automator 自动化（MIT） |

### 合规与备案
| 技能 | 作用 |
| --- | --- |
| `minigame-launch-compliance` | 主体、类目、IAA/IAP、版号初判 |
| `minigame-filing-kit` | 备案材料清单、提交路径、6 条驳回自查 |
| `minigame-filing-and-ops-assets` | 备案文案 + 图标/截图/简介/更新说明 |
| `minigame-privacy-audit` | 代码收集行为 vs 隐私指引逐条比对 |

### 质量与排查
| 技能 | 作用 |
| --- | --- |
| `game-release-checklist` | 发版门禁单：能发 / 修完再发 / 别发 |
| `minigame-debug-assistant` | 报错、白屏、真机异常的取证与定位 |
| `perf-desync-triage` | 掉帧 / 黑屏 / 联机不同步，先查哪一步 |

### 视觉与素材
| 技能 | 作用 |
| --- | --- |
| `minigame-visual-replica` | 照参考图一比一还原：量测→资源→实现→验收 |
| `psd-to-engine-ui` | PSD/Figma 落引擎：切图、图集、Canvas/Cocos/Unity |
| `screen-recap-vertical-promo` | 录屏剪 9:16 宣传片：节奏、字幕、封面 |

### 玩法内核
| 技能 | 作用 |
| --- | --- |
| `psych-minigame-generator` | 心理/情绪小测：量表、计分、结果页、免责 |
| `edu-game-design` | 学习目标→玩法映射、复习曲线、前后测 |
| `english-homework-gamifier` | 词表→分关→五题型→错词本 |
| `collection-habit-game-core` | 签到/连击/掉落/保底/成长曲线可运行代码 |
| `multiplayer-netcode-design` | 异步/状态同步/帧同步选型与弱网降级 |
| `cloudbase-to-lighthouse` | 云开发→轻量服务器：导数据、code2session+JWT、灰度回滚 |

### 工程体检与引擎（1.1.0 新增，原创重写）

| 技能 | 作用 |
| --- | --- |
| `minigame-project-audit` | 小游戏工程体检：配置/包体/渲染风险/异常兜底/审核残留，附零依赖扫描脚本 `check_minigame.mjs` |
| `web-game-engine-core` | 手写 2D 引擎内核：固定步长循环、输入、对象池、AABB 碰撞、场景栈 |
| `game-hud-design` | HUD 信息分级、可读性五条、安全区与提示节奏 |
| `pixel-art-spec` | 像素美术规格：基准分辨率与 PPU、整数缩放、调色板、帧动画、图集 |
| `unity-ecs-guide` | Unity DOTS/ECS：该不该上、划分粒度、Baker、Burst 边界、性能验证 |
| `godot-gdscript-guide` | Godot 4：节点组织、信号解耦、状态机、资源、GDScript 性能坑 |
| `threejs-gameplay-guide` | Three.js 玩法：固定步长、射线拾取、实例化、关卡 JSON、移动端预算 |
| `threejs-3d-ui-guide` | 3D 场景内 UI：DOM 叠层 vs CSS2D vs Sprite、坐标投影、遮挡、事件互斥 |

## 一个真实用法

```
你：我有个点灯解谜的想法，想发微信小游戏，个人主体
AI：game-skills-hub → minigame-launch-compliance 出初判（个人主体可选类目 / IAA 路径）
    → minigame-from-zero 出可玩 v0.1
    → minigame-production-pipeline 排阶段
    → minigame-build-and-release 上传体验版
    → minigame-filing-kit 备材料 → minigame-privacy-audit 对隐私
    → game-release-checklist 过门禁 → 提审
```

每一步都有明确的产出文件与过门条件，卡在哪一步一眼能看到。

## 设计约定

- **不确定就标「待确认」**：官方规则会变，政策类结论必须写核对日期与来源。
- **不臆造**：没有可靠出处的规则、数值、资质要求，宁可写「需核对」。
- **不写空话**：交付格式是「结论 → 证据/命令 → 待确认项」，不写「建议进一步优化」。

## 许可

本套件自建技能采用 MIT 许可，见 [LICENSE](LICENSE)；第三方技能来源与许可见 [THIRD-PARTY.md](THIRD-PARTY.md)。

微信、微信小游戏、微信开发者工具为腾讯公司的商标或产品名，本套件与腾讯无隶属关系，技能内的政策说明需以官方文档当期内容为准。
