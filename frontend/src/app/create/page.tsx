'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { StorySettings, StoryCreate } from '@/types';

export default function CreatePage() {
  const router = useRouter();
  const [settings, setSettings] = useState<StorySettings[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<StoryCreate>({
    title: '',
    description: '',
    settings_id: 0,
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await apiClient.getStorySettings();
        setSettings(data);
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.settings_id) {
      alert('请选择故事设定');
      return;
    }

    setSubmitting(true);
    try {
      const story = await apiClient.createStory(formData);
      router.push(`/story/${story.id}`);
    } catch (error) {
      console.error('Failed to create story:', error);
      alert('创建故事失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (settings.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">创建新故事</h1>
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <p className="text-yellow-800">
              您还没有创建任何故事设定。请先
              <a href="/settings" className="text-indigo-600 hover:text-indigo-500 font-medium">
                创建故事设定
              </a>
              ，然后再来创建故事。
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">创建新故事</h1>
        <p className="mt-2 text-gray-600">开始您的创作之旅</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">
            故事标题 *
          </label>
          <input
            type="text"
            id="title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="为您的故事起一个吸引人的标题"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            故事简介
          </label>
          <textarea
            id="description"
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="简要描述您的故事背景和主要情节（可选）"
          />
        </div>

        <div>
          <label htmlFor="settings" className="block text-sm font-medium text-gray-700">
            选择故事设定 *
          </label>
          <select
            id="settings"
            required
            value={formData.settings_id}
            onChange={(e) => setFormData({ ...formData, settings_id: parseInt(e.target.value) })}
            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">请选择故事设定</option>
            {settings.map((setting) => (
              <option key={setting.id} value={setting.id}>
                {setting.name}
                {setting.genre && ` (${setting.genre})`}
              </option>
            ))}
          </select>
        </div>

        {formData.settings_id > 0 && (
          <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">选中的设定详情：</h4>
            {(() => {
              const selectedSetting = settings.find(s => s.id === formData.settings_id);
              if (!selectedSetting) return null;
              
              return (
                <div className="space-y-1 text-sm text-gray-600">
                  {selectedSetting.genre && <p><span className="font-medium">类型：</span>{selectedSetting.genre}</p>}
                  {selectedSetting.style && <p><span className="font-medium">风格：</span>{selectedSetting.style}</p>}
                  {selectedSetting.tone && <p><span className="font-medium">语调：</span>{selectedSetting.tone}</p>}
                  {selectedSetting.theme && <p><span className="font-medium">主题：</span>{selectedSetting.theme}</p>}
                </div>
              );
            })()}
          </div>
        )}

        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? '创建中...' : '创建故事'}
          </button>
        </div>
      </form>
    </div>
  );
}