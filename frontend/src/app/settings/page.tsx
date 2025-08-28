'use client';

import { useState, useEffect } from 'react';
import { PlusIcon, PencilIcon, TrashIcon, SparklesIcon, UserGroupIcon, XMarkIcon, CheckIcon } from '@heroicons/react/24/outline';
import { apiClient } from '@/lib/api';
import { StorySettings, StorySettingsCreate, Character } from '@/types';

export default function SettingsPage() {
  const [settings, setSettings] = useState<StorySettings[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSettings, setEditingSettings] = useState<StorySettings | null>(null);
  
  // Character selection state
  const [allCharacters, setAllCharacters] = useState<Character[]>([]);
  const [selectedCharacters, setSelectedCharacters] = useState<Character[]>([]);
  const [showCharacterSelector, setShowCharacterSelector] = useState(false);
  
  // AI background generation state
  const [generatingBackground, setGeneratingBackground] = useState(false);
  const [backgroundPrompt, setBackgroundPrompt] = useState('');
  const [showBackgroundGenerator, setShowBackgroundGenerator] = useState(false);
  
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
    fetchAllCharacters();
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

  const fetchAllCharacters = async () => {
    try {
      const data = await apiClient.getCharacters();
      setAllCharacters(data);
    } catch (error) {
      console.error('Failed to fetch characters:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Combine selected characters into the characters field
      const charactersText = selectedCharacters.map(char => 
        `${char.name}: ${char.personality || char.occupation || char.background || '角色描述'}`
      ).join('\n');
      
      const finalFormData = {
        ...formData,
        characters: charactersText || formData.characters
      };
      
      if (editingSettings) {
        await apiClient.updateStorySettings(editingSettings.id, finalFormData);
      } else {
        await apiClient.createStorySettings(finalFormData);
      }
      setIsModalOpen(false);
      setEditingSettings(null);
      resetForm();
      await fetchSettings();
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const handleCharacterSelection = (character: Character, selected: boolean) => {
    if (selected) {
      setSelectedCharacters(prev => [...prev, character]);
    } else {
      setSelectedCharacters(prev => prev.filter(c => c.id !== character.id));
    }
  };

  const handleGenerateBackground = async () => {
    if (!backgroundPrompt.trim()) {
      alert('请输入背景描述要求');
      return;
    }

    setGeneratingBackground(true);
    try {
      const response = await fetch('http://localhost:8000/api/generate-background', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: backgroundPrompt })
      });

      if (response.ok) {
        const result = await response.json();
        setFormData(prev => ({ ...prev, setting_description: result.background }));
        setShowBackgroundGenerator(false);
        setBackgroundPrompt('');
      } else {
        throw new Error('生成失败');
      }
    } catch (error) {
      console.error('Failed to generate background:', error);
      alert('背景生成失败，请重试');
    } finally {
      setGeneratingBackground(false);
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
    setSelectedCharacters([]);
    setBackgroundPrompt('');
    setShowCharacterSelector(false);
    setShowBackgroundGenerator(false);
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
          <div className="relative top-8 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white mb-8">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingSettings ? '编辑故事设定' : '创建故事设定'}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column */}
                  <div className="space-y-4">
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
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    {/* Character Selection */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-medium text-gray-700">主要人物</label>
                        <button
                          type="button"
                          onClick={() => setShowCharacterSelector(!showCharacterSelector)}
                          className="inline-flex items-center px-3 py-1 border border-indigo-300 rounded text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100"
                        >
                          <UserGroupIcon className="h-4 w-4 mr-1" />
                          {showCharacterSelector ? '收起选择' : '从角色库选择'}
                        </button>
                      </div>

                      {showCharacterSelector && (
                        <div className="border border-gray-200 rounded-md p-3 mb-2 max-h-40 overflow-y-auto bg-gray-50">
                          {allCharacters.length > 0 ? (
                            <div className="space-y-2">
                              {allCharacters.map(character => (
                                <label key={character.id} className="flex items-center space-x-2 text-sm">
                                  <input
                                    type="checkbox"
                                    checked={selectedCharacters.some(c => c.id === character.id)}
                                    onChange={(e) => handleCharacterSelection(character, e.target.checked)}
                                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                  />
                                  <span className="font-medium">{character.name}</span>
                                  <span className="text-gray-500">
                                    ({character.personality || character.occupation || '角色'})
                                  </span>
                                </label>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500">暂无角色，请先创建角色</p>
                          )}
                        </div>
                      )}

                      {selectedCharacters.length > 0 && (
                        <div className="text-sm text-gray-600 mb-2">
                          已选择: {selectedCharacters.map(c => c.name).join(', ')}
                        </div>
                      )}

                      <textarea
                        value={formData.characters}
                        onChange={(e) => setFormData({ ...formData, characters: e.target.value })}
                        rows={3}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="描述主要人物的性格、背景等（或从角色库选择）"
                      />
                    </div>

                    {/* Background Generation */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-medium text-gray-700">背景设定</label>
                        <button
                          type="button"
                          onClick={() => setShowBackgroundGenerator(!showBackgroundGenerator)}
                          className="inline-flex items-center px-3 py-1 border border-green-300 rounded text-sm font-medium text-green-700 bg-green-50 hover:bg-green-100"
                        >
                          <SparklesIcon className="h-4 w-4 mr-1" />
                          AI生成背景
                        </button>
                      </div>

                      {showBackgroundGenerator && (
                        <div className="border border-gray-200 rounded-md p-3 mb-2 bg-green-50">
                          <textarea
                            value={backgroundPrompt}
                            onChange={(e) => setBackgroundPrompt(e.target.value)}
                            rows={2}
                            className="block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                            placeholder="描述您想要的背景设定，如：现代都市、古代武侠、未来科幻..."
                          />
                          <div className="flex justify-end space-x-2 mt-2">
                            <button
                              type="button"
                              onClick={() => setShowBackgroundGenerator(false)}
                              className="px-3 py-1 border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                              取消
                            </button>
                            <button
                              type="button"
                              onClick={handleGenerateBackground}
                              disabled={generatingBackground || !backgroundPrompt.trim()}
                              className="px-3 py-1 border border-transparent rounded text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {generatingBackground ? (
                                <>
                                  <SparklesIcon className="h-4 w-4 mr-1 animate-spin inline" />
                                  生成中...
                                </>
                              ) : (
                                '生成背景'
                              )}
                            </button>
                          </div>
                        </div>
                      )}

                      <textarea
                        value={formData.setting_description}
                        onChange={(e) => setFormData({ ...formData, setting_description: e.target.value })}
                        rows={4}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="描述故事发生的时代、地点、环境等（或使用AI生成）"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 border-t pt-4">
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