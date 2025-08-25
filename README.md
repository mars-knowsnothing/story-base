# Story Base - AI故事创作平台

一个基于AI的智能故事创作平台，帮助用户进行故事情节扩写和章节管理。使用Google Gemini AI模型生成高质量的故事内容。

## ✨ 功能特性

- 🎭 **故事设定管理**: 创建和管理不同类型、风格的故事设定
- ✍️ **AI驱动生成**: 基于Google Gemini的智能章节生成
- 📝 **章节编辑**: 编辑、保存和管理故事章节
- 🔄 **内容重新生成**: 一键重新生成任何章节
- 💾 **数据持久化**: 完整的故事和章节存储系统
- 🎨 **现代化UI**: 基于Tailwind CSS的响应式界面

## 🏗️ 技术栈

### 前端
- **框架**: Next.js 15 + TypeScript
- **样式**: Tailwind CSS
- **图标**: Heroicons
- **状态管理**: React Hooks

### 后端
- **框架**: FastAPI
- **数据库**: SQLite + SQLAlchemy ORM
- **AI服务**: Google Gemini Pro API
- **验证**: Pydantic schemas

## 🚀 快速开始

### 方式一：使用启动脚本（推荐）

1. **克隆并进入项目目录**
   ```bash
   cd story-base
   ```

2. **运行启动脚本**
   ```bash
   ./start.sh
   ```

3. **配置API密钥**
   - 编辑 `backend/.env` 文件
   - 设置您的 `GEMINI_API_KEY`

4. **访问应用**
   - 前端: http://localhost:3000
   - API文档: http://localhost:8000/docs

### 方式二：手动启动

#### 后端设置
```bash
cd backend

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，设置 GEMINI_API_KEY

# 初始化数据库
python init_db.py

# 启动服务
uvicorn main:app --reload
```

#### 前端设置
```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

## 📱 使用指南

### 1. 创建故事设定
- 访问"故事设定"页面
- 点击"创建设定"
- 填写故事的基本信息：
  - 名称、类型、风格
  - 主题、人物设定
  - 背景描述、语调

### 2. 创建故事
- 在主页点击"创建新故事"
- 填写故事标题和简介
- 选择对应的故事设定

### 3. 生成章节
- 进入故事详情页
- 在生成区域输入提示（可选）
- 点击"生成新章节"
- 编辑生成的内容并保存

### 4. 管理章节
- 查看所有章节列表
- 编辑现有章节内容
- 重新生成特定章节
- 删除不需要的章节

## 🧪 演示数据

运行演示脚本创建示例数据：

```bash
python demo.py
```

这将创建一个科幻冒险故事的完整示例，包括设定、故事和第一章内容。

## 🔧 开发指南

### 项目结构
```
story-base/
├── frontend/           # Next.js 前端应用
│   ├── src/app/       # App Router 页面
│   ├── src/components/# React 组件
│   ├── src/lib/       # API客户端
│   └── src/types/     # TypeScript 类型
├── backend/           # FastAPI 后端服务
│   ├── app/
│   │   ├── models/    # 数据库模型
│   │   ├── schemas/   # Pydantic schemas
│   │   ├── api/       # API 路由
│   │   └── services/  # 业务逻辑
│   └── main.py        # FastAPI 应用入口
├── CLAUDE.md          # Claude Code 开发指南
└── README.md          # 项目说明
```

### API 端点

#### 故事设定
- `GET /api/settings/` - 获取所有设定
- `POST /api/settings/` - 创建新设定
- `PUT /api/settings/{id}` - 更新设定
- `DELETE /api/settings/{id}` - 删除设定

#### 故事管理
- `GET /api/stories/` - 获取所有故事
- `POST /api/stories/` - 创建新故事
- `GET /api/stories/{id}` - 获取故事详情
- `PUT /api/stories/{id}` - 更新故事
- `DELETE /api/stories/{id}` - 删除故事

#### 章节管理
- `GET /api/chapters/story/{story_id}` - 获取故事的所有章节
- `POST /api/chapters/` - 创建新章节
- `PUT /api/chapters/{id}` - 更新章节
- `DELETE /api/chapters/{id}` - 删除章节
- `POST /api/chapters/generate` - AI生成新章节
- `POST /api/chapters/regenerate/{id}` - 重新生成章节

## ⚙️ 环境变量

在 `backend/.env` 文件中配置：

```env
GEMINI_API_KEY=your_gemini_api_key_here
DATABASE_URL=sqlite:///./story_base.db
```

## 🤝 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🆘 故障排除

### 常见问题

1. **CORS 错误**
   - 确保后端服务运行在端口 8000
   - 前端服务运行在端口 3000

2. **数据库错误**
   - 运行 `python init_db.py` 初始化数据库
   - 检查 DATABASE_URL 配置是否正确

3. **AI 生成失败**
   - 检查 GEMINI_API_KEY 是否正确设置
   - 确认 API 密钥有效且有足够配额

4. **依赖安装问题**
   - Python: 确保使用 Python 3.8+
   - Node.js: 确保使用 Node.js 18+

## 📞 支持

如果您遇到任何问题或有功能建议，请：

1. 检查现有的 [Issues](../../issues)
2. 创建新的 Issue 描述您的问题
3. 提供详细的错误信息和复现步骤

---

**🌟 如果这个项目对您有帮助，请给我们一个 Star！**