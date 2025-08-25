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