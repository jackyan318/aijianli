# 架构设计文档
## AI简历优化器 - ResumeAI Pro

> 版本: v1.0
> 更新日期: 2026-02-14

---

## 一、系统架构总览

### 1.1 分层架构图

```
┌─────────────────────────────────────────────────────────────────────┐
│                         表现层 (Presentation)                        │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    Next.js Web Application                   │   │
│  │         React 18 + TailwindCSS + Zustand + Socket.io        │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         网关层 (Gateway)                             │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                  Next.js API Routes / Middleware             │   │
│  │        JWT认证 / 请求限流 / 日志记录 / 错误处理 / 路由分发      │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
            ┌───────────────────────┼───────────────────────┐
            ▼                       ▼                       ▼
┌───────────────────┐   ┌───────────────────┐   ┌───────────────────┐
│    用户服务        │   │    简历服务        │   │    支付服务        │
│    (Node.js)      │   │    (Python)       │   │    (Node.js)      │
│                   │   │                   │   │                   │
│  • Express.js     │   │  • FastAPI        │   │  • Express.js     │
│  • JWT认证        │   │  • PyPDF2         │   │  • Stripe SDK     │
│  • bcrypt加密     │   │  • Claude SDK     │   │  • Webhook处理    │
└───────────────────┘   └───────────────────┘   └───────────────────┘
            │                       │                       │
            └───────────────────────┼───────────────────────┘
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         数据层 (Data)                                │
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────────────────┐   │
│  │ PostgreSQL  │   │    Redis    │   │   Cloudflare R2 (S3)    │   │
│  │   主数据库   │   │  缓存/队列   │   │      文件存储            │   │
│  └─────────────┘   └─────────────┘   └─────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      外部服务层 (External)                           │
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────────────────┐   │
│  │ Claude API  │   │   Stripe    │   │      Resend             │   │
│  │  AI文本处理  │   │   支付处理   │   │      邮件服务            │   │
│  └─────────────┘   └─────────────┘   └─────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 二、核心业务流程图

### 2.1 简历优化完整流程 (Flowchart)

```mermaid
flowchart TB
    subgraph 入口["🚀 用户入口"]
        Start([用户访问]) --> CheckAuth{已登录?}
        CheckAuth -->|否| Register[注册/登录]
        CheckAuth -->|是| Dashboard[进入工作台]
        Register --> Dashboard
    end

    subgraph 上传["📤 简历上传"]
        Dashboard --> Upload[选择PDF文件]
        Upload --> Validate{格式验证}
        Validate -->|失败| Error1[提示错误]
        Validate -->|成功| Encrypt[文件加密]
        Encrypt --> S3Upload[上传至R2]
        S3Upload --> CreateRecord[创建简历记录]
        Error1 -.-> Upload
    end

    subgraph 处理["⚙️ 后台处理"]
        CreateRecord --> Queue[加入处理队列]
        Queue --> Worker[Worker获取任务]
        Worker --> Download[下载PDF]
        Download --> Parse[PDF文本提取]
        Parse --> ParseCheck{提取成功?}
        ParseCheck -->|失败| Manual[提示手动输入]
        ParseCheck -->|成功| PreparePrompt[准备AI提示词]
    end

    subgraph AI["🤖 AI优化"]
        PreparePrompt --> ClaudeCall[调用Claude API]
        ClaudeCall --> ParseResponse[解析响应]
        ParseResponse --> ValidateAI{内容有效?}
        ValidateAI -->|否| Retry[重试/降级]
        ValidateAI -->|是| Structure[结构化存储]
        Retry --> ClaudeCall
    end

    subgraph 展示["👀 结果展示"]
        Structure --> Notify[WebSocket推送通知]
        Notify --> ShowResult[显示优化结果]
        ShowResult --> Review[用户审阅建议]
        Review --> Decision{用户决定}
        Decision -->|接受| Apply[应用建议]
        Decision -->|修改| Edit[手动编辑]
        Decision -->|忽略| Skip[跳过建议]
    end

    subgraph 导出["📥 简历导出"]
        Apply --> CheckPlan{订阅状态}
        Edit --> CheckPlan
        Skip --> CheckPlan
        CheckPlan -->|免费| SingleDL[单次下载]
        CheckPlan -->|付费| UnlimitedDL[无限下载]
        SingleDL --> Render[渲染PDF]
        UnlimitedDL --> Render
        Render --> Store[存储生成的PDF]
        Store --> Download2[用户下载]
    end

    subgraph 支付["💳 订阅支付"]
        PP[升级套餐] --> SelectPlan[选择方案]
        SelectPlan --> Stripe[Stripe结账]
        Stripe --> PayResult{支付结果}
        PayResult -->|成功| Activate[激活订阅]
        PayResult -->|失败| RetryPay[重试支付]
        Activate --> UpdateUser[更新用户状态]
        UpdateUser --> Dashboard
    end

    Manual -.-> Upload
    RetryPay -.-> Stripe
```

### 2.2 支付订阅流程 (Flowchart)

```mermaid
flowchart LR
    subgraph 用户操作
        A[选择套餐] --> B{套餐类型}
        B -->|$9.99| C[单次优化]
        B -->|$19.99/2周| D[无限优化]
    end

    subgraph Stripe处理
        C --> E[创建Payment Intent]
        D --> F[创建Subscription]
        E --> G[支付页面]
        F --> G
        G --> H{支付状态}
        H -->|成功| I[Webhook确认]
        H -->|失败| J[错误处理]
    end

    subgraph 系统更新
        I --> K[验证签名]
        K --> L[更新数据库]
        L --> M[发送确认邮件]
        M --> N[激活用户权益]
    end
```

---

## 三、序列图

### 3.1 用户认证流程

```mermaid
sequenceDiagram
    autonumber
    participant U as 用户
    participant F as Frontend
    participant G as API Gateway
    participant US as User Service
    participant DB as PostgreSQL
    participant R as Redis

    Note over U,DB: 注册流程
    U->>F: 填写注册表单
    F->>G: POST /api/auth/register
    G->>G: 验证请求数据
    G->>US: 转发注册请求
    US->>DB: 检查邮箱是否存在
    DB-->>US: 返回查询结果

    alt 邮箱已存在
        US-->>G: 400 邮箱已被注册
        G-->>F: 返回错误信息
        F-->>U: 显示错误提示
    else 邮箱可用
        US->>US: 密码加密(bcrypt)
        US->>DB: 创建用户记录
        US->>US: 生成JWT Token
        US->>R: 存储会话信息
        US-->>G: 201 返回Token
        G-->>F: 设置Cookie + 返回用户信息
        F-->>U: 跳转到工作台
    end

    Note over U,DB: 登录流程
    U->>F: 填写登录表单
    F->>G: POST /api/auth/login
    G->>US: 转发登录请求
    US->>DB: 查询用户
    DB-->>US: 返回用户数据
    US->>US: 验证密码

    alt 密码正确
        US->>US: 生成JWT Token
        US->>R: 存储会话
        US-->>G: 200 返回Token
        G-->>F: 设置Cookie
        F-->>U: 登录成功
    else 密码错误
        US-->>G: 401 密码错误
        G-->>F: 返回错误
        F-->>U: 显示错误提示
    end
```

### 3.2 简历上传与AI处理

```mermaid
sequenceDiagram
    autonumber
    participant U as 用户
    participant F as Frontend
    participant G as API Gateway
    participant RS as Resume Service
    participant Q as Redis Queue
    participant Claude as Claude API
    participant S3 as Cloudflare R2
    participant DB as PostgreSQL

    U->>F: 选择PDF文件
    F->>F: 本地文件验证
    F->>G: POST /api/resume/upload (multipart)
    G->>G: 验证JWT + 文件类型
    G->>S3: 上传加密文件
    S3-->>G: 返回file_url
    G->>DB: 创建resume记录 (status: pending)
    DB-->>G: 返回resume_id
    G->>Q: 添加处理任务到队列
    G-->>F: 202 返回resume_id
    F-->>U: 显示处理中状态

    Note over Q,RS: 异步处理开始
    Q->>RS: Worker获取任务
    RS->>S3: 下载PDF文件
    S3-->>RS: 返回文件内容
    RS->>RS: PDF文本提取
    RS->>RS: 文本预处理

    RS->>Claude: POST /v1/messages (分析请求)
    Note over Claude: 系统提示: 简历分析专家<br/>用户内容: 提取的文本
    Claude-->>RS: 返回分析结果JSON

    RS->>RS: 解析优化建议
    RS->>DB: 更新resume (status: optimized)
    RS->>DB: 存储suggestions
    RS->>Q: 任务完成通知
    Q->>F: WebSocket推送完成

    F-->>U: 显示"优化完成"通知
    U->>F: 点击查看结果
    F->>G: GET /api/resume/{id}
    G->>DB: 查询简历数据
    DB-->>G: 返回完整数据
    G-->>F: 返回简历详情
    F-->>U: 展示优化建议
```

### 3.3 订阅支付流程

```mermaid
sequenceDiagram
    autonumber
    participant U as 用户
    participant F as Frontend
    participant G as API Gateway
    participant PS as Payment Service
    participant Stripe as Stripe API
    participant DB as PostgreSQL
    participant Email as Resend

    U->>F: 点击"升级"按钮
    F->>G: POST /api/subscription/create
    G->>PS: 创建订阅请求
    PS->>DB: 检查现有订阅

    alt 已有有效订阅
        DB-->>PS: 返回订阅信息
        PS-->>G: 409 已有订阅
        G-->>F: 提示已有订阅
        F-->>U: 显示当前订阅状态
    else 无有效订阅
        DB-->>PS: 无订阅
        PS->>Stripe: 创建Customer (如不存在)
        Stripe-->>PS: 返回customer_id
        PS->>Stripe: 创建Checkout Session
        Stripe-->>PS: 返回session_url
        PS->>DB: 临时存储pending订阅
        PS-->>G: 返回session_url
        G-->>F: 返回跳转URL
        F->>Stripe: 重定向到Stripe
        F-->>U: 显示支付页面

        U->>Stripe: 完成支付
        Stripe->>PS: Webhook: checkout.session.completed
        PS->>PS: 验证Webhook签名
        PS->>DB: 创建订阅记录
        PS->>DB: 更新用户role为premium
        PS->>Email: 发送确认邮件
        Email-->>U: 收到确认邮件
        PS-->>Stripe: 200 OK
        Stripe->>F: 重定向到成功页面
        F-->>U: 显示订阅成功
    end
```

---

## 四、数据模型

### 4.1 ER图

```mermaid
erDiagram
    USERS ||--o{ RESUMES : "创建"
    USERS ||--o| SUBSCRIPTIONS : "订阅"
    RESUMES ||--o{ RESUME_VERSIONS : "版本"
    RESUMES ||--o{ AI_SUGGESTIONS : "建议"

    USERS {
        uuid id PK "用户ID"
        string email UK "邮箱(唯一)"
        string password_hash "密码哈希"
        string name "用户名"
        string avatar_url "头像URL"
        enum role "角色: free/premium/admin"
        json preferences "用户偏好设置"
        timestamp created_at "创建时间"
        timestamp updated_at "更新时间"
        timestamp last_login_at "最后登录"
    }

    RESUMES {
        uuid id PK "简历ID"
        uuid user_id FK "所属用户"
        string original_filename "原始文件名"
        string file_url "存储URL"
        integer file_size "文件大小(bytes)"
        enum status "状态"
        json extracted_data "提取的结构化数据"
        json metadata "元信息"
        timestamp created_at "创建时间"
        timestamp updated_at "更新时间"
    }

    RESUME_VERSIONS {
        uuid id PK "版本ID"
        uuid resume_id FK "关联简历"
        integer version_number "版本号"
        json content "版本内容"
        string template_id "使用的模板"
        boolean is_current "是否当前版本"
        timestamp created_at "创建时间"
    }

    AI_SUGGESTIONS {
        uuid id PK "建议ID"
        uuid resume_id FK "关联简历"
        enum category "类别"
        string section "简历部分"
        text original_text "原始文本"
        text suggested_text "建议文本"
        text reason "建议原因"
        integer priority "优先级"
        boolean is_applied "是否已应用"
        timestamp created_at "创建时间"
    }

    SUBSCRIPTIONS {
        uuid id PK "订阅ID"
        uuid user_id FK "所属用户"
        string stripe_subscription_id "Stripe订阅ID"
        string stripe_customer_id "Stripe客户ID"
        enum plan "套餐类型"
        enum status "订阅状态"
        decimal amount "金额"
        string currency "货币"
        timestamp current_period_start "当前周期开始"
        timestamp current_period_end "当前周期结束"
        timestamp canceled_at "取消时间"
        timestamp created_at "创建时间"
        timestamp updated_at "更新时间"
    }
```

### 4.2 数据库Schema (PostgreSQL)

```sql
-- 用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100),
    avatar_url TEXT,
    role VARCHAR(20) DEFAULT 'free' CHECK (role IN ('free', 'premium', 'admin')),
    preferences JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login_at TIMESTAMP WITH TIME ZONE
);

-- 简历表
CREATE TABLE resumes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    original_filename VARCHAR(255),
    file_url TEXT NOT NULL,
    file_size INTEGER,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'optimized', 'failed')),
    extracted_data JSONB,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 简历版本表
CREATE TABLE resume_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resume_id UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    content JSONB NOT NULL,
    template_id VARCHAR(50) DEFAULT 'default',
    is_current BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(resume_id, version_number)
);

-- AI建议表
CREATE TABLE ai_suggestions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resume_id UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
    category VARCHAR(50) CHECK (category IN ('content', 'format', 'keyword', 'grammar', 'achievement')),
    section VARCHAR(100),
    original_text TEXT,
    suggested_text TEXT,
    reason TEXT,
    priority INTEGER DEFAULT 5,
    is_applied BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 订阅表
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    stripe_subscription_id VARCHAR(255) UNIQUE,
    stripe_customer_id VARCHAR(255),
    plan VARCHAR(20) CHECK (plan IN ('single', 'unlimited')),
    status VARCHAR(20) CHECK (status IN ('active', 'canceled', 'expired', 'past_due')),
    amount DECIMAL(10, 2),
    currency VARCHAR(3) DEFAULT 'USD',
    current_period_start TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    canceled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_resumes_user_id ON resumes(user_id);
CREATE INDEX idx_resumes_status ON resumes(status);
CREATE INDEX idx_resume_versions_resume_id ON resume_versions(resume_id);
CREATE INDEX idx_ai_suggestions_resume_id ON ai_suggestions(resume_id);
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
```

---

## 五、API设计

### 5.1 RESTful API端点

```
API Base URL: /api/v1

认证相关 (/auth)
├── POST   /register          # 用户注册
├── POST   /login             # 用户登录
├── POST   /logout            # 用户登出
├── POST   /refresh           # 刷新Token
└── POST   /forgot-password   # 忘记密码

用户相关 (/user)
├── GET    /profile           # 获取用户资料
├── PUT    /profile           # 更新用户资料
├── GET    /subscription      # 获取订阅状态
└── DELETE /account           # 删除账户

简历相关 (/resumes)
├── GET    /                  # 获取简历列表
├── POST   /upload            # 上传新简历
├── GET    /:id               # 获取简历详情
├── PUT    /:id               # 更新简历内容
├── DELETE /:id               # 删除简历
├── GET    /:id/suggestions   # 获取AI建议
├── POST   /:id/apply         # 应用建议
├── POST   /:id/export        # 导出简历
└── GET    /:id/versions      # 获取版本历史

订阅相关 (/subscription)
├── POST   /create            # 创建订阅
├── POST   /cancel            # 取消订阅
├── GET    /status            # 订阅状态
└── POST   /webhook/stripe    # Stripe回调
```

### 5.2 请求/响应示例

**POST /api/v1/resume/upload**
```json
// Request
{
  "file": "<binary>",
  "filename": "my_resume.pdf"
}

// Response 202
{
  "success": true,
  "data": {
    "resume_id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "pending",
    "message": "简历已上传，正在处理中..."
  }
}
```

**GET /api/v1/resumes/:id/suggestions**
```json
// Response 200
{
  "success": true,
  "data": {
    "resume_id": "550e8400-e29b-41d4-a716-446655440000",
    "suggestions": [
      {
        "id": "660e8400-e29b-41d4-a716-446655440001",
        "category": "content",
        "section": "experience",
        "original_text": "负责项目开发",
        "suggested_text": "主导并完成了3个核心项目的全栈开发，提升系统性能40%",
        "reason": "建议使用量化成果来增强说服力",
        "priority": 8
      }
    ]
  }
}
```

---

## 六、部署架构

### 6.1 生产环境部署图

```
┌─────────────────────────────────────────────────────────────────┐
│                        Cloudflare (CDN + DNS)                    │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────────────┐
│   Vercel        │ │   Fly.io        │ │   Fly.io               │
│   (Frontend)    │ │   (User SVC)    │ │   (Resume SVC - Python) │
│                 │ │                 │ │                        │
│  Next.js App    │ │  Node.js/Express│ │  Python/FastAPI        │
│  Edge Functions │ │  Port: 3001     │ │  Port: 3002            │
└─────────────────┘ └─────────────────┘ └─────────────────────────┘
              │               │               │
              └───────────────┼───────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Neon (PostgreSQL)                         │
│                     Serverless PostgreSQL                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Upstash (Redis)                              │
│                    Serverless Redis                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   Cloudflare R2 (Storage)                        │
│                      S3-compatible                               │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 容器化配置 (Docker)

```yaml
# docker-compose.yml (开发环境)
version: '3.8'

services:
  frontend:
    build:
      context: ./apps/web
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/aijianli
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis

  user-service:
    build:
      context: ./apps/api-user
      dockerfile: Dockerfile
    ports:
      - "3001:3001"
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/aijianli
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=dev-secret
    depends_on:
      - db
      - redis

  resume-service:
    build:
      context: ./apps/api-resume
      dockerfile: Dockerfile
    ports:
      - "3002:3002"
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/aijianli
      - REDIS_URL=redis://redis:6379
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
    depends_on:
      - db
      - redis

  db:
    image: postgres:15-alpine
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_DB=aijianli
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

---

## 七、安全设计

### 7.1 安全措施清单

| 层面 | 措施 | 实现方式 |
|------|------|----------|
| 传输层 | HTTPS | Cloudflare SSL |
| 认证 | JWT + Refresh Token | RS256签名 |
| 密码 | bcrypt加密 | cost factor 12 |
| 文件 | 加密存储 | AES-256 |
| API | Rate Limiting | Redis + 滑动窗口 |
| 输入 | 验证 + 转义 | Zod + DOMPurify |
| 头部 | CSP/HSTS | Next.js中间件 |
| 日志 | 审计追踪 | Pino + 敏感信息脱敏 |

### 7.2 认证流程

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant G as Gateway
    participant S as Service
    participant R as Redis

    C->>G: Request + Access Token
    G->>G: 验证Token签名
    G->>R: 检查Token黑名单
    R-->>G: Token有效

    alt Token有效
        G->>S: 转发请求 + 用户信息
        S-->>G: 返回响应
        G-->>C: 200 + Data
    else Token过期
        G-->>C: 401 + {code: "TOKEN_EXPIRED"}
        C->>C: 使用Refresh Token
        C->>G: POST /auth/refresh
        G->>G: 验证Refresh Token
        G->>G: 生成新Access Token
        G-->>C: {access_token, refresh_token}
        C->>G: 重试原请求
    end
```

---

## 八、监控与告警

### 8.1 监控指标

| 指标类型 | 指标名称 | 阈值 | 告警级别 |
|----------|----------|------|----------|
| 可用性 | 服务健康检查 | < 99% | Critical |
| 延迟 | API响应时间P95 | > 500ms | Warning |
| 错误率 | 5xx错误比例 | > 1% | Critical |
| 队列 | 处理队列积压 | > 100 | Warning |
| 成本 | API调用费用 | > $50/天 | Warning |
| 业务 | 新注册用户 | 连续3天下降 | Info |

### 8.2 日志规范

```typescript
// 日志格式
interface LogEntry {
  timestamp: string;      // ISO 8601
  level: 'debug' | 'info' | 'warn' | 'error';
  service: string;        // 'user-service' | 'resume-service' | ...
  traceId: string;        // 请求追踪ID
  userId?: string;        // 用户ID (脱敏)
  action: string;         // 操作类型
  metadata: object;       // 额外信息
  error?: {
    code: string;
    message: string;
    stack?: string;
  };
}
```

---

## 九、技术债务与未来规划

### 9.1 已知技术债务

| 债务项 | 影响 | 计划解决时间 |
|--------|------|--------------|
| 缺少API版本控制 | 未来升级困难 | Phase 2 |
| 缺少端到端测试 | 回归风险 | Phase 2 |
| 单区域部署 | 可用性风险 | Phase 3 |
| 缺少CI/CD流程 | 部署效率低 | Phase 1 |

### 9.2 未来架构演进

```
Phase 1 (MVP)          Phase 2 (增长)         Phase 3 (规模化)
─────────────         ─────────────          ───────────────
  单体拆分微服务    →    服务网格化        →    多区域部署
  基础监控         →    全链路追踪        →    AIOps
  手动扩展         →    自动扩展          →    弹性伸缩
  单数据库         →    读写分离          →    分库分表
```

---

> **文档维护者**: 开发团队
> **最后更新**: 2026-02-14
