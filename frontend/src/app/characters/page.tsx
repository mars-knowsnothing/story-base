'use client';

import { useState, useEffect } from 'react';
import { PlusIcon, UserIcon, SparklesIcon, PencilIcon, TrashIcon, DocumentArrowDownIcon } from '@heroicons/react/24/outline';
import { apiClient } from '@/lib/api';
import { Character, CharacterCreate, StorySettings, GenerateCharacterRequest } from '@/types';
import Breadcrumb from '@/components/Breadcrumb';

export default function CharactersPage() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [settings, setSettings] = useState<StorySettings[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState<Character | null>(null);
  const [generating, setGenerating] = useState(false);
  const [selectedSettingsId, setSelectedSettingsId] = useState<number>(0);
  const [formData, setFormData] = useState<CharacterCreate>({
    name: '',
    age: '',
    gender: '',
    occupation: '',
    personality: '',
    appearance: '',
    background: '',
    goals: '',
    relationships: '',
    story_settings_id: 0,
  });
  const [generateData, setGenerateData] = useState<GenerateCharacterRequest>({
    story_settings_id: 0,
    character_type: '主角',
    additional_prompt: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [charactersData, settingsData] = await Promise.all([
        apiClient.getCharacters(),
        apiClient.getStorySettings(),
      ]);
      setCharacters(charactersData);
      setSettings(settingsData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCharacter) {
        await apiClient.updateCharacter(editingCharacter.id, formData);
      } else {
        await apiClient.createCharacter(formData);
      }
      setIsModalOpen(false);
      setEditingCharacter(null);
      resetForm();
      await fetchData();
    } catch (error) {
      console.error('Failed to save character:', error);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!generateData.story_settings_id) {
      alert('请选择故事设定');
      return;
    }
    
    setGenerating(true);
    try {
      await apiClient.generateCharacter(generateData);
      setIsGenerateModalOpen(false);
      resetGenerateData();
      await fetchData();
    } catch (error) {
      console.error('Failed to generate character:', error);
      alert('角色生成失败，请重试');
    } finally {
      setGenerating(false);
    }
  };

  const handleEdit = (character: Character) => {
    setEditingCharacter(character);
    setFormData({
      name: character.name,
      age: character.age || '',
      gender: character.gender || '',
      occupation: character.occupation || '',
      personality: character.personality || '',
      appearance: character.appearance || '',
      background: character.background || '',
      goals: character.goals || '',
      relationships: character.relationships || '',
      story_settings_id: character.story_settings_id,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('确定要删除这个角色吗？')) {
      try {
        await apiClient.deleteCharacter(id);
        await fetchData();
      } catch (error) {
        console.error('Failed to delete character:', error);
      }
    }
  };

  const handleRegenerate = async (character: Character) => {
    if (confirm('确定要重新生成这个角色设定吗？')) {
      setGenerating(true);
      try {
        await apiClient.regenerateCharacter(character.id, {
          story_settings_id: character.story_settings_id,
          character_type: '角色',
          additional_prompt: '',
        });
        await fetchData();
      } catch (error) {
        console.error('Failed to regenerate character:', error);
        alert('重新生成角色失败，请重试');
      } finally {
        setGenerating(false);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      age: '',
      gender: '',
      occupation: '',
      personality: '',
      appearance: '',
      background: '',
      goals: '',
      relationships: '',
      story_settings_id: 0,
    });
  };

  const resetGenerateData = () => {
    setGenerateData({
      story_settings_id: 0,
      character_type: '主角',
      additional_prompt: '',
    });
  };

  const openCreateModal = () => {
    setEditingCharacter(null);
    resetForm();
    setIsModalOpen(true);
  };

  const openGenerateModal = () => {
    resetGenerateData();
    setIsGenerateModalOpen(true);
  };

  const getSettingsName = (settingsId: number) => {
    const setting = settings.find(s => s.id === settingsId);
    return setting?.name || '未知设定';
  };

  const filterCharactersBySettings = (settingsId: number) => {
    if (settingsId === 0) return characters;
    return characters.filter(char => char.story_settings_id === settingsId);
  };

  const filteredCharacters = filterCharactersBySettings(selectedSettingsId);

  // 导出单个角色markdown
  const exportSingleCharacterToMarkdown = (character: Character) => {
    let markdown = `# ${character.name} - 角色设定\n\n`;
    markdown += `**所属设定**: ${getSettingsName(character.story_settings_id)}\n`;
    markdown += `**导出时间**: ${new Date().toLocaleString('zh-CN')}\n\n`;
    
    // 基本信息表格
    markdown += `## 基本信息\n\n`;
    markdown += `| 属性 | 信息 |\n`;
    markdown += `|------|------|\n`;
    markdown += `| 姓名 | ${character.name} |\n`;
    if (character.age) markdown += `| 年龄 | ${character.age} |\n`;
    if (character.gender) markdown += `| 性别 | ${character.gender} |\n`;
    if (character.occupation) markdown += `| 职业 | ${character.occupation} |\n`;
    markdown += `| 所属设定 | ${getSettingsName(character.story_settings_id)} |\n`;
    markdown += `\n`;
    
    // 详细信息
    if (character.personality) {
      markdown += `## 性格特征\n\n`;
      markdown += `${character.personality}\n\n`;
    }
    
    if (character.appearance) {
      markdown += `## 外貌描述\n\n`;
      markdown += `${character.appearance}\n\n`;
    }
    
    if (character.background) {
      markdown += `## 背景故事\n\n`;
      markdown += `${character.background}\n\n`;
    }
    
    if (character.goals) {
      markdown += `## 目标动机\n\n`;
      markdown += `${character.goals}\n\n`;
    }
    
    if (character.relationships) {
      markdown += `## 人际关系\n\n`;
      markdown += `${character.relationships}\n\n`;
    }
    
    // 创建下载
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // 生成文件名
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:\-]/g, '').replace('T', '_');
    link.download = `角色_${character.name}_${timestamp}.md`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 导出markdown功能
  const exportToMarkdown = () => {
    const charactersToExport = filteredCharacters;
    const settingName = selectedSettingsId === 0 ? '所有设定' : getSettingsName(selectedSettingsId);
    
    let markdown = `# 角色设定文档\n\n`;
    markdown += `**故事设定**: ${settingName}\n`;
    markdown += `**导出时间**: ${new Date().toLocaleString('zh-CN')}\n`;
    markdown += `**角色数量**: ${charactersToExport.length}\n\n`;
    
    if (charactersToExport.length === 0) {
      markdown += `暂无角色信息。\n`;
    } else {
      charactersToExport.forEach((character, index) => {
        markdown += `## ${index + 1}. ${character.name}\n\n`;
        
        // 基本信息表格
        markdown += `| 属性 | 信息 |\n`;
        markdown += `|------|------|\n`;
        if (character.age) markdown += `| 年龄 | ${character.age} |\n`;
        if (character.gender) markdown += `| 性别 | ${character.gender} |\n`;
        if (character.occupation) markdown += `| 职业 | ${character.occupation} |\n`;
        markdown += `| 所属设定 | ${getSettingsName(character.story_settings_id)} |\n`;
        markdown += `\n`;
        
        // 详细信息
        if (character.personality) {
          markdown += `### 性格特征\n`;
          markdown += `${character.personality}\n\n`;
        }
        
        if (character.appearance) {
          markdown += `### 外貌描述\n`;
          markdown += `${character.appearance}\n\n`;
        }
        
        if (character.background) {
          markdown += `### 背景故事\n`;
          markdown += `${character.background}\n\n`;
        }
        
        if (character.goals) {
          markdown += `### 目标动机\n`;
          markdown += `${character.goals}\n\n`;
        }
        
        if (character.relationships) {
          markdown += `### 人际关系\n`;
          markdown += `${character.relationships}\n\n`;
        }
        
        markdown += `---\n\n`;
      });
    }
    
    // 创建下载
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // 生成文件名
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:\-]/g, '').replace('T', '_');
    const settingFileName = selectedSettingsId === 0 ? '全部角色' : getSettingsName(selectedSettingsId);
    link.download = `角色设定_${settingFileName}_${timestamp}.md`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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
      {/* Breadcrumb */}
      <Breadcrumb items={[
        { name: '角色管理', current: true }
      ]} />

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-tech-dark-50 font-tech">
            <span className="text-tech-cyan-400">&gt;</span> 角色管理
          </h1>
          <p className="mt-2 text-tech-dark-300">管理故事中的角色设定和人物关系</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={exportToMarkdown}
            className="inline-flex items-center px-4 py-2 border border-tech-purple-500/50 rounded-lg shadow-sm text-sm font-medium text-tech-purple-300 bg-tech-purple-500/10 hover:bg-tech-purple-500/20 hover:border-tech-purple-400 transition-all duration-300 tech-glow"
            title={`导出${filteredCharacters.length}个角色设定为Markdown文件`}
          >
            <DocumentArrowDownIcon className="h-4 w-4 mr-2" />
            导出MD ({filteredCharacters.length})
          </button>
          <button
            onClick={openGenerateModal}
            className="inline-flex items-center px-4 py-2 border border-tech-green-500/50 rounded-lg shadow-sm text-sm font-medium text-tech-green-300 bg-tech-green-500/10 hover:bg-tech-green-500/20 hover:border-tech-green-400 transition-all duration-300 tech-glow"
          >
            <SparklesIcon className="h-4 w-4 mr-2" />
            AI生成角色
          </button>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center px-4 py-2 border border-tech-cyan-500/50 rounded-lg shadow-sm text-sm font-medium text-tech-cyan-300 bg-tech-dark-800/50 hover:bg-tech-cyan-500/10 hover:border-tech-cyan-400 transition-all duration-300 tech-glow"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            手动创建
          </button>
        </div>
      </div>

      {/* Settings filter */}
      <div className="mb-6 flex justify-between items-end">
        <div>
          <label className="block text-sm font-medium text-tech-dark-200 mb-2">
            <span className="text-tech-cyan-400">[</span> 按故事设定筛选 <span className="text-tech-cyan-400">]</span>
          </label>
          <select
            value={selectedSettingsId}
            onChange={(e) => setSelectedSettingsId(parseInt(e.target.value))}
            className="block w-60 bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-4 py-2 text-tech-dark-100 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
          >
            <option value={0}>所有角色</option>
            {settings.map((setting) => (
              <option key={setting.id} value={setting.id}>
                {setting.name} ({setting.genre || '通用'})
              </option>
            ))}
          </select>
        </div>
        {filteredCharacters.length > 0 && (
          <div className="text-sm text-tech-dark-300 font-mono">
            <span className="text-tech-cyan-400">当前显示:</span> {filteredCharacters.length} 个角色
          </div>
        )}
      </div>

      {filteredCharacters.length === 0 ? (
        <div className="text-center py-12">
          <div className="relative mb-6">
            <UserIcon className="h-16 w-16 text-tech-dark-500 mx-auto" />
            <div className="absolute inset-0 h-16 w-16 mx-auto border-2 border-tech-cyan-500/30 rounded-full animate-pulse"></div>
          </div>
          <h3 className="text-lg font-medium text-tech-dark-100 mb-2">暂无角色</h3>
          <p className="text-tech-dark-300 mb-8 max-w-md mx-auto">
            {selectedSettingsId === 0 
              ? '开始创建您的第一个角色，让故事更加生动有趣'
              : '当前故事设定下还没有角色，快来添加一些吧'
            }
          </p>
          <div className="flex justify-center space-x-3">
            <button
              onClick={openGenerateModal}
              className="inline-flex items-center px-4 py-2 border border-tech-green-500/50 rounded-lg text-sm font-medium text-tech-green-300 bg-tech-green-500/10 hover:bg-tech-green-500/20 hover:border-tech-green-400 transition-all duration-300 tech-glow"
            >
              <SparklesIcon className="h-4 w-4 mr-2" />
              AI生成角色
            </button>
            <button
              onClick={openCreateModal}
              className="inline-flex items-center px-4 py-2 border border-tech-cyan-500/50 rounded-lg text-sm font-medium text-tech-cyan-300 bg-tech-cyan-500/10 hover:bg-tech-cyan-500/20 hover:border-tech-cyan-400 transition-all duration-300 tech-glow"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              手动创建
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCharacters.map((character) => (
            <div key={character.id} className="bg-tech-dark-800 rounded-lg border border-tech-dark-600 p-6 hover:border-tech-cyan-500/50 hover:bg-tech-dark-700/50 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-tech-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-tech-cyan-500/20 rounded-full flex items-center justify-center mr-3">
                      <UserIcon className="h-5 w-5 text-tech-cyan-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-tech-dark-50 group-hover:text-tech-cyan-300 transition-colors">
                        {character.name}
                      </h3>
                      <p className="text-xs text-tech-dark-400 font-mono">
                        {getSettingsName(character.story_settings_id)}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => exportSingleCharacterToMarkdown(character)}
                      className="text-tech-purple-400 hover:text-tech-purple-300 transition-colors"
                      title="导出角色设定"
                    >
                      <DocumentArrowDownIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleRegenerate(character)}
                      disabled={generating}
                      className="text-tech-green-400 hover:text-tech-green-300 transition-colors disabled:opacity-50"
                      title="AI重新生成"
                    >
                      <SparklesIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(character)}
                      className="text-tech-cyan-400 hover:text-tech-cyan-300 transition-colors"
                      title="编辑"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(character.id)}
                      className="text-red-400 hover:text-red-300 transition-colors"
                      title="删除"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2 text-sm text-tech-dark-200 font-mono">
                  {character.age && <p><span className="text-tech-cyan-400">年龄:</span> {character.age}</p>}
                  {character.gender && <p><span className="text-tech-cyan-400">性别:</span> {character.gender}</p>}
                  {character.occupation && <p><span className="text-tech-cyan-400">职业:</span> {character.occupation}</p>}
                  {character.personality && (
                    <p><span className="text-tech-cyan-400">性格:</span> {character.personality.length > 50 ? character.personality.substring(0, 50) + '...' : character.personality}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 overflow-y-auto h-full w-full z-50">
          <div className="relative top-8 mx-auto p-5 border border-tech-dark-600 w-full max-w-2xl shadow-lg rounded-lg bg-tech-dark-800">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-tech-cyan-300 mb-4 flex items-center">
                <UserIcon className="h-5 w-5 mr-2" />
                {editingCharacter ? '编辑角色' : '创建角色'}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                      <span className="text-tech-cyan-400">[</span> 姓名 * <span className="text-tech-cyan-400">]</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
                      placeholder="角色姓名"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                      故事设定 *
                    </label>
                    <select
                      required
                      value={formData.story_settings_id}
                      onChange={(e) => setFormData({ ...formData, story_settings_id: parseInt(e.target.value) })}
                      className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
                    >
                      <option value={0}>选择故事设定</option>
                      {settings.map((setting) => (
                        <option key={setting.id} value={setting.id}>
                          {setting.name} ({setting.genre || '通用'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                      年龄
                    </label>
                    <input
                      type="text"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
                      placeholder="如：25岁"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                      性别
                    </label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
                    >
                      <option value="">选择性别</option>
                      <option value="男">男</option>
                      <option value="女">女</option>
                      <option value="其他">其他</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                      职业
                    </label>
                    <input
                      type="text"
                      value={formData.occupation}
                      onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                      className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
                      placeholder="如：软件工程师、学生、商人等"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                    性格特征
                  </label>
                  <textarea
                    value={formData.personality}
                    onChange={(e) => setFormData({ ...formData, personality: e.target.value })}
                    rows={3}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors resize-none"
                    placeholder="描述角色的性格特点、优缺点等"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                    外貌描述
                  </label>
                  <textarea
                    value={formData.appearance}
                    onChange={(e) => setFormData({ ...formData, appearance: e.target.value })}
                    rows={3}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors resize-none"
                    placeholder="描述角色的外貌特征"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                    背景故事
                  </label>
                  <textarea
                    value={formData.background}
                    onChange={(e) => setFormData({ ...formData, background: e.target.value })}
                    rows={3}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors resize-none"
                    placeholder="角色的成长经历和重要事件"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                    目标动机
                  </label>
                  <textarea
                    value={formData.goals}
                    onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
                    rows={2}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors resize-none"
                    placeholder="角色的主要目标和行动动机"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                    人际关系
                  </label>
                  <textarea
                    value={formData.relationships}
                    onChange={(e) => setFormData({ ...formData, relationships: e.target.value })}
                    rows={2}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors resize-none"
                    placeholder="与其他角色的关系或可能的关系"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-tech-dark-600">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-tech-dark-500 rounded-lg text-sm font-medium text-tech-dark-300 hover:bg-tech-dark-700 hover:text-tech-dark-200 hover:border-tech-dark-400 transition-all duration-300"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 border border-tech-cyan-500/50 rounded-lg text-sm font-medium text-tech-cyan-300 bg-tech-cyan-500/10 hover:bg-tech-cyan-500/20 hover:border-tech-cyan-400 transition-all duration-300 tech-glow"
                  >
                    {editingCharacter ? '更新' : '创建'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Generate Modal */}
      {isGenerateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border border-tech-dark-600 w-96 shadow-lg rounded-lg bg-tech-dark-800">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-tech-green-300 mb-4 flex items-center">
                <SparklesIcon className="h-5 w-5 mr-2" />
                AI生成角色
              </h3>
              
              <form onSubmit={handleGenerate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                    <span className="text-tech-cyan-400">[</span> 故事设定 * <span className="text-tech-cyan-400">]</span>
                  </label>
                  <select
                    required
                    value={generateData.story_settings_id}
                    onChange={(e) => setGenerateData({ ...generateData, story_settings_id: parseInt(e.target.value) })}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
                  >
                    <option value={0}>选择故事设定</option>
                    {settings.map((setting) => (
                      <option key={setting.id} value={setting.id}>
                        {setting.name} ({setting.genre || '通用'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                    角色类型
                  </label>
                  <select
                    value={generateData.character_type}
                    onChange={(e) => setGenerateData({ ...generateData, character_type: e.target.value })}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
                  >
                    <option value="主角">主角</option>
                    <option value="配角">配角</option>
                    <option value="反派">反派</option>
                    <option value="路人">路人</option>
                    <option value="导师">导师</option>
                    <option value="爱情对象">爱情对象</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                    额外要求
                  </label>
                  <textarea
                    value={generateData.additional_prompt}
                    onChange={(e) => setGenerateData({ ...generateData, additional_prompt: e.target.value })}
                    rows={3}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors resize-none"
                    placeholder="对角色的特殊要求或偏好（可选）"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-tech-dark-600">
                  <button
                    type="button"
                    onClick={() => setIsGenerateModalOpen(false)}
                    disabled={generating}
                    className="px-4 py-2 border border-tech-dark-500 rounded-lg text-sm font-medium text-tech-dark-300 hover:bg-tech-dark-700 hover:text-tech-dark-200 hover:border-tech-dark-400 disabled:opacity-50 transition-all duration-300"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    disabled={generating}
                    className="px-4 py-2 border border-tech-green-500/50 rounded-lg text-sm font-medium text-tech-green-300 bg-tech-green-500/10 hover:bg-tech-green-500/20 hover:border-tech-green-400 disabled:opacity-50 transition-all duration-300 tech-glow"
                  >
                    {generating ? '生成中...' : '生成角色'}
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