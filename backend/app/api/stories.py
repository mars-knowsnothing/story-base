from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.models import Story, StorySettings
from app.schemas.schemas import Story as StorySchema, StoryCreate, StoryUpdate

router = APIRouter()

@router.post("/", response_model=StorySchema)
def create_story(
    story: StoryCreate,
    db: Session = Depends(get_db)
):
    # Verify settings exist
    settings = db.query(StorySettings).filter(StorySettings.id == story.settings_id).first()
    if not settings:
        raise HTTPException(status_code=404, detail="Story settings not found")
    
    db_story = Story(**story.dict())
    db.add(db_story)
    db.commit()
    db.refresh(db_story)
    return db_story

@router.get("/", response_model=List[StorySchema])
def get_stories(db: Session = Depends(get_db)):
    return db.query(Story).all()

@router.get("/{story_id}", response_model=StorySchema)
def get_story_by_id(
    story_id: int,
    db: Session = Depends(get_db)
):
    story = db.query(Story).filter(Story.id == story_id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    return story

@router.put("/{story_id}", response_model=StorySchema)
def update_story(
    story_id: int,
    story_update: StoryUpdate,
    db: Session = Depends(get_db)
):
    db_story = db.query(Story).filter(Story.id == story_id).first()
    if not db_story:
        raise HTTPException(status_code=404, detail="Story not found")
    
    update_data = story_update.dict(exclude_unset=True)
    if 'settings_id' in update_data:
        settings = db.query(StorySettings).filter(StorySettings.id == update_data['settings_id']).first()
        if not settings:
            raise HTTPException(status_code=404, detail="Story settings not found")
    
    for field, value in update_data.items():
        setattr(db_story, field, value)
    
    db.commit()
    db.refresh(db_story)
    return db_story

@router.delete("/{story_id}")
def delete_story(
    story_id: int,
    db: Session = Depends(get_db)
):
    db_story = db.query(Story).filter(Story.id == story_id).first()
    if not db_story:
        raise HTTPException(status_code=404, detail="Story not found")
    
    db.delete(db_story)
    db.commit()
    return {"message": "Story deleted successfully"}