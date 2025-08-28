#!/usr/bin/env python3

import requests
import json

BASE_URL = "http://localhost:8000"

def test_chunking_api():
    """测试分块API功能"""
    
    # 首先获取所有小说
    print("1. 获取小说列表...")
    response = requests.get(f"{BASE_URL}/api/novels/")
    
    if response.status_code != 200:
        print(f"获取小说列表失败: {response.status_code}")
        print(response.text)
        return
    
    novels = response.json()
    print(f"找到 {len(novels)} 个小说")
    
    if not novels:
        print("没有小说可供测试，请先上传小说文件")
        return
    
    # 选择第一个小说进行测试
    novel = novels[0]
    novel_id = novel['id']
    print(f"使用小说: 《{novel['title']}》(ID: {novel_id})")
    
    # 创建分块
    print("\n2. 创建分块...")
    chunk_data = {
        "chunk_size": 2000,
        "overlap": 200
    }
    
    response = requests.post(
        f"{BASE_URL}/api/novels/{novel_id}/chunks",
        json=chunk_data
    )
    
    if response.status_code != 200:
        print(f"创建分块失败: {response.status_code}")
        print(response.text)
        return
    
    chunks = response.json()
    print(f"成功创建 {len(chunks)} 个分块")
    
    # 获取分块列表
    print("\n3. 获取分块列表...")
    response = requests.get(f"{BASE_URL}/api/novels/{novel_id}/chunks")
    
    if response.status_code != 200:
        print(f"获取分块列表失败: {response.status_code}")
        return
    
    chunks = response.json()
    print(f"获取到 {len(chunks)} 个分块")
    
    # 显示第一个分块的信息
    if chunks:
        chunk = chunks[0]
        print(f"\n第一个分块信息:")
        print(f"- ID: {chunk['id']}")
        print(f"- 索引: {chunk['chunk_index']}")
        print(f"- 位置: {chunk['start_position']}-{chunk['end_position']}")
        print(f"- 长度: {len(chunk['chunk_content'])} 字符")
        print(f"- 内容预览: {chunk['chunk_content'][:100]}...")
        print(f"- 已分析: {'是' if chunk['is_analyzed'] else '否'}")
    
    print("\n✅ 分块API测试完成")

if __name__ == "__main__":
    test_chunking_api()