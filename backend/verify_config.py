#!/usr/bin/env python3
"""
Verify Gemini 2.0 Flash model configuration
"""
import os
import sys
from pathlib import Path

# Add the app directory to Python path
sys.path.append(str(Path(__file__).parent))

from app.services.gemini_service import GeminiService
from dotenv import load_dotenv

load_dotenv()

def verify_model_config():
    """Verify the model configuration"""
    
    try:
        # Initialize the service
        service = GeminiService()
        
        # Check model name
        model_name = service.model.model_name
        print(f"配置的模型: {model_name}")
        
        # Verify it's the 2.0 Flash model
        if "gemini-2.0-flash" in model_name:
            print("✅ 模型配置正确: 使用 Gemini 2.0 Flash")
            return True
        else:
            print("❌ 模型配置错误: 应该使用 Gemini 2.0 Flash")
            return False
            
    except Exception as e:
        print(f"验证失败: {e}")
        return False

def show_configuration_summary():
    """Show the current configuration summary"""
    print("\n=== 当前配置摘要 ===")
    print("模型: gemini-2.0-flash-exp")
    print("功能: 增强提示词模板 + 完整日志记录")
    print("API端点: /chapters/generate, /chapters/regenerate")
    print("日志输出: request payload 和 response 详情")
    
    print("\n=== 新增参数 ===")
    print("- use_enhanced_prompt: 选择增强或基础提示词")
    print("- temperature: 控制创作随机性 (默认 1.0)")
    print("- max_tokens: 控制生成长度 (默认 8000)")
    print("- top_p: 0.95")
    print("- top_k: 40")
    
    print("\n=== 提示词模板 ===")
    print("基于 story_writer_example_prompt.json 的专业RP模板:")
    print("- 核心系统指令")
    print("- 故事世界观设定")
    print("- 写作规范 (10条RULES)")
    print("- 风格和语调指导")
    print("- 创意写作指令")

if __name__ == "__main__":
    print("=== Gemini 2.0 Flash 配置验证 ===")
    
    if not os.getenv("GEMINI_API_KEY"):
        print("⚠️  GEMINI_API_KEY 环境变量未设置")
    else:
        print("✅ API Key 已配置")
    
    success = verify_model_config()
    show_configuration_summary()
    
    print(f"\n配置验证结果: {'✅ 成功' if success else '❌ 失败'}")