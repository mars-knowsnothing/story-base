from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class StorySettingsBase(BaseModel):
    name: str
    genre: Optional[str] = None
    style: Optional[str] = None
    theme: Optional[str] = None
    characters: Optional[str] = None
    setting_description: Optional[str] = None
    tone: Optional[str] = None

class StorySettingsCreate(StorySettingsBase):
    pass

class StorySettingsUpdate(BaseModel):
    name: Optional[str] = None
    genre: Optional[str] = None
    style: Optional[str] = None
    theme: Optional[str] = None
    characters: Optional[str] = None
    setting_description: Optional[str] = None
    tone: Optional[str] = None

class StorySettings(StorySettingsBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class StoryBase(BaseModel):
    title: str
    description: Optional[str] = None
    settings_id: int

class StoryCreate(StoryBase):
    pass

class StoryUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    settings_id: Optional[int] = None

class Story(StoryBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class ChapterBase(BaseModel):
    title: str
    content: str
    order: int
    story_id: int

class ChapterCreate(ChapterBase):
    pass

class ChapterUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    order: Optional[int] = None

class Chapter(ChapterBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class GenerateChapterRequest(BaseModel):
    story_id: int
    prompt: Optional[str] = None
    previous_content: Optional[str] = None