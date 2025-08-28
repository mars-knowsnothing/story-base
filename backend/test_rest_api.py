#!/usr/bin/env python3
"""
Direct REST API test for Gemini
"""
import os
import requests
import json
from dotenv import load_dotenv

load_dotenv()

def test_gemini_rest_api():
    """Test Gemini API using REST directly"""
    
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        print("错误: GEMINI_API_KEY 未设置")
        return False
    
    print(f"API Key: {api_key[:20]}...")
    
    # Gemini REST API endpoint for 2.0 Flash
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key={api_key}"
    
    # Request payload
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": "你好，请简单回复'测试成功'"
                    }
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.9,
            "topK": 1,
            "topP": 1,
            "maxOutputTokens": 100,
            "stopSequences": []
        },
        "safetySettings": [
            {
                "category": "HARM_CATEGORY_HARASSMENT",
                "threshold": "BLOCK_MEDIUM_AND_ABOVE"
            }
        ]
    }
    
    print("正在发送REST API请求...")
    print(f"Request URL: {url}")
    print(f"Request Payload: {json.dumps(payload, ensure_ascii=False, indent=2)}")
    
    try:
        headers = {
            "Content-Type": "application/json"
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=30)
        
        print(f"Response Status: {response.status_code}")
        print(f"Response Headers: {dict(response.headers)}")
        
        if response.status_code == 200:
            response_data = response.json()
            print(f"Response JSON: {json.dumps(response_data, ensure_ascii=False, indent=2)}")
            
            if 'candidates' in response_data and len(response_data['candidates']) > 0:
                text = response_data['candidates'][0]['content']['parts'][0]['text']
                print(f"Generated Text: {text}")
                return True
            else:
                print("响应中没有找到生成的文本")
                return False
        else:
            print(f"API 请求失败: {response.status_code}")
            print(f"Error Response: {response.text}")
            return False
            
    except requests.exceptions.Timeout:
        print("请求超时")
        return False
    except Exception as e:
        print(f"REST API测试失败: {e}")
        return False

def test_story_generation_rest():
    """Test story generation using REST API"""
    
    api_key = os.getenv("GEMINI_API_KEY")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key={api_key}"
    
    # Story generation prompt
    story_prompt = """你是一个专业的故事创作助手。请根据以下设定创作一个简短的科幻故事开头：

类型：科幻
风格：简洁明快  
主要人物：艾娃（AI研究员）
背景：2045年的高科技实验室

请写一个约200字的故事开头。"""
    
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": story_prompt
                    }
                ]
            }
        ],
        "generationConfig": {
            "temperature": 1.0,
            "topK": 1,
            "topP": 1,
            "maxOutputTokens": 1024
        }
    }
    
    print("\n=== 测试故事生成 ===")
    print(f"Story Request Payload: {json.dumps(payload, ensure_ascii=False, indent=2)}")
    
    try:
        response = requests.post(url, json=payload, headers={"Content-Type": "application/json"}, timeout=30)
        
        print(f"Story Response Status: {response.status_code}")
        
        if response.status_code == 200:
            response_data = response.json()
            print(f"Story Response: {json.dumps(response_data, ensure_ascii=False, indent=2)}")
            
            if 'candidates' in response_data and len(response_data['candidates']) > 0:
                text = response_data['candidates'][0]['content']['parts'][0]['text']
                print(f"Generated Story: {text}")
                print(f"Story Length: {len(text)} characters")
                return True
        else:
            print(f"Story API 请求失败: {response.status_code}")
            print(f"Error: {response.text}")
            return False
            
    except Exception as e:
        print(f"故事生成测试失败: {e}")
        return False

if __name__ == "__main__":
    print("=== 基础连接测试 ===")
    basic_success = test_gemini_rest_api()
    
    if basic_success:
        print("\n=== 故事生成测试 ===")
        story_success = test_story_generation_rest()
    else:
        story_success = False
    
    print(f"\n最终结果:")
    print(f"基础API测试: {'成功' if basic_success else '失败'}")
    print(f"故事生成测试: {'成功' if story_success else '失败'}")