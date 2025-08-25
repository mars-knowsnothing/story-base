from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.models import StorySettings
from app.schemas.schemas import StorySettings as StorySettingsSchema, StorySettingsCreate, StorySettingsUpdate

router = APIRouter()

@router.post("/", response_model=StorySettingsSchema)
def create_story_settings(
    settings: StorySettingsCreate,
    db: Session = Depends(get_db)
):
    db_settings = StorySettings(**settings.dict())
    db.add(db_settings)
    db.commit()
    db.refresh(db_settings)
    return db_settings

@router.get("/", response_model=List[StorySettingsSchema])
def get_story_settings(db: Session = Depends(get_db)):
    return db.query(StorySettings).all()

@router.get("/{settings_id}", response_model=StorySettingsSchema)
def get_story_settings_by_id(
    settings_id: int,
    db: Session = Depends(get_db)
):
    settings = db.query(StorySettings).filter(StorySettings.id == settings_id).first()
    if not settings:
        raise HTTPException(status_code=404, detail="Story settings not found")
    return settings

@router.put("/{settings_id}", response_model=StorySettingsSchema)
def update_story_settings(
    settings_id: int,
    settings_update: StorySettingsUpdate,
    db: Session = Depends(get_db)
):
    db_settings = db.query(StorySettings).filter(StorySettings.id == settings_id).first()
    if not db_settings:
        raise HTTPException(status_code=404, detail="Story settings not found")
    
    update_data = settings_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_settings, field, value)
    
    db.commit()
    db.refresh(db_settings)
    return db_settings

@router.delete("/{settings_id}")
def delete_story_settings(
    settings_id: int,
    db: Session = Depends(get_db)
):
    db_settings = db.query(StorySettings).filter(StorySettings.id == settings_id).first()
    if not db_settings:
        raise HTTPException(status_code=404, detail="Story settings not found")
    
    db.delete(db_settings)
    db.commit()
    return {"message": "Story settings deleted successfully"}