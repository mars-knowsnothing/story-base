export interface StorySettings {
  id: number;
  name: string;
  genre?: string;
  style?: string;
  theme?: string;
  characters?: string;
  setting_description?: string;
  tone?: string;
  created_at: string;
  updated_at: string;
}

export interface StorySettingsCreate {
  name: string;
  genre?: string;
  style?: string;
  theme?: string;
  characters?: string;
  setting_description?: string;
  tone?: string;
}

export interface Character {
  id: number;
  name: string;
  age?: string;
  gender?: string;
  occupation?: string;
  personality?: string;
  appearance?: string;
  background?: string;
  goals?: string;
  relationships?: string;
  story_settings_id: number;
  created_at: string;
  updated_at: string;
}

export interface CharacterCreate {
  name: string;
  age?: string;
  gender?: string;
  occupation?: string;
  personality?: string;
  appearance?: string;
  background?: string;
  goals?: string;
  relationships?: string;
  story_settings_id: number;
}

export interface GenerateCharacterRequest {
  story_settings_id: number;
  character_type?: string;
  additional_prompt?: string;
}

export interface NovelAnalysis {
  id: number;
  title: string;
  author?: string;
  file_name: string;
  file_size: number;
  word_count: number;
  chapter_count: number;
  original_content?: string;
  writing_style?: string;
  narrative_perspective?: string;
  language_features?: string;
  character_analysis?: string;
  plot_structure?: string;
  theme_analysis?: string;
  tone_mood?: string;
  vocabulary_level?: string;
  sentence_complexity?: number;
  created_at: string;
  updated_at: string;
}

export interface NovelAnalysisCreate {
  title: string;
  author?: string;
  file_name: string;
  file_size: number;
  content: string;
}

export interface StyleImitation {
  id: number;
  title: string;
  novel_analysis_id: number;
  user_prompt: string;
  generated_content?: string;
  style_similarity_score?: number;
  created_at: string;
  updated_at: string;
}

export interface StyleImitationCreate {
  title: string;
  user_prompt: string;
  target_length?: number;
  specific_requirements?: string;
}

export interface Story {
  id: number;
  title: string;
  description?: string;
  settings_id: number;
  created_at: string;
  updated_at: string;
}

export interface StoryCreate {
  title: string;
  description?: string;
  settings_id: number;
}

export interface Chapter {
  id: number;
  title: string;
  content: string;
  order: number;
  story_id: number;
  created_at: string;
  updated_at: string;
}

export interface ChapterCreate {
  title: string;
  content: string;
  order: number;
  story_id: number;
}

export interface GenerateChapterRequest {
  story_id: number;
  prompt?: string;
  previous_content?: string;
}