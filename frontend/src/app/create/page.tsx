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
      <div className="flex items-center justify-center min-h-screen bg-tech-dark-900">
        <div className="relative">
          <div className="animate-spin rounded-full h-32 w-32 border-4 border-tech-dark-600 border-t-tech-cyan-400"></div>
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-tech-cyan-300 animate-pulse"></div>
        </div>
      </div>
    );
  }

  if (settings.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-tech-dark-50 mb-4 font-tech">
            <span className="text-tech-cyan-400">&gt;</span> 创建新故事
          </h1>
          <div className="bg-tech-dark-800 border border-tech-cyan-500/30 rounded-lg p-6">
            <div className="flex items-center justify-center mb-4">
              <div className="w-3 h-3 bg-tech-cyan-400 rounded-full animate-pulse mr-2"></div>
              <div className="w-2 h-2 bg-tech-cyan-300 rounded-full animate-pulse mr-1" style={{animationDelay: '0.3s'}}></div>
              <div className="w-1 h-1 bg-tech-cyan-200 rounded-full animate-pulse" style={{animationDelay: '0.6s'}}></div>
            </div>
            <p className="text-tech-dark-200 mb-4">
              您还没有创建任何故事设定。请先
            </p>
            <a 
              href="/settings" 
              className="inline-flex items-center px-4 py-2 border border-tech-cyan-500/50 rounded-lg text-sm font-medium text-tech-cyan-300 hover:bg-tech-cyan-500/10 hover:border-tech-cyan-400 transition-all duration-300 tech-glow"
            >
              创建故事设定 →
            </a>
            <p className="text-tech-dark-300 text-sm mt-3">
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
        <h1 className="text-3xl font-bold text-tech-dark-50 font-tech">
          <span className="text-tech-cyan-400">&gt;</span> 创建新故事
        </h1>
        <p className="mt-2 text-tech-dark-300">开始您的创作之旅</p>
        <div className="h-px bg-gradient-to-r from-tech-cyan-500 to-transparent mt-4"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-tech-dark-800 border border-tech-dark-600 rounded-lg p-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-tech-dark-200 mb-2">
            <span className="text-tech-cyan-400">[</span> 故事标题 <span className="text-tech-cyan-400">*</span> <span className="text-tech-cyan-400">]</span>
          </label>
          <input
            type="text"
            id="title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-4 py-3 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
            placeholder="为您的故事起一个吸引人的标题"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-tech-dark-200 mb-2">
            <span className="text-tech-cyan-400">[</span> 故事简介 <span className="text-tech-cyan-400">]</span>
          </label>
          <textarea
            id="description"
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-4 py-3 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors resize-none"
            placeholder="简要描述您的故事背景和主要情节（可选）"
          />
        </div>

        <div>
          <label htmlFor="settings" className="block text-sm font-medium text-tech-dark-200 mb-2">
            <span className="text-tech-cyan-400">[</span> 选择故事设定 <span className="text-tech-cyan-400">*</span> <span className="text-tech-cyan-400">]</span>
          </label>
          <select
            id="settings"
            required
            value={formData.settings_id}
            onChange={(e) => setFormData({ ...formData, settings_id: parseInt(e.target.value) })}
            className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-4 py-3 text-tech-dark-100 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
          >
            <option value="" className="text-tech-dark-400">请选择故事设定</option>
            {settings.map((setting) => (
              <option key={setting.id} value={setting.id} className="text-tech-dark-100">
                {setting.name}
                {setting.genre && ` (${setting.genre})`}
              </option>
            ))}
          </select>
        </div>

        {formData.settings_id > 0 && (
          <div className="bg-tech-dark-700 border border-tech-cyan-500/30 rounded-lg p-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-tech-cyan-500 to-transparent"></div>
            <h4 className="text-sm font-medium text-tech-cyan-300 mb-3 flex items-center">
              <div className="w-2 h-2 bg-tech-green-400 rounded-full mr-2 animate-pulse"></div>
              选中的设定详情：
            </h4>
            {(() => {
              const selectedSetting = settings.find(s => s.id === formData.settings_id);
              if (!selectedSetting) return null;
              
              return (
                <div className="space-y-2 text-sm text-tech-dark-200 font-mono">
                  {selectedSetting.genre && <p><span className="text-tech-cyan-400">类型:</span> {selectedSetting.genre}</p>}
                  {selectedSetting.style && <p><span className="text-tech-cyan-400">风格:</span> {selectedSetting.style}</p>}
                  {selectedSetting.tone && <p><span className="text-tech-cyan-400">语调:</span> {selectedSetting.tone}</p>}
                  {selectedSetting.theme && <p><span className="text-tech-cyan-400">主题:</span> {selectedSetting.theme}</p>}
                </div>
              );
            })()}
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-6 border-t border-tech-dark-600">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-3 border border-tech-dark-500 rounded-lg text-sm font-medium text-tech-dark-300 hover:bg-tech-dark-700 hover:text-tech-dark-200 hover:border-tech-dark-400 transition-all duration-300"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 border border-tech-cyan-500/50 rounded-lg text-sm font-medium text-tech-cyan-300 bg-tech-cyan-500/10 hover:bg-tech-cyan-500/20 hover:border-tech-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 tech-glow relative overflow-hidden group"
          >
            <span className="relative z-10">{submitting ? '创建中...' : '创建故事'}</span>
            <div className="absolute inset-0 bg-tech-cyan-500/5 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
          </button>
        </div>
      </form>
    </div>
  );
}