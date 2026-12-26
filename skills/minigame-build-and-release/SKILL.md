---
name: minigame-build-and-release
description: 已有微信小游戏工程时，做发布构建与上传：检查 project.config.json、算包体与分包、压资源、跑上传、设体验版、写版本记录与回滚办法。当用户说「打包上传」「发布体验版」「发版」「版本号怎么定」「包体超了要拆包」「上线新版本」「回滚」时使用。不负责从零搭工程，也不判定备案资质。
---

# 微信小游戏 · 构建与发布

## 输入

- 工程目录（例：`D:\WeChatProjects\neon-puzzle`）
- 真实 AppID（测试号不能上传）
- 本次改动一句话（写进版本备注）
- 版本号：`主.次.修`，例 `1.2.0`；修 Bug 升第三位，加功能升第二位

## 步骤

### 1. 发布前先看工程配置

```powershell
Get-Content '<项目>\project.config.json'
```

必查：`appid` 真实、`compileType` 为 `game`、`miniprogramRoot` 指向正确目录（若代码在子目录）。

### 2. 算包体

```powershell
$root='<项目>'
Get-ChildItem $root -Recurse -File | Measure-Object Length -Sum | Select-Object Sum
Get-ChildItem $root -Recurse -File | Sort-Object Length -Descending | Select-Object -First 20 Name,Length
```

主包 ≤ 4MB、整包 ≤ 30MB（**以官方当前限制为准**）。前 20 大文件就是超限元凶，优先处理：大图转 webp/降分辨率、音频转 mp3 降码率、把非首屏关卡与音频放进分包。

### 3. 上传

```powershell
$CLI='D:\Software\WeChatDevTools\cli.bat'
& $CLI upload --project "<项目>" -v 1.2.0 -d "本次改了什么" -i "<项目>\build-info.json"
Get-Content "<项目>\build-info.json"
```

`-i` 输出的包体信息必须留档，它是「包体有没有变胖」的唯一证据。

### 4. 设体验版

公众平台 → 管理 → 版本管理 → 把刚上传的开发版设为体验版 → 加体验成员 → 真机扫码。**没设体验版就让别人扫码是常见错**。

### 5. 写版本记录

追加到 `docs/07-release.md`：

```
## v1.2.0  2026-12-26
- 改动：...
- 包体：主包 x.x MB / 整包 xx.x MB
- 验证：机型 A 冷启动 x.x s，机型 B 无崩溃
- 回滚：上一版 v1.1.0 保留在版本管理，可随时回退
```

## 发布门禁（不过不许上传）

- 真机跑过至少两台（一 iOS、一低端安卓），无白屏、无崩溃。
- 包体在限制内，且有数字。
- 隐私指引与本次新增的权限/SDK 一致（见 `minigame-privacy-audit`）。
- 版本备注能看懂改了什么。

## 常见坑

- 用测试号上传必然失败，先换真实 AppID。
- 分包路径写错会导致运行时分包加载 404：`subpackages[].root` 必须与真实目录一致。
- 改完图不清理旧图，包体只涨不降；每次发版后删无用资源。
- 上传成功不等于上线：还需要提审、审核通过、发布。
