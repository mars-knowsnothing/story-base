#!/usr/bin/env python3
"""
Simple test for Gemini API connection
"""
import os
import sys
import asyncio
from pathlib import Path

# Add the app directory to Python path
sys.path.append(str(Path(__file__).parent))

from app.services.gemini_service import GeminiService
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def test_simple_generation():
    """Simple test for API connectivity"""
    
    try:
        # Initialize the service
        service = GeminiService()
        
        # Simple test story settings
        story_settings = {
            "genre": "科幻",
            "style": "简洁",
            "characters": "测试角色"
        }
        
        print("=== 测试基础故事生成 ===")
        # Test with basic prompt (shorter)
        content = service.generate_story_chapter(
            story_settings=story_settings,
            prompt="写一个简短的开头",
            chapter_number=1,
            use_enhanced_prompt=False  # 使用基础提示词
        )
        
        print(f"生成成功!")
        print(f"内容长度: {len(content)}")
        print(f"内容预览: {content[:100]}...")
        
        return True
        
    except Exception as e:
        print(f"测试失败: {e}")
        return False

if __name__ == "__main__":
    if not os.getenv("GEMINI_API_KEY"):
        print("错误: 请设置 GEMINI_API_KEY 环境变量")
        sys.exit(1)
    
    success = test_simple_generation()
    sys.exit(0 if success else 1)