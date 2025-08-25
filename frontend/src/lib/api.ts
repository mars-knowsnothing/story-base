import { StorySettings, StorySettingsCreate, Story, StoryCreate, Chapter, ChapterCreate, GenerateChapterRequest } from '@/types';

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
      throw new Error(`HTTP error! status: ${response.status}`);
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

  async generateChapter(request: GenerateChapterRequest): Promise<{ content: string; chapter_number: number; story_id: number }> {
    return this.request('/api/chapters/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async regenerateChapter(chapterId: number, request: GenerateChapterRequest): Promise<{ content: string; chapter_number: number; story_id: number }> {
    return this.request(`/api/chapters/regenerate/${chapterId}`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }
}

export const apiClient = new ApiClient();