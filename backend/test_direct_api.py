#!/usr/bin/env python3
"""
Direct Gemini API test
"""
import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

def test_direct_api():
    """Test Gemini API directly"""
    
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        print("错误: GEMINI_API_KEY 未设置")
        return False
    
    print(f"API Key: {api_key[:20]}...")
    
    try:
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        print("正在测试API连接...")
        response = model.generate_content("你好，请回复'测试成功'")
        
        print(f"API响应: {response.text}")
        return True
        
    except Exception as e:
        print(f"API测试失败: {e}")
        return False

if __name__ == "__main__":
    success = test_direct_api()
    print("测试结果:", "成功" if success else "失败")