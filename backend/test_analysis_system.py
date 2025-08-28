#!/usr/bin/env python3

import requests
import json

BASE_URL = "http://localhost:8000"

def test_analysis_with_system_prompt():
    """测试带有系统提示词的分析功能"""
    
    # 获取第一个小说的分块
    print("1. 获取小说分块...")
    novels_response = requests.get(f"{BASE_URL}/api/novels/")
    if novels_response.status_code != 200:
        print("获取小说列表失败")
        return
    
    novels = novels_response.json()
    if not novels:
        print("没有小说数据")
        return
    
    novel_id = novels[0]['id']
    chunks_response = requests.get(f"{BASE_URL}/api/novels/{novel_id}/chunks")
    if chunks_response.status_code != 200:
        print("获取分块列表失败")
        return
    
    chunks = chunks_response.json()
    if not chunks:
        print("没有分块数据")
        return
    
    # 选择第一个分块进行测试
    chunk = chunks[0]
    print(f"使用分块: #{chunk['chunk_index']} (ID: {chunk['id']})")
    print(f"内容长度: {len(chunk['chunk_content'])} 字符")
    print(f"内容预览: {chunk['chunk_content'][:100]}...")
    
    # 测试分析请求
    print("\n2. 发送分析请求...")
    analysis_data = {
        "analysis_prompt": """请重点分析以下几个方面：
1. 这段文字的叙述风格和语言特点
2. 人物塑造手法（如果有人物出现的话）
3. 情节推进方式和节奏控制
4. 对读者情感的引导技巧

请用直白的语言分析，指出具体的优点和可以改进的地方。"""
    }
    
    response = requests.post(
        f"{BASE_URL}/api/novels/chunks/{chunk['id']}/analyze",
        json=analysis_data
    )
    
    if response.status_code == 200:
        result = response.json()
        print("✅ 分析成功完成")
        print(f"分析结果长度: {len(result.get('analysis_result', '')) if result.get('analysis_result') else 0} 字符")
        print("\n分析结果:")
        print("-" * 80)
        print(result.get('analysis_result', '无分析结果'))
        print("-" * 80)
    else:
        print(f"❌ 分析失败: {response.status_code}")
        print(response.text)

if __name__ == "__main__":
    test_analysis_with_system_prompt()