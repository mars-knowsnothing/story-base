'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PlusIcon, PencilIcon, TrashIcon, ArrowPathIcon, ChevronLeftIcon, SparklesIcon, DocumentTextIcon, EyeIcon, WrenchScrewdriverIcon } from '@heroicons/react/24/outline';
import ReactMarkdown from 'react-markdown';
import { apiClient } from '@/lib/api';
import { Story, Chapter, StorySettings } from '@/types';
import Breadcrumb from '@/components/Breadcrumb';

export default function StoryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const storyId = parseInt(params.id as string);
  
  const [story, setStory] = useState<Story | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [settings, setSettings] = useState<StorySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [generationPrompt, setGenerationPrompt] = useState('');
  const [chapterContent, setChapterContent] = useState('');
  const [chapterTitle, setChapterTitle] = useState('');
  const [originalContent, setOriginalContent] = useState(''); // Store original content for cancel functionality
  const [currentUserPrompt, setCurrentUserPrompt] = useState(''); // Current user prompt for editing
  const [generatedPromptData, setGeneratedPromptData] = useState<any>(null); // Store generated prompt data
  const [showPromptModal, setShowPromptModal] = useState(false); // Show prompt viewing modal
  const [promptData, setPromptData] = useState<any>(null); // Prompt data for viewing
  const [showRegenerateModal, setShowRegenerateModal] = useState(false); // Show regenerate modal
  const [regeneratePrompt, setRegeneratePrompt] = useState(''); // Prompt for regeneration
  const [showModifyModal, setShowModifyModal] = useState(false); // Show modify modal
  const [modifyPrompt, setModifyPrompt] = useState(''); // Prompt for modification

  useEffect(() => {
    if (storyId) {
      fetchStoryData();
    }
  }, [storyId]);

  const fetchStoryData = async () => {
    try {
      const [storyData, chaptersData] = await Promise.all([
        apiClient.getStoryById(storyId),
        apiClient.getChaptersByStory(storyId),
      ]);
      
      setStory(storyData);
      setChapters(chaptersData);
      
      // Fetch settings
      const settingsData = await apiClient.getStorySettings();
      const storySetting = settingsData.find(s => s.id === storyData.settings_id);
      setSettings(storySetting || null);
    } catch (error) {
      console.error('Failed to fetch story data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateChapter = async () => {
    setGenerating(true);
    try {
      const previousContent = chapters.length > 0 
        ? chapters[chapters.length - 1].content.slice(-500) 
        : undefined;

      const result = await apiClient.generateChapter({
        story_id: storyId,
        prompt: generationPrompt || undefined,
      });

      setChapterContent(result.content);
      setChapterTitle(`第${result.chapter_number}章`);
      setOriginalContent(result.content); // Store original content
      setCurrentUserPrompt(generationPrompt); // Store current user prompt
      setGeneratedPromptData(result); // Store all prompt data
      setGenerationPrompt('');
    } catch (error) {
      console.error('Failed to generate chapter:', error);
      alert('生成章节失败，请重试');
    } finally {
      setGenerating(false);
    }
  };

  const handleRegenerateChapter = async (chapter: Chapter) => {
    setGenerating(true);
    try {
      const result = await apiClient.regenerateChapter(chapter.id, {
        prompt: chapter.user_prompt || undefined,
      });

      setChapterContent(result.content);
      setChapterTitle(chapter.title);
      setOriginalContent(result.content); // Store regenerated content
      setCurrentUserPrompt(chapter.user_prompt || ''); // Load original user prompt
      setGeneratedPromptData(result); // Store all prompt data
      setEditingChapter(chapter);
      setIsModalOpen(true);
    } catch (error) {
      console.error('Failed to regenerate chapter:', error);
      alert('重新生成章节失败，请重试');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveChapter = async () => {
    if (!chapterContent.trim() || !chapterTitle.trim()) {
      alert('请填写章节标题和内容');
      return;
    }

    try {
      if (editingChapter) {
        await apiClient.updateChapter(editingChapter.id, {
          title: chapterTitle,
          content: chapterContent,
          user_prompt: currentUserPrompt,
          ai_prompt: generatedPromptData?.ai_prompt,
          previous_content: generatedPromptData?.previous_content,
        });
      } else {
        const nextOrder = chapters.length + 1;
        await apiClient.createChapter({
          title: chapterTitle,
          content: chapterContent,
          order: nextOrder,
          story_id: storyId,
          user_prompt: currentUserPrompt,
          ai_prompt: generatedPromptData?.ai_prompt,
          previous_content: generatedPromptData?.previous_content,
        });
      }

      setIsModalOpen(false);
      setEditingChapter(null);
      setCurrentUserPrompt('');
      setGeneratedPromptData(null);
      // 注意：不清除 chapterContent、chapterTitle 和 originalContent
      // 这样用户保存后仍然可以看到生成的内容和重新生成按钮
      await fetchStoryData();
    } catch (error) {
      console.error('Failed to save chapter:', error);
      alert('保存章节失败，请重试');
    }
  };

  const handleEditChapter = (chapter: Chapter) => {
    setEditingChapter(chapter);
    setChapterTitle(chapter.title);
    setChapterContent(chapter.content);
    setOriginalContent(chapter.content); // Store original content for cancel
    setCurrentUserPrompt(chapter.user_prompt || ''); // Load user prompt
    setIsModalOpen(true);
  };

  const handleRegenerateWithModifiedPrompt = async () => {
    if (!editingChapter) return;
    
    setGenerating(true);
    try {
      const result = await apiClient.regenerateChapter(editingChapter.id, {
        prompt: currentUserPrompt || undefined,
      });

      setChapterContent(result.content);
      setOriginalContent(result.content);
      setGeneratedPromptData(result);
    } catch (error) {
      console.error('Failed to regenerate chapter:', error);
      alert('重新生成章节失败，请重试');
    } finally {
      setGenerating(false);
    }
  };

  const handleViewPrompt = async (chapter: Chapter) => {
    try {
      const data = await apiClient.getChapterPrompt(chapter.id);
      setPromptData(data);
      setShowPromptModal(true);
    } catch (error) {
      console.error('Failed to load prompt data:', error);
      alert('加载提示词失败');
    }
  };

  // 处理重新生成（打开提示词输入弹窗）
  const handleOpenRegenerateModal = () => {
    setRegeneratePrompt(generationPrompt || currentUserPrompt || '');
    setShowRegenerateModal(true);
  };

  // 执行重新生成
  const handleExecuteRegenerate = async () => {
    setGenerating(true);
    setShowRegenerateModal(false);
    
    // 更新生成输入框内容
    setGenerationPrompt(regeneratePrompt);
    
    try {
      const result = await apiClient.generateChapter({
        story_id: storyId,
        prompt: regeneratePrompt || undefined,
      });

      setChapterContent(result.content);
      setChapterTitle(`第${result.chapter_number}章`);
      setOriginalContent(result.content);
      setCurrentUserPrompt(regeneratePrompt);
      setGeneratedPromptData(result);
    } catch (error) {
      console.error('Failed to regenerate chapter:', error);
      alert('重新生成章节失败，请重试');
    } finally {
      setGenerating(false);
    }
  };

  // 处理AI修改（打开修改提示词输入弹窗）
  const handleOpenModifyModal = () => {
    setModifyPrompt('');
    setShowModifyModal(true);
  };

  // 执行AI修改
  const handleExecuteModify = async () => {
    if (!modifyPrompt.trim()) {
      alert('请输入修改要求');
      return;
    }

    setGenerating(true);
    setShowModifyModal(false);
    
    try {
      // 构建修改提示词，包含当前内容
      const modifyRequest = `请对以下内容进行修改：

[原始内容]
${chapterContent}

[修改要求]
${modifyPrompt}

请在保持故事连贯性的基础上，按照修改要求对内容进行调整和完善。`;

      const result = await apiClient.generateChapter({
        story_id: storyId,
        prompt: modifyRequest,
      });

      setChapterContent(result.content);
      setOriginalContent(result.content);
      setCurrentUserPrompt(modifyRequest);
      setGeneratedPromptData(result);
    } catch (error) {
      console.error('Failed to modify chapter:', error);
      alert('AI修改失败，请重试');
    } finally {
      setGenerating(false);
    }
  };

  const handleDeleteChapter = async (chapterId: number) => {
    if (confirm('确定要删除这个章节吗？')) {
      try {
        await apiClient.deleteChapter(chapterId);
        await fetchStoryData();
      } catch (error) {
        console.error('Failed to delete chapter:', error);
      }
    }
  };

  const openGenerationModal = () => {
    setEditingChapter(null);
    // Don't clear chapterContent here - preserve the generated content!
    setChapterTitle(chapterTitle || `第${chapters.length + 1}章`);
    setIsModalOpen(true);
  };

  const handleClearGenerated = () => {
    setChapterContent('');
    setChapterTitle('');
    setOriginalContent('');
    setCurrentUserPrompt('');
    setGeneratedPromptData(null);
  };

  const handleCancelEdit = () => {
    // 恢复原始内容
    setChapterContent(originalContent);
    
    // 恢复用户提示词（如果是编辑现有章节，则恢复原始提示词；如果是新生成的内容，保持用户输入）
    if (editingChapter) {
      setCurrentUserPrompt(editingChapter.user_prompt || '');
    }
    // 注意：如果不是编辑现有章节，我们保持 currentUserPrompt 不变，这样用户输入不会丢失
    
    setIsModalOpen(false);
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

  if (!story) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-tech-dark-50">故事未找到</h1>
          <button
            onClick={() => router.push('/stories')}
            className="mt-4 inline-flex items-center px-4 py-2 border border-tech-cyan-500/50 rounded-lg text-sm font-medium text-tech-cyan-300 bg-tech-dark-800/50 hover:bg-tech-cyan-500/10 transition-all duration-300"
          >
            返回故事列表
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-tech-dark-900 min-h-screen">
      {/* Breadcrumb */}
      <Breadcrumb items={[
        { name: '故事管理', href: '/' },
        { name: story?.title || '故事详情', current: true }
      ]} />
      
      {/* Story Header */}
      <div className="flex items-center mb-8">
        <button
          onClick={() => router.push('/')}
          className="mr-4 p-2 rounded-lg border border-tech-dark-600 text-tech-dark-300 hover:text-tech-cyan-300 hover:border-tech-cyan-500/50 transition-all duration-300"
        >
          <ChevronLeftIcon className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-tech-dark-50 font-tech">
            <span className="text-tech-cyan-400">&gt;</span> {story.title}
          </h1>
          {story.description && (
            <p className="mt-2 text-tech-dark-300">{story.description}</p>
          )}
        </div>
      </div>

      {/* Story Settings */}
      {settings && (
        <div className="bg-tech-dark-800 rounded-lg border border-tech-dark-600 p-6 mb-8">
          <h3 className="text-lg font-medium text-tech-cyan-300 mb-4 flex items-center">
            <DocumentTextIcon className="h-5 w-5 mr-2" />
            故事设定：{settings.name}
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-tech-dark-300 font-mono">
            {settings.genre && (
              <div>
                <span className="text-tech-cyan-400">类型:</span> {settings.genre}
              </div>
            )}
            {settings.style && (
              <div>
                <span className="text-tech-cyan-400">风格:</span> {settings.style}
              </div>
            )}
            {settings.tone && (
              <div>
                <span className="text-tech-cyan-400">语调:</span> {settings.tone}
              </div>
            )}
            {settings.theme && (
              <div>
                <span className="text-tech-cyan-400">主题:</span> {settings.theme}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Generation Controls */}
      <div className="bg-tech-dark-800 rounded-lg border border-tech-dark-600 p-6 mb-8">
        <h3 className="text-lg font-medium text-tech-cyan-300 mb-4 flex items-center">
          <SparklesIcon className="h-5 w-5 mr-2" />
          AI 智能扩写
        </h3>
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="输入简短的情节描述，AI将扩写成生动的小说内容..."
            value={generationPrompt}
            onChange={(e) => setGenerationPrompt(e.target.value)}
            className="flex-1 bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-4 py-3 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
          />
          <button
            onClick={handleGenerateChapter}
            disabled={generating}
            className="inline-flex items-center px-6 py-3 border border-tech-green-500/50 rounded-lg shadow-sm text-sm font-medium text-tech-green-300 bg-tech-green-500/10 hover:bg-tech-green-500/20 hover:border-tech-green-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 tech-glow"
          >
            {generating ? (
              <>
                <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <SparklesIcon className="h-4 w-4 mr-2" />
                开始扩写
              </>
            )}
          </button>
        </div>
      </div>

      {/* Generated Content */}
      {chapterContent && !isModalOpen && (
        <div className="mb-8 bg-tech-dark-800 rounded-lg border border-tech-green-500/50 p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-tech-green-300 flex items-center">
              <SparklesIcon className="h-5 w-5 mr-2" />
              AI扩写内容
            </h3>
            <div className="flex space-x-2">
              <button
                onClick={handleOpenRegenerateModal}
                disabled={generating}
                className="inline-flex items-center px-3 py-1.5 border border-tech-blue-500/50 rounded-md text-xs font-medium text-tech-blue-300 bg-tech-blue-500/10 hover:bg-tech-blue-500/20 hover:border-tech-blue-400 disabled:opacity-50 transition-all duration-300"
                title="重新生成（可修改提示词）"
              >
                <ArrowPathIcon className="h-3 w-3 mr-1" />
                重新生成
              </button>
              <button
                onClick={handleOpenModifyModal}
                disabled={generating}
                className="inline-flex items-center px-3 py-1.5 border border-tech-yellow-500/50 rounded-md text-xs font-medium text-tech-yellow-300 bg-tech-yellow-500/10 hover:bg-tech-yellow-500/20 hover:border-tech-yellow-400 disabled:opacity-50 transition-all duration-300"
                title="AI修改当前内容"
              >
                <WrenchScrewdriverIcon className="h-3 w-3 mr-1" />
                AI修改
              </button>
              <button
                onClick={handleClearGenerated}
                className="inline-flex items-center px-3 py-1.5 border border-tech-red-500/50 rounded-md text-xs font-medium text-tech-red-300 bg-tech-red-500/10 hover:bg-tech-red-500/20 hover:border-tech-red-400 transition-all duration-300"
                title="清除生成的内容"
              >
                <TrashIcon className="h-3 w-3 mr-1" />
                清除
              </button>
              <button
                onClick={openGenerationModal}
                className="inline-flex items-center px-4 py-2 border border-tech-green-500/50 rounded-lg text-sm font-medium text-tech-green-300 bg-tech-green-500/10 hover:bg-tech-green-500/20 hover:border-tech-green-400 transition-all duration-300 tech-glow"
              >
                <PencilIcon className="h-4 w-4 mr-2" />
                编辑并保存
              </button>
            </div>
          </div>
          <div className="bg-tech-dark-700/50 rounded-lg p-4">
            <h4 className="font-medium text-tech-dark-50 mb-3">{chapterTitle}</h4>
            <div className="text-tech-dark-200 leading-relaxed max-h-96 overflow-y-auto prose prose-invert prose-sm max-w-none">
              <div className="whitespace-pre-wrap">{chapterContent}</div>
            </div>
            <div className="mt-4 text-xs text-tech-dark-400">
              字符数: {chapterContent.length} / 8000
            </div>
          </div>
        </div>
      )}

      {/* Chapters List */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-tech-dark-50 flex items-center">
            <DocumentTextIcon className="h-6 w-6 mr-2 text-tech-cyan-400" />
            章节列表
          </h2>
        </div>

        {chapters.length === 0 ? (
          <div className="text-center py-12 bg-tech-dark-800 rounded-lg border border-tech-dark-600">
            <DocumentTextIcon className="h-16 w-16 text-tech-dark-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-tech-dark-100 mb-2">还没有章节</h3>
            <p className="text-tech-dark-300">使用AI生成功能开始创作您的第一个章节吧！</p>
          </div>
        ) : (
          <div className="space-y-6">
            {chapters.map((chapter, index) => (
              <div key={chapter.id} className="bg-tech-dark-800 rounded-lg border border-tech-dark-600 overflow-hidden hover:border-tech-cyan-500/50 hover:bg-tech-dark-700/50 transition-all duration-300 group relative">
                <div className="absolute inset-0 bg-gradient-to-br from-tech-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative z-10 p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-tech-dark-50 group-hover:text-tech-cyan-300 transition-colors flex items-center">
                        <span className="text-tech-cyan-400 mr-2">#{chapter.order}</span>
                        {chapter.title}
                      </h3>
                      <div className="flex items-center mt-2 text-sm text-tech-dark-300 font-mono space-x-4">
                        <span>
                          <span className="text-tech-cyan-400">字数:</span> {chapter.content.length.toLocaleString()}
                        </span>
                        <span>
                          <span className="text-tech-cyan-400">创建:</span> {new Date(chapter.created_at).toLocaleDateString('zh-CN')}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewPrompt(chapter)}
                        className="text-tech-green-400 hover:text-tech-green-300 transition-colors opacity-0 group-hover:opacity-100"
                        title="查看提示词"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleRegenerateChapter(chapter)}
                        disabled={generating}
                        className="text-tech-blue-400 hover:text-tech-blue-300 transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-50"
                        title="重新生成"
                      >
                        <ArrowPathIcon className={`h-4 w-4 ${generating ? 'animate-spin' : ''}`} />
                      </button>
                      <button
                        onClick={() => handleEditChapter(chapter)}
                        className="text-tech-purple-400 hover:text-tech-purple-300 transition-colors opacity-0 group-hover:opacity-100"
                        title="编辑"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteChapter(chapter.id)}
                        className="text-red-400 hover:text-red-300 transition-colors opacity-0 group-hover:opacity-100"
                        title="删除"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Full Chapter Content Display */}
                  <div className="mt-4">
                    <h4 className="text-sm font-medium text-tech-dark-200 mb-3">章节内容</h4>
                    <div className="bg-tech-dark-700/30 rounded-lg p-4">
                      <div className="text-tech-dark-200 text-sm leading-relaxed prose prose-invert prose-sm max-w-none">
                        <div className="whitespace-pre-wrap max-h-80 overflow-y-auto">
                          {chapter.content.length > 8000 
                            ? `${chapter.content.substring(0, 8000)}...` 
                            : chapter.content
                          }
                        </div>
                      </div>
                      {chapter.content.length > 8000 && (
                        <div className="mt-3 text-xs text-tech-yellow-400">
                          显示前8000字符，完整内容可通过编辑查看
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 overflow-y-auto h-full w-full z-50">
          <div className="relative top-8 mx-auto p-5 border border-tech-dark-600 w-full max-w-4xl shadow-lg rounded-lg bg-tech-dark-800 mb-8">
            <div className="mt-3">
              <h3 className="text-xl font-semibold text-tech-cyan-300 mb-6 flex items-center">
                <PencilIcon className="h-6 w-6 mr-2" />
                {editingChapter ? '编辑章节' : '保存生成的章节'}
              </h3>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-2">章节标题</label>
                  <input
                    type="text"
                    value={chapterTitle}
                    onChange={(e) => setChapterTitle(e.target.value)}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-4 py-3 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
                    placeholder="输入章节标题..."
                  />
                </div>

                {/* User Prompt Input */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-tech-dark-200">用户输入提示</label>
                    {editingChapter && (
                      <button
                        onClick={handleRegenerateWithModifiedPrompt}
                        disabled={generating}
                        className="text-xs px-3 py-1 border border-tech-blue-500/50 rounded text-tech-blue-300 bg-tech-blue-500/10 hover:bg-tech-blue-500/20 disabled:opacity-50"
                      >
                        {generating ? '重新生成中...' : '用修改后的提示重新生成'}
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={currentUserPrompt}
                    onChange={(e) => setCurrentUserPrompt(e.target.value)}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-4 py-3 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors font-mono text-sm"
                    placeholder="输入生成章节的提示词（可选）..."
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-tech-dark-200">章节内容</label>
                    <div className="text-xs text-tech-dark-400">
                      字符数: {chapterContent.length.toLocaleString()} / 8000
                    </div>
                  </div>
                  <textarea
                    rows={20}
                    value={chapterContent}
                    onChange={(e) => setChapterContent(e.target.value)}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-4 py-3 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors font-mono text-sm leading-relaxed resize-vertical"
                    placeholder="输入章节内容..."
                  />
                  {chapterContent.length > 8000 && (
                    <div className="mt-2 text-xs text-tech-yellow-400 flex items-center">
                      <span className="mr-2">⚠️</span>
                      内容超过推荐长度，建议控制在8000字符以内
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t border-tech-dark-600">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-6 py-3 border border-tech-dark-500 rounded-lg text-sm font-medium text-tech-dark-300 hover:bg-tech-dark-700 hover:text-tech-dark-200 hover:border-tech-dark-400 transition-all duration-300"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSaveChapter}
                    className="px-6 py-3 border border-tech-cyan-500/50 rounded-lg shadow-sm text-sm font-medium text-tech-cyan-300 bg-tech-cyan-500/10 hover:bg-tech-cyan-500/20 hover:border-tech-cyan-400 transition-all duration-300 tech-glow"
                  >
                    {editingChapter ? '保存修改' : '保存章节'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Prompt Viewing Modal */}
      {showPromptModal && promptData && (
        <div className="fixed inset-0 bg-black bg-opacity-75 overflow-y-auto h-full w-full z-50">
          <div className="relative top-8 mx-auto p-5 border border-tech-dark-600 w-full max-w-4xl shadow-lg rounded-lg bg-tech-dark-800 mb-8">
            <div className="mt-3">
              <h3 className="text-xl font-semibold text-tech-cyan-300 mb-6 flex items-center">
                <EyeIcon className="h-6 w-6 mr-2" />
                章节提示词详情 - {promptData.chapter_title}
              </h3>
              
              <div className="space-y-6">
                {promptData.user_prompt && (
                  <div>
                    <label className="block text-sm font-medium text-tech-green-300 mb-2">用户输入提示</label>
                    <div className="bg-tech-dark-700/50 border border-tech-green-500/30 rounded-lg p-4">
                      <pre className="text-tech-dark-100 text-sm whitespace-pre-wrap font-mono">
                        {promptData.user_prompt}
                      </pre>
                    </div>
                  </div>
                )}

                {promptData.previous_content && (
                  <div>
                    <label className="block text-sm font-medium text-tech-blue-300 mb-2">前情提要内容</label>
                    <div className="bg-tech-dark-700/50 border border-tech-blue-500/30 rounded-lg p-4 max-h-60 overflow-y-auto">
                      <pre className="text-tech-dark-200 text-xs whitespace-pre-wrap font-mono">
                        {promptData.previous_content.length > 2000 
                          ? `${promptData.previous_content.substring(0, 2000)}...` 
                          : promptData.previous_content}
                      </pre>
                    </div>
                  </div>
                )}

                {promptData.ai_prompt && (
                  <div>
                    <label className="block text-sm font-medium text-tech-purple-300 mb-2">完整AI提示词</label>
                    <div className="bg-tech-dark-700/50 border border-tech-purple-500/30 rounded-lg p-4 max-h-80 overflow-y-auto">
                      <pre className="text-tech-dark-200 text-xs whitespace-pre-wrap font-mono leading-relaxed">
                        {promptData.ai_prompt}
                      </pre>
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-6 border-t border-tech-dark-600">
                  <button
                    onClick={() => setShowPromptModal(false)}
                    className="px-6 py-3 border border-tech-dark-500 rounded-lg text-sm font-medium text-tech-dark-300 hover:bg-tech-dark-700 hover:text-tech-dark-200 hover:border-tech-dark-400 transition-all duration-300"
                  >
                    关闭
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Regenerate Modal */}
      {showRegenerateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border border-tech-dark-600 w-full max-w-2xl shadow-lg rounded-lg bg-tech-dark-800">
            <div className="mt-3">
              <h3 className="text-xl font-semibold text-tech-blue-300 mb-6 flex items-center">
                <ArrowPathIcon className="h-6 w-6 mr-2" />
                重新生成章节
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-2">
                    修改扩写提示词
                  </label>
                  <textarea
                    rows={4}
                    value={regeneratePrompt}
                    onChange={(e) => setRegeneratePrompt(e.target.value)}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-4 py-3 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-blue-500 focus:border-tech-blue-400 transition-colors font-mono text-sm"
                    placeholder="输入要扩写的情节描述，AI将把简短的情节扩写成生动的小说内容..."
                  />
                  <div className="mt-2 text-xs text-tech-dark-400">
                    提示：AI会将你的简短情节描述扩展成详细的小说内容，包括场景描写、人物对话、心理活动等
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-6 border-t border-tech-dark-600">
                  <button
                    onClick={() => setShowRegenerateModal(false)}
                    disabled={generating}
                    className="px-4 py-2 border border-tech-dark-500 rounded-lg text-sm font-medium text-tech-dark-300 hover:bg-tech-dark-700 hover:text-tech-dark-200 hover:border-tech-dark-400 disabled:opacity-50 transition-all duration-300"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleExecuteRegenerate}
                    disabled={generating}
                    className="px-6 py-2 border border-tech-blue-500/50 rounded-lg text-sm font-medium text-tech-blue-300 bg-tech-blue-500/10 hover:bg-tech-blue-500/20 hover:border-tech-blue-400 disabled:opacity-50 transition-all duration-300 tech-glow"
                  >
                    {generating ? '生成中...' : '重新生成'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Modify Modal */}
      {showModifyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border border-tech-dark-600 w-full max-w-2xl shadow-lg rounded-lg bg-tech-dark-800">
            <div className="mt-3">
              <h3 className="text-xl font-semibold text-tech-yellow-300 mb-6 flex items-center">
                <WrenchScrewdriverIcon className="h-6 w-6 mr-2" />
                AI智能修改
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-2">
                    修改要求
                  </label>
                  <textarea
                    rows={4}
                    value={modifyPrompt}
                    onChange={(e) => setModifyPrompt(e.target.value)}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-4 py-3 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-yellow-500 focus:border-tech-yellow-400 transition-colors font-mono text-sm"
                    placeholder="请描述你希望如何修改当前内容，例如：&#10;- 增加更多对话&#10;- 加强情感描写&#10;- 修改情节发展&#10;- 调整人物性格表现..."
                  />
                  <div className="mt-2 text-xs text-tech-dark-400">
                    AI将基于你的要求对当前生成的内容进行智能修改和优化
                  </div>
                </div>

                <div className="bg-tech-dark-700/30 rounded-lg p-3">
                  <h4 className="text-sm font-medium text-tech-dark-200 mb-2">当前内容预览</h4>
                  <div className="text-xs text-tech-dark-300 max-h-32 overflow-y-auto">
                    {chapterContent.length > 200 
                      ? `${chapterContent.substring(0, 200)}...` 
                      : chapterContent}
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-6 border-t border-tech-dark-600">
                  <button
                    onClick={() => setShowModifyModal(false)}
                    disabled={generating}
                    className="px-4 py-2 border border-tech-dark-500 rounded-lg text-sm font-medium text-tech-dark-300 hover:bg-tech-dark-700 hover:text-tech-dark-200 hover:border-tech-dark-400 disabled:opacity-50 transition-all duration-300"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleExecuteModify}
                    disabled={generating || !modifyPrompt.trim()}
                    className="px-6 py-2 border border-tech-yellow-500/50 rounded-lg text-sm font-medium text-tech-yellow-300 bg-tech-yellow-500/10 hover:bg-tech-yellow-500/20 hover:border-tech-yellow-400 disabled:opacity-50 transition-all duration-300 tech-glow"
                  >
                    {generating ? '修改中...' : '开始修改'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}