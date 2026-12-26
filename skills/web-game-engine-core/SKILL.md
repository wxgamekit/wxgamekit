---
name: web-game-engine-core
license: MIT
description: 手写一个够用的 2D 游戏引擎内核：固定步长主循环、输入抽象、实体与对象池、AABB 碰撞、摄像机、场景栈、资源加载与音频，含可直接用的代码与取舍说明。当用户说「从零写游戏引擎」「游戏主循环怎么写」「对象池」「碰撞检测」「场景切换」时使用。不做美术与关卡内容设计。
---

# 2D 游戏引擎内核（手写）

## 先定三个取舍

1. **要不要固定步长**：要。渲染按显示器刷新，逻辑按 60Hz 固定步长，否则高低刷设备速度不一致。
2. **要不要 ECS**：游戏对象 < 500 个不要上 ECS，用「实体对象 + 组件字段」就够，省一半心智。
3. **要不要引三方引擎**：能 2000 行内解决就别引。引引擎的代价是包体和调试链路。

## 主循环（固定步长 + 插值）

```js
const STEP = 1 / 60;
const MAX_FRAME = 0.25;      // 卡顿后最多补 0.25s，防雪崩
let acc = 0, last = performance.now(), alpha = 0;

function frame(now) {
  let dt = (now - last) / 1000;
  last = now;
  if (dt > MAX_FRAME) dt = MAX_FRAME;
  acc += dt;
  while (acc >= STEP) { fixedUpdate(STEP); acc -= STEP; }
  alpha = acc / STEP;                 // 给渲染做插值，消除抖动
  render(alpha);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

**为什么不用 `dt` 直接喂逻辑**：帧率不同，跳跃高度、移动距离都会变；AI 与碰撞也会在低帧下穿模。

## 输入抽象

```js
const input = { x: 0, y: 0, down: false, pressed: new Set() };
function bindInput(canvas, W, H) {
  wx.onTouchStart(e => { const t = e.touches[0]; input.x = t.clientX; input.y = t.clientY; input.down = true; });
  wx.onTouchMove (e => { const t = e.touches[0]; input.x = t.clientX; input.y = t.clientY; });
  wx.onTouchEnd  (() => { input.down = false; });
}
```

要点：输入只记「状态」，逻辑层每步读状态；不要在事件回调里直接改游戏状态，否则同一帧内顺序不可控。

## 实体与对象池

```js
class Pool {
  constructor(factory, size = 256) { this.free = []; for (let i = 0; i < size; i++) this.free.push(factory()); }
  get() { return this.free.pop() || null; }
  put(o) { if (this.free.length < 512) this.free.push(o); }
}
```

规则：**每帧 new 的对象一律进池**（子弹、粒子、飘字）。池满了就丢弃最旧的，不要无限涨。

## 碰撞（AABB + 空间分桶）

```js
function aabb(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
// 数量 > 100 时先按格子分桶，只在同格及邻格两两检测，避免 O(n²)
function bucketKey(x, y, cell = 64) { return ((x / cell) | 0) + ':' + ((y / cell) | 0); }
```

顺序：粗筛（距离平方）→ 分桶 → 精确 AABB。别一上来就写像素级判定。

## 场景栈

```js
const scenes = [];
function push(s) { scenes.push(s); s.enter && s.enter(); }
function pop() { const s = scenes.pop(); s.exit && s.exit(); }
function top() { return scenes[scenes.length - 1]; }
```

栈而非切换：暂停页、弹窗、结算页压栈，返回时下层状态天然保留。

## 资源加载

- 图片用 `wx.createImage()`，**加载完成前不要 `drawImage`**（会静默失败或抛错）。
- 统一走一个 `loadImages(map)` 返回 Promise，失败给占位图并记一条日志。
- 大图先降分辨率再进包；`dpr` 上限取 2。

## 音频

```js
const bgm = wx.createInnerAudioContext();
bgm.src = 'audio/bgm.mp3'; bgm.loop = true; bgm.volume = 0.5;
```

注意：小游戏音频实例有数量上限，一次性音效用池；切后台恢复时要重新 `play()`。

## 验收

- [ ] 60fps 设备与 30fps 限速下，移动距离一致（固定步长生效）
- [ ] 连续玩 10 分钟，内存无持续增长（池生效）
- [ ] 200 个碰撞对象下帧率不塌（分桶生效）
- [ ] 切后台再回前台，画面与音频正常
- [ ] 资源缺失时有占位，不白屏

## 常见坑

- 用 `setInterval` 当主循环：后台被限流、时间漂移。
- 逻辑里读 `performance.now()` 做计时：暂停/切后台会跳变，用累计的 `fixedUpdate` 时间。
- 每个实体 `onTouchStart` 单独绑监听：事件监听数量爆掉，要集中分发。
