# AI简历优化器 - ResumeAI Pro

> AI-Powered Resume Optimization Platform

## 项目概述

ResumeAI Pro 是一款ADHD友好的AI简历优化平台，帮助求职者和毕业生快速生成专业、简洁的简历。

### 核心功能

- **PDF简历上传**: 支持拖拽上传，自动解析
- **AI智能优化**: Claude API驱动的简历分析和优化建议
- **实时预览**: 即时查看优化效果
- **多格式导出**: PDF/Word等格式下载
- **订阅管理**: Stripe集成的灵活定价方案

### 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Next.js 14, React 18, TailwindCSS, Zustand |
| 用户服务 | Node.js, Express, Prisma, PostgreSQL |
| 简历服务 | Python, FastAPI, Claude API |
| 支付服务 | Node.js, Express, Stripe |
| 数据库 | PostgreSQL, Redis |
| 存储 | Cloudflare R2 (S3兼容) |

## 项目结构

```
aijianli/
├── apps/
│   ├── web/                    # Next.js 前端应用
│   ├── api-user/               # 用户服务 (Node.js)
│   ├── api-resume/             # 简历服务 (Python)
│   └── api-payment/            # 支付服务 (Node.js)
├── packages/
│   ├── shared/                 # 共享类型和工具
│   ├── ui/                     # UI组件库
│   └── eslint-config/          # ESLint配置
├── infra/
│   ├── docker/                 # Docker配置
│   └── terraform/              # 基础设施代码
├── docs/
│   ├── Prd.md                  # 产品需求文档
│   └── Architecture.md         # 架构设计文档
└── docker-compose.yml          # Docker Compose配置
```

## 快速开始

### 前置要求

- Node.js >= 20.0.0
- pnpm >= 8.0.0
- Python >= 3.11
- Docker & Docker Compose (可选)

### 环境配置

1. 复制环境变量模板：
```bash
cp .env.example .env
```

2. 填写必要的环境变量：
```env
# 数据库
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/aijianli"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="your-super-secret-key"

# Claude API
ANTHROPIC_API_KEY="your-anthropic-api-key"

# Stripe
STRIPE_SECRET_KEY="sk_test_xxx"
STRIPE_WEBHOOK_SECRET="whsec_xxx"
```

### 使用 Docker Compose (推荐)

```bash
# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

服务将运行在：
- Web: http://localhost:3000
- User API: http://localhost:3001
- Resume API: http://localhost:3002
- Payment API: http://localhost:3003

### 本地开发

1. 安装依赖：
```bash
pnpm install
```

2. 初始化数据库：
```bash
cd apps/api-user
pnpm db:generate
pnpm db:push
```

3. 安装Python依赖：
```bash
cd apps/api-resume
pip install -r requirements.txt
```

4. 启动开发服务器：
```bash
# 终端1: 用户服务
cd apps/api-user && pnpm dev

# 终端2: 简历服务
cd apps/api-resume && uvicorn src.main:app --reload --port 3002

# 终端3: 支付服务
cd apps/api-payment && pnpm dev

# 终端4: 前端
cd apps/web && pnpm dev
```

## API 端点

### 用户服务 (Port 3001)

| 方法 | 端点 | 描述 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| GET | /api/auth/me | 获取当前用户 |
| POST | /api/auth/logout | 登出 |
| GET | /api/user/profile | 获取用户资料 |
| PUT | /api/user/profile | 更新用户资料 |

### 简历服务 (Port 3002)

| 方法 | 端点 | 描述 |
|------|------|------|
| POST | /api/resume/upload | 上传简历 |
| GET | /api/resume/:id | 获取简历详情 |
| GET | /api/resume/:id/suggestions | 获取AI建议 |
| POST | /api/resume/:id/apply | 应用建议 |
| POST | /api/resume/:id/export | 导出简历 |

### 支付服务 (Port 3003)

| 方法 | 端点 | 描述 |
|------|------|------|
| POST | /api/subscription/create | 创建订阅 |
| GET | /api/subscription/status | 获取订阅状态 |
| POST | /api/subscription/cancel | 取消订阅 |
| POST | /api/webhook/stripe | Stripe回调 |

## 开发指南

### 代码规范

```bash
# 运行 lint
pnpm lint

# 格式化代码
pnpm format
```

### 提交规范

使用 Conventional Commits:
- `feat:` 新功能
- `fix:` 修复bug
- `docs:` 文档更新
- `refactor:` 代码重构
- `test:` 测试相关

## 部署

### 生产环境

1. 构建镜像：
```bash
docker-compose -f docker-compose.prod.yml build
```

2. 部署服务：
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### 环境变量检查清单

- [ ] DATABASE_URL (生产数据库)
- [ ] REDIS_URL (生产Redis)
- [ ] JWT_SECRET (强密钥)
- [ ] ANTHROPIC_API_KEY
- [ ] STRIPE_SECRET_KEY (生产密钥)
- [ ] STRIPE_WEBHOOK_SECRET
- [ ] R2_ACCESS_KEY_ID
- [ ] R2_SECRET_ACCESS_KEY
- [ ] RESEND_API_KEY

## 许可证

MIT License

## 联系方式

- 项目地址: [GitHub](https://github.com/your-org/aijianli)
- 问题反馈: [Issues](https://github.com/your-org/aijianli/issues)
