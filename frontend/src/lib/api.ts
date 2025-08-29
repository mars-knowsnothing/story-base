import { StorySettings, StorySettingsCreate, Story, StoryCreate, Chapter, ChapterCreate, GenerateChapterRequest, Character, CharacterCreate, GenerateCharacterRequest, NovelAnalysis, NovelAnalysisCreate, StyleImitation, StyleImitationCreate, NovelChunk, CreateChunksRequest, ChunkAnalysisRequest } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class ApiClient {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }

    return response.json();
  }

  // Story Settings API
  async getStorySettings(): Promise<StorySettings[]> {
    return this.request('/api/settings/');
  }

  async createStorySettings(settings: StorySettingsCreate): Promise<StorySettings> {
    return this.request('/api/settings/', {
      method: 'POST',
      body: JSON.stringify(settings),
    });
  }

  async updateStorySettings(id: number, settings: Partial<StorySettingsCreate>): Promise<StorySettings> {
    return this.request(`/api/settings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  async deleteStorySettings(id: number): Promise<void> {
    return this.request(`/api/settings/${id}`, {
      method: 'DELETE',
    });
  }

  // Stories API
  async getStories(): Promise<Story[]> {
    return this.request('/api/stories/');
  }

  async getStoryById(id: number): Promise<Story> {
    return this.request(`/api/stories/${id}`);
  }

  async createStory(story: StoryCreate): Promise<Story> {
    return this.request('/api/stories/', {
      method: 'POST',
      body: JSON.stringify(story),
    });
  }

  async updateStory(id: number, story: Partial<StoryCreate>): Promise<Story> {
    return this.request(`/api/stories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(story),
    });
  }

  async deleteStory(id: number): Promise<void> {
    return this.request(`/api/stories/${id}`, {
      method: 'DELETE',
    });
  }

  // Chapters API
  async getChaptersByStory(storyId: number): Promise<Chapter[]> {
    return this.request(`/api/chapters/story/${storyId}`);
  }

  async getChapterById(id: number): Promise<Chapter> {
    return this.request(`/api/chapters/${id}`);
  }

  async createChapter(chapter: ChapterCreate): Promise<Chapter> {
    return this.request('/api/chapters/', {
      method: 'POST',
      body: JSON.stringify(chapter),
    });
  }

  async updateChapter(id: number, chapter: Partial<ChapterCreate>): Promise<Chapter> {
    return this.request(`/api/chapters/${id}`, {
      method: 'PUT',
      body: JSON.stringify(chapter),
    });
  }

  async deleteChapter(id: number): Promise<void> {
    return this.request(`/api/chapters/${id}`, {
      method: 'DELETE',
    });
  }

  async generateChapter(request: GenerateChapterRequest): Promise<{ 
    content: string; 
    chapter_number: number; 
    story_id: number; 
    user_prompt?: string; 
    ai_prompt?: string; 
    previous_content?: string; 
  }> {
    return this.request('/api/chapters/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async regenerateChapter(chapterId: number, request: Omit<GenerateChapterRequest, 'story_id' | 'previous_content'>): Promise<{ 
    content: string; 
    chapter_number: number; 
    story_id: number; 
    user_prompt?: string; 
    ai_prompt?: string; 
    previous_content?: string; 
  }> {
    return this.request(`/api/chapters/regenerate/${chapterId}`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async getChapterPrompt(chapterId: number): Promise<{
    chapter_id: number;
    chapter_title: string;
    user_prompt?: string;
    ai_prompt?: string;
    previous_content?: string;
  }> {
    return this.request(`/api/chapters/${chapterId}/prompt`);
  }

  // Characters API
  async getCharacters(): Promise<Character[]> {
    return this.request('/api/characters/');
  }

  async getCharactersBySettings(settingsId: number): Promise<Character[]> {
    return this.request(`/api/characters/settings/${settingsId}`);
  }

  async getCharacterById(id: number): Promise<Character> {
    return this.request(`/api/characters/${id}`);
  }

  async createCharacter(character: CharacterCreate): Promise<Character> {
    return this.request('/api/characters/', {
      method: 'POST',
      body: JSON.stringify(character),
    });
  }

  async updateCharacter(id: number, character: Partial<CharacterCreate>): Promise<Character> {
    return this.request(`/api/characters/${id}`, {
      method: 'PUT',
      body: JSON.stringify(character),
    });
  }

  async deleteCharacter(id: number): Promise<void> {
    return this.request(`/api/characters/${id}`, {
      method: 'DELETE',
    });
  }

  async generateCharacter(request: GenerateCharacterRequest): Promise<Character> {
    return this.request('/api/characters/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async regenerateCharacter(characterId: number, request: GenerateCharacterRequest): Promise<Character> {
    return this.request(`/api/characters/regenerate/${characterId}`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Novel Analysis API
  async getNovelAnalyses(): Promise<NovelAnalysis[]> {
    return this.request('/api/novels/');
  }

  async getNovelAnalysis(id: number): Promise<NovelAnalysis> {
    return this.request(`/api/novels/${id}`);
  }

  async uploadNovel(file: File, title: string, author?: string): Promise<NovelAnalysis> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    if (author) {
      formData.append('author', author);
    }

    console.log('Uploading novel:', { fileName: file.name, title, author, fileSize: file.size });

    try {
      const response = await fetch(`${API_BASE_URL}/api/novels/upload`, {
        method: 'POST',
        body: formData,
        // 不设置Content-Type头部，让浏览器自动设置multipart/form-data
      });

      console.log('Upload response status:', response.status);
      console.log('Upload response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Upload error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data = await response.json();
      console.log('Upload successful, data:', data);
      return data;
    } catch (fetchError) {
      console.error('Upload fetch error:', fetchError);
      throw fetchError;
    }
  }

  async deleteNovelAnalysis(id: number): Promise<void> {
    return this.request(`/api/novels/${id}`, {
      method: 'DELETE',
    });
  }

  // 新的分块管理方法
  async createChunks(id: number, chunkSize: number = 3000, overlap: number = 300): Promise<NovelChunk[]> {
    return this.request(`/api/novels/${id}/chunks`, {
      method: 'POST',
      body: JSON.stringify({
        chunk_size: chunkSize,
        overlap: overlap
      }),
    });
  }

  async getChunks(id: number): Promise<NovelChunk[]> {
    return this.request(`/api/novels/${id}/chunks`);
  }

  async analyzeChunk(chunkId: number, analysisPrompt: string): Promise<NovelChunk> {
    return this.request(`/api/novels/chunks/${chunkId}/analyze`, {
      method: 'POST',
      body: JSON.stringify({
        analysis_prompt: analysisPrompt
      }),
    });
  }

  async deleteChunk(chunkId: number): Promise<void> {
    return this.request(`/api/novels/chunks/${chunkId}`, {
      method: 'DELETE',
    });
  }

  async getStyleImitations(analysisId: number): Promise<StyleImitation[]> {
    return this.request(`/api/novels/${analysisId}/imitations`);
  }

  async createStyleImitation(analysisId: number, imitation: StyleImitationCreate): Promise<StyleImitation> {
    return this.request(`/api/novels/${analysisId}/imitations`, {
      method: 'POST',
      body: JSON.stringify(imitation),
    });
  }

  async deleteStyleImitation(imitationId: number): Promise<void> {
    return this.request(`/api/novels/imitations/${imitationId}`, {
      method: 'DELETE',
    });
  }

  async regenerateStyleImitation(imitationId: number, data: StyleImitationCreate): Promise<StyleImitation> {
    return this.request(`/api/novels/imitations/${imitationId}/regenerate`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const apiClient = new ApiClient();