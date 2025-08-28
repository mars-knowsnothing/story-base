#!/usr/bin/env python3

import requests
import json

BASE_URL = "http://localhost:8000"

def test_chapter_generation():
    """测试章节生成功能"""
    
    print("测试章节生成API...")
    
    # 首先获取故事列表
    stories_response = requests.get(f"{BASE_URL}/api/stories/")
    if stories_response.status_code != 200:
        print("获取故事列表失败")
        return
    
    stories = stories_response.json()
    if not stories:
        print("没有故事数据，无法测试章节生成")
        return
    
    story = stories[0]
    print(f"使用故事: {story['title']} (ID: {story['id']})")
    
    # 测试章节生成请求（包含所有可选参数）
    chapter_request = {
        "story_id": story['id'],
        "prompt": "生成一个开头章节，介绍主要人物和背景环境",
        "previous_content": None,
        "use_enhanced_prompt": True,
        "max_tokens": 2000,
        "temperature": 0.8
    }
    
    print("\n发送章节生成请求...")
    response = requests.post(
        f"{BASE_URL}/api/chapters/generate",
        json=chapter_request
    )
    
    if response.status_code == 200:
        result = response.json()
        print("✅ 章节生成成功")
        print(f"章节号: {result['chapter_number']}")
        print(f"故事ID: {result['story_id']}")
        print(f"内容长度: {len(result['content'])} 字符")
        print("\n生成的内容预览:")
        print("-" * 80)
        print(result['content'][:500] + "..." if len(result['content']) > 500 else result['content'])
        print("-" * 80)
    else:
        print(f"❌ 章节生成失败: {response.status_code}")
        print(response.text)

def test_minimal_chapter_generation():
    """测试最简章节生成（只有必需参数）"""
    
    print("\n\n测试最简章节生成API...")
    
    stories_response = requests.get(f"{BASE_URL}/api/stories/")
    if stories_response.status_code != 200:
        print("获取故事列表失败")
        return
    
    stories = stories_response.json()
    if not stories:
        print("没有故事数据")
        return
    
    story = stories[0]
    
    # 测试最简请求（只有必需参数）
    minimal_request = {
        "story_id": story['id']
    }
    
    print("发送最简章节生成请求...")
    response = requests.post(
        f"{BASE_URL}/api/chapters/generate",
        json=minimal_request
    )
    
    if response.status_code == 200:
        result = response.json()
        print("✅ 最简章节生成成功")
        print(f"章节号: {result['chapter_number']}")
        print(f"内容长度: {len(result['content'])} 字符")
    else:
        print(f"❌ 最简章节生成失败: {response.status_code}")
        print(response.text)

if __name__ == "__main__":
    test_chapter_generation()
    test_minimal_chapter_generation()