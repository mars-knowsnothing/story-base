from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.models import Character, StorySettings
from app.schemas.schemas import Character as CharacterSchema, CharacterCreate, CharacterUpdate, GenerateCharacterRequest
from app.services.gemini_service import GeminiService
from typing import List

router = APIRouter()

@router.get("/", response_model=List[CharacterSchema])
def get_characters(db: Session = Depends(get_db)):
    characters = db.query(Character).all()
    return characters

@router.get("/settings/{settings_id}", response_model=List[CharacterSchema])
def get_characters_by_settings(settings_id: int, db: Session = Depends(get_db)):
    characters = db.query(Character).filter(Character.story_settings_id == settings_id).all()
    return characters

@router.get("/{character_id}", response_model=CharacterSchema)
def get_character(character_id: int, db: Session = Depends(get_db)):
    character = db.query(Character).filter(Character.id == character_id).first()
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")
    return character

@router.post("/", response_model=CharacterSchema)
def create_character(character: CharacterCreate, db: Session = Depends(get_db)):
    # 验证故事设定存在
    settings = db.query(StorySettings).filter(StorySettings.id == character.story_settings_id).first()
    if not settings:
        raise HTTPException(status_code=404, detail="Story settings not found")
    
    db_character = Character(**character.dict())
    db.add(db_character)
    db.commit()
    db.refresh(db_character)
    return db_character

@router.put("/{character_id}", response_model=CharacterSchema)
def update_character(character_id: int, character: CharacterUpdate, db: Session = Depends(get_db)):
    db_character = db.query(Character).filter(Character.id == character_id).first()
    if not db_character:
        raise HTTPException(status_code=404, detail="Character not found")
    
    update_data = character.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_character, field, value)
    
    db.commit()
    db.refresh(db_character)
    return db_character

@router.delete("/{character_id}")
def delete_character(character_id: int, db: Session = Depends(get_db)):
    character = db.query(Character).filter(Character.id == character_id).first()
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")
    
    db.delete(character)
    db.commit()
    return {"message": "Character deleted successfully"}

@router.post("/generate", response_model=CharacterSchema)
async def generate_character(request: GenerateCharacterRequest, db: Session = Depends(get_db)):
    # 获取故事设定信息
    settings = db.query(StorySettings).filter(StorySettings.id == request.story_settings_id).first()
    if not settings:
        raise HTTPException(status_code=404, detail="Story settings not found")
    
    # 构建生成提示
    character_type = request.character_type or "主角"
    
    prompt = f"""
    根据以下故事设定，生成一个{character_type}角色：
    
    故事类型：{settings.genre or '通用'}
    故事风格：{settings.style or '现代'}
    故事主题：{settings.theme or ''}
    故事背景：{settings.setting_description or ''}
    故事语调：{settings.tone or '中性'}
    
    请生成一个详细的角色设定，包含以下信息：
    1. 姓名：富有特色且符合故事背景
    2. 年龄：适合故事情节
    3. 性别：明确指定
    4. 职业：与故事背景相符
    5. 性格：详细描述性格特点、优缺点
    6. 外貌：具体的外貌描述
    7. 背景：人物的成长经历和重要事件
    8. 目标：角色在故事中的主要目标和动机
    9. 人际关系：与其他角色的关系或可能的关系
    
    {request.additional_prompt or ''}
    
    请以JSON格式返回角色信息，格式如下：
    {{
        "name": "角色姓名",
        "age": "年龄",
        "gender": "性别",
        "occupation": "职业",
        "personality": "性格描述",
        "appearance": "外貌描述", 
        "background": "背景故事",
        "goals": "目标和动机",
        "relationships": "人际关系"
    }}
    """
    
    try:
        gemini_service = GeminiService()
        response = await gemini_service.generate_content(prompt)
        
        # 尝试解析JSON响应
        import json
        import re
        
        # 清理响应文本，移除控制字符
        cleaned_response = re.sub(r'[\x00-\x1f\x7f-\x9f]', '', response)
        
        # 提取JSON部分
        json_match = re.search(r'\{[\s\S]*\}', cleaned_response)
        if json_match:
            json_str = json_match.group()
            # 进一步清理JSON字符串
            json_str = json_str.replace('\n', '\\n').replace('\r', '\\r').replace('\t', '\\t')
            character_data = json.loads(json_str)
        else:
            raise ValueError("无法解析生成的角色数据")
        
        # 创建角色
        character = CharacterCreate(
            name=character_data.get("name", "未命名角色"),
            age=character_data.get("age", ""),
            gender=character_data.get("gender", ""),
            occupation=character_data.get("occupation", ""),
            personality=character_data.get("personality", ""),
            appearance=character_data.get("appearance", ""),
            background=character_data.get("background", ""),
            goals=character_data.get("goals", ""),
            relationships=character_data.get("relationships", ""),
            story_settings_id=request.story_settings_id
        )
        
        db_character = Character(**character.dict())
        db.add(db_character)
        db.commit()
        db.refresh(db_character)
        
        return db_character
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"生成角色失败: {str(e)}")

@router.post("/regenerate/{character_id}", response_model=CharacterSchema)
async def regenerate_character(character_id: int, request: GenerateCharacterRequest, db: Session = Depends(get_db)):
    # 获取现有角色
    character = db.query(Character).filter(Character.id == character_id).first()
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")
    
    # 获取故事设定信息
    settings = db.query(StorySettings).filter(StorySettings.id == request.story_settings_id).first()
    if not settings:
        raise HTTPException(status_code=404, detail="Story settings not found")
    
    character_type = request.character_type or "角色"
    
    prompt = f"""
    根据以下故事设定，重新生成角色"{character.name}"的设定：
    
    故事类型：{settings.genre or '通用'}
    故事风格：{settings.style or '现代'}
    故事主题：{settings.theme or ''}
    故事背景：{settings.setting_description or ''}
    故事语调：{settings.tone or '中性'}
    
    现有角色信息：
    - 姓名：{character.name}
    - 当前职业：{character.occupation or '无'}
    - 当前性格：{character.personality or '无'}
    
    请保持角色的核心身份，但优化和丰富角色设定。
    {request.additional_prompt or ''}
    
    请以JSON格式返回优化后的角色信息，格式与之前相同。
    """
    
    try:
        gemini_service = GeminiService()
        response = await gemini_service.generate_content(prompt)
        
        # 解析JSON响应
        import json
        import re
        
        # 清理响应文本，移除控制字符
        cleaned_response = re.sub(r'[\x00-\x1f\x7f-\x9f]', '', response)
        
        json_match = re.search(r'\{[\s\S]*\}', cleaned_response)
        if json_match:
            json_str = json_match.group()
            # 进一步清理JSON字符串
            json_str = json_str.replace('\n', '\\n').replace('\r', '\\r').replace('\t', '\\t')
            character_data = json.loads(json_str)
        else:
            raise ValueError("无法解析生成的角色数据")
        
        # 更新角色信息
        character.name = character_data.get("name", character.name)
        character.age = character_data.get("age", character.age)
        character.gender = character_data.get("gender", character.gender)
        character.occupation = character_data.get("occupation", character.occupation)
        character.personality = character_data.get("personality", character.personality)
        character.appearance = character_data.get("appearance", character.appearance)
        character.background = character_data.get("background", character.background)
        character.goals = character_data.get("goals", character.goals)
        character.relationships = character_data.get("relationships", character.relationships)
        
        db.commit()
        db.refresh(character)
        
        return character
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"重新生成角色失败: {str(e)}")