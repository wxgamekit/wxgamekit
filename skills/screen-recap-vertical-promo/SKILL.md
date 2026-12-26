---
name: screen-recap-vertical-promo
description: 把手机录屏或游戏素材剪成竖屏 9:16 小游戏宣传片：定节奏、切片、加速、加字幕与标题、压成可直接投放的 mp4，并出封面图。当用户说「录屏剪成宣传片」「竖屏视频」「游戏宣传片」「剪个 15 秒视频」「视频封面」时使用。不负责从零生成虚构画面（那走视频生成）。
---

# 录屏精剪 · 竖屏宣传片

## 工具与路径（先核对）

```powershell
Test-Path 'D:\ffmpeg\bin\ffmpeg.exe'   # 本机实测
& 'D:\ffmpeg\bin\ffmpeg.exe' -version | Select-Object -First 1
```

字幕识别/人声处理可用 mediakit 技能；纯剪辑一律用 ffmpeg 命令，可复现。

## 成片规格（先定，再剪）

| 项 | 取值 |
| --- | --- |
| 画幅 | 1080×1920（9:16） |
| 时长 | 15s（信息流）/ 30s（详情页） |
| 帧率 | 30fps |
| 码率 | 视频 6~8 Mbps，音频 128 kbps AAC |
| 内容结构 | 0~2s 钩子 → 2~10s 核心玩法 → 10~13s 结果爽点 → 13~15s 名称与行动指引 |

## 步骤

### 1. 素材体检

```powershell
& 'D:\ffmpeg\bin\ffprobe.exe' -v error -show_entries stream=width,height,r_frame_rate,duration -of default=nw=1 "input.mp4"
```

横屏录屏要先决定：**裁中间竖条**（保玩法主体）还是**上下留白+放大主体**（保完整画面）。手机竖屏游戏优先直接竖屏录。

### 2. 切片与节奏

- 只留「有变化」的片段：点击 → 反馈 → 通关。静止画面超过 1 秒就剪掉或加速。
- 关键操作处 1.5~2 倍速，其余 1 倍速，避免全程加速显得廉价。
- 每 2~3 秒必须有一次画面变化。

### 3. 转竖屏 + 压制

```powershell
& 'D:\ffmpeg\bin\ffmpeg.exe' -i "in.mp4" -vf "crop=ih*9/16:ih,scale=1080:1920:flags=lanczos,fps=30" -c:v libx264 -b:v 7M -pix_fmt yuv420p -c:a aac -b:a 128k "out-9x16.mp4"
```

### 4. 加标题与字幕

```powershell
# 顶部标题（需中文字体文件路径）
& 'D:\ffmpeg\bin\ffmpeg.exe' -i "out-9x16.mp4" -vf "drawtext=fontfile='C\:/Windows/Fonts/msyh.ttc':text='一句话说清玩法':fontcolor=white:fontsize=64:x=(w-text_w)/2:y=140:box=1:boxcolor=black@0.45:boxborderw=18" -c:a copy "out-title.mp4"
```

字幕原则：**一行不超过 12 个汉字**，底部留 240px 安全区不被平台 UI 挡。

### 5. 封面

从成片抽最佳一帧，再叠名称：

```powershell
& 'D:\ffmpeg\bin\ffmpeg.exe' -ss 3 -i "out-title.mp4" -frames:v 1 "cover.jpg"
```

### 6. 自检

- [ ] 手机上竖屏全屏播放，无黑边、无拉伸变形
- [ ] 前 2 秒能看懂「这是什么游戏」
- [ ] 字幕不被平台按钮遮挡
- [ ] 文件 ≤ 平台上限，码率不虚高
- [ ] 画面内容与实际游戏一致（**不许用游戏里没有的画面**）

## 硬规矩

- 不虚构玩法画面；录屏是什么就剪什么。
- 一次只改一个变量（先节奏、再字幕、再封面），否则不知道哪步变好。
- 交付必须给**成片文件路径 + 时长 + 分辨率 + 大小**四项。
