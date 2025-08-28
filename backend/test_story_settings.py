#!/usr/bin/env python3

import requests
import json

BASE_URL = "http://localhost:8000"

def test_background_generation():
    """测试AI背景生成功能"""
    
    print("测试AI背景生成API...")
    
    # 测试背景生成
    prompt = "一个充满魔法的中世纪奇幻世界，有精灵、矮人、巫师和各种神奇生物，城市建立在浮空岛屿上"
    
    background_data = {
        "prompt": prompt
    }
    
    response = requests.post(
        f"{BASE_URL}/api/generate-background",
        json=background_data
    )
    
    if response.status_code == 200:
        result = response.json()
        print("✅ 背景生成成功")
        print(f"生成的背景长度: {len(result.get('background', '')) if result.get('background') else 0} 字符")
        print("\n生成的背景内容:")
        print("-" * 80)
        print(result.get('background', '无生成内容'))
        print("-" * 80)
    else:
        print(f"❌ 背景生成失败: {response.status_code}")
        print(response.text)

def test_character_api():
    """测试角色API是否可以正常获取"""
    
    print("\n测试角色API...")
    
    response = requests.get(f"{BASE_URL}/api/characters/")
    
    if response.status_code == 200:
        characters = response.json()
        print(f"✅ 获取到 {len(characters)} 个角色")
        
        if characters:
            print("角色列表:")
            for char in characters[:3]:  # 只显示前3个
                print(f"- {char['name']}: {char.get('personality', char.get('occupation', ''))}")
        else:
            print("暂无角色数据")
    else:
        print(f"❌ 获取角色失败: {response.status_code}")
        print(response.text)

if __name__ == "__main__":
    test_background_generation()
    test_character_api()