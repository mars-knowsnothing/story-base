'use client';

import { useState, useEffect } from 'react';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { apiClient } from '@/lib/api';
import { StorySettings, StorySettingsCreate } from '@/types';

export default function SettingsPage() {
  const [settings, setSettings] = useState<StorySettings[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSettings, setEditingSettings] = useState<StorySettings | null>(null);
  const [formData, setFormData] = useState<StorySettingsCreate>({
    name: '',
    genre: '',
    style: '',
    theme: '',
    characters: '',
    setting_description: '',
    tone: '',
  });

  useEffect(() => {
    fetchSettings();
  }, []);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSettings) {
        await apiClient.updateStorySettings(editingSettings.id, formData);
      } else {
        await apiClient.createStorySettings(formData);
      }
      setIsModalOpen(false);
      setEditingSettings(null);
      resetForm();
      await fetchSettings();
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const handleEdit = (setting: StorySettings) => {
    setEditingSettings(setting);
    setFormData({
      name: setting.name,
      genre: setting.genre || '',
      style: setting.style || '',
      theme: setting.theme || '',
      characters: setting.characters || '',
      setting_description: setting.setting_description || '',
      tone: setting.tone || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('确定要删除这个故事设定吗？')) {
      try {
        await apiClient.deleteStorySettings(id);
        await fetchSettings();
      } catch (error) {
        console.error('Failed to delete settings:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      genre: '',
      style: '',
      theme: '',
      characters: '',
      setting_description: '',
      tone: '',
    });
  };

  const openCreateModal = () => {
    setEditingSettings(null);
    resetForm();
    setIsModalOpen(true);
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
          <h1 className="text-3xl font-bold text-gray-900">故事设定</h1>
          <p className="mt-2 text-gray-600">管理您的故事创作设定和风格</p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          创建设定
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {settings.map((setting) => (
          <div key={setting.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{setting.name}</h3>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(setting)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <PencilIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(setting.id)}
                  className="text-red-400 hover:text-red-600"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
            
            <div className="space-y-2 text-sm text-gray-600">
              {setting.genre && <p><span className="font-medium">类型：</span>{setting.genre}</p>}
              {setting.style && <p><span className="font-medium">风格：</span>{setting.style}</p>}
              {setting.tone && <p><span className="font-medium">语调：</span>{setting.tone}</p>}
              {setting.theme && <p><span className="font-medium">主题：</span>{setting.theme}</p>}
              {setting.characters && <p><span className="font-medium">人物：</span>{setting.characters}</p>}
              {setting.setting_description && <p><span className="font-medium">背景：</span>{setting.setting_description}</p>}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingSettings ? '编辑故事设定' : '创建故事设定'}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">名称 *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">类型</label>
                  <input
                    type="text"
                    value={formData.genre}
                    onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="如：奇幻、科幻、现实主义"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">风格</label>
                  <input
                    type="text"
                    value={formData.style}
                    onChange={(e) => setFormData({ ...formData, style: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="如：古典、现代、诗意"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">语调</label>
                  <input
                    type="text"
                    value={formData.tone}
                    onChange={(e) => setFormData({ ...formData, tone: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="如：幽默、严肃、温馨"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">主题</label>
                  <textarea
                    value={formData.theme}
                    onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="描述故事的核心主题和价值观"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">主要人物</label>
                  <textarea
                    value={formData.characters}
                    onChange={(e) => setFormData({ ...formData, characters: e.target.value })}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="描述主要人物的性格、背景等"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">背景设定</label>
                  <textarea
                    value={formData.setting_description}
                    onChange={(e) => setFormData({ ...formData, setting_description: e.target.value })}
                    rows={3}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="描述故事发生的时代、地点、环境等"
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                  >
                    {editingSettings ? '更新' : '创建'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}