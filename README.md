# 信息摄取与总结系统

一个功能完整的信息采集、AI摘要、主题聚类和周期性总结系统，支持用户收集文章、网页和笔记，并通过AI实现智能处理。

## 系统架构

### 模块划分

```
信息采集模块 → 内容处理模块 → AI摘要模块 → 主题聚类模块 → 周期性总结模块
     ↓               ↓              ↓              ↓               ↓
  文本/URL输入   文本清洗       LLM API调用    向量聚类        定时任务
               HTML提取       摘要生成       主题标签        周/月总结
```

### 数据流

```
用户输入 → 信息采集 → 内容处理 → AI摘要/主题聚类 → 存储
   ↓
定时任务 → 周期性总结 → 存储
   ↓
前端展示 ← API接口 ← 数据查询
```

### 后端分层架构

```
┌─────────────────────────────────────────────────────┐
│                   Controller 层                        │
│         (处理HTTP请求，参数验证，路由分发)              │
├─────────────────────────────────────────────────────┤
│                    Service 层                          │
│         (业务逻辑，跨模块协调，数据处理)                │
├─────────────────────────────────────────────────────┤
│                  Repository 层                         │
│              (数据库CRUD操作，数据访问)                 │
├─────────────────────────────────────────────────────┤
│                    Model 层                            │
│              (数据模型定义，表结构映射)                 │
└─────────────────────────────────────────────────────┘
```

## 技术栈

### 后端

- **框架**: FastAPI (高性能异步Web框架)
- **ORM**: SQLAlchemy 2.0
- **数据验证**: Pydantic
- **数据库**: SQLite (可迁移至 PostgreSQL)
- **AI服务**: OpenAI API (可扩展至其他LLM)
- **文本分析**: Scikit-learn (TF-IDF + K-Means聚类)
- **网页解析**: Requests + BeautifulSoup4
- **定时任务**: APScheduler

### 前端

- **框架**: React 18
- **语言**: TypeScript
- **构建工具**: Vite
- **UI组件库**: Ant Design
- **样式**: Tailwind CSS
- **路由**: React Router v6
- **HTTP客户端**: Axios

## 数据库设计

### 核心表结构

#### 1. 内容表 (contents)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer | 主键 |
| title | String(500) | 标题 |
| content | Text | 原始内容 |
| source_type | Enum | 来源类型 (text/url) |
| source_url | String(1000) | 来源URL |
| summary | Text | AI摘要 |
| created_at | DateTime | 创建时间 |
| updated_at | DateTime | 更新时间 |

#### 2. 聚类表 (clusters)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer | 主键 |
| name | String(500) | 聚类名称 |
| description | Text | 聚类描述 |
| created_at | DateTime | 创建时间 |
| updated_at | DateTime | 更新时间 |

#### 3. 内容-聚类关联表 (content_cluster_relations)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer | 主键 |
| content_id | Integer | 内容ID (外键) |
| cluster_id | Integer | 聚类ID (外键) |
| confidence | Float | 聚类置信度 |
| created_at | DateTime | 创建时间 |

#### 4. 总结表 (summaries)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Integer | 主键 |
| title | String(500) | 总结标题 |
| content | Text | 总结内容 |
| summary_type | Enum | 总结类型 |
| start_date | Date | 开始日期 |
| end_date | Date | 结束日期 |
| cluster_id | Integer | 关联聚类ID |
| created_at | DateTime | 创建时间 |
| updated_at | DateTime | 更新时间 |

## RESTful API 设计

### 内容管理
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/contents/ | 获取内容列表 |
| POST | /api/contents/ | 创建新内容 |
| GET | /api/contents/{id} | 获取内容详情 |
| PUT | /api/contents/{id} | 更新内容 |
| DELETE | /api/contents/{id} | 删除内容 |
| POST | /api/contents/parse-url | 解析URL内容 |
| POST | /api/contents/{id}/generate-summary | 生成AI摘要 |

### 聚类管理
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/clusters/ | 获取聚类列表 |
| POST | /api/clusters/ | 创建新聚类 |
| GET | /api/clusters/{id} | 获取聚类详情 |
| PUT | /api/clusters/{id} | 更新聚类 |
| DELETE | /api/clusters/{id} | 删除聚类 |
| POST | /api/clusters/run-clustering | 运行自动聚类 |
| POST | /api/clusters/{cid}/contents/{cid} | 添加内容到聚类 |

### 总结管理
| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/summaries/ | 获取总结列表 |
| POST | /api/summaries/ | 创建新总结 |
| GET | /api/summaries/{id} | 获取总结详情 |
| PUT | /api/summaries/{id} | 更新总结 |
| DELETE | /api/summaries/{id} | 删除总结 |
| POST | /api/summaries/generate-periodic | 生成周期性总结 |

## 前端页面设计

### 页面列表

1. **首页 (信息流)**
   - 内容卡片列表
   - 搜索和筛选功能
   - 快速操作按钮

2. **内容详情页**
   - 完整内容展示
   - AI摘要显示
   - 生成摘要按钮

3. **添加内容页**
   - 文本输入表单
   - URL解析功能
   - 使用说明

4. **聚类视图页**
   - 聚类列表
   - 自动聚类功能
   - 聚类详情展示

5. **总结页**
   - 总结列表
   - 周期性总结生成
   - 总结详情查看

## 快速开始

### 环境要求

- Python 3.10+
- Node.js 18+
- npm 或 yarn

### 后端启动

1. 进入后端目录：
```bash
cd backend
```

2. 安装依赖：
```bash
pip install -r requirements.txt
```

3. 配置环境变量：
   - 复制 `.env.example` 为 `.env`
   - 配置 OpenAI API Key（可选，无API Key时使用简化模式）

4. 启动后端服务：
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

或直接运行启动脚本：
```bash
start_backend.bat
```

后端 API 文档地址：
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### 前端启动

1. 进入前端目录：
```bash
cd frontend
```

2. 安装依赖：
```bash
npm install
```

3. 启动前端开发服务器：
```bash
npm run dev
```

或直接运行启动脚本：
```bash
start_frontend.bat
```

前端访问地址：http://localhost:3000

## 使用流程

### MVP 核心功能

1. **添加内容**
   - 方式一：直接输入文本内容
   - 方式二：输入URL，系统自动解析网页

2. **AI摘要**
   - 单篇内容生成摘要
   - 配置 OpenAI API Key 获得智能摘要
   - 无API Key时使用截断模式

3. **主题聚类**
   - 手动创建聚类
   - 自动聚类（基于TF-IDF + K-Means）
   - 内容与聚类关联管理

4. **周期性总结**
   - 周总结
   - 月总结
   - 自定义日期范围总结

## 项目结构

```
Information-Ingestion-AI-Summarization-System/
├── backend/                          # 后端项目
│   ├── app/
│   │   ├── models/                   # 数据模型
│   │   │   ├── content.py
│   │   │   ├── cluster.py
│   │   │   ├── content_cluster_relation.py
│   │   │   └── summary.py
│   │   ├── schemas/                  # Pydantic 模式
│   │   │   ├── content.py
│   │   │   ├── cluster.py
│   │   │   └── summary.py
│   │   ├── repositories/             # 数据访问层
│   │   │   ├── content_repository.py
│   │   │   ├── cluster_repository.py
│   │   │   └── summary_repository.py
│   │   ├── services/                 # 业务逻辑层
│   │   │   ├── content_service.py
│   │   │   ├── cluster_service.py
│   │   │   ├── summary_service.py
│   │   │   ├── url_parser_service.py # URL解析
│   │   │   ├── ai_service.py         # AI摘要
│   │   │   ├── clustering_service.py # 文本聚类
│   │   │   └── periodic_summary_service.py # 周期性总结
│   │   ├── routers/                  # 路由层
│   │   │   ├── content_router.py
│   │   │   ├── cluster_router.py
│   │   │   └── summary_router.py
│   │   ├── config.py                 # 配置
│   │   ├── database.py               # 数据库连接
│   │   └── main.py                   # 应用入口
│   ├── .env                          # 环境变量
│   ├── .env.example                  # 环境变量示例
│   ├── requirements.txt              # Python依赖
│   └── start_backend.bat             # 启动脚本
│
├── frontend/                         # 前端项目
│   ├── src/
│   │   ├── api/                      # API封装
│   │   │   └── index.ts
│   │   ├── components/               # 组件
│   │   │   ├── Layout/
│   │   │   │   ├── Header.tsx
│   │   │   │   └── Sidebar.tsx
│   │   │   └── Content/
│   │   │       └── ContentCard.tsx
│   │   ├── pages/                    # 页面
│   │   │   ├── HomePage.tsx          # 首页(信息流)
│   │   │   ├── ContentDetailPage.tsx # 内容详情
│   │   │   ├── AddContentPage.tsx    # 添加内容
│   │   │   ├── ClustersPage.tsx      # 聚类视图
│   │   │   └── SummariesPage.tsx     # 总结页
│   │   ├── types/                    # 类型定义
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── start_frontend.bat
│
└── README.md
```

## 后续优化方向

1. **AI功能增强**
   - 支持更多LLM提供商 (Claude, Llama等)
   - 本地嵌入模型支持
   - 多语言支持

2. **用户系统**
   - 用户注册/登录
   - 数据隔离
   - 权限管理

3. **高级功能**
   - 内容标签系统
   - 全文搜索 (Elasticsearch)
   - 内容导出 (PDF, Markdown)
   - 数据导入导出

4. **性能优化**
   - 异步任务队列 (Celery/RQ)
   - 缓存层 (Redis)
   - 数据库索引优化

5. **部署运维**
   - Docker容器化
   - 生产环境配置
   - 日志和监控
   - 自动化测试

## License

MIT
