# miniprogram-dev-pipeline（微信小程序开发全流程）

> **从想法到上线：8 个环节，7 个可脚本化，唯一必须人工的是「提交审核」**

一套经过完整跑通的微信小程序开发流程手册，围绕**官方自动化工具链**（IDE CLI、miniprogram-ci、miniprogram-automator）组织。
核心结论：全链路 8 个环节里 **7 个可脚本化**，唯一必须人工的是「提交审核」；自动化的唯一闸门是开发者工具「**服务端口**」开关——人点一次，之后全自动。

---

## 全链路八环节与分工

| 环节 | 谁做 | 手段 |
|---|---|---|
| ① 写代码 | AI 全自动 | 直接改文件 |
| ② 编译 / 预览 | 脚本 | `cli preview` |
| ③ 交互测试 | 脚本 | `miniprogram-automator` |
| ④ 云函数部署 | 脚本 | `cli cloud functions deploy`（**免密钥**） |
| ⑤ 建数据库集合 | 自动 | 云函数 `ensureCollection()` |
| ⑥ 上传代码 | 脚本 | `cli upload`（**免密钥**） |
| ⑦ **提交审核** | **人工** | 公众平台，无开放 API |
| ⑧ 真机测试 | 脚本出码 + 人工扫码 | `cli preview` |

## 关键技巧

- **E2E 三铁律**：用 `connect` 不用 `launch`（后者会与已开窗口冲突）；`setData` 重渲染后元素句柄失效，操作前重新取；等云函数一律轮询、不赌固定时长
- **免密钥路线**：借 IDE 登录态部署与上传，省掉"去公众平台下载密钥"一步
- **云函数自动建集合**：`ensureCollection()` 消灭"去控制台手工建集合"
- **前端降级兜底**：云函数未部署时流程不断，审核人员一测就报错是常见驳回原因
- **Windows 中文路径**：中文全部进 `config.json`，脚本纯 ASCII（`%~dp0`），一次性绕开所有编码问题

## 合规与提审

- 先查合规再定内容（算命占卜 / 医疗 / 荐股等属未允许内容，必然驳回）
- 类目必须与实际内容一致；无对口类目时个人主体的通用解是「工具 > 娱乐」
- 首次提审前必须补齐服务类目 / 介绍 / 头像

## 设计稿交付验收 + 按稿改码 SOP

- **五查**：文件头魔数 / 尺寸 / 方向 / 字节回归 / ZIP 一致性——不采信口头「已交付」
- 自证图必须保持原比例（横幅元素给横幅裁剪）
- 按稿改码：只动样式，类名不重命名、文案零改动、结构改动配可计数自检

---

## 安装

| Agent | 装法 |
|---|---|
| **通用（推荐）** | 复制 `SKILL.md` 到 `.agents/skills/miniprogram-dev-pipeline/` |
| **Claude Code** | `~/.claude/skills/miniprogram-dev-pipeline/` |
| **Codex / Gemini CLI / OpenCode** | `.agents/skills/miniprogram-dev-pipeline/` |
| **WorkBuddy** | 复制到 `~/.workbuddy/skills/miniprogram-dev-pipeline/` |
| **Cursor** | 正文粘进 `.cursor/rules/miniprogram-dev-pipeline.mdc` |
| **Windsurf** | 正文追加进 `.windsurfrules` |
| **GitHub Copilot** | 正文追加进 `.github/copilot-instructions.md` |
| **其他 agent** | 把 `SKILL.md` 正文粘进系统提示 |

---

## 目录结构

```
miniprogram-dev-pipeline/
├── SKILL.md      ← 技能本体（唯一必需文件）
├── README.md     ← 本文件
├── AGENTS.md     ← 给不读技能目录的 agent 兜底
└── LICENSE       ← MIT
```

**依赖**：微信开发者工具（Windows）；Node 18+；官方 CLI 与 miniprogram-automator。部分环节需已注册的小程序账号。

---

## 使用示例

> 「帮我做一个微信小程序，从零到上线」
> 「小程序开发到提审的全流程是什么」
> 「小程序自动化测试怎么搭」

---

## 脱敏声明

本 skill 已脱敏：**不含**任何具体单位 / 项目 / 个人的真实业务数据、内部路径或未公开实证。文中示例均为占位形式。

## License

MIT
