---
name: threejs-gameplay-guide
license: MIT
description: Three.js 玩法系统落地：渲染循环与固定步长、输入与射线拾取、碰撞与地面检测、对象池与实例化、关卡数据组织、性能预算与移动端降级。当用户说「Three.js 做游戏」「WebGL 小游戏」「three 性能」「射线拾取」「实例化」时使用。不做美术建模与贴图绘制。
---

# Three.js 玩法系统

## 一、循环与时间

```js
const clock = new THREE.Clock();
let acc = 0; const STEP = 1 / 60;

renderer.setAnimationLoop(() => {
  let dt = Math.min(clock.getDelta(), 0.25);
  acc += dt;
  while (acc >= STEP) { step(STEP); acc -= STEP; }
  render(acc / STEP);
  renderer.render(scene, camera);
});
```

- `setAnimationLoop` 而非 `requestAnimationFrame`：XR 与后台切换更稳。
- 逻辑固定步长，相机插值渲染，移动端 30fps 也不会顿。
- `document.hidden` 时暂停，回来重置 `clock`，否则一帧跳几秒。

## 二、输入与拾取

- 触屏与鼠标统一成「指针坐标 → NDC → Raycaster」。
- **拾取别每帧做**：只在 `pointerdown` 时做一次，且只对可交互层（`layers`）射线。
- 3D 物体小而多时，射线成本高：先做屏幕空间距离粗筛，再射线。

```js
const ndc = new THREE.Vector2(
  (x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1
);
raycaster.setFromCamera(ndc, camera);
const hit = raycaster.intersectObjects(pickables, false)[0];
```

## 三、碰撞

按复杂度递增选，别一上来上物理引擎：

| 需求 | 方案 |
| --- | --- |
| 平面小游戏（俯视/横版） | 自己写 AABB / 圆碰撞，2D 数学即可 |
| 需要斜面、弹跳、堆叠 | cannon-es / rapier（wasm） |
| 只要「撞墙不穿」 | 网格碰撞 + 位置回退 |

关键：物理步长与渲染解耦；穿模 90% 是高速物体步长太大，用射线做「扫掠检测」而不是点检测。

## 四、对象池与实例化

- 同一模型出现 > 50 次：用 `InstancedMesh`，一次 drawcall。
- 频繁创建销毁（子弹、金币）：对象池，`visible=false` 复用，不 `remove`。
- 几何与材质必须复用（`geometry`/`material` 共享），每个物体 new 一份是移动端头号杀手。

## 五、关卡数据

```json
{
  "name": "level-03",
  "spawn": [0, 0, 0],
  "blocks": [{ "p": [2, 0, 0], "type": "wall" }],
  "goals": [{ "p": [8, 0, 4], "need": 3 }]
}
```

- 关卡用 JSON 驱动，代码只解析；改关卡不碰代码。
- 坐标用「格」为单位，渲染时乘格宽，手感与数值都好调。

## 六、性能预算（移动端）

| 指标 | 上限 |
| --- | --- |
| drawcall | < 100 |
| 三角面 | < 100k（低端机 < 50k） |
| 纹理显存 | < 100MB |
| 每帧 JS 逻辑 | < 8ms |

排查顺序：drawcall（合并/实例化）→ 材质与着色器（换 `MeshLambertMaterial`）→ 阴影（关或降分辨率）→ 后处理（全关）→ 纹理尺寸（降到 1024）。

## 七、移动端降级开关

```js
const isLow = !renderer.capabilities.isWebGL2 || navigator.hardwareConcurrency <= 4;
renderer.setPixelRatio(isLow ? 1 : Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = !isLow;
```

## 验收

- 真机（中低端安卓）稳定 30fps 以上，有实测数字
- 切后台再回前台，时间不跳变、画面正常
- 长时间玩内存不涨（池与材质复用生效）
- 拾取在快速连点下不误触、不重复触发
- 关卡全 JSON 驱动，改一个数值不用改代码

## 常见坑

- 每个物体独立 `geometry`/`material`：drawcall 与显存双爆。
- 在 `render` 里 `new Vector3()`：GC 抖动，所有临时向量提到外面复用。
- 用 `scene.traverse` 每帧找对象：预存引用。
- 纹理不设 `colorSpace`：颜色发灰，来回调半天。
