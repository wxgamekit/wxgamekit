---
name: minigame-project-audit
license: MIT
description: 给微信小游戏项目做一次可复算的工程体检：配置项、包体与资源、渲染与内存风险、分包与加载、存档与异常兜底、审核前必查项，输出带证据的问题清单与修复优先级，并可跑附带脚本自动扫描。当用户说「项目体检」「代码审查一下小游戏」「上线前扫一遍」「包体为什么这么大」「配置哪里不对」时使用。不做玩法设计与美术评审。
---

# 微信小游戏工程体检

## 体检原则

1. **只报能指出位置的结论**：每条问题必须带文件路径或行号，不接受「感觉有问题」。
2. **按后果排序**：会白屏/会崩 > 会超包体 > 会卡 > 不优雅。
3. **一次只改一类**：修完一类复测，别混着改。

## 一、配置项（10 分钟，先做这个）

| 检查 | 期望 | 不通过的后果 |
| --- | --- | --- |
| `project.config.json` 的 `compileType` | `game` | 按小程序编译，`wx.createCanvas` 行为不一致 |
| `appid` | 真实 AppID 或 `touristappid` | 无法上传、CLI 报「不存在此 AppID」 |
| `game.json` 的 `deviceOrientation` | 与设计一致（`portrait`/`landscape`） | 真机方向错乱 |
| `game.json` 的 `subpackages` | `root` 与真实目录逐字一致 | 运行时分包 404 |
| `miniprogramRoot` | 代码在子目录时指向正确 | 工具找不到入口，白屏 |
| `networkTimeout` | 有显式值（建议 10000） | 弱网长时间无反馈 |

## 二、包体与资源（决定能不能提审）

```powershell
# 总体积与前 20 大文件
$p='<项目>'
(Get-ChildItem $p -Recurse -File | Measure-Object Length -Sum).Sum / 1MB
Get-ChildItem $p -Recurse -File | Sort-Object Length -Descending | Select-Object -First 20 Name,@{n='KB';e={[math]::Round($_.Length/1KB,1)}}

# 按类型统计，看是谁在吃体积
Get-ChildItem $p -Recurse -File | Group-Object Extension | Select-Object Name,Count,@{n='KB';e={[math]::Round((($_.Group | Measure-Object Length -Sum).Sum)/1KB,1)}} | Sort-Object KB -Descending
```

判定线（**以官方当期限制为准**）：主包 ≤ 4MB、整包 ≤ 30MB。
优先处理顺序：单图 > 512KB → 音频未压缩 → 未使用的旧资源 → 非首屏关卡未分包。

## 三、渲染与内存风险（决定会不会掉帧/崩）

搜这几类写法，命中就记下来：

| 模式 | 为什么危险 | 改法 |
| --- | --- | --- |
| 渲染循环里 `new`/`{}`/`[]`/字符串拼接 | 每帧产生垃圾，GC 抖动 | 提到循环外，复用对象 |
| 循环里 `JSON.parse`/`setStorageSync` | 同步阻塞主线程 | 移出循环 + 节流 |
| 每帧 `drawImage` 全屏大图 | 重绘带宽爆掉 | 静态背景预渲染到离屏 canvas |
| `ctx.createLinearGradient` 每帧创建 | 对象分配 + CPU | 缓存渐变对象 |
| 未限制 `dpr` | 高分屏填充率过高 | `dpr = Math.min(pixelRatio, 2)` |

## 四、异常兜底（决定线上事故大小）

- 分包加载有 `fail` 回调并给用户可见提示，不是静默黑屏。
- 全局有 `wx.onError` / `wx.onUnhandledRejection`，把错误打出来而不是直接死。
- 存档读写有 try/catch，失败时用内存态继续玩，不中断。
- 关键资源加载失败有占位图，不阻塞主循环。

## 五、审核前必查（会被驳回的项）

- [ ] 首屏有可玩内容，不是空白或纯 loading
- [ ] 无「测试」「TODO」「调试」字样残留在界面
- [ ] 无诱导分享、无强制看广告才能玩基础玩法
- [ ] 隐私指引与实际权限/收集字段一致（转 `minigame-privacy-audit`）
- [ ] 名称、主体与备案信息一致

## 自动扫描脚本

本技能附带 `scripts/check_minigame.mjs`（零依赖，Node 18+）：

```powershell
node "D:\GameSkills\minigame-project-audit\scripts\check_minigame.mjs" "D:\WeChatProjects\neon-puzzle"
```

输出：配置缺失项、包体汇总与前 10 大文件、渲染热点命中行、异常兜底缺失项、审核残留词。**脚本只做静态扫描，不能替代真机验证。**

## 交付格式

```
结论：可发 / 修完再发 / 别发
P0（会白屏/会崩/超包体）：<文件:行 + 证据>
P1（会卡/体验差）：<...>
P2（规范）：<...>
已改：<文件 + 一句话>
复测：<命令或操作 + 结果>
待确认：<需用户判断的业务事实>
```
