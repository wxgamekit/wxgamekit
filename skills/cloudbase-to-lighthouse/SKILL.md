---
name: cloudbase-to-lighthouse
description: 把微信云开发（CloudBase：数据库/云存储/云函数/定时触发器/HTTP 访问服务）迁到腾讯云轻量应用服务器自建后端：盘点清单、数据与文件导出、服务端与数据库搭建、code2session+JWT 替换云调用、客户端灰度切换与回滚、以及备案域名与合法域名配置。当用户说「云开发迁移轻量服务器」「cloudbase 转自建」「云函数改成自己的服务器」「云存储换 COS」「小程序后端自建」「云开发太贵想换」时使用。
---

# 云开发 → 轻量应用服务器 迁移

## 第一步：先判「该不该迁」

| 该迁 | 不该迁 |
| --- | --- |
| 账单按量不可预测，峰值明显高于固定包年 | 日活很低，只想省事 |
| 需要 WebSocket 长连接、队列、第三方回调 | 没有已备案域名 |
| 需要外部系统直连 API 或数据库 | 没人做运维（备份/证书/监控都算） |
| 被云函数冷启动、额度、并发卡住 | 玩法还没验证，先别动基础设施 |

判断式：**近 3 个月云开发账单峰值 ≥ 轻量固定成本 × 1.5，且你有运维能力**，才值得迁。否则先优化调用次数。

## 第二步：能力映射表（逐项对号，别漏）

| 云开发 | 自建方案 | 注意 |
| --- | --- | --- |
| 数据库（文档型 JSON） | MongoDB（Docker 单机或云数据库） | 没有 join 的写法别急着关系化，除非要事务 |
| 云存储 `cloud://` fileID | 对象存储 COS + 自定义域名 + CDN | **老数据里的 fileID 必须全部改写或建映射** |
| 云函数 | Node 服务（Express/Fastify）+ 路由 | 一个函数=一组路由，别把 30 个函数照搬成 30 个服务 |
| 云调用 `getWXContext()` | 自己 `code2session` 换 openid + 签 JWT | 绝不信任客户端传来的 openid |
| 定时触发器 | `node-cron` 或系统 crontab | **时区**：云开发按 UTC+8 配，服务器默认可能 UTC |
| HTTP 访问服务 | nginx/caddy 反代 + 443 证书 | 证书自动续期要配 |
| 静态托管 | nginx 静态目录 或 COS 静态网站 | 缓存头要设对 |

## 第三步：前置硬条件（不满足就是白干）

1. **已备案域名**：小程序 `request` 合法域名必须 HTTPS、不能带端口、不能用 IP。
2. **证书**：DV 免费证书即可，nginx 监听 443，HTTP 301 跳转。
3. **后台配置**：公众平台 → 开发管理 → 服务器域名，配 `request`、`uploadFile`、`downloadFile`，有长连接再加 `socket`。
4. **服务器规格**：1~2 核 2~4G 起步；**看清月流量包上限**，图片走 COS+CDN 而不是服务器出流量。

## 第四步：迁移六步（每步都可回滚）

**0. 现状盘点**（半天，决定后面所有工作量）

```powershell
$p='<项目>'
Select-String -Path "$p\*.js","$p\js\*.js" -Pattern 'wx\.cloud|callFunction|cloud\.database|cloud\.uploadFile|cloud://' -AllMatches | Select-Object Path,LineNumber,Line
```

产出清单：collections 列表、云函数列表、fileID 出现位置、定时任务、被外部访问的 HTTP 接口。

**1. 数据导出**：控制台按时间/`_id` 分批导出 JSON；文件用 `downloadFile` 批量拉或 COS 迁移工具。**导出后先校验条数与抽样字段**，别直接删源。

**2. 服务端起骨架**：`docker compose`（mongo + api + caddy/nginx），先只做 `/healthz` 与一条只读接口。

**3. 鉴权替换**（最容易出错的一步）

```js
// POST /login  { code }
const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${APPID}&secret=${SECRET}&js_code=${code}&grant_type=authorization_code`;
const r = await fetch(url).then(x => x.json());          // r.openid / r.session_key
if (!r.openid) return res.status(401).json({ err: r.errcode });
const token = jwt.sign({ openid: r.openid }, JWT_SECRET, { expiresIn: '30d' });
res.json({ token });
```

要点：同一 AppID 下 openid 稳定，**前提是主体与 AppID 没换**；换过主体就会拿到全新 openid，老数据全部对不上——迁移前先确认这件事。

**4. 客户端加适配层**：所有请求收拢到 `api.js`，用开关 `USE_CLOUD` 决定走 `wx.cloud` 还是 `wx.request`。先切**只读**，比对两边返回是否一致，再切写。

**5. 灰度切换**：按用户比例或白名单灰度，比对同请求结果；线上留 `X-Backend: cloud|self` 响应头便于排查。

**6. 回滚**：云开发环境**不删**，开关秒切回；数据库每日快照保留 7 天。切完观察 3 天再谈下线。

## 第五步：验证清单（逐项打勾）

- [ ] 登录链路：清缓存/换机后 openid 与迁移前一致（抽样 10 个老用户）
- [ ] 数据一致：抽 20 条记录，字段名、嵌套结构、时间格式与旧库一致
- [ ] 文件全可用：脚本对全部历史 fileID 做一次 HTTP HEAD，404 数为 0
- [ ] 定时任务：手动触发一次，日志时间与业务期望时区一致
- [ ] 压测：目标日活 × 峰值系数下 p95 < 300ms，无 5xx
- [ ] 备份与恢复：真做一次恢复演练，不是只写了文档
- [ ] 回滚演练：开关切回云开发 5 分钟内完成

## 关键坑（按踩坑概率排序）

1. **fileID 漏改**：老数据里存 `cloud://...`，前端直接当图片地址用，迁完全 404。做法：全量扫描 + 映射表 + 批量改写，别靠人工点。
2. **信任客户端 openid**：迁移时最危险的安全问题，openid 只能由服务端从 code 换。
3. **时区差 8 小时**：定时任务在 UTC 服务器上按北京时间写 cron，全部提前 8 小时跑。
4. **合法域名没配就上线**：真机报「不在合法域名列表」，工具里却不报。
5. **服务器直出图片**：月流量包几天跑完，图片必须走 COS + CDN。
6. **备案信息没同步**：换域名后小程序备案信息要同步更新，否则影响运营（以平台当期要求为准）。

## 成本对比（给结论，不给感觉）

```
云开发月账单均值 × 12  vs  轻量包年 + COS 存储/流量 + 域名证书
```
把两项写成一行数字给用户，再说「迁」还是「不迁」及理由。**没有数字就不许给迁移建议。**

## 交付

盘点清单表 + compose/nginx/证书配置 + `code2session`+JWT 实现 + 灰度与回滚方案 + 验证记录（含压测与恢复演练结果）。
