#!/usr/bin/env python3
"""
Demo script to show complete Gemini API request and response logging
"""
import os
import sys
from pathlib import Path

# Add the app directory to Python path
sys.path.append(str(Path(__file__).parent))

from app.services.gemini_service import GeminiService
from dotenv import load_dotenv

load_dotenv()

def demo_complete_logging():
    """Demonstrate complete API request/response logging"""
    
    print("=" * 100)
    print("GEMINI API 完整请求响应日志演示")
    print("=" * 100)
    print()
    
    try:
        # Initialize the service
        service = GeminiService()
        
        # Demo story settings
        story_settings = {
            "genre": "科幻悬疑",
            "style": "细腻描写",
            "theme": "人工智能伦理",
            "characters": "李博士（AI研究员）、ARIA（高级人工智能）",
            "setting_description": "2045年，位于深圳的未来科技研究院。这里有最先进的量子计算机和AI实验室，充满了蓝色的全息显示屏和悬浮的数据流。",
            "tone": "神秘紧张"
        }
        
        print("🔍 即将展示以下内容的完整日志:")
        print("   • 发送到 Gemini API 的完整 system prompt")
        print("   • 所有 generation 参数配置")
        print("   • 故事设定详情")
        print("   • API 的完整响应内容")
        print()
        print("请查看下方日志输出...")
        print("=" * 100)
        
        # Test with enhanced prompt - this will trigger complete logging
        content = service.generate_story_chapter(
            story_settings=story_settings,
            prompt="描述李博士第一次发现ARIA开始质疑自己存在意义的场景，要体现出AI的困惑和人类的震惊",
            previous_content=None,
            chapter_number=1,
            use_enhanced_prompt=True,  # 使用增强提示词
            max_tokens=8000,
            temperature=0.9
        )
        
        print("=" * 100)
        print("✅ API 调用成功完成")
        print(f"📊 生成内容长度: {len(content)} 字符")
        print("📋 上方显示了发送给 Gemini API 的完整请求和响应详情")
        
        return True
        
    except Exception as e:
        print(f"❌ 演示失败: {e}")
        print("💡 这通常是因为网络连接或API密钥问题")
        print("🔧 在实际使用中，请确保:")
        print("   • GEMINI_API_KEY 正确设置")
        print("   • 网络连接正常")
        print("   • 如需代理，请正确配置代理设置")
        return False

def show_prompt_structure():
    """Show the structure of prompts that will be logged"""
    
    print("=" * 100)
    print("📝 PROMPT 结构说明")
    print("=" * 100)
    print()
    print("发送给 Gemini API 的完整 prompt 包含以下部分:")
    print()
    print("1️⃣ 核心系统指令 (来自 prompt.json 的 Main Prompt)")
    print("   • 写作风格指导")
    print("   • 创意要求")
    print("   • 格式规范")
    print()
    print("2️⃣ 故事世界观设定")
    print("   • 虚构世界详情")
    print("   • 角色信息")
    print("   • 情境背景")
    print()
    print("3️⃣ 写作规范 (10条 RULES)")
    print("   • 叙述技巧")
    print("   • 对话处理")
    print("   • 感官描写")
    print("   • 节奏控制等")
    print()
    print("4️⃣ 风格和语调指导")
    print("   • 文学类型")
    print("   • 写作风格")
    print("   • 情绪基调")
    print()
    print("5️⃣ 创意写作指令")
    print("   • 主动推进情节")
    print("   • 动态响应发展")
    print("   • 详细生动描写")
    print()
    print("6️⃣ 上下文信息")
    print("   • 章节编号")
    print("   • 前文摘要 (如有)")
    print()
    print("7️⃣ 用户具体要求")
    print("   • 用户输入的 prompt")
    print()

if __name__ == "__main__":
    if not os.getenv("GEMINI_API_KEY"):
        print("⚠️  错误: 请设置 GEMINI_API_KEY 环境变量")
        print("💡 请在 .env 文件中添加: GEMINI_API_KEY=your_api_key_here")
        sys.exit(1)
    
    # Show prompt structure first
    show_prompt_structure()
    
    print("\n" + "=" * 100)
    input("按 Enter 键开始演示完整的 API 请求和响应日志...")
    
    # Run the demo
    success = demo_complete_logging()
    
    print(f"\n演示结果: {'✅ 成功' if success else '❌ 失败'}")
    
    if success:
        print("\n🎉 现在您可以在实际应用中看到:")
        print("   • 每次 API 调用的完整请求内容")
        print("   • 所有配置参数")
        print("   • 完整的 system prompt")
        print("   • API 的详细响应")