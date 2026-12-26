---
name: minigame-from-zero
description: 从空目录搭出一个能在微信开发者工具和真机上跑起来的微信小游戏工程（game.json、game.js、Canvas 适配、资源加载、首屏、触摸输入、本地存档），产出可玩 v0.1。当用户说「从零开发小游戏」「新建小游戏工程」「搭个架子」「空项目起步」「脚手架」「先让它跑起来」时使用。不负责备案资质判断与发版上传。
---

# 微信小游戏 · 从零到能跑

## 前置

- 已装微信开发者工具（命令行见 `wxdevtools-cli`）。
- 已确定 AppID 或准备用测试号。
- 玩法一句话已定：**先只做核心循环**，不做设置页、不做排行榜。

## 最小工程结构

```
项目根/
├── game.js              # 入口
├── game.json            # deviceOrientation、showStatusBar
├── project.config.json  # appid、compileType: game
├── js/
│   ├── main.js          # 主循环
│   ├── input.js         # 触摸
│   └── storage.js       # 存档
└── images/              # 先放色块占位
```

`game.json` 关键项：

```json
{
  "deviceOrientation": "portrait",
  "showStatusBar": false,
  "networkTimeout": { "request": 10000 }
}
```

`project.config.json` 必须是 `"compileType": "game"`，否则工具按小程序编译，canvas 行为不一致。

## 入口骨架（可直接用）

```js
// game.js
const canvas = wx.createCanvas();
const ctx = canvas.getContext('2d');
const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
const W = info.windowWidth, H = info.windowHeight;
const dpr = info.pixelRatio || 1;
canvas.width = W * dpr;
canvas.height = H * dpr;
ctx.scale(dpr, dpr);

let last = Date.now();
function loop() {
  const now = Date.now();
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}
function update(dt) { /* 所有速度乘 dt，不读帧数 */ }
function render() { ctx.fillStyle = '#101820'; ctx.fillRect(0, 0, W, H); }
loop();
```

## 五步推进（每步都要能跑）

1. **跑起来**：黑屏 + 一行文字，工具里能看到。看不到就先修这个。
2. **能操作**：`wx.onTouchStart` 拿坐标，点击要有可见反馈。
3. **有核心循环**：能赢能输，**过关条件写在屏幕上显性可见**。
4. **有存档**：`wx.setStorageSync` 存进度，杀掉重进不丢。
5. **真机过一次**：`preview` 出二维码，手机扫码，记录机型与是否掉帧。

## 验收（不过不许说「做好了」）

- 工具模拟器 + 至少一台 iOS + 一台低端安卓，三处都能启动到可玩。
- 冷启动到可操作 < 3 秒（首包无大图，资源按需加载）。
- 连续玩 3 分钟不崩、不白屏。
- 刘海与底部安全区不挡按钮。

## 常见坑

- **不要用 DOM**：没有 `document` / `window`，只有 `wx` 与 canvas。
- **Canvas 别用 CSS 像素直接画**：先乘 `pixelRatio` 再 `scale`，否则高分屏发糊。
- **逻辑别绑帧率**：速度乘 `dt`，否则高刷机变快。
- **主包 4MB 是硬墙**（以官方当前限制为准）：美术先色块占位，最后换真图。
- **别一上来引三方引擎**：先手写能跑的 v0.1，再判要不要上引擎。
