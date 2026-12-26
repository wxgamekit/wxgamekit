---
name: miniprogram-dev-pipeline
description: "从「一个想法」到「小程序成功上线」的完整流程手册，含官方自动化工具链。当用户说「开发微信小程序」「做个小程序」「小程序怎么上线」「小程序开发流程」「小程序云开发」「小程序自动化测试」「小程序提审」时使用。覆盖：合规选题与类目选择、工程骨架、云开发后端、官方 E2E 自动化测试（miniprogram-automator）、云函数部署（免密钥路线）、代码上传、提审分工，以及 Windows 中文路径的六大坑。核心结论：全链路 8 个环节里 7 个可脚本化，唯一必须人工的是「提交审核」。"
license: "MIT"
metadata:
  author: 韩水清
  display_name: 微信小程序开发全流程
  display_name_en: WeChat Mini Program End-to-End Dev Pipeline
  version: 1.0.0
  description_zh: 从「一个想法」到「小程序成功上线」的完整流程手册，含官方自动化工具链。当用户说「开发微信小程序」「做个小程序」「小程序怎么上线」「小程序开发流程」「小程序云开发」「小程序自动化测试」「小程序提审」时使用。覆盖：合规选题与类目选择、工程骨架、云开发后端、官方 E2E 自动化测试（miniprogram-automator）、云函数部署（免密钥路线）、代码上传、提审分工、Windows 中文路径六大坑、设计稿交付验收与按稿改码 SOP。核心结论：全链路 8 个环节里 7 个可脚本化，唯一必须人工的是「提交审核」；自动化的唯一闸门是开发者工具「服务端口」开关。
  description_en: 'A complete pipeline handbook from idea to a live WeChat Mini Program, built around the official automation toolchain. Use when the user wants to develop a mini program, asks how to get one online, needs the development workflow, cloud development, automated testing, or submission for review. Covers compliant topic and category selection, project skeleton, cloud backend, official E2E tests with miniprogram-automator, cloud function deployment without keys, code upload, the review submission split, six Windows non-ASCII path traps, and a design-handoff acceptance SOP. Core finding: seven of the eight pipeline stages can be scripted, and the only manual step is submitting for review.'
  compatibility: 需微信开发者工具（Windows）；Node 18+；官方 CLI 与 miniprogram-automator。部分环节需已注册的小程序账号。
  source: workbuddy-skills
---

# 微信小程序开发全流程

> 核心结论（已实测）：**全链路 8 个环节，7 个可脚本化，唯一必须人工的是「提交审核」。**
> 自动化的唯一闸门是「服务端口」开关——人点一次，之后全自动。

## 触发词

开发微信小程序 / 做个小程序 / 小程序怎么上线 / 小程序开发流程 / 从零做一个小程序 / 小程序云开发 / 小程序骨架 / 小程序自动化测试 / 小程序 E2E / 小程序提审 / 小程序类目 / 改个 AppID 再走一遍

---

## 零、先读这五条原则

1. **先查合规，再定内容。** 算命/占卜、医疗诊断、金融荐股、K12 学科培训等属平台未允许内容，必然驳回。先核查再动手，别做完才发现方向错。
2. **能用本地数据就用本地。** 0 成本、不依赖后端、审核更稳。云开发只承载「需要算 / 需要存」的部分。
3. **云函数自己建集合。** 用 `db.createCollection()` 消灭「去控制台手工建集合」这一步。
4. **前端必须有降级兜底。** 云函数没部署时不能让流程断，否则审核人员一测就报错。
5. **提审无 API。** 其余 7 个环节都能脚本化，别把时间花在试图自动化提审上。

---

## 一、全链路八环节与分工

| 环节 | 谁做 | 手段 |
|---|---|---|
| ① 写代码 | AI 全自动 | 直接改文件 |
| ② 编译 / 预览 | 脚本 | `cli preview` |
| ③ 交互测试 | 脚本 | `miniprogram-automator` |
| ④ 云函数部署 | 脚本 | `cli cloud functions deploy`（**免密钥**） |
| ⑤ 建数据库集合 | 自动 | 云函数 `ensureCollection()` |
| ⑥ 上传代码 | 脚本 | `cli upload`（**免密钥**） |
| ⑦ **提交审核** | **人工** | 公众平台，无开放 API |
| ⑧ 真机测试 | 脚本出码 + 人工扫码 | `cli preview` 出二维码 |

**额外便利**：改完代码**热重载自动生效**（`compileHotReLoad: true` + `whenProjectOpenAutoCompile: true`），不用点「编译」——所以「改代码 → 跑测试」可以完全无人值守。

---

## 二、阶段 0：选题与合规（AI 核查）

### 2.1 合规红线（命中即必然驳回）

| 类型 | 说明 |
|---|---|
| 算命占卜 | 算命、卜卦、星座运势测算、塔罗、星盘、生辰八字、吉凶祸福、转运改命 |
| 医疗健康 | 诊断、处方、在线问诊（个人主体不可） |
| 金融 | 荐股、理财咨询、支付（个人无支付能力） |
| 教育 | K12 学科培训、职业技能培训（需资质） |
| 其他 | 招聘、房产中介、法律咨询、婚恋交友（个人主体受限） |

**合规改写技巧**：运势 → 趣味参考；测算 → 小测试；预测 → 性格小特点。
所有页面挂免责声明：「内容仅为娱乐休闲参考，不具备现实指导意义。」

### 2.2 服务类目怎么选（个人主体）

- **无对口类目时的通用解：`工具 > 娱乐`**（个人可选、无需额外资质、过审门槛最低）
- 备选：`生活服务 > 休闲娱乐`
- ⛔ 绝对避开：`文娱 > 宗教信息`（高危，可永久下架）、`社交 > 问答`
- 类目必须与实际内容一致，否则直接不过

### 2.3 个人主体能力边界（提前告知用户）

- 无微信支付、无获取手机号
- 类目受限，**不能变更为企业主体**
- 同一微信号/身份证/手机号各绑定 5 个小程序
- 名称：4–30 字符、跨主体唯一；发布前 2 次改名、发布后每年 2 次

---

## 三、阶段 1：账号与环境（人工一次性）

1. **注册小程序账号**，拿 AppID（`wx` 开头）
2. **装微信开发者工具** —— ⚠️ **安装路径必须纯英文**（如 `D:\WeChatDevTools`），中文路径会出各种诡异报错
3. **导入项目** —— 用「**导入项目**」不要用「新建项目」（目录非空时新建会静默失败）
4. **开通云开发** → 拿**环境 ID**（形如 `abc-1g2h3j4k`，**不是 AppID**）→ 填进 `app.js`
5. ⭐ **开启服务端口** —— 开发者工具 → **设置 → 安全设置 → 服务端口「开启」**
   - 这是自动化的**唯一闸门**，不开则所有 CLI 调用报 `IDE service port disabled`
   - 实测：非交互式管道输入 `y` 不能替代人工确认，必须手点一次
   - 换电脑 / 重装工具 / 退出登录后需重开

---

## 四、阶段 2：工程骨架（AI 全自动）

### 4.1 目录结构

```
<project>/
├── app.js / app.json / app.wxss / sitemap.json
├── project.config.json
├── pages/                    # 主包（≤2MB，3 页以内）
├── subpkg-xxx/pages/         # 分包：低频页
├── components/disclaimer/    # 合规组件（记得 "component": true）
├── utils/{cloud,store,track}.js
├── data/                     # 本地静态数据
├── cloudfunctions/
│   └── fnName/{index.js, package.json}
└── tools/                    # 自动化工具（必须进 packOptions.ignore）
```

### 4.2 五个关键配置

**① `project.config.json` —— packOptions.ignore 必配**

```json
{
  "appid": "wx............",
  "compileType": "miniprogram",
  "cloudfunctionRoot": "cloudfunctions/",
  "packOptions": {
    "ignore": [
      { "type": "folder", "value": ".workbuddy" },
      { "type": "folder", "value": "assets" },
      { "type": "folder", "value": "tools" },
      { "type": "file", "value": "README.md" },
      { "type": "suffix", "value": ".html" }
    ],
    "include": []
  }
}
```
> `.html` 用 `suffix` 一次搞定，以后新增报告不用逐条加。不配会被打进包体并触发「无用文件」告警。

**② `app.js` —— env 填「环境 ID」不是 AppID**

```js
App({
  globalData: { env: 'abc-1g2h3j4k', openid: '' },
  onLaunch() {
    if (!wx.cloud) return console.error('基础库 < 2.2.3，不支持云开发')
    wx.cloud.init({ env: this.globalData.env, traceUser: true })
  }
})
```

**③ 云函数自动建集合**（消除人工步骤）

```js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

async function ensureCollection(name) {
  try { await db.createCollection(name) } catch (e) { /* 已存在，忽略 */ }
}

exports.main = async (event) => {
  await ensureCollection('your_collection')
  try { await db.collection('your_collection').add({ data: { ... } }) }
  catch (e) { console.warn('写库失败：', e.message) }
  return { ok: true }
}
```

**④ 前端降级兜底**（审核友好，必须有）

```js
try {
  const res = await call('fnName', { ... })
  set('lastResult', res)
} catch (err) {
  console.warn('云函数失败，降级本地计算：', err && err.message)
  set('lastResult', Object.assign({ offline: true }, localCompute()))   // 同规则本地算一遍
}
wx.redirectTo({ url: '/pages/result/result' })
```

**⑤ 自定义组件四件套**：`.js` / `.json`（`"component": true`）/ `.wxml` / `.wxss`，页面 json 里 `usingComponents` 声明。

### 4.3 五个高频真 bug

| 写法 | 后果 | 正确写法 |
|---|---|---|
| `<view open-type="share">` | 分享**点不动**（`open-type` 只对 `button` 生效） | `<button open-type="share">` + 重置 `::after { border:none }` |
| 分包里引主包模块路径少一层 | 编译报错 | 分包内用 `../../../utils/xxx` |
| 同工程内页面相对路径**层级写错**（如 2 层页 `pages/rank/` 误用 `../../../utils/data`） | 运行报 `can not find module : , require args is ../../../utils/data`，并级联 `Component is not found in path "wx://not-found"` | 按目录深度取层：`pages/xxx/` → `../../utils/xxx`；`pages/xxx/yyy/` → `../../../utils/xxx` |
| `wx:for` 的隐式 `index` / `item` **遮蔽**同名页面 `data`（如循环内 `data-q="{{index}}"` 想取"当前题号"，实际取到"循环序号"） | 选项类交互**错乱**：回退／跳题／点了没反应。配合 `next = index + 1` 时，N 个选项往往只有 1 个正确 | 循环内要引用**外层**同名变量时改名：`wx:for-item="opt"` + `wx:for-index="oi"`，再用 `{{opt.xxx}}` / `{{index}}`（此时 index 已回到外层） |
| 按钮做成 `<view>` 但**忘了写** `bindtap`（"按钮样式元素"≠"可点"） | 纯装饰元素，点了永远没反应 | 逐个核对：凡 `class` 含 `btn` 的元素，必须有 `bindtap`/`catchtap`/`open-type` 之一 |
| **WXSS 里 `background-image: url('/assets/xx.jpg')` 引用本地图片** | 报警「**渲染层网络层错误** … 本地资源图片无法通过 WXSS 获取」；**真机不显示**。⚠️ 开发者工具常仍能渲染 → **极易漏判** | WXSS **只能用①网络图 ②base64 ③`<image/>` 标签**。大图/背景用 `<image>` 层（fixed 铺底）；不想动 wxml 就用 base64 内联：`url(data:image/jpeg;base64,....)`（**必须单行连续**）。`assets/` 目录对 `<image src="/assets/x.jpg">` 有效，对 WXSS **无效** |

> 🔎 **"点不动 / 一点就回退"排查顺序**：① 先查 `wx:for` 内是否用了被遮蔽的 `{{index}}`/`{{item}}`；② 再查"按钮样式但无事件"的死元素；③ 最后查 `dataset` 取值是否漏了 `Number()`（字符串 id 与数字 id 做 `===` 会静默失败，导致选中不高亮/结果不出来）。

> ⚠️ **越界判定（血泪教训）**：2 层页误用 `../../../` 会指到**工程根之外**。若上层目录恰有同名文件（例如父工程也有 `utils/store.js`），纯"文件是否存在"的静态检查会**误判通过**，但开发者工具以本工程为根照样报错。
> 静态体检脚本必须显式校验：`os.path.normpath(解析结果)` **不得落在工程根之外**（越界即报错，不看文件有没有）。（把这条断言写进任何静态体检脚本。）
> 排查口诀：`can not find module ... require args is` + `wx://not-found` 同时出现 → 先查相对路径层级。

---

## 五、阶段 3：自动化测试（AI 全自动）

### 5.1 三层工具（全部官方）

| 层 | 工具 | 要不要开 IDE |
|---|---|---|
| 单元/组件 | `miniprogram-simulate` + Jest | 不用 |
| E2E UI | `miniprogram-automator` + Jest | 要（借它的模拟器） |
| 上传/部署 | `miniprogram-ci` 或 IDE CLI | 不用 |

### 5.2 E2E 骨架（**必须用 connect，不要用 launch**）

```js
const automator = require('miniprogram-automator')
jest.setTimeout(120000)
let mp

/** 轮询等页面切换 —— 云函数是真网络调用，绝不能固定 sleep */
async function waitForPath(target, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs
  let last = null
  while (Date.now() < deadline) {
    const cur = await mp.currentPage()
    last = cur.path
    if (last === target) return cur
    await new Promise(r => setTimeout(r, 500))
  }
  throw new Error('等待 ' + target + ' 超时，当前在 ' + last)
}

beforeAll(async () => { mp = await automator.connect({ wsEndpoint: 'ws://127.0.0.1:9420' }) })
afterAll(async () => { if (mp) await mp.disconnect() })   // connect 模式别 close()，会关掉用户的工具

it('主流程', async () => {
  const page = await mp.reLaunch('/pages/index/index')
  await page.waitFor(1200)
  const cells = await page.$$('.cell')
  await cells[0].tap()
  const cur = await waitForPath('pages/detail/detail')
  expect(await (await cur.$('.name')).text()).toBeTruthy()
})
```

**三条铁律**
1. `automator.launch` 会另起 IDE 实例，与已开窗口冲突 → 报 `Failed to launch wechat web devTools` → **用 `connect`**
2. `setData` 重渲染后**旧元素句柄失效**，下一次操作前必须重新 `page.$$()`
3. 等云函数返回**一律轮询**，别赌固定时长（否则偶发假失败）

**边界**：E2E 跨不进自定义组件内部（`page.$('.inside-component')` 返回 null）。组件级断言用 `miniprogram-simulate` 写单元测试。

---

## 六、阶段 4：部署与上线

### 6.1 启用自动化端口

```bat
cli.bat auto --project <项目路径> --auto-port 9420
```

### 6.2 两条路径选一条

| 路径 | 命令 | 需要什么 |
|---|---|---|
| **A. IDE CLI（推荐）** | `cli.bat cloud functions deploy` / `cli.bat upload` | 服务端口 + IDE 已登录，**不需要密钥** |
| B. miniprogram-ci | `miniprogram-ci cloud functions upload` | 公众平台下载的「代码上传密钥」 |

> ⭐ **优先用 A**：借 IDE 登录态，少一步「去公众平台下载密钥」。完全无 IDE 的 CI 环境才用 B。

### 6.3 完整命令

```bat
rem 自动化端口（供 automator connect）
cli.bat auto --project <path> --auto-port 9420

rem 云开发
cli.bat cloud env list --project <path>
cli.bat cloud functions list   --env <ENV> --project <path>       rem --env 必填
cli.bat cloud functions deploy --env <ENV> --names fnA fnB --remote-npm-install=true --project <path>
cli.bat cloud functions inc-deploy | download | info

rem 小程序代码
cli.bat preview --project <path>
cli.bat upload --version 1.0.0 --desc "备注" --project <path>
```

### 6.4 提审（唯一人工步骤）

公众平台 `mp.weixin.qq.com` → 管理 → 版本管理 → **开发版本里找到你的版本号 → 点「提交审核」**。
- 提审时选「功能页面」（一般选首页）、确认服务类目
- 审核 1–7 个工作日 → 通过后手动「发布」→ 变「线上版本」
- 首次提审前必须已在「设置 → 基本设置」补齐**服务类目 / 介绍 / 头像**

---

## 七、一键全流程脚本模板

把六步串成一个编排脚本，一条命令从代码跑到可提审版本：

```
[1/6] 静态自检     JS node --check + JSON parse（排除 node_modules/.workbuddy/tools）
[2/6] E2E 测试     委托 run-e2e.js（自己检查/启动端口 → 等就绪 → 跑 Jest）
[3/6] 云函数清单   cli cloud functions list --env <ENV> --project <path>
[4/6] 云链路验证   跑探针，断言输出含 CLOUD=YES（而非 offline 降级）
[5/6] 预览二维码   cli preview --project <path>
[6/6] 上传代码     cli upload --version <ver> --desc <desc> --project <path>
```

最后打印汇总表（每步 OK/FAIL + 一句话结论）。
**第 6 步（upload）是对外动作，执行前须获明确授权。**

### tools/ 目录结构（照抄）

```
tools/
├── config.json         # 所有含中文的路径集中于此（Node 按 UTF-8 读）
├── run-all.js/.bat     # 六步编排
├── run-e2e.js/.bat     # 起端口 → 跑 Jest
├── devtools.js/.bat    # IDE CLI 封装（env / fn / upload / preview）
├── ci.js/.bat          # miniprogram-ci 封装（需密钥的备选）
├── jest.config.js      # rootDir: __dirname，靠 cwd 自动发现
└── e2e/main-flow.spec.js
```

`config.json` 模板：
```json
{
  "nodePath": "<node.exe 绝对路径>",
  "jestPath": "<jest 的 bin/jest.js>",
  "cliPath": "<开发者工具安装目录>/cli.bat",
  "projectPath": "<项目目录>",
  "autoPort": 9420,
  "cloudEnvId": "<云环境 ID>",
  "appid": "wx............"
}
```

---

## 八、Windows 中文路径六大坑（真踩出来的）

| 坑 | 现象 | 解法 |
|---|---|---|
| PowerShell 5.1 用 GBK 传参 | 中文路径变 `E:\灏忕▼搴廫`，jest 找不到配置 | 先设 `[Console]::OutputEncoding = [Text.Encoding]::UTF8` 和 `$OutputEncoding`；脚本内不传中文 CLI 参数 |
| `.bat` 里写中文路径 | cmd 按 GBK 读脚本 → 乱码 | 中文路径全挪进 `config.json`，`.bat` 只留纯 ASCII（用 `%~dp0`） |
| `automator.launch` | `Failed to launch wechat web devTools` | 改用 `connect()`；launch 会另起实例与已开窗口冲突 |
| 复用元素句柄 | 首次 tap 成功，后续静默失败 | 每次 tap 前重新 `page.$$()` |
| 等云函数用固定 sleep | 用例偶发失败 | 改轮询 `waitForPath` |
| 受管环境的 PowerShell 不回传 stdout | 拿不到任何命令输出 | `\| Set-Content -LiteralPath <文件>` 再 Read |
| **Node ≥ 20 直接 `spawn('xxx.bat')` 静默失败**（脚本退出码 1、日志断在 spawn 那行） | CVE-2024-27980 修复后 Node 拒绝执行 `.bat`/`.cmd`，且**同步抛 EINVAL**，绕过异步 `error` 回调 | 用 `spawn(命令串, { shell: true })`，或 `spawn('cmd.exe', ['/c', ...])`；调用 CLI 一律走这条 |
| `cli auto` 报 `IDE service port disabled` | 开发者工具「设置 → 安全设置 → **服务端口**」未开 | 人点一次开启（不可脚本化）；一次开启长期有效，除非重装/换机/退出登录 |
| E2E 断言 `.disclaimer` 返回 `null` | `<disclaimer />` 是**自定义组件**，automator 跨不进组件内部 | 这是已知边界，**不是 bug**；组件内容用截图肉眼核验，别当缺陷去改代码 |
| 用 automator 核验后报「零报错」，实际仍有**渲染层**错误 | `mp.on('console'/'exception')` 只覆盖 **appservice** 通道；「渲染层网络层错误」等**渲染层日志抓不到** | 渲染类结论**以截图为准**：截图必须**逐张肉眼核验**（对比"平色 vs 有图""文字可读性"），不能只写 `exceptions 0` 就宣布通过 |

**经验**：只要项目路径含中文，就默认走「中文全部进 JSON、脚本纯 ASCII」这条路线，一次性绕开所有编码问题。

---

## 九、成本口径

- 纯前端（本地数据）：**0 元**，长期可跑
- 用云开发：免费环境发布后第 15 天到期，转付费约 **19.9 元/月**

---

## 十、交付前自检清单

- [ ] 类目与实际内容一致，且不是高危类目
- [ ] 文案无禁词（算命/占卜/吉凶/祸福/转运/改命/预测财运姻缘/塔罗/星盘）
- [ ] 每个页面底部有免责声明
- [ ] 云函数有 `ensureCollection`，前端有降级兜底
- [ ] `packOptions.ignore` 已排除 tools / 文档 / assets
- [ ] 静态自检通过（JS + JSON）
- [ ] E2E 全绿
- [ ] 云链路验证 `CLOUD=YES`
- [ ] 包体主包 < 2MB
- [ ] 上传后再人工点「提交审核」

---

## 十一、设计稿交付验收 + 按稿改码 SOP（含验收命令库）

> **触发**：拿到 AI 生成的整屏设计稿要验收，或要「按稿改」小程序页面视觉时。
> 本 SOP 在真实小程序项目跑过 3 轮（首验 → 返修 → 复验），可直接照做。

### 11.1 设计稿验收：五查（不采信口头「已交付」）

| # | 查什么 | 怎么查（可复现） | 为什么 |
|---|---|---|---|
| 1 | **真实格式** | 读**文件头魔数**：真 PNG = `\x89PNG`；JPEG = `\xFF\xD8` | 扩展名不可信 —— 实测过「43 个 `.png` 全是 JPEG 实体」 |
| 2 | **尺寸** | 解析 PNG `IHDR` / JPEG `SOF` 取宽高 | 与约定值逐张比对（如 1152×2048 = 9:16） |
| 3 | **方向** | 读 JPEG EXIF `Orientation`（0x0112） | 有 6/8 标记的图在不同查看器里会横竖颠倒 |
| 4 | **回归比对** | 留上一轮**字节数/MB 基线**，与新版本逐张比 | 判定「其余 N 屏零改动」是否属实（该改的改了、不该改的没动） |
| 5 | **ZIP 一致性** | `testzip()` + 条目数 + 文件夹↔ZIP **双向差集** | 防漏打 / 多打 / 嵌套目录 |

### 11.2 「自证图」必须合格，否则等于没给证据

- 裁剪图必须**保持原比例**：横幅元素（如底部 tabBar）就要给**横幅裁剪**。
- 实测反例：对方给的 tabBar「自证图」是 299×532 / 264×471 的**竖幅** → tabBar 被横向压扁、文字难辨，**证明不了任何事**。
- 合格判据：尺寸**明显小于**整屏（如 570×1013、2304×410），且**长宽比与原元素一致**。

### 11.3 按稿改码：只动样式，守住四条

| 层 | 允许 | 禁止 |
|---|---|---|
| `wxss` | 背景 / 玻璃卡 / 发光 / 圆角 / 强调色 | 重命名或删除类名 |
| `wxml` | **仅**明确列出的结构改动（如首页入口区重排） | 改文案、改 `bindtap`、改 `wx:for` / `wx:if` |
| `js` | — | 一律不改 |
| `json` | — | 一律不改 |

**派单必写**（否则必返工）
1. 类名一律沿用现有，不重命名、不删除、不新增全局类
2. 文案零改动；**设计稿里没画、但工程里有的内容必须保留**（如设计稿未画、工程已有的功能卡）
3. 结构改动处配**可计数自检**（如「首页 `entry` 元素 == 7，`bindtap` 逐一对应」）
4. 「有疑问先停下回问，不自行猜测」

### 11.4 验收命令库（三脚本 + 人工计数）

| 脚本 | 用途 | 期望 |
|---|---|---|
| `structure_check.py` | JS `require` + JSON `usingComponents` + app.json 四件套 + **越界判定** | `问题: 0 条` |
| `bind_check.py` | wxml 事件函数 ↔ js 方法；「按钮样式却无事件」 | `全部通过` |
| `content_audit.py` | JS/JSON 语法 + 合规禁词 + 免责声明覆盖 | 全过 |

**人工计数（脚本查不了）**：入口元素数、`bindtap` 名单、免责声明覆盖页数。

### 11.5 「写实风」绕不开资源准备

- 纯 CSS **做不出写实摄影感**（只能多层 `radial-gradient` 近似，约 60% 相似度）。
- 要写实 → 必须有图片资源：让生图工具**只出「纯背景 / 纯小图，不带任何 UI 与文字」**。
- 主包上限 2MB：图片必须压缩（单张 ≤300KB、合计 ≤1MB）。
- 放 `assets/` 前先确认 `packOptions.ignore` **没有**把 `assets` 排除掉。

### 11.6 已知坑

| 现象 | 根因 | 做法 |
|---|---|---|
| 交付称「16 张 PNG」实为 JPEG | 只看扩展名 | 读魔数核验 |
| 「其余 N 屏零改动」不属实 | 没做字节回归比对 | 留上一轮字节基线，逐张比 |
| 自证图看不清 | 裁剪未保持原比例 | 要求横幅元素给横幅裁剪 |
| 生图内容错乱（如元素×日期配错） | 生图 AI 会「编数据」 | 给**逐字照抄表** + 写「不得增删改名」；数据错乱覆盖文字也救不回 |
| 改版把工程原有内容删了 | 设计稿比工程少画了 | 派单写明「设计稿未画但工程有的内容必须保留」 |
