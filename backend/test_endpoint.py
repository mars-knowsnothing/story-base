#!/usr/bin/env python3

from fastapi import FastAPI
from fastapi.testclient import TestClient
import sys

# 导入主应用
sys.path.append('.')
from main import app

def test_novels_endpoint():
    client = TestClient(app)
    
    try:
        print("Testing /api/novels/ endpoint...")
        response = client.get("/api/novels/")
        
        print(f"Status code: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            print("✅ Novels endpoint working!")
            return True
        else:
            print("❌ Novels endpoint failed!")
            return False
            
    except Exception as e:
        print(f"❌ Error testing endpoint: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = test_novels_endpoint()
    sys.exit(0 if success else 1)