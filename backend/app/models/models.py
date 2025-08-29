from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime

class StorySettings(Base):
    __tablename__ = "story_settings"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    genre = Column(String)
    style = Column(String)
    theme = Column(Text)
    characters = Column(Text)
    setting_description = Column(Text)
    tone = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    stories = relationship("Story", back_populates="settings")
    character_list = relationship("Character", back_populates="story_settings")

class Character(Base):
    __tablename__ = "characters"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    age = Column(String)
    gender = Column(String)
    occupation = Column(String)
    personality = Column(Text)
    appearance = Column(Text)
    background = Column(Text)
    goals = Column(Text)
    relationships = Column(Text)
    story_settings_id = Column(Integer, ForeignKey("story_settings.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    story_settings = relationship("StorySettings", back_populates="character_list")

class NovelChunk(Base):
    __tablename__ = "novel_chunks"
    
    id = Column(Integer, primary_key=True, index=True)
    novel_analysis_id = Column(Integer, ForeignKey("novel_analyses.id"))
    chunk_index = Column(Integer)  # 分块序号
    chunk_content = Column(Text)  # 分块内容
    start_position = Column(Integer)  # 在原文中的起始位置
    end_position = Column(Integer)  # 在原文中的结束位置
    
    # 分析结果
    analysis_prompt = Column(Text)  # 用户自定义的分析提示词
    analysis_result = Column(Text)  # AI分析结果（JSON格式）
    is_analyzed = Column(Integer, default=0)  # 是否已分析
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    novel_analysis = relationship("NovelAnalysis", back_populates="chunks")

class NovelAnalysis(Base):
    __tablename__ = "novel_analyses"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    author = Column(String)
    file_name = Column(String)
    file_size = Column(Integer)
    word_count = Column(Integer)
    chapter_count = Column(Integer)
    original_content = Column(Text)  # 原始内容（可能截取）
    
    # 新增的三个关键字段
    key_plot_summary = Column(Text)  # 关键剧情概要
    important_events = Column(Text)  # 重要事件列表（JSON格式存储）
    writing_style_prompt = Column(Text)  # 用于模仿写作的提示词
    
    # AI分析结果
    writing_style = Column(Text)  # 写作风格分析
    narrative_perspective = Column(String)  # 叙述视角
    language_features = Column(Text)  # 语言特色
    character_analysis = Column(Text)  # 人物分析
    plot_structure = Column(Text)  # 情节结构
    theme_analysis = Column(Text)  # 主题分析
    tone_mood = Column(String)  # 语调情绪
    vocabulary_level = Column(String)  # 词汇水平
    sentence_complexity = Column(Float)  # 句式复杂度评分
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    imitations = relationship("StyleImitation", back_populates="novel_analysis")
    chunks = relationship("NovelChunk", back_populates="novel_analysis")

class StyleImitation(Base):
    __tablename__ = "style_imitations"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    novel_analysis_id = Column(Integer, ForeignKey("novel_analyses.id"))
    user_prompt = Column(Text)  # 用户输入的创作要求
    generated_content = Column(Text)  # 生成的仿写内容
    style_similarity_score = Column(Float)  # 风格相似度评分
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    novel_analysis = relationship("NovelAnalysis", back_populates="imitations")

class Story(Base):
    __tablename__ = "stories"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(Text)
    settings_id = Column(Integer, ForeignKey("story_settings.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    settings = relationship("StorySettings", back_populates="stories")
    chapters = relationship("Chapter", back_populates="story")

class Chapter(Base):
    __tablename__ = "chapters"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    content = Column(Text)
    order = Column(Integer)
    story_id = Column(Integer, ForeignKey("stories.id"))
    user_prompt = Column(Text)  # 用户输入的提示词
    ai_prompt = Column(Text)  # 完整的AI提示词（包含前情提要）
    previous_content = Column(Text)  # 用作前情提要的上一章内容
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    story = relationship("Story", back_populates="chapters")