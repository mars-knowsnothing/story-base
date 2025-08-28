#!/usr/bin/env python3

import requests
import json

BASE_URL = "http://localhost:8000"

def test_enhanced_chapter_generation():
    """测试增强版章节生成功能（包含详细角色信息）"""
    
    print("测试增强版章节生成API...")
    
    # 获取故事列表
    stories_response = requests.get(f"{BASE_URL}/api/stories/")
    if stories_response.status_code != 200:
        print("获取故事列表失败")
        return
    
    stories = stories_response.json()
    if not stories:
        print("没有故事数据")
        return
    
    story = stories[0]
    print(f"使用故事: {story['title']} (ID: {story['id']})")
    
    # 获取故事的角色信息
    print("\n检查角色信息...")
    characters_response = requests.get(f"{BASE_URL}/api/characters/settings/{story['settings_id']}")
    if characters_response.status_code == 200:
        characters = characters_response.json()
        print(f"找到 {len(characters)} 个角色:")
        for char in characters:
            print(f"- {char['name']}: {char.get('personality', '无性格描述')}")
    else:
        print("未找到角色信息")
    
    # 测试章节生成请求
    chapter_request = {
        "story_id": story['id'],
        "prompt": "生成第一章，详细介绍主要人物的外貌特征、性格特点和背景，营造真实的平行宇宙场景",
        "use_enhanced_prompt": True,
        "max_tokens": 3000,
        "temperature": 0.9
    }
    
    print(f"\n发送章节生成请求...")
    response = requests.post(
        f"{BASE_URL}/api/chapters/generate",
        json=chapter_request
    )
    
    if response.status_code == 200:
        result = response.json()
        print("✅ 增强版章节生成成功")
        print(f"章节号: {result['chapter_number']}")
        print(f"内容长度: {len(result['content'])} 字符")
        print("\n生成的内容:")
        print("-" * 80)
        print(result['content'])
        print("-" * 80)
        
        # 分析生成内容是否包含角色详细信息
        content = result['content']
        print(f"\n内容分析:")
        if any(keyword in content for keyword in ['外貌', '性格', '背景', '关系', '眼睛', '头发', '身材']):
            print("✅ 包含角色外貌和性格描写")
        else:
            print("❌ 缺少角色外貌和性格描写")
            
        if '平行' in content or '世界' in content:
            print("✅ 体现了平行宇宙设定")
        else:
            print("❌ 未体现平行宇宙设定")
            
    else:
        print(f"❌ 章节生成失败: {response.status_code}")
        print(response.text)

def test_system_prompt_effectiveness():
    """测试新系统提示词的效果"""
    
    print("\n\n测试系统提示词效果...")
    
    # 获取故事
    stories_response = requests.get(f"{BASE_URL}/api/stories/")
    if stories_response.status_code != 200:
        return
    
    stories = stories_response.json()
    if not stories:
        return
    
    story = stories[0]
    
    # 测试成人小说风格提示
    adult_fiction_request = {
        "story_id": story['id'],
        "prompt": "生成一个具有强烈情感冲突的场景，突出人物内心世界和外在表现的对比",
        "use_enhanced_prompt": True,
        "max_tokens": 2000,
        "temperature": 1.0
    }
    
    response = requests.post(
        f"{BASE_URL}/api/chapters/generate",
        json=adult_fiction_request
    )
    
    if response.status_code == 200:
        result = response.json()
        print("✅ 成人小说风格生成成功")
        print(f"内容长度: {len(result['content'])} 字符")
        print("\n内容特征分析:")
        
        content = result['content'].lower()
        adult_fiction_keywords = ['情感', '内心', '冲突', '欲望', '刺激', '真实', '细腻', '描写']
        found_keywords = [kw for kw in adult_fiction_keywords if kw in content]
        
        print(f"成人小说特征关键词: {', '.join(found_keywords) if found_keywords else '未找到'}")
        
        if len(found_keywords) >= 3:
            print("✅ 体现了成人小说的写实风格")
        else:
            print("❌ 成人小说特征不够明显")
    else:
        print(f"❌ 生成失败: {response.status_code}")

if __name__ == "__main__":
    test_enhanced_chapter_generation()
    test_system_prompt_effectiveness()