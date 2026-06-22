# Cloudflare Free Tier Dashboard

Cloudflare 免费额度实时看板，支持用量监控、趋势图表、预警提醒。

## 功能

- **用量监控** — Workers / KV / R2 / D1 / Pages / Images / AI 推理请求
- **趋势图表** — Chart.js 绘制，支持按服务筛选和时间范围切换
- **预警规则** — 自定义阈值百分比，到达预警线自动推送
- **通知渠道** — Telegram Bot + Server酱（方糖推送）
- **暗色主题** — 响应式 UI，移动端适配

## 免费额度参考

| 服务 | 免费限额 |
|------|---------|
| Workers 请求 | 100,000 次/天 |
| KV 存储 | 10 GB |
| KV 读取 | 100,000 次/天 |
| R2 存储 | 10 GB |
| R2 Class A/B | 1,000,000 次/月 |
| D1 存储 | 5 GB |
| D1 读取 | 5,000,000 次/天 |
| Pages 构建 | 500 次/月 |
| AI 推理 | 10,000 次/天 |

## 快速开始

### 1. 创建 Cloudflare API Token

前往 [dash.cloudflare.com/profile/api-tokens](https://dash.cloudflare.com/profile/api-tokens) → Create Token → Custom token

权限：
- `Account` → `Workers Scripts` → `Read`
- `Account` → `Workers KV Storage` → `Read`
- `Account` → `Workers R2 Storage` → `Read`
- `Account` → `D1` → `Read`
- `Account` → `Workers AI` → `Read`
- `Zone` → `Zone` → `Read`

### 2. 安装依赖

```bash
npm install
```

### 3. 配置

复制配置模板并填入你的信息：

```bash
cp wrangler.example.toml wrangler.toml
```

编辑 `wrangler.toml`，填入 Account ID、D1 和 KV 的 ID（第 4 步创建后获得）。

### 4. 创建资源

```bash
npx wrangler d1 create cf-dashboard-db
npx wrangler kv namespace create SETTINGS_KV
```

将返回的 ID 填入 `wrangler.toml`。

### 5. 初始化数据库

```bash
npm run db:init:remote
```

### 6. 设置 API Token

```bash
npx wrangler secret put CF_API_TOKEN
```

粘贴你的 Cloudflare API Token。

### 7. 部署

```bash
npm run deploy
```

## 本地开发

```bash
cp wrangler.example.toml .dev.vars  # 填入真实 token
npm run dev
# 打开 http://localhost:8787
```

## 项目结构

```
src/
├── index.js           # Worker 入口 + 路由
├── cf-api.js          # Cloudflare API 客户端 + 用量采集
├── dashboard.js       # 仪表盘 UI (暗色主题)
├── alerts.js          # 预警检查逻辑
└── notifications.js   # Telegram + Server酱 推送
schema.sql             # D1 数据库表结构
wrangler.example.toml  # 配置模板
```

## License

MIT
