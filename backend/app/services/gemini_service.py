import google.generativeai as genai
import os
import json
import logging
from typing import Optional

class GeminiService:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY environment variable is required")
        
        genai.configure(api_key=api_key)
        # Use Gemini 2.0 Flash model
        self.model = genai.GenerativeModel('gemini-2.0-flash')
        
        # Setup logging
        self.logger = logging.getLogger(__name__)
        if not self.logger.handlers:
            handler = logging.StreamHandler()
            formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
            handler.setFormatter(formatter)
            self.logger.addHandler(handler)
            self.logger.setLevel(logging.INFO)
    
    def generate_story_chapter(
        self, 
        story_settings: dict,
        prompt: Optional[str] = None,
        previous_content: Optional[str] = None,
        chapter_number: int = 1,
        use_enhanced_prompt: bool = True,
        max_tokens: int = 8000,
        temperature: float = 1.0
    ) -> str:
        """Generate a story chapter based on settings and context"""
        
        # Build the prompt based on preference
        if use_enhanced_prompt:
            system_prompt = self._build_enhanced_system_prompt(story_settings)
        else:
            system_prompt = self._build_system_prompt(story_settings)
            
        context_prompt = self._build_context_prompt(previous_content, chapter_number)
        user_prompt = prompt or "继续这个故事的下一章节"
        
        full_prompt = f"{system_prompt}\n\n{context_prompt}\n\n用户要求：{user_prompt}\n\n请生成故事的下一个章节："
        
        # Log the request payload
        request_payload = {
            "model": "gemini-2.0-flash",
            "full_system_prompt": full_prompt,  # Complete prompt sent to API
            "story_settings": story_settings,
            "chapter_number": chapter_number,
            "user_prompt": user_prompt,
            "use_enhanced_prompt": use_enhanced_prompt,
            "prompt_type": "enhanced" if use_enhanced_prompt else "basic",
            "generation_config": {
                "max_output_tokens": max_tokens,
                "temperature": temperature,
                "top_p": 0.95,
                "top_k": 40
            }
        }
        
        # Log complete request details
        self.logger.info("=" * 80)
        self.logger.info("GEMINI API REQUEST DETAILS")
        self.logger.info("=" * 80)
        self.logger.info(f"Model: gemini-2.0-flash")
        self.logger.info(f"Generation Config: {json.dumps(request_payload['generation_config'], indent=2)}")
        self.logger.info(f"Story Settings: {json.dumps(story_settings, ensure_ascii=False, indent=2)}")
        self.logger.info(f"Prompt Type: {request_payload['prompt_type']}")
        self.logger.info("COMPLETE SYSTEM PROMPT SENT TO API:")
        self.logger.info("-" * 80)
        self.logger.info(full_prompt)
        self.logger.info("-" * 80)
        
        try:
            # Configure generation parameters
            generation_config = {
                'max_output_tokens': max_tokens,
                'temperature': temperature,
                'top_p': 0.95,
                'top_k': 40
            }
            
            response = self.model.generate_content(
                full_prompt,
                generation_config=generation_config
            )
            
            # Log the response
            self.logger.info("=" * 80)
            self.logger.info("GEMINI API RESPONSE DETAILS")
            self.logger.info("=" * 80)
            self.logger.info(f"Response Status: SUCCESS")
            self.logger.info(f"Response Length: {len(response.text) if response.text else 0} characters")
            self.logger.info(f"Prompt Type Used: {request_payload['prompt_type']}")
            self.logger.info("COMPLETE RESPONSE FROM API:")
            self.logger.info("-" * 80)
            self.logger.info(response.text)
            self.logger.info("-" * 80)
            
            response_data = {
                "response_text": response.text,
                "response_length": len(response.text) if response.text else 0,
                "success": True,
                "prompt_type": "enhanced" if use_enhanced_prompt else "basic"
            }
            
            return response.text
        except Exception as e:
            # Log the error
            self.logger.error("=" * 80)
            self.logger.error("GEMINI API ERROR DETAILS")
            self.logger.error("=" * 80)
            self.logger.error(f"Error Type: {type(e).__name__}")
            self.logger.error(f"Error Message: {str(e)}")
            self.logger.error(f"Prompt Type Used: {request_payload['prompt_type']}")
            self.logger.error("-" * 80)
            
            error_data = {
                "error": str(e),
                "success": False,
                "prompt_type": "enhanced" if use_enhanced_prompt else "basic"
            }
            raise Exception(f"Failed to generate content: {str(e)}")
    
    def _build_enhanced_system_prompt(self, story_settings: dict) -> str:
        """Build enhanced system prompt based on story settings using template from prompt.json"""
        
        # Core system instruction - Updated for expansion-focused writing
        system_core = """作为专业的故事扩写大师，你的任务是将用户的简短情节或想法扩展成具有真实写作风格的小说内容。你需要在保持用户原意的基础上，添加丰富的细节描写、人物对话、心理活动和场景渲染，将简单的情节扩写成生动的小说段落。"""
        
        # Story-specific context
        story_context_parts = []
        
        if story_settings.get("setting_description"):
            story_context_parts.append(f"[故事世界背景设定:\n{story_settings['setting_description']}]")
        
        if story_settings.get("characters"):
            story_context_parts.append(f"[故事人物设定: {story_settings['characters']}]")
        
        if story_settings.get("theme"):
            story_context_parts.append(f"[故事主题和背景: {story_settings['theme']}]")
        
        # Writing rules - Enhanced for expansion writing
        writing_rules = """[遵循以下扩写规则，在回复中省略所有XML标签]

<RULES>
1. 将用户的简短描述扩展为详细生动的小说内容
2. 保持用户原意，但大幅丰富内容的层次和深度
3. 添加丰富的环境描写，营造沉浸式的场景氛围
4. 通过对话推进情节，展现人物性格和关系
5. 深入描写人物的内心活动和情感变化
6. 运用五感描写，让读者身临其境
7. 保持情节的连贯性和逻辑性
8. 使用流畅的中文表达，符合现代小说的写作风格
9. 适当运用修辞手法，提升文学性
10. 控制节奏，有详有略，避免平铺直叙
11. 注重人物形象的塑造和发展
12. 确保扩写后的内容比原始输入丰富3-5倍
13. 保持语言风格的一致性和专业性
</RULES>"""
        
        # Style and tone guidance
        style_guidance = []
        if story_settings.get("genre"):
            style_guidance.append(f"文学类型: {story_settings['genre']}")
        if story_settings.get("style"):
            style_guidance.append(f"写作风格: {story_settings['style']}")
        if story_settings.get("tone"):
            style_guidance.append(f"叙述语调: {story_settings['tone']}")
        
        # Creative instruction - Enhanced for expansion focus
        creative_instruction = """扩写要求：
1. 理解用户输入的核心情节和意图
2. 在此基础上进行创造性扩展，添加生动的细节
3. 重点关注场景渲染、人物塑造、情感表达
4. 确保扩写后的内容具有小说的可读性和文学性
5. 保持与前文的连贯性（如有前情提要）
6. 让简单的情节变成引人入胜的故事段落
7. 注重语言的美感和表现力"""
        
        # Combine all parts
        full_prompt_parts = [
            system_core,
            "\n".join(story_context_parts) if story_context_parts else "",
            writing_rules,
            "\n".join(style_guidance) if style_guidance else "",
            creative_instruction
        ]
        
        return "\n\n".join(part for part in full_prompt_parts if part.strip())
    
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
        """Build context prompt with previous chapter content"""
        if not previous_content or chapter_number == 1:
            return f"这是故事的第{chapter_number}章。"
        
        # Include full previous content as context for expansion
        return f"这是故事的第{chapter_number}章。\n\n[前情提要]\n以下是上一章的完整内容，请在理解前文基础上，对用户的情节输入进行扩写：\n\n{previous_content}\n\n[前情提要结束]"
    
    async def generate_content(self, prompt: str) -> str:
        """Generate content for novel analysis and other general purposes"""
        
        # Log the request payload
        request_payload = {
            "model": "gemini-2.0-flash",
            "prompt": prompt,
            "type": "general_content_generation"
        }
        self.logger.info(f"Gemini API General Request Payload: {json.dumps(request_payload, ensure_ascii=False, indent=2)}")
        
        try:
            response = self.model.generate_content(prompt)
            
            # Log the response
            response_data = {
                "response_text": response.text,
                "response_length": len(response.text) if response.text else 0,
                "success": True
            }
            self.logger.info(f"Gemini API General Response: {json.dumps(response_data, ensure_ascii=False, indent=2)}")
            
            return response.text
        except Exception as e:
            # Log the error
            error_data = {
                "error": str(e),
                "success": False
            }
            self.logger.error(f"Gemini API General Error: {json.dumps(error_data, ensure_ascii=False, indent=2)}")
            raise Exception(f"Failed to generate content: {str(e)}")