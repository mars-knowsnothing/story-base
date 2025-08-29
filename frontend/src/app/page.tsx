'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PlusIcon, BookOpenIcon, TrashIcon, SparklesIcon, UserGroupIcon, Cog6ToothIcon, DocumentTextIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { apiClient } from '@/lib/api';
import { Story, StorySettings } from '@/types';

export default function HomePage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [settings, setSettings] = useState<StorySettings[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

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

  const handleDelete = async (storyId: number, storyTitle: string) => {
    if (confirm(`确定要删除故事"${storyTitle}"吗？此操作无法撤销。`)) {
      try {
        await apiClient.deleteStory(storyId);
        await fetchData(); // 重新获取数据以更新列表
      } catch (error) {
        console.error('Failed to delete story:', error);
        alert('删除故事失败，请重试');
      }
    }
  };

  const getSettingsName = (settingsId: number) => {
    const setting = settings.find(s => s.id === settingsId);
    return setting?.name || '未知设定';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-tech-dark-900">
        <div className="relative">
          <div className="animate-spin rounded-full h-32 w-32 border-4 border-tech-dark-600 border-t-tech-cyan-400"></div>
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-tech-cyan-300 animate-pulse"></div>
          <div className="absolute inset-4 rounded-full border-2 border-tech-dark-500 border-t-tech-blue-400 animate-spin" style={{animationDirection: 'reverse', animationDuration: '1.5s'}}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-tech-dark-50 font-tech">
            <span className="text-tech-cyan-400">&gt;</span> 我的故事
          </h1>
          <p className="mt-2 text-tech-dark-300">管理和创作您的故事作品</p>
        </div>
        <Link
          href="/create"
          className="inline-flex items-center px-6 py-3 border border-tech-cyan-500/50 rounded-lg shadow-sm text-sm font-medium text-tech-cyan-300 bg-tech-dark-800/50 hover:bg-tech-cyan-500/10 hover:border-tech-cyan-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 transition-all duration-300 tech-glow group"
        >
          <PlusIcon className="h-4 w-4 mr-2 group-hover:text-tech-cyan-200" />
          创建新故事
        </Link>
      </div>

      {/* Quick Access Panel */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Link
          href="/create"
          className="bg-tech-dark-800 rounded-lg border border-tech-green-500/30 p-4 hover:border-tech-green-400 hover:bg-tech-green-500/5 transition-all duration-300 group"
        >
          <div className="flex items-center justify-between">
            <div>
              <SparklesIcon className="h-6 w-6 text-tech-green-400 mb-2" />
              <h3 className="text-sm font-medium text-tech-green-300 mb-1">AI创作</h3>
              <p className="text-xs text-tech-dark-400">智能故事生成</p>
            </div>
            <ArrowRightIcon className="h-4 w-4 text-tech-green-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </Link>

        <Link
          href="/settings"
          className="bg-tech-dark-800 rounded-lg border border-tech-cyan-500/30 p-4 hover:border-tech-cyan-400 hover:bg-tech-cyan-500/5 transition-all duration-300 group"
        >
          <div className="flex items-center justify-between">
            <div>
              <Cog6ToothIcon className="h-6 w-6 text-tech-cyan-400 mb-2" />
              <h3 className="text-sm font-medium text-tech-cyan-300 mb-1">故事设定</h3>
              <p className="text-xs text-tech-dark-400">管理创作设定</p>
            </div>
            <ArrowRightIcon className="h-4 w-4 text-tech-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </Link>

        <Link
          href="/characters"
          className="bg-tech-dark-800 rounded-lg border border-tech-purple-500/30 p-4 hover:border-tech-purple-400 hover:bg-tech-purple-500/5 transition-all duration-300 group"
        >
          <div className="flex items-center justify-between">
            <div>
              <UserGroupIcon className="h-6 w-6 text-tech-purple-400 mb-2" />
              <h3 className="text-sm font-medium text-tech-purple-300 mb-1">角色管理</h3>
              <p className="text-xs text-tech-dark-400">创建编辑角色</p>
            </div>
            <ArrowRightIcon className="h-4 w-4 text-tech-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </Link>

        <Link
          href="/novels"
          className="bg-tech-dark-800 rounded-lg border border-tech-blue-500/30 p-4 hover:border-tech-blue-400 hover:bg-tech-blue-500/5 transition-all duration-300 group"
        >
          <div className="flex items-center justify-between">
            <div>
              <DocumentTextIcon className="h-6 w-6 text-tech-blue-400 mb-2" />
              <h3 className="text-sm font-medium text-tech-blue-300 mb-1">小说分析</h3>
              <p className="text-xs text-tech-dark-400">AI风格学习</p>
            </div>
            <ArrowRightIcon className="h-4 w-4 text-tech-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </Link>
      </div>

      {stories.length === 0 ? (
        <div className="text-center py-12">
          <div className="relative mb-6">
            <BookOpenIcon className="h-16 w-16 text-tech-dark-500 mx-auto" />
            <div className="absolute inset-0 h-16 w-16 mx-auto border-2 border-tech-cyan-500/30 rounded-full animate-pulse"></div>
          </div>
          <h3 className="text-lg font-medium text-tech-dark-100 mb-2">暂无故事</h3>
          <p className="text-tech-dark-300 mb-8 max-w-md mx-auto">开始您的创作之旅，用AI的力量编织属于您的故事世界</p>
          <Link
            href="/create"
            className="inline-flex items-center px-6 py-3 border border-tech-cyan-500/50 rounded-lg shadow-sm text-sm font-medium text-tech-cyan-300 bg-tech-dark-800/50 hover:bg-tech-cyan-500/10 hover:border-tech-cyan-400 transition-all duration-300 tech-glow"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            创建故事
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stories.map((story) => (
            <div key={story.id} className="bg-tech-dark-800 rounded-lg border border-tech-dark-600 p-6 hover:border-tech-cyan-500/50 hover:bg-tech-dark-700/50 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-tech-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-lg font-semibold text-tech-dark-50 line-clamp-2 group-hover:text-tech-cyan-300 transition-colors flex-1 mr-3">
                    {story.title}
                  </h3>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-tech-green-400 rounded-full animate-pulse"></div>
                    <button
                      onClick={() => handleDelete(story.id, story.title)}
                      className="text-red-400 hover:text-red-300 transition-colors opacity-0 group-hover:opacity-100"
                      title="删除故事"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                {story.description && (
                  <p className="text-tech-dark-300 text-sm mb-4 line-clamp-3">
                    {story.description}
                  </p>
                )}

                <div className="flex items-center justify-between text-sm text-tech-dark-400 mb-4 font-mono">
                  <span className="bg-tech-dark-700 px-2 py-1 rounded text-xs">
                    设定：{getSettingsName(story.settings_id)}
                  </span>
                  <span>{new Date(story.created_at).toLocaleDateString('zh-CN')}</span>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-tech-dark-600">
                  <Link
                    href={`/story/${story.id}`}
                    className="text-tech-cyan-400 hover:text-tech-cyan-300 font-medium text-sm transition-colors"
                  >
                    查看详情 →
                  </Link>
                  <Link
                    href={`/story/${story.id}/edit`}
                    className="text-tech-dark-300 hover:text-tech-dark-200 text-sm transition-colors"
                  >
                    编辑
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}