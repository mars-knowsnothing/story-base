import google.generativeai as genai
import os
from typing import Optional

class GeminiService:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY environment variable is required")
        
        genai.configure(api_key=api_key)
        # Use the correct model name for the current API version
        self.model = genai.GenerativeModel('gemini-1.5-flash')
    
    def generate_story_chapter(
        self, 
        story_settings: dict,
        prompt: Optional[str] = None,
        previous_content: Optional[str] = None,
        chapter_number: int = 1
    ) -> str:
        """Generate a story chapter based on settings and context"""
        
        # Build the generation prompt
        system_prompt = self._build_system_prompt(story_settings)
        context_prompt = self._build_context_prompt(previous_content, chapter_number)
        user_prompt = prompt or "继续这个故事的下一章节"
        
        full_prompt = f"{system_prompt}\n\n{context_prompt}\n\n用户要求：{user_prompt}\n\n请生成故事的下一个章节："
        
        try:
            response = self.model.generate_content(full_prompt)
            return response.text
        except Exception as e:
            raise Exception(f"Failed to generate content: {str(e)}")
    
    def _build_system_prompt(self, story_settings: dict) -> str:
        """Build system prompt based on story settings"""
        prompt_parts = [
            "你是一个专业的故事创作助手。请根据以下故事设定创作高质量的章节内容："
        ]
        
        if story_settings.get("genre"):
            prompt_parts.append(f"类型：{story_settings['genre']}")
        
        if story_settings.get("style"):
            prompt_parts.append(f"风格：{story_settings['style']}")
            
        if story_settings.get("tone"):
            prompt_parts.append(f"语调：{story_settings['tone']}")
            
        if story_settings.get("theme"):
            prompt_parts.append(f"主题：{story_settings['theme']}")
            
        if story_settings.get("characters"):
            prompt_parts.append(f"主要人物：{story_settings['characters']}")
            
        if story_settings.get("setting_description"):
            prompt_parts.append(f"背景设定：{story_settings['setting_description']}")
        
        prompt_parts.append("\n创作要求：")
        prompt_parts.append("1. 保持与设定的一致性")
        prompt_parts.append("2. 情节要有连贯性和吸引力")
        prompt_parts.append("3. 字数控制在500-1500字之间")
        prompt_parts.append("4. 语言生动，描写细腻")
        
        return "\n".join(prompt_parts)
    
    def _build_context_prompt(self, previous_content: Optional[str], chapter_number: int) -> str:
        """Build context prompt with previous content"""
        if not previous_content or chapter_number == 1:
            return f"这是故事的第{chapter_number}章。"
        
        return f"这是故事的第{chapter_number}章。以下是之前的内容摘要：\n{previous_content[-1000:]}"