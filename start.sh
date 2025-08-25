#!/bin/bash

echo "启动 Story Base 应用..."

# 检查是否在正确的目录
if [ ! -f "README.md" ]; then
    echo "错误：请在项目根目录运行此脚本"
    exit 1
fi

# 启动后端服务
echo "正在启动后端服务..."
cd backend

# 创建 .env 文件（如果不存在）
if [ ! -f ".env" ]; then
    echo "创建 .env 配置文件..."
    cp .env.example .env
    echo "⚠️  请编辑 backend/.env 文件并设置您的 GEMINI_API_KEY"
fi

# 安装依赖并启动后端
python -m pip install -r requirements.txt > /dev/null 2>&1
python init_db.py
uvicorn main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

cd ..

# 启动前端服务
echo "正在启动前端服务..."
cd frontend

# 安装依赖并启动前端
npm install > /dev/null 2>&1
npm run dev &
FRONTEND_PID=$!

cd ..

echo "✅ 应用启动完成！"
echo ""
echo "🔗 前端地址: http://localhost:3000"
echo "🔗 后端API: http://localhost:8000"
echo "📖 API文档: http://localhost:8000/docs"
echo ""
echo "按 Ctrl+C 停止服务"

# 等待用户终止
trap 'echo "正在停止服务..."; kill $BACKEND_PID $FRONTEND_PID; exit' INT
wait