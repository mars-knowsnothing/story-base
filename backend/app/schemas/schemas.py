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

class CharacterBase(BaseModel):
    name: str
    age: Optional[str] = None
    gender: Optional[str] = None
    occupation: Optional[str] = None
    personality: Optional[str] = None
    appearance: Optional[str] = None
    background: Optional[str] = None
    goals: Optional[str] = None
    relationships: Optional[str] = None
    story_settings_id: int

class CharacterCreate(CharacterBase):
    pass

class CharacterUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[str] = None
    gender: Optional[str] = None
    occupation: Optional[str] = None
    personality: Optional[str] = None
    appearance: Optional[str] = None
    background: Optional[str] = None
    goals: Optional[str] = None
    relationships: Optional[str] = None
    story_settings_id: Optional[int] = None

class Character(CharacterBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class GenerateCharacterRequest(BaseModel):
    story_settings_id: int
    character_type: Optional[str] = None  # 主角、配角、反派等
    additional_prompt: Optional[str] = None

class NovelAnalysisBase(BaseModel):
    title: str
    author: Optional[str] = None
    file_name: str
    file_size: int
    word_count: int
    chapter_count: int
    original_content: Optional[str] = None
    
    # 新增的三个关键字段
    key_plot_summary: Optional[str] = None
    important_events: Optional[str] = None  # JSON字符串
    writing_style_prompt: Optional[str] = None
    
    # AI分析结果
    writing_style: Optional[str] = None
    narrative_perspective: Optional[str] = None
    language_features: Optional[str] = None
    character_analysis: Optional[str] = None
    plot_structure: Optional[str] = None
    theme_analysis: Optional[str] = None
    tone_mood: Optional[str] = None
    vocabulary_level: Optional[str] = None
    sentence_complexity: Optional[float] = None

class NovelAnalysisCreate(BaseModel):
    title: str
    author: Optional[str] = None
    file_name: str
    file_size: int
    content: str  # 上传的完整内容

class NovelAnalysis(NovelAnalysisBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class StyleImitationBase(BaseModel):
    title: str
    novel_analysis_id: int
    user_prompt: str
    generated_content: Optional[str] = None
    style_similarity_score: Optional[float] = None

class StyleImitationCreate(BaseModel):
    title: str
    novel_analysis_id: int
    user_prompt: str
    target_length: Optional[int] = 1000  # 目标字数
    specific_requirements: Optional[str] = None  # 特殊要求

class StyleImitation(StyleImitationBase):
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
    user_prompt: Optional[str] = None
    ai_prompt: Optional[str] = None
    previous_content: Optional[str] = None

class ChapterCreate(ChapterBase):
    pass

class ChapterUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    order: Optional[int] = None
    user_prompt: Optional[str] = None
    ai_prompt: Optional[str] = None
    previous_content: Optional[str] = None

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
    use_enhanced_prompt: Optional[bool] = True
    max_tokens: Optional[int] = 8000
    temperature: Optional[float] = 1.0

class RegenerateChapterRequest(BaseModel):
    prompt: Optional[str] = None
    use_enhanced_prompt: Optional[bool] = True
    max_tokens: Optional[int] = 8000
    temperature: Optional[float] = 1.0

# Novel Chunk Schemas
class NovelChunkBase(BaseModel):
    novel_analysis_id: int
    chunk_index: int
    chunk_content: str
    start_position: int
    end_position: int
    analysis_prompt: Optional[str] = None
    analysis_result: Optional[str] = None
    is_analyzed: Optional[int] = 0

class NovelChunkCreate(BaseModel):
    novel_analysis_id: int
    chunk_index: int
    chunk_content: str
    start_position: int
    end_position: int

class NovelChunk(NovelChunkBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class ChunkAnalysisRequest(BaseModel):
    analysis_prompt: str
    temperature: Optional[float] = 1.0
    max_tokens: Optional[int] = 8000
    use_enhanced_prompt: Optional[bool] = True