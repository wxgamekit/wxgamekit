---
name: collection-habit-game-core
description: 收集类与习惯养成小游戏的内核：签到/连击/掉落/图鉴/成长曲线/防作弊时间的配置与可运行代码，含数值公式与存档结构。当用户说「收集玩法」「签到连击」「习惯养成内核」「图鉴系统」「掉落概率」「成长数值」时使用。这不是美术与界面技能。
---

# 收集类 · 习惯养成内核

## 内核四件套

1. **签到与连击**：日签到给基础奖励，连续 N 天额外奖励，断签规则要明确。
2. **掉落**：概率表 + 保底，权重可配置。
3. **图鉴**：去重收集，集齐档位给里程碑奖励。
4. **成长曲线**：等级所需经验随等级递增，避免线性导致后期无感。

## 配置表（所有数值集中在顶部，方便手改）

```js
// config.js
module.exports = {
  signBase: 10,                    // 每日签到基础奖励
  streakBonus: [0, 5, 10, 20, 40], // 连击 1/2/3/4/5+ 天额外奖励
  streakCap: 5,                    // 连击加成封顶
  drop: [
    { id: 'common', w: 70 },
    { id: 'rare', w: 25 },
    { id: 'epic', w: 5 }
  ],
  pity: { epic: 20 },              // 20 抽必出 epic
  expBase: 50,
  expGrow: 1.15,                   // 每级所需经验 = expBase * expGrow^(lv-1)
  dailyCap: 300                    // 单日可获得上限，防刷
};
```

## 核心实现（可直接放进项目）

```js
// core.js
const C = require('./config');

// 本地日期字符串，按设备时区；跨天以本地 0 点为界
function todayStr(d = new Date()) {
  const p = n => (n < 10 ? '0' + n : '' + n);
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

function diffDays(a, b) { // b - a 的天数
  const da = new Date(a + 'T00:00:00'), db = new Date(b + 'T00:00:00');
  return Math.round((db - da) / 86400000);
}

// 签到：返回 {reward, streak, first}
function signIn(state, now = new Date()) {
  const t = todayStr(now);
  if (state.lastSign === t) return { reward: 0, streak: state.streak, first: false };
  const gap = state.lastSign ? diffDays(state.lastSign, t) : 999;
  state.streak = gap === 1 ? state.streak + 1 : 1;
  state.lastSign = t;
  const extra = C.streakBonus[Math.min(state.streak, C.streakCap) - 1] || 0;
  const reward = Math.min(C.signBase + extra, C.dailyCap);
  state.coins += reward;
  return { reward, streak: state.streak, first: true };
}

// 掉落：权重累积 + 保底
function roll(state, rand = Math.random) {
  state.sinceEpic = (state.sinceEpic || 0) + 1;
  let pick;
  if (state.sinceEpic >= C.pity.epic) pick = 'epic';
  else {
    const total = C.drop.reduce((s, x) => s + x.w, 0);
    let r = rand() * total;
    for (const x of C.drop) { r -= x.w; if (r <= 0) { pick = x.id; break; } }
    pick = pick || C.drop[C.drop.length - 1].id;
  }
  if (pick === 'epic') state.sinceEpic = 0;
  state.bag[pick] = (state.bag[pick] || 0) + 1;
  return pick;
}

// 加经验：返回升了几级
function addExp(state, exp) {
  state.exp += exp;
  let ups = 0;
  while (state.exp >= needExp(state.level)) {
    state.exp -= needExp(state.level);
    state.level += 1;
    ups += 1;
  }
  return ups;
}
function needExp(lv) { return Math.round(C.expBase * Math.pow(C.expGrow, lv - 1)); }

module.exports = { signIn, roll, addExp, needExp, todayStr };
```

## 存档结构

```json
{
  "coins": 0, "level": 1, "exp": 0,
  "streak": 0, "lastSign": null,
  "sinceEpic": 0, "bag": {},
  "collection": { "common": 0, "rare": 0, "epic": 0 },
  "createdAt": "2026-12-26"
}
```

## 防作弊（本地存档必做）

- 时间回拨检测：若 `now < state.lastSign` 的日期，判为异常，奖励照给但不计连击。
- 单日上限 `dailyCap` 拦刷。
- 连击只认「本地日期差 = 1」，不认时间戳差。
- 需要强一致时（多端同步、排行榜）才上服务端，别过早引入。

## 验收（写测试，别只看界面）

- 连续签到 7 天，奖励序列符合配置，第 5 天后不涨。
- 断签 1 天，连击归 1。
- 保底触发：连抽 20 次必出 epic。
- 加经验跨两级，`level` 与剩余 `exp` 正确。
- 同一天重复签到返回 `first: false` 且不加币。

## 常见坑

- 用 `Date.now()` 差值算签到，跨时区/夏令时就错；用本地日期字符串。
- 概率表用 `Math.round(w * Math.random())`，会漏掉最后一档；必须累积权重。
- 保底计数没存盘，重进就归零。
- 成长用线性公式，20 级后就没人练了。
