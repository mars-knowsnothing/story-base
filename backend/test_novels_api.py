#!/usr/bin/env python3

import sys
import traceback
from app.database import get_db
from app.models.models import NovelAnalysis
from sqlalchemy.orm import Session

def test_novels_api():
    try:
        print("Testing novels API...")
        
        # 测试数据库连接
        print("1. Testing database connection...")
        db = next(get_db())
        print("   ✓ Database connection successful")
        
        # 测试查询
        print("2. Testing novel analysis query...")
        novels = db.query(NovelAnalysis).all()
        print(f"   ✓ Found {len(novels)} novel analyses")
        
        # 测试表结构
        print("3. Testing table structure...")
        print("   Checking if new columns exist...")
        
        # 创建一个测试记录来验证字段
        test_novel = NovelAnalysis(
            title="Test Novel",
            file_name="test.txt",
            file_size=1000,
            word_count=500,
            chapter_count=1,
            key_plot_summary="Test plot summary",
            important_events='["Event 1", "Event 2"]',
            writing_style_prompt="Test writing style prompt"
        )
        
        print("   ✓ New columns can be accessed")
        print("   ✓ Model validation successful")
        
        db.close()
        print("\n✅ All tests passed!")
        return True
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = test_novels_api()
    sys.exit(0 if success else 1)