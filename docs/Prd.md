# 产品需求文档 (PRD)
## AI简历优化器 - ResumeAI Pro

> 文档版本: v1.0
> 创建日期: 2026-02-14
> 状态: 需求确认阶段

---

## 一、产品概述

### 1.1 产品愿景
打造一款ADHD友好的AI简历优化平台，帮助求职者和毕业生快速生成专业、简洁的简历，提升求职成功率。

### 1.2 目标用户
- **主要用户**: 求职者、应届毕业生
- **次要用户**: 职业转型者、自由职业者

### 1.3 核心价值主张
- **ADHD友好**: 简洁视觉设计，减少认知负担
- **AI驱动**: Claude API智能解析和优化
- **快速高效**: 2周内无限优化，助力求职季

### 1.4 商业模式
| 方案 | 价格 | 周期 | 适用场景 |
|------|------|------|----------|
| 单次优化 | $9.99 | 按次计费 | 偶尔求职者 |
| 无限优化 | $19.99 | 2周 | 活跃求职者 |

### 1.5 推广渠道
- LinkedIn精准投放
- X (Twitter) 社媒推广

---

## 二、产品路线图

### 2.1 MVP阶段 (Phase 1) - 4周
**目标**: 核心功能上线，验证商业模式

| 周次 | 里程碑 | 交付物 |
|------|--------|--------|
| W1 | 项目搭建 | 技术架构、开发环境、数据库设计 |
| W2 | 用户系统 | 注册/登录、用户中心、订阅管理 |
| W3 | 核心功能 | PDF上传、AI解析、简历优化 |
| W4 | 支付集成 | Stripe集成、订阅流程、测试上线 |

### 2.2 增长阶段 (Phase 2) - 4周
**目标**: 功能增强，用户增长

- 多模板支持
- 导出格式扩展 (PDF/Word/JSON)
- 简历版本管理
- 用户反馈系统

### 2.3 规模化阶段 (Phase 3) - 8周
**目标**: 商业扩展，生态建设

- API开放平台
- 企业版/团队版
- 简历分析报告
- 职位匹配推荐

---

## 三、MVP功能清单

### 3.1 功能优先级矩阵

| 优先级 | 功能模块 | 描述 | MVP必须 |
|--------|----------|------|---------|
| P0 | 用户注册/登录 | 邮箱+OAuth | ✅ |
| P0 | PDF简历上传 | 支持拖拽上传 | ✅ |
| P0 | AI简历解析 | Claude API解析 | ✅ |
| P0 | AI简历优化 | 内容优化建议 | ✅ |
| P0 | 简历预览 | 实时预览效果 | ✅ |
| P0 | 简历下载 | PDF格式导出 | ✅ |
| P0 | 支付系统 | Stripe集成 | ✅ |
| P1 | 多模板选择 | 3-5套基础模板 | ❌ |
| P1 | 简历版本管理 | 历史版本存储 | ❌ |
| P2 | LinkedIn导入 | 一键导入资料 | ❌ |

### 3.2 用户故事

**US-001**: 作为求职者，我想要上传PDF简历，以便AI帮我分析和优化
**US-002**: 作为求职者，我想要看到AI优化建议，以便改进我的简历内容
**US-003**: 作为求职者，我想要预览优化后的简历效果，以便决定是否采用
**US-004**: 作为求职者，我想要下载优化后的简历，以便投递给招聘方
**US-005**: 作为付费用户，我想要在2周内无限次优化简历，以便快速迭代

---

## 四、架构设计蓝图

### 4.1 系统架构概览

```
┌─────────────────────────────────────────────────────────────────┐
│                        客户端层 (Client Layer)                    │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   Web App   │  │  Mobile Web │  │   响应式设计 (ADHD友好)   │  │
│  │  (Next.js)  │  │   (PWA)     │  │   简洁视觉 / 高对比度     │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API网关层 (Gateway Layer)                    │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Next.js API Routes                    │    │
│  │         (认证 / 限流 / 路由 / 日志 / 错误处理)             │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                                  │
                    ┌─────────────┼─────────────┐
                    ▼             ▼             ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────────────┐
│   用户服务       │ │   简历服务       │ │      支付服务            │
│   (Node.js)     │ │   (Python)      │ │      (Node.js)          │
├─────────────────┤ ├─────────────────┤ ├─────────────────────────┤
│ • 注册/登录     │ │ • PDF解析       │ │ • Stripe集成            │
│ • JWT认证      │ │ • AI优化        │ │ • 订阅管理              │
│ • 用户资料      │ │ • 模板渲染      │ │ • Webhook处理           │
│ • 订阅状态      │ │ • 文件存储      │ │ • 发票生成              │
└─────────────────┘ └─────────────────┘ └─────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                      数据层 (Data Layer)                         │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │  PostgreSQL │  │    Redis    │  │     对象存储 (S3/R2)    │  │
│  │   主数据库   │  │  缓存/会话   │  │     简历文件存储        │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    外部服务层 (External Services)                 │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ Claude API  │  │   Stripe    │  │     邮件服务 (Resend)   │  │
│  │  AI解析优化  │  │  支付处理    │  │     通知/验证邮件       │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### 4.2 核心业务流程图 (Mermaid Flowchart)

```mermaid
flowchart TB
    subgraph User["👤 用户端"]
        A[用户访问网站] --> B{已登录?}
        B -->|否| C[注册/登录]
        B -->|是| D[进入工作台]
        C --> D
    end

    subgraph Upload["📤 上传流程"]
        D --> E[上传PDF简历]
        E --> F{文件验证}
        F -->|失败| G[错误提示]
        F -->|成功| H[文件存储至S3]
    end

    subgraph AI["🤖 AI处理流程"]
        H --> I[Python服务接收任务]
        I --> J[PDF文本提取]
        J --> K[Claude API分析]
        K --> L[生成优化建议]
        L --> M[结构化数据存储]
    end

    subgraph Optimization["✨ 优化流程"]
        M --> N[前端展示优化建议]
        N --> O{用户选择}
        O -->|接受建议| P[应用优化]
        O -->|手动修改| Q[编辑内容]
        P --> R[模板渲染]
        Q --> R
    end

    subgraph Export["📥 导出流程"]
        R --> S{订阅状态}
        S -->|免费用户| T[单次下载]
        S -->|付费用户| U[无限下载]
        T --> V[生成PDF]
        U --> V
        V --> W[下载完成]
    end

    subgraph Payment["💳 支付流程"]
        X[选择订阅方案] --> Y[Stripe结账]
        Y --> Z{支付结果}
        Z -->|成功| AA[激活订阅]
        Z -->|失败| AB[重试支付]
        AA --> D
    end

    G -.-> E
```

### 4.3 简历优化序列图 (Mermaid Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    participant U as 用户
    participant F as Frontend (Next.js)
    participant G as API Gateway
    participant R as Resume Service (Python)
    participant C as Claude API
    participant DB as PostgreSQL
    participant S3 as Object Storage

    U->>F: 上传PDF简历
    F->>G: POST /api/resume/upload
    G->>G: 验证JWT Token
    G->>S3: 上传文件
    S3-->>G: 返回文件URL
    G->>DB: 创建简历记录(pending)
    G-->>F: 返回resumeId
    F-->>U: 显示上传成功

    Note over G,R: 异步处理开始
    G->>R: 发送处理任务 (Queue)
    R->>S3: 下载PDF文件
    R->>R: 提取文本内容
    R->>C: 发送文本到Claude API
    Note over C: AI分析简历内容<br/>生成优化建议
    C-->>R: 返回优化建议JSON
    R->>DB: 更新简历记录(optimized)
    R->>F: WebSocket推送完成通知

    F-->>U: 显示优化完成
    U->>F: 查看优化建议
    F->>G: GET /api/resume/{id}/suggestions
    G->>DB: 查询优化建议
    DB-->>G: 返回建议数据
    G-->>F: 返回建议列表
    F-->>U: 渲染优化建议

    U->>F: 应用建议并下载
    F->>G: POST /api/resume/{id}/export
    G->>R: 请求PDF生成
    R->>R: 渲染模板生成PDF
    R->>S3: 存储生成的PDF
    R-->>G: 返回下载链接
    G-->>F: 返回下载URL
    F-->>U: 开始下载PDF
```

### 4.4 支付流程序列图

```mermaid
sequenceDiagram
    autonumber
    participant U as 用户
    participant F as Frontend
    participant G as API Gateway
    participant P as Payment Service
    participant S as Stripe
    participant DB as PostgreSQL

    U->>F: 选择订阅方案
    F->>G: POST /api/subscription/create
    G->>P: 创建订阅请求
    P->>DB: 检查现有订阅
    DB-->>P: 返回订阅状态

    alt 新订阅
        P->>S: 创建Checkout Session
        S-->>P: 返回Session URL
        P-->>G: 返回URL
        G-->>F: 重定向到Stripe
        F-->>U: 跳转支付页面

        U->>S: 完成支付
        S->>P: Webhook: checkout.session.completed
        P->>DB: 创建订阅记录
        P->>DB: 更新用户状态(premium)
        P->>F: 发送确认邮件
    else 已有订阅
        P-->>G: 返回订阅详情
        G-->>F: 显示当前订阅
    end
```

### 4.5 数据库ER图

```mermaid
erDiagram
    USERS ||--o{ RESUMES : creates
    USERS ||--o| SUBSCRIPTIONS : has
    RESUMES ||--o{ RESUME_VERSIONS : contains
    RESUMES ||--o{ AI_SUGGESTIONS : generates

    USERS {
        uuid id PK
        string email UK
        string password_hash
        string name
        enum role "free/premium/admin"
        timestamp created_at
        timestamp updated_at
    }

    RESUMES {
        uuid id PK
        uuid user_id FK
        string original_filename
        string file_url
        enum status "pending/processing/optimized/failed"
        json extracted_data
        timestamp created_at
        timestamp updated_at
    }

    RESUME_VERSIONS {
        uuid id PK
        uuid resume_id FK
        integer version_number
        json content
        string template_id
        boolean is_current
        timestamp created_at
    }

    AI_SUGGESTIONS {
        uuid id PK
        uuid resume_id FK
        enum category "content/format/keyword/grammar"
        string original_text
        string suggested_text
        string reason
        boolean is_applied
        timestamp created_at
    }

    SUBSCRIPTIONS {
        uuid id PK
        uuid user_id FK
        string stripe_subscription_id
        string stripe_customer_id
        enum plan "single/unlimited"
        enum status "active/canceled/expired"
        timestamp starts_at
        timestamp ends_at
        timestamp created_at
    }
```

---

## 五、组件交互说明

### 5.1 系统组件清单

| 层级 | 组件 | 技术栈 | 职责 |
|------|------|--------|------|
| 前端 | Web App | Next.js 14, React 18, TailwindCSS | 用户界面、页面渲染 |
| 前端 | 状态管理 | Zustand | 客户端状态管理 |
| 网关 | API Routes | Next.js API | 请求路由、认证中间件 |
| 后端 | User Service | Node.js, Express | 用户认证、资料管理 |
| 后端 | Resume Service | Python, FastAPI | PDF处理、AI集成 |
| 后端 | Payment Service | Node.js, Express | Stripe集成、订阅管理 |
| 数据 | PostgreSQL | 15.x | 主数据存储 |
| 数据 | Redis | 7.x | 缓存、会话、队列 |
| 存储 | Cloudflare R2 | - | 文件存储 |

### 5.2 组件调用关系图

```
┌──────────────────────────────────────────────────────────────────┐
│                         调用关系矩阵                               │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Web App ──────────────────────────────────────────────────────▶ │
│     │                                                            │
│     ├──▶ API Gateway (Next.js Routes)                           │
│     │         │                                                  │
│     │         ├──▶ User Service (注册/登录/资料)                  │
│     │         │         │                                        │
│     │         │         ├──▶ PostgreSQL (用户数据)               │
│     │         │         └──▶ Redis (会话缓存)                    │
│     │         │                                                  │
│     │         ├──▶ Resume Service (PDF/AI处理)                   │
│     │         │         │                                        │
│     │         │         ├──▶ Claude API (AI优化)                 │
│     │         │         ├──▶ Cloudflare R2 (文件存储)            │
│     │         │         └──▶ PostgreSQL (简历数据)               │
│     │         │                                                  │
│     │         └──▶ Payment Service (支付/订阅)                   │
│     │                   │                                        │
│     │                   ├──▶ Stripe API (支付处理)               │
│     │                   ├──▶ PostgreSQL (订阅数据)               │
│     │                   └──▶ Resend (邮件通知)                    │
│     │                                                            │
│     └──▶ WebSocket (实时通知)                                    │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### 5.3 模块间通信协议

| 通信方式 | 场景 | 协议 |
|----------|------|------|
| 同步HTTP | 用户操作、API请求 | REST/JSON |
| 异步消息 | AI处理任务、邮件发送 | Redis Queue |
| WebSocket | 实时状态推送 | Socket.io |
| Webhook | Stripe回调、外部通知 | HTTPS POST |

### 5.4 本次修改影响的模块

**新增模块**:
```
aijianli/
├── apps/
│   ├── web/                    # Next.js前端应用 (新增)
│   │   ├── app/                # App Router页面
│   │   ├── components/         # React组件
│   │   ├── hooks/              # 自定义Hooks
│   │   └── lib/                # 工具函数
│   │
│   ├── api-user/               # 用户服务 (新增)
│   │   ├── src/routes/         # API路由
│   │   ├── src/middleware/     # 认证中间件
│   │   └── src/models/         # 数据模型
│   │
│   ├── api-resume/             # 简历服务 (新增)
│   │   ├── src/routes/         # API路由
│   │   ├── src/services/       # 业务逻辑
│   │   │   ├── pdf_parser.py   # PDF解析
│   │   │   └── ai_optimizer.py # AI优化
│   │   └── src/models/         # 数据模型
│   │
│   └── api-payment/            # 支付服务 (新增)
│       ├── src/routes/         # API路由
│       ├── src/services/       # Stripe集成
│       └── src/webhooks/       # Webhook处理
│
├── packages/
│   ├── shared/                 # 共享类型/工具 (新增)
│   ├── ui/                     # UI组件库 (新增)
│   └── eslint-config/          # 代码规范 (新增)
│
├── infra/
│   ├── docker/                 # Docker配置 (新增)
│   └── terraform/              # 基础设施 (新增)
│
└── docs/
    └── Prd.md                  # 本文档 (新增)
```

---

## 六、技术选型与风险

### 6.1 技术选型详情

| 领域 | 技术选择 | 选型理由 | 替代方案 |
|------|----------|----------|----------|
| **前端框架** | Next.js 14 | App Router、SSR、API路由一体化 | Remix, Vite+React |
| **UI框架** | TailwindCSS | 快速开发、ADHD友好设计 | Chakra UI, shadcn/ui |
| **状态管理** | Zustand | 轻量、简洁、TypeScript友好 | Redux, Jotai |
| **后端(Node)** | Express | 成熟稳定、生态丰富 | Fastify, Hono |
| **后端(Python)** | FastAPI | 高性能、异步、自动文档 | Flask, Django |
| **数据库** | PostgreSQL | 可靠、JSON支持、全文搜索 | MySQL, MongoDB |
| **缓存** | Redis | 高性能、队列支持 | Memcached |
| **文件存储** | Cloudflare R2 | 零出口费、S3兼容 | AWS S3, MinIO |
| **AI服务** | Claude API | 高质量文本处理、长上下文 | OpenAI GPT-4 |
| **支付** | Stripe | 全球支付、完善订阅 | Paddle, PayPal |
| **邮件** | Resend | 开发者友好、高送达率 | SendGrid, Postmark |
| **部署** | Vercel + Fly.io | 前端Vercel、后端Fly.io | AWS, GCP |

### 6.2 技术风险分析

| 风险类别 | 风险描述 | 概率 | 影响 | 缓解措施 |
|----------|----------|------|------|----------|
| **API依赖** | Claude API响应延迟或不可用 | 中 | 高 | 实现重试机制、降级方案、缓存结果 |
| **成本控制** | AI API调用成本超预期 | 高 | 中 | 设置调用限额、优化prompt、缓存复用 |
| **PDF解析** | 复杂格式PDF解析失败 | 中 | 中 | 多种解析方案、错误提示、手动输入 |
| **支付合规** | 跨境支付税务问题 | 中 | 高 | 咨询法务、使用Stripe Tax |
| **数据安全** | 用户简历隐私泄露 | 低 | 极高 | 加密存储、访问控制、定期审计 |
| **性能瓶颈** | 高并发时AI处理排队 | 中 | 中 | 异步队列、水平扩展、CDN缓存 |
| **第三方风险** | 供应商服务中断 | 低 | 高 | 多区域部署、备份方案 |

### 6.3 成本估算 (月度)

| 项目 | 预估成本 | 说明 |
|------|----------|------|
| Claude API | $50-200 | 按使用量计费 |
| Vercel Pro | $20 | 前端托管 |
| Fly.io | $30-50 | 后端部署 |
| PostgreSQL | $15 | 托管数据库 |
| Redis | $10 | 托管缓存 |
| Cloudflare R2 | $5 | 文件存储 |
| 域名+SSL | $2 | 域名费用 |
| **总计** | **$132-332/月** | 初期预估 |

### 6.4 关键技术决策记录 (ADR)

**ADR-001: 使用微服务架构分离Python AI服务**
- 背景: PDF解析和AI处理需要Python生态库
- 决策: 将Resume Service独立为Python微服务
- 影响: 增加部署复杂度，但提高灵活性和可维护性

**ADR-002: 使用Next.js App Router**
- 背景: 需要SSR和API路由
- 决策: 采用Next.js 14 App Router模式
- 影响: 现代化架构，但需要学习新API

**ADR-003: ADHD友好的UI设计原则**
- 背景: 目标用户包含ADHD人群
- 决策: 采用高对比度、简洁布局、减少干扰的设计
- 影响: 差异化竞争、更广的用户覆盖

---

## 七、UI/UX设计规范

### 7.1 ADHD友好设计原则

| 原则 | 实现方式 |
|------|----------|
| **简洁视觉** | 单列布局、大量留白、限制颜色 |
| **清晰导航** | 面包屑、进度指示器、明确CTA |
| **减少干扰** | 隐藏次要功能、渐进式表单 |
| **即时反馈** | 加载动画、状态提示、错误高亮 |
| **一致性** | 统一组件、重复模式 |

### 7.2 设计系统

```
颜色系统:
- 主色: #2563EB (蓝色 - 专业、信任)
- 成功: #10B981 (绿色)
- 警告: #F59E0B (橙色)
- 错误: #EF4444 (红色)
- 背景: #FFFFFF / #F9FAFB
- 文字: #111827 / #6B7280

字体:
- 标题: Inter (600-700)
- 正文: Inter (400-500)

间距系统: 4px基准 (4/8/12/16/24/32/48/64)
```

---

## 八、验收标准

### 8.1 功能验收

- [ ] 用户可以注册并登录
- [ ] 用户可以上传PDF简历
- [ ] 系统可以解析PDF内容
- [ ] AI可以生成优化建议
- [ ] 用户可以预览优化结果
- [ ] 用户可以下载优化后的简历
- [ ] 用户可以完成支付订阅
- [ ] 付费用户享有无限优化权益

### 8.2 性能指标

| 指标 | 目标值 |
|------|--------|
| 页面加载时间 | < 2s |
| PDF上传响应 | < 3s |
| AI优化处理 | < 30s |
| API响应时间 | < 200ms (P95) |
| 可用性 | > 99.5% |

### 8.3 安全要求

- [ ] 所有API需要认证
- [ ] 敏感数据加密存储
- [ ] HTTPS强制
- [ ] CSP头部配置
- [ ] Rate Limiting
- [ ] 输入验证和XSS防护

---

## 九、附录

### 9.1 API端点清单

| 方法 | 端点 | 描述 | 认证 |
|------|------|------|------|
| POST | /api/auth/register | 用户注册 | 否 |
| POST | /api/auth/login | 用户登录 | 否 |
| GET | /api/user/profile | 获取用户资料 | 是 |
| POST | /api/resume/upload | 上传简历 | 是 |
| GET | /api/resume/:id | 获取简历详情 | 是 |
| GET | /api/resume/:id/suggestions | 获取优化建议 | 是 |
| POST | /api/resume/:id/export | 导出简历 | 是 |
| POST | /api/subscription/create | 创建订阅 | 是 |
| POST | /api/webhooks/stripe | Stripe回调 | 否 |

### 9.2 术语表

| 术语 | 定义 |
|------|------|
| ADHD | 注意力缺陷多动障碍 |
| MVP | 最小可行产品 |
| OCR | 光学字符识别 |
| JWT | JSON Web Token |

### 9.3 参考链接

- [Claude API文档](https://docs.anthropic.com)
- [Stripe文档](https://stripe.com/docs)
- [Next.js文档](https://nextjs.org/docs)

---

## 文档历史

| 版本 | 日期 | 修改人 | 修改内容 |
|------|------|--------|----------|
| v1.0 | 2026-02-14 | Claude | 初始版本，完成需求确认 |

---

> **状态**: ✅ 需求已确认，等待开发启动指令
