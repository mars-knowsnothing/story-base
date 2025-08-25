#!/usr/bin/env python3
"""
Story Base Demo Script
创建示例数据以演示应用功能
"""
import requests
import json

API_BASE = "http://localhost:8000"

def create_demo_data():
    print("🚀 创建演示数据...")
    
    # 1. 创建故事设定
    print("📝 创建故事设定...")
    settings_data = {
        "name": "科幻冒险",
        "genre": "科幻小说",
        "style": "现代文学",
        "tone": "紧张刺激",
        "theme": "探索未知宇宙，人类的勇气与智慧",
        "characters": "主角：李明 - 年轻的宇航员，勇敢而好奇。配角：AI助手NOVA - 智能导航系统",
        "setting_description": "2157年，人类已经掌握了星际旅行技术。故事发生在遥远的银河系边缘，一个充满未知危险和奇迹的星域。"
    }
    
    try:
        response = requests.post(f"{API_BASE}/api/settings/", json=settings_data)
        if response.status_code == 200:
            settings = response.json()
            print(f"✅ 创建故事设定成功: {settings['name']}")
            
            # 2. 创建故事
            print("📚 创建故事...")
            story_data = {
                "title": "星际迷航：遗失的文明",
                "description": "李明驾驶着最新型的探索飞船穿越星际空间，寻找一个据说拥有高度文明但神秘消失的种族遗迹。在这个危险的旅程中，他将面对未知的挑战，发现令人震惊的真相。",
                "settings_id": settings['id']
            }
            
            story_response = requests.post(f"{API_BASE}/api/stories/", json=story_data)
            if story_response.status_code == 200:
                story = story_response.json()
                print(f"✅ 创建故事成功: {story['title']}")
                
                # 3. 创建第一章
                print("📖 创建示例章节...")
                chapter_data = {
                    "title": "第一章：启程",
                    "content": """李明站在巨大的观察窗前，凝视着无尽的星空。"星际探索者号"静静地停泊在月球轨道站，等待着即将到来的历史性航行。

"所有系统检查完毕，准备就绪。"AI助手NOVA的声音在舱室中响起，温和而专业。

李明深吸了一口气。这次任务的目标是寻找传说中的阿卡什文明遗迹，那个在三千年前突然消失的高度发达种族。据古老的星图记录，他们的最后据点位于银河系边缘的未知星域。

"NOVA，计算到达目标星系的最佳航线。"李明转身走向控制台。

"正在计算中...预计航行时间：7个地球日。警告：目标区域存在强烈的引力异常和未知辐射源。"

李明微笑着摸了摸控制台。"那就出发吧，去探索未知的奥秘。"

随着引擎的轻微震动，星际探索者号开始了它的第一次深空航行。""",
                    "order": 1,
                    "story_id": story['id']
                }
                
                chapter_response = requests.post(f"{API_BASE}/api/chapters/", json=chapter_data)
                if chapter_response.status_code == 200:
                    chapter = chapter_response.json()
                    print(f"✅ 创建章节成功: {chapter['title']}")
                else:
                    print(f"❌ 创建章节失败: {chapter_response.status_code}")
                    
            else:
                print(f"❌ 创建故事失败: {story_response.status_code}")
        else:
            print(f"❌ 创建故事设定失败: {response.status_code}")
            
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到后端服务，请确保服务器正在运行")
        print("💡 提示：运行 ./start.sh 启动服务")
        return False
    except Exception as e:
        print(f"❌ 创建演示数据时出错: {str(e)}")
        return False
    
    print("\n🎉 演示数据创建完成！")
    print("🌐 现在可以访问 http://localhost:3000 查看应用")
    return True

if __name__ == "__main__":
    create_demo_data()