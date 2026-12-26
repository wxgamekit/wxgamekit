---
name: godot-gdscript-guide
license: MIT
description: Godot 4 GDScript 实操指南：节点树组织、信号与解耦、状态机写法、资源与场景实例化、物理与输入、以及 GDScript 特有的性能坑。当用户说「Godot」「GDScript」「节点怎么组织」「信号怎么用」「Godot 性能」时使用。不涉及 C# 版 Godot 的 .NET 细节。
---

# Godot 4 · GDScript 实操

## 节点树怎么组织

原则：**场景即预制体，越扁平越好**。

```
Player (CharacterBody2D)
├── Sprite2D
├── CollisionShape2D
├── AnimationPlayer
└── StateMachine (Node)
    ├── Idle / Run / Jump / Hurt   # 每个状态一个 Node + 脚本
```

- 一个场景只做一件事；玩家、敌人、子弹、UI 各是一个独立 `.tscn`。
- 深层嵌套（> 5 层）通常是设计问题，用 `@export` 引用来扁平化。
- 跨场景通信走信号或全局单例（Autoload），不要 `get_node("../../..")` 硬爬。

## 信号：解耦的主要手段

```gdscript
# 发出方：只声明「发生了什么」，不关心谁听
signal died(who: Node)

func take_damage(amount: int) -> void:
    hp -= amount
    if hp <= 0:
        died.emit(self)
```

```gdscript
# 接收方：监听，不反向依赖
func _ready() -> void:
    player.died.connect(_on_player_died)
```

规则：
- 信号名用过去式（`died`、`collected`、`level_cleared`），表示已发生。
- 不要在信号回调里做重活，回调只改状态，逻辑放 `_process` 或状态机。
- 同一信号连多次会触发多次，注意 `is_connected` 或用 `CONNECT_ONE_SHOT`。

## 状态机（别用一堆 bool）

```gdscript
class_name State extends Node
var machine: StateMachine

func enter() -> void: pass
func exit() -> void: pass
func update(delta: float) -> void: pass
func physics_update(delta: float) -> void: pass
```

```gdscript
class_name StateMachine extends Node
@export var initial: State
var current: State

func _ready() -> void:
    for c in get_children():
        if c is State:
            c.machine = self
    _switch(initial)

func _switch(next: State) -> void:
    if current: current.exit()
    current = next
    current.enter()

func _physics_process(delta: float) -> void:
    current.physics_update(delta)
```

bool 堆（`is_jumping`、`is_attacking`、`can_move`）组合起来必然出现互斥冲突，状态机从结构上消灭这类 bug。

## 资源与实例化

```gdscript
const BULLET := preload("res://scenes/bullet.tscn")   # 编译期，路径写死可用
var scene: PackedScene = load("res://scenes/enemy.tscn")  # 运行期，可换

var b := BULLET.instantiate()
b.position = muzzle.global_position
add_child(b)
```

- 频繁生成的（子弹、粒子）用对象池：`queue_free()` 有延迟，密集生成会堆。
- 资源路径大小写敏感，Windows 上不报错、导出到 Linux/Android 就崩——统一小写。
- 大数据用 `Resource` 自定义类型存 `.tres`，比 JSON 快且能在编辑器里改。

## 输入

```gdscript
func _physics_process(delta: float) -> void:
    var dir := Input.get_vector("left", "right", "up", "down")
    velocity = dir * speed
    move_and_slide()
```

- 输入在 `_physics_process` 里读，`_process` 里只做表现。
- 用 Input Map 定义动作名，不要在代码里写死键位（移植到手柄/触屏会返工）。

## 性能坑（GDScript 特有）

| 坑 | 后果 | 改法 |
| --- | --- | --- |
| 每帧 `get_node()` / `$Path` | 路径查找开销大 | `@onready var x = $Path` |
| 每帧 `new Array()`/字符串拼接 | GC 抖动 | 提到外面复用 |
| 大量 `_process` 空实现 | 每节点都有调度开销 | 不需要的关掉 `set_process(false)` |
| 每个子弹一个脚本 | 节点数爆炸 | 用一个管理器 + 数据数组 |
| 频繁 `queue_free` + `instantiate` | 卡顿尖峰 | 对象池 |

## 导出到手机前的检查

- [ ] 渲染后端在目标设备可用（移动端优先 Compatibility 渲染器）
- [ ] 纹理导入设置：过滤关闭（像素风）、压缩格式按平台
- [ ] 所有资源路径小写、无中文
- [ ] 触屏输入映射已配置，不依赖键盘
- [ ] 真机跑 3 分钟无内存增长

## 验收

- 同一场景在编辑器与真机帧率差异有数字记录
- 状态机能覆盖「受击打断攻击」「跳跃中受伤」这类交叉情况
- 信号连接数量不随游戏时长增长（断连或一次性连接）
