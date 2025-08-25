'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PlusIcon, BookOpenIcon } from '@heroicons/react/24/outline';
import { apiClient } from '@/lib/api';
import { Story, StorySettings } from '@/types';

export default function HomePage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [settings, setSettings] = useState<StorySettings[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [storiesData, settingsData] = await Promise.all([
          apiClient.getStories(),
          apiClient.getStorySettings(),
        ]);
        setStories(storiesData);
        setSettings(settingsData);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getSettingsName = (settingsId: number) => {
    const setting = settings.find(s => s.id === settingsId);
    return setting?.name || '未知设定';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">我的故事</h1>
          <p className="mt-2 text-gray-600">管理和创作您的故事作品</p>
        </div>
        <Link
          href="/create"
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          创建新故事
        </Link>
      </div>

      {stories.length === 0 ? (
        <div className="text-center py-12">
          <BookOpenIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">暂无故事</h3>
          <p className="text-gray-600 mb-6">开始创作您的第一个故事吧！</p>
          <Link
            href="/create"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            创建故事
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stories.map((story) => (
            <div key={story.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                  {story.title}
                </h3>
              </div>
              
              {story.description && (
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {story.description}
                </p>
              )}

              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span>设定：{getSettingsName(story.settings_id)}</span>
                <span>{new Date(story.created_at).toLocaleDateString('zh-CN')}</span>
              </div>

              <div className="flex justify-between items-center">
                <Link
                  href={`/story/${story.id}`}
                  className="text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  查看详情
                </Link>
                <Link
                  href={`/story/${story.id}/edit`}
                  className="text-gray-600 hover:text-gray-700"
                >
                  编辑
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}