from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.models import Chapter, Story, StorySettings
from app.schemas.schemas import Chapter as ChapterSchema, ChapterCreate, ChapterUpdate, GenerateChapterRequest
from app.services.gemini_service import GeminiService

router = APIRouter()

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
    
    try:
        # Initialize Gemini service and generate content
        gemini_service = GeminiService()
        
        settings_dict = {
            "genre": settings.genre,
            "style": settings.style,
            "theme": settings.theme,
            "characters": settings.characters,
            "setting_description": settings.setting_description,
            "tone": settings.tone
        }
        
        generated_content = gemini_service.generate_story_chapter(
            story_settings=settings_dict,
            prompt=request.prompt,
            previous_content=request.previous_content,
            chapter_number=next_chapter_number
        )
        
        return {
            "content": generated_content,
            "chapter_number": next_chapter_number,
            "story_id": request.story_id
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate chapter: {str(e)}")

@router.post("/regenerate/{chapter_id}", response_model=dict)
def regenerate_chapter(
    chapter_id: int,
    request: GenerateChapterRequest,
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
    
    try:
        # Initialize Gemini service and generate content
        gemini_service = GeminiService()
        
        settings_dict = {
            "genre": settings.genre,
            "style": settings.style,
            "theme": settings.theme,
            "characters": settings.characters,
            "setting_description": settings.setting_description,
            "tone": settings.tone
        }
        
        generated_content = gemini_service.generate_story_chapter(
            story_settings=settings_dict,
            prompt=request.prompt,
            previous_content=request.previous_content,
            chapter_number=chapter.order
        )
        
        return {
            "content": generated_content,
            "chapter_number": chapter.order,
            "story_id": chapter.story_id
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to regenerate chapter: {str(e)}")