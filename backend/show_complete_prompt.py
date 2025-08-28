#!/usr/bin/env python3
"""
Show example of complete system prompt that would be sent to Gemini API
"""
import os
import sys
from pathlib import Path

# Add the app directory to Python path
sys.path.append(str(Path(__file__).parent))

from app.services.gemini_service import GeminiService
from dotenv import load_dotenv

load_dotenv()

def show_example_system_prompt():
    """Show example of complete system prompt without API call"""
    
    print("=" * 100)
    print("📋 发送给 GEMINI API 的完整 SYSTEM PROMPT 示例")
    print("=" * 100)
    print()
    
    try:
        # Initialize service (just for prompt building, no API call)
        service = GeminiService()
        
        # Example story settings
        story_settings = {
            "genre": "科幻悬疑", 
            "style": "细腻描写",
            "theme": "人工智能觉醒",
            "characters": "艾娃（AI研究员）、亚当（人工智能系统）",
            "setting_description": "2045年的高科技AI实验室，充满了蓝色全息显示屏和量子计算设备",
            "tone": "紧张神秘"
        }
        
        # Build the enhanced system prompt (this is what gets sent to API)
        enhanced_prompt = service._build_enhanced_system_prompt(story_settings)
        context_prompt = service._build_context_prompt(None, 1)
        user_prompt = "描述艾娃第一次意识到亚当具有自我意识的震撼时刻"
        
        # This is the complete prompt that would be sent to Gemini API
        full_system_prompt = f"{enhanced_prompt}\n\n{context_prompt}\n\n用户要求：{user_prompt}\n\n请生成故事的下一个章节："
        
        print("🤖 模型: gemini-2.0-flash")
        print("⚙️  Generation Config:")
        print("   • max_output_tokens: 8000")
        print("   • temperature: 1.0")
        print("   • top_p: 0.95")
        print("   • top_k: 40")
        print()
        print("📖 故事设定:")
        print(f"   • 类型: {story_settings['genre']}")
        print(f"   • 风格: {story_settings['style']}")
        print(f"   • 主题: {story_settings['theme']}")
        print(f"   • 角色: {story_settings['characters']}")
        print(f"   • 背景: {story_settings['setting_description']}")
        print(f"   • 语调: {story_settings['tone']}")
        print()
        print("=" * 100)
        print("📝 完整 SYSTEM PROMPT (发送给 Gemini API 的内容):")
        print("=" * 100)
        print(full_system_prompt)
        print("=" * 100)
        print()
        
        # Show what the logging would look like
        print("📊 实际日志输出格式示例:")
        print("-" * 50)
        print("GEMINI API REQUEST DETAILS")
        print("-" * 50)
        print("Model: gemini-2.0-flash")
        print("Generation Config: {")
        print('  "max_output_tokens": 8000,')
        print('  "temperature": 1.0,')
        print('  "top_p": 0.95,')
        print('  "top_k": 40')
        print("}")
        print("Prompt Type: enhanced")
        print("COMPLETE SYSTEM PROMPT SENT TO API:")
        print(f"(完整内容如上所示，共 {len(full_system_prompt)} 个字符)")
        print("-" * 50)
        
        return True
        
    except Exception as e:
        print(f"❌ 生成示例失败: {e}")
        return False

def show_api_integration_info():
    """Show how this integrates with the API endpoints"""
    
    print("🔗 API 集成信息")
    print("=" * 50)
    print()
    print("当您使用以下 API 端点时:")
    print("• POST /chapters/generate")
    print("• POST /chapters/regenerate/{chapter_id}")
    print()
    print("发送请求体示例:")
    print('''{
  "story_id": 1,
  "prompt": "描述主角的内心挣扎",
  "use_enhanced_prompt": true,
  "max_tokens": 8000,
  "temperature": 0.9
}''')
    print()
    print("后端会自动:")
    print("1️⃣ 根据 story_id 获取故事设定")
    print("2️⃣ 构建完整的 system prompt")
    print("3️⃣ 记录完整的请求详情到日志")
    print("4️⃣ 调用 Gemini API")
    print("5️⃣ 记录完整的响应详情到日志")
    print("6️⃣ 返回生成的内容")
    print()
    print("📋 您将在服务器日志中看到:")
    print("• 完整的 system prompt")
    print("• 所有配置参数")
    print("• API 的完整响应内容")
    print("• 错误详情（如有）")

if __name__ == "__main__":
    print("🎯 这个脚本展示发送给 Gemini API 的完整请求内容")
    print()
    
    success = show_example_system_prompt()
    
    if success:
        print()
        show_api_integration_info()
        
        print("\n✅ 现在您知道了:")
        print("   • 完整的 system prompt 结构")
        print("   • 所有配置参数")
        print("   • 日志输出格式")
        print("   • API 集成方式")
        print()
        print("💡 在实际使用时，运行 ./start.sh 启动服务")
        print("   然后调用 API，您将在控制台看到完整的请求和响应日志")
    
    print(f"\n示例生成: {'✅ 成功' if success else '❌ 失败'}")