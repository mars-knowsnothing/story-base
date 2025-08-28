#!/usr/bin/env python3
"""
Test script for story generation with enhanced prompts
"""
import os
import sys
import asyncio
import json
from pathlib import Path

# Add the app directory to Python path
sys.path.append(str(Path(__file__).parent))

from app.services.gemini_service import GeminiService
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

async def test_story_generation():
    """Test story generation with different prompt types"""
    
    try:
        # Initialize the service
        service = GeminiService()
        
        # Test story settings
        story_settings = {
            "genre": "科幻",
            "style": "叙事性",
            "theme": "人工智能觉醒",
            "characters": "艾娃（AI研究员）、亚当（人工智能）",
            "setting_description": "2045年的高科技实验室",
            "tone": "紧张悬疑"
        }
        
        # Test with enhanced prompt
        print("=== 测试增强提示词 ===")
        enhanced_content = service.generate_story_chapter(
            story_settings=story_settings,
            prompt="描述艾娃第一次意识到亚当具有自我意识的时刻",
            previous_content=None,
            chapter_number=1,
            use_enhanced_prompt=True
        )
        print(f"Enhanced Prompt Result Length: {len(enhanced_content)}")
        print(f"Enhanced Content Preview: {enhanced_content[:200]}...")
        
        print("\n=== 测试基础提示词 ===")
        # Test with basic prompt
        basic_content = service.generate_story_chapter(
            story_settings=story_settings,
            prompt="描述艾娃第一次意识到亚当具有自我意识的时刻",
            previous_content=None,
            chapter_number=1,
            use_enhanced_prompt=False
        )
        print(f"Basic Prompt Result Length: {len(basic_content)}")
        print(f"Basic Content Preview: {basic_content[:200]}...")
        
        print("\n=== 测试通用内容生成 ===")
        # Test general content generation
        general_prompt = """
        请分析以下文本的写作风格：
        "在那个雨夜，她独自站在窗前，望着街上匆匆而过的行人。每一个脚步声都像是敲打在她心上的鼓点。"
        
        请从以下方面分析：
        1. 写作风格
        2. 语言特色  
        3. 情绪表达
        """
        
        general_content = await service.generate_content(general_prompt)
        print(f"General Content Result Length: {len(general_content)}")
        print(f"General Content Preview: {general_content[:200]}...")
        
        print("\n=== 测试完成 ===")
        print("请查看控制台日志以了解请求和响应的详细信息")
        
    except Exception as e:
        print(f"测试失败: {e}")
        return False
    
    return True

if __name__ == "__main__":
    if not os.getenv("GEMINI_API_KEY"):
        print("错误: 请设置 GEMINI_API_KEY 环境变量")
        sys.exit(1)
    
    success = asyncio.run(test_story_generation())
    sys.exit(0 if success else 1)