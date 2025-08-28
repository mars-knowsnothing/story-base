from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.gemini_service import GeminiService

router = APIRouter()

class BackgroundGenerateRequest(BaseModel):
    prompt: str

@router.post("/generate-background")
async def generate_background(request: BackgroundGenerateRequest):
    """Generate story background using AI"""
    try:
        gemini_service = GeminiService()
        
        # Enhanced prompt for background generation
        system_prompt = """你是一位专业的小说世界观设计师。请根据用户的要求，创造一个丰富、详细、具有沉浸感的故事背景设定。

你需要从以下维度来构建背景：
1. **时代背景**：历史时期、科技水平、社会发展阶段
2. **地理环境**：地形地貌、气候条件、重要地点
3. **世界观设定**：魔法体系、科技规则、超自然元素（如果适用）
4. **社会结构**：政治制度、经济体系、社会阶层
5. **文化特色**：民俗传统、宗教信仰、艺术风格
6. **重要元素**：关键的背景设定、独特的规则或限制

请用生动具体的语言描述，避免空泛的表述，要让读者能够清晰地想象出这个世界的样貌。"""
        
        full_prompt = f"""{system_prompt}

用户的背景设定要求：
{request.prompt}

请生成详细的故事背景设定："""
        
        response = await gemini_service.generate_content(full_prompt)
        return {"background": response}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"生成背景失败: {str(e)}")