---
name: unity-ecs-guide
license: MIT
description: Unity DOTS/ECS 实操指南：什么时候才值得上 ECS、Component 与 System 的划分粒度、Baker 与预制体转换、Jobs/Burst 的边界、以及怎么用数据证明性能真的变好了。当用户说「Unity ECS」「DOTS」「上万个实体卡」「Burst」「Job System」时使用。不适用于普通 Unity 小项目（那里用 MonoBehaviour 更快出活）。
---

# Unity ECS 实操

## 第一问：你真的需要 ECS 吗

| 场景 | 建议 |
| --- | --- |
| 实体 < 1000、逻辑简单 | **别上 ECS**，MonoBehaviour 更快出活 |
| 实体 5000+ 且每帧都要更新 | 值得，ECS 的批量与缓存友好能拉开差距 |
| 大量相同行为的单位（弹幕、粒子群、单位海） | 值得 |
| 团队没人写过 ECS、工期紧 | 别上，学习成本会吃掉全部收益 |

**先量再上**：先在 MonoBehaviour 下测出瓶颈（Profiler 里 `Update` 占比与前 3 个耗时函数），确认瓶颈在「数量 × 每帧更新」，才谈 ECS。

## 划分粒度

- **Component 只放数据**，不放方法、不放引用大对象。
- 一个 Component 尽量 ≤ 64 字节（缓存行友好），字段用 `float3`、`int` 这类值类型。
- **按「查询方式」划分，不按「业务对象」划分**：`Position + Velocity` 会被同一个 System 一起读，就该同组；`Health` 只有受伤时才读，单独放。
- System 一个只做一件事：移动、碰撞检测、伤害结算、渲染同步。

```csharp
// 数据
public struct Velocity : IComponentData { public float3 Value; }

// 系统：只做移动
[BurstCompile]
public partial struct MoveSystem : ISystem
{
    [BurstCompile]
    public void OnUpdate(ref SystemState state)
    {
        float dt = SystemAPI.Time.DeltaTime;
        foreach (var (t, v) in SystemAPI.Query<RefRW<LocalTransform>, RefRO<Velocity>>())
            t.ValueRW.Position += v.ValueRO.Value * dt;
    }
}
```

## Baker 与预制体

- 用 Baker 把场景里的 GameObject 转成实体，**不要在运行时手动拼实体**（除了动态生成的子弹）。
- 预制体上只挂「要转成数据的组件」，表现层（模型、材质）走渲染相关组件。
- 转换后的实体数量与结构用 Entities Hierarchy 窗口核对一遍，别凭想象。

## Jobs / Burst 的边界

能上 Burst 的：纯数学、无托管分配、无 `Debug.Log`、无引用类型字段。
不能上：访问 `GameObject`、`Transform`、字符串、LINQ、闭包捕获。

**先用 `SystemAPI.Query` 写好，再考虑 ScheduleParallel**；Burst 编译失败时逐条看报错，不要靠删特性绕过。

## 性能验证（必须做，否则等于没上）

1. Profiler 里记录：实体数、`OnUpdate` 总耗时、主线程 vs Worker 占比。
2. 同一场景分别用 MonoBehaviour 与 ECS 实现，跑同一数量级，给两组数字。
3. 关注 **结构变更（structural change）**：`AddComponent`/`DestroyEntity` 每帧大量发生会让性能反而不如 MonoBehaviour。用 `EntityCommandBuffer` 批量延后处理。

## 常见坑

- 每个实体一个 System：调度开销大于收益。
- Component 里塞 `string`、`List<>`：立刻失去 Burst 与缓存优势。
- 每帧 `DestroyEntity` 上千个：结构变更爆炸，改对象池 + 禁用标记。
- 用 ECS 做 UI：UI 走 UGUI/UI Toolkit，别硬套。
- 只在小数据量下对比就下结论：ECS 的优势在量级，100 个实体看不出差别。

## 交付

```
结论：该上 / 不该上（附瓶颈数据）
划分：Component 列表（字段+大小）、System 列表（职责+更新频率）
验证：实体数 | MonoBehaviour 耗时 | ECS 耗时 | 主线程占比
风险：结构变更热点、Burst 不兼容点
```
