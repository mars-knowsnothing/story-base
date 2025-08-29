from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.models import Chapter, Story, StorySettings, Character
from app.schemas.schemas import Chapter as ChapterSchema, ChapterCreate, ChapterUpdate, GenerateChapterRequest, RegenerateChapterRequest
from app.services.gemini_service import GeminiService

router = APIRouter()

def get_detailed_character_info(settings_id: int, db: Session) -> str:
    """获取详细的角色信息，包括外貌、性格、背景等"""
    characters = db.query(Character).filter(Character.story_settings_id == settings_id).all()
    
    if not characters:
        return "暂无详细角色信息"
    
    character_details = []
    for char in characters:
        char_info = f"**{char.name}**"
        
        details = []
        if char.age:
            details.append(f"年龄: {char.age}")
        if char.gender:
            details.append(f"性别: {char.gender}")
        if char.occupation:
            details.append(f"职业: {char.occupation}")
        
        if details:
            char_info += f" ({', '.join(details)})"
        
        char_info += "\n"
        
        if char.appearance:
            char_info += f"外貌特征: {char.appearance}\n"
        if char.personality:
            char_info += f"性格特征: {char.personality}\n"
        if char.background:
            char_info += f"背景故事: {char.background}\n"
        if char.goals:
            char_info += f"目标动机: {char.goals}\n"
        if char.relationships:
            char_info += f"人际关系: {char.relationships}\n"
        
        character_details.append(char_info)
    
    return "\n".join(character_details)

@router.post("/", response_model=ChapterSchema)
def create_chapter(
    chapter: ChapterCreate,
    db: Session = Depends(get_db)
):
    # Verify story exists
    story = db.query(Story).filter(Story.id == chapter.story_id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    
    db_chapter = Chapter(**chapter.dict())
    db.add(db_chapter)
    db.commit()
    db.refresh(db_chapter)
    return db_chapter

@router.get("/story/{story_id}", response_model=List[ChapterSchema])
def get_chapters_by_story(
    story_id: int,
    db: Session = Depends(get_db)
):
    story = db.query(Story).filter(Story.id == story_id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    
    return db.query(Chapter).filter(Chapter.story_id == story_id).order_by(Chapter.order).all()

@router.get("/{chapter_id}", response_model=ChapterSchema)
def get_chapter_by_id(
    chapter_id: int,
    db: Session = Depends(get_db)
):
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    return chapter

@router.put("/{chapter_id}", response_model=ChapterSchema)
def update_chapter(
    chapter_id: int,
    chapter_update: ChapterUpdate,
    db: Session = Depends(get_db)
):
    db_chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not db_chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    
    update_data = chapter_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_chapter, field, value)
    
    db.commit()
    db.refresh(db_chapter)
    return db_chapter

@router.delete("/{chapter_id}")
def delete_chapter(
    chapter_id: int,
    db: Session = Depends(get_db)
):
    db_chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not db_chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    
    db.delete(db_chapter)
    db.commit()
    return {"message": "Chapter deleted successfully"}

@router.post("/generate", response_model=dict)
def generate_chapter(
    request: GenerateChapterRequest,
    db: Session = Depends(get_db)
):
    # Get story and settings
    story = db.query(Story).filter(Story.id == request.story_id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    
    settings = db.query(StorySettings).filter(StorySettings.id == story.settings_id).first()
    if not settings:
        raise HTTPException(status_code=404, detail="Story settings not found")
    
    # Get existing chapters count for ordering
    chapter_count = db.query(Chapter).filter(Chapter.story_id == request.story_id).count()
    next_chapter_number = chapter_count + 1
    
    # Get the complete previous chapter content (not just a summary)
    previous_chapter_content = None
    if chapter_count > 0:
        previous_chapter = db.query(Chapter).filter(
            Chapter.story_id == request.story_id
        ).order_by(Chapter.order.desc()).first()
        previous_chapter_content = previous_chapter.content if previous_chapter else None
    
    try:
        # Initialize Gemini service and generate content
        gemini_service = GeminiService()
        
        # Get detailed character information
        detailed_characters = get_detailed_character_info(story.settings_id, db)
        
        settings_dict = {
            "genre": settings.genre,
            "style": settings.style,
            "theme": settings.theme,
            "characters": detailed_characters,  # Use detailed character info
            "setting_description": settings.setting_description,
            "tone": settings.tone
        }
        
        generated_content = gemini_service.generate_story_chapter(
            story_settings=settings_dict,
            prompt=request.prompt,
            previous_content=previous_chapter_content,  # Use complete previous chapter
            chapter_number=next_chapter_number,
            use_enhanced_prompt=request.use_enhanced_prompt,
            max_tokens=request.max_tokens,
            temperature=request.temperature
        )
        
        # Build the complete AI prompt for storage
        if request.use_enhanced_prompt:
            system_prompt = gemini_service._build_enhanced_system_prompt(settings_dict)
        else:
            system_prompt = gemini_service._build_system_prompt(settings_dict)
            
        context_prompt = gemini_service._build_context_prompt(previous_chapter_content, next_chapter_number)
        user_prompt = request.prompt or "继续这个故事的下一章节"
        
        complete_ai_prompt = f"{system_prompt}\n\n{context_prompt}\n\n用户要求：{user_prompt}\n\n请生成故事的下一个章节："
        
        return {
            "content": generated_content,
            "chapter_number": next_chapter_number,
            "story_id": request.story_id,
            "user_prompt": request.prompt,
            "ai_prompt": complete_ai_prompt,
            "previous_content": previous_chapter_content
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate chapter: {str(e)}")

@router.post("/regenerate/{chapter_id}", response_model=dict)
def regenerate_chapter(
    chapter_id: int,
    request: RegenerateChapterRequest,
    db: Session = Depends(get_db)
):
    # Get existing chapter
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    
    # Get story and settings
    story = db.query(Story).filter(Story.id == chapter.story_id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    
    settings = db.query(StorySettings).filter(StorySettings.id == story.settings_id).first()
    if not settings:
        raise HTTPException(status_code=404, detail="Story settings not found")
    
    # Get the previous chapter for context (if exists)
    previous_chapter_content = None
    if chapter.order > 1:
        previous_chapter = db.query(Chapter).filter(
            Chapter.story_id == chapter.story_id,
            Chapter.order == chapter.order - 1
        ).first()
        previous_chapter_content = previous_chapter.content if previous_chapter else None
    
    try:
        # Initialize Gemini service and generate content
        gemini_service = GeminiService()
        
        # Get detailed character information
        detailed_characters = get_detailed_character_info(story.settings_id, db)
        
        settings_dict = {
            "genre": settings.genre,
            "style": settings.style,
            "theme": settings.theme,
            "characters": detailed_characters,  # Use detailed character info
            "setting_description": settings.setting_description,
            "tone": settings.tone
        }
        
        generated_content = gemini_service.generate_story_chapter(
            story_settings=settings_dict,
            prompt=request.prompt,
            previous_content=previous_chapter_content,
            chapter_number=chapter.order,
            use_enhanced_prompt=request.use_enhanced_prompt,
            max_tokens=request.max_tokens,
            temperature=request.temperature
        )
        
        # Build the complete AI prompt for storage
        if request.use_enhanced_prompt:
            system_prompt = gemini_service._build_enhanced_system_prompt(settings_dict)
        else:
            system_prompt = gemini_service._build_system_prompt(settings_dict)
            
        context_prompt = gemini_service._build_context_prompt(previous_chapter_content, chapter.order)
        user_prompt = request.prompt or "继续这个故事的下一章节"
        
        complete_ai_prompt = f"{system_prompt}\n\n{context_prompt}\n\n用户要求：{user_prompt}\n\n请生成故事的下一个章节："
        
        return {
            "content": generated_content,
            "chapter_number": chapter.order,
            "story_id": chapter.story_id,
            "user_prompt": request.prompt,
            "ai_prompt": complete_ai_prompt,
            "previous_content": previous_chapter_content
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to regenerate chapter: {str(e)}")

# 新增：查看章节提示词的API
@router.get("/{chapter_id}/prompt", response_model=dict)
def get_chapter_prompt(
    chapter_id: int,
    db: Session = Depends(get_db)
):
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
    
    return {
        "chapter_id": chapter.id,
        "chapter_title": chapter.title,
        "user_prompt": chapter.user_prompt,
        "ai_prompt": chapter.ai_prompt,
        "previous_content": chapter.previous_content
    }