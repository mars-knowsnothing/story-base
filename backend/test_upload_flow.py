#!/usr/bin/env python3

import tempfile
import os
from pathlib import Path
from app.api.novels import extract_text_from_file, analyze_text_basic
from app.database import get_db
from app.models.models import NovelAnalysis
from app.services.gemini_service import GeminiService

def test_file_upload():
    """测试文件上传流程"""
    
    # 创建测试文件
    test_content = """
    第一章 开始
    
    这是一个测试小说的内容。主人公张三是一个普通的上班族，每天过着朝九晚五的生活。
    
    某一天，他发现了一个神秘的盒子，里面装着一封来自未来的信件。
    
    第二章 发现
    
    信件上写着："如果你看到这封信，说明你已经被选中了。"
    
    张三感到很困惑，但是内心深处有一种莫名的兴奋。他决定按照信件上的指示行动。
    """
    
    print("=== 测试文件上传流程 ===")
    
    try:
        # 1. 测试文件写入和读取
        print("1. 测试文件操作...")
        file_extension = '.txt'
        
        with tempfile.NamedTemporaryFile(delete=False, suffix=file_extension) as tmp_file:
            tmp_file.write(test_content.encode('utf-8'))
            tmp_file_path = tmp_file.name
            
        print(f"   临时文件创建: {tmp_file_path}")
        
        # 2. 测试文本提取
        print("2. 测试文本提取...")
        extracted_content = extract_text_from_file(tmp_file_path, 'text/plain')
        print(f"   提取字符数: {len(extracted_content)}")
        print(f"   前100字符: {extracted_content[:100]}...")
        
        # 3. 测试基础分析
        print("3. 测试基础分析...")
        basic_analysis = analyze_text_basic(extracted_content)
        print(f"   基础分析结果: {basic_analysis}")
        
        # 4. 测试数据库操作
        print("4. 测试数据库操作...")
        db = next(get_db())
        
        novel_analysis = NovelAnalysis(
            title="测试小说",
            file_name="test.txt",
            file_size=len(test_content.encode('utf-8')),
            word_count=basic_analysis['word_count'],
            chapter_count=basic_analysis['chapter_count'],
            original_content=extracted_content[:5000],
            sentence_complexity=basic_analysis['sentence_complexity']
        )
        
        db.add(novel_analysis)
        db.commit()
        db.refresh(novel_analysis)
        print(f"   数据库记录创建成功，ID: {novel_analysis.id}")
        
        # 5. 测试AI分析（模拟）
        print("5. 测试AI服务连接...")
        try:
            gemini_service = GeminiService()
            print("   ✓ Gemini服务初始化成功")
        except Exception as ai_error:
            print(f"   ⚠ Gemini服务初始化失败: {ai_error}")
        
        # 清理
        os.unlink(tmp_file_path)
        db.close()
        
        print("\n✅ 所有测试通过!")
        return True
        
    except Exception as e:
        print(f"\n❌ 测试失败: {e}")
        import traceback
        traceback.print_exc()
        
        # 清理
        if 'tmp_file_path' in locals():
            try:
                os.unlink(tmp_file_path)
            except:
                pass
        if 'db' in locals():
            db.close()
            
        return False

if __name__ == "__main__":
    import sys
    success = test_file_upload()
    sys.exit(0 if success else 1)