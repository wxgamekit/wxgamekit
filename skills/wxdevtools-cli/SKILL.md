---
name: wxdevtools-cli
description: 用命令行驱动微信开发者工具完成登录、打开项目、预览二维码、上传体验版、构建 npm、自动化调试，并排查 cli 报错（不存在此 AppID、需要先登录、端口占用、上传失败）。当用户说「微信开发者工具」「cli 上传」「生成预览二维码」「上传体验版」「命令行打开项目」「工具打不开/卡住」「自动化调试」时使用。不负责业务代码本身的编写。
---

# 微信开发者工具 · 命令行操作

## 已知路径（先核对，不同机器会变）

```powershell
$CLI = 'D:\Software\WeChatDevTools\cli.bat'   # 本机实测路径
Test-Path $CLI
```

找不到时按此顺序搜：`D:\Software\WeChatDevTools\cli.bat` → `C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat` → `D:\Program Files\Tencent\微信web开发者工具\cli.bat`。**路径不许凭记忆写死，先 Test-Path。**

## 命令清单

| 目的 | 命令 |
| --- | --- |
| 看全部命令 | `cli.bat -h`（中文：`cli.bat --lang zh -h`） |
| 登录（必须扫码一次） | `cli.bat login` |
| 打开项目窗口 | `cli.bat open --project "D:\WeChatProjects\neon-puzzle"` |
| 预览（出二维码） | `cli.bat preview --project "<项目>" --qr-output "<out.jpg>" --qr-format image` |
| 上传体验版 | `cli.bat upload --project "<项目>" -v 1.0.0 -d "备注"` |
| 上传并输出包体信息 | `cli.bat upload --project "<项目>" -v 1.0.0 -i "<info.json>"` |
| 构建 npm | `cli.bat build-npm --project "<项目>"` |
| 自动化端口 | `cli.bat auto --project "<项目>" --auto-port 9420` |
| 关闭项目 / 关工具 | `cli.bat close --project "<项目>"` / `cli.bat quit` |

## 标准操作顺序

1. **确认已登录**：`cli.bat login`，扫码后再次执行应直接成功；未登录执行 preview/upload 一定失败。
2. **确认 AppID 合法**：`project.config.json` 的 `appid` 必须是真实 AppID 或 `touristappid`。用测试号时 CLI 直接 open 会报「不存在此 AppID」，此时改用**工具图形界面导入**并选「测试号」。
3. **预览**：`preview` 生成二维码图片，**把图片路径回给用户**（不要只说不给文件），手机微信扫码进入开发版。
4. **上传**：版本号用三段数字（`1.0.0`），备注写清本次改了什么；上传成功后到公众平台「版本管理」设为体验版。
5. **留证**：命令原文、退出码、关键输出（包体大小、版本号、二维码路径）一并写进交付说明。

## 排错表

| 现象 | 先查什么 | 处理 |
| --- | --- | --- |
| `不存在此 AppID` | `project.config.json` 的 appid | 换真实 AppID，或用图形界面选测试号导入 |
| `需要登录` / 401 | 工具是否登录、是否被退出 | `cli.bat login` 重新扫码 |
| 命令卡住不返回 | 是否已有工具实例在跑、端口占用 | 先 `close` 再 `quit`，或杀进程后重开 |
| 上传报包体超限 | `-i` 输出的包体信息 | 拆分包 / 压图 / 移出非首屏资源 |
| 二维码扫不进 | 格式与有效期 | 重新 `preview`，确认 `--qr-format image` |
| 命令与工具版本不匹配 | 工具是否被自动升级 | 只用工具自带 `cli.bat`，不用旧副本 |

## 硬规矩

- 一次只跑一条 cli 命令并读退出码，不要串成长串盲跑。
- 任何上传/发布动作前先确认是哪个 AppID、哪个版本号，**项目路径没确认不许上传**。
- 参数可能随版本变化，用之前 `cli.bat upload -h` 核对当前参数名。
