'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PlusIcon, PencilIcon, TrashIcon, ArrowPathIcon, ChevronLeftIcon, SparklesIcon, DocumentTextIcon, EyeIcon } from '@heroicons/react/24/outline';
import ReactMarkdown from 'react-markdown';
import { apiClient } from '@/lib/api';
import { Story, Chapter, StorySettings } from '@/types';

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
        previous_content: previousContent,
      });

      setChapterContent(result.content);
      setChapterTitle(`第${result.chapter_number}章`);
      setOriginalContent(result.content); // Store original content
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
      const chapterIndex = chapters.findIndex(c => c.id === chapter.id);
      const previousContent = chapterIndex > 0 
        ? chapters[chapterIndex - 1].content.slice(-500) 
        : undefined;

      const result = await apiClient.regenerateChapter(chapter.id, {
        story_id: storyId,
        prompt: generationPrompt || undefined,
        previous_content: previousContent,
      });

      setChapterContent(result.content);
      setChapterTitle(chapter.title);
      setOriginalContent(result.content); // Store regenerated content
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
        });
      } else {
        const nextOrder = chapters.length + 1;
        await apiClient.createChapter({
          title: chapterTitle,
          content: chapterContent,
          order: nextOrder,
          story_id: storyId,
        });
      }

      setIsModalOpen(false);
      setEditingChapter(null);
      setChapterContent('');
      setChapterTitle('');
      setOriginalContent('');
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
    setIsModalOpen(true);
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

  const handleCancelEdit = () => {
    // Restore original content when canceling
    setChapterContent(originalContent);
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
      {/* Story Header */}
      <div className="flex items-center mb-8">
        <button
          onClick={() => router.push('/stories')}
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
          AI 章节生成
        </h3>
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="输入生成提示（可选）..."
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
                生成新章节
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
              生成的章节内容
            </h3>
            <button
              onClick={openGenerationModal}
              className="inline-flex items-center px-4 py-2 border border-tech-green-500/50 rounded-lg text-sm font-medium text-tech-green-300 bg-tech-green-500/10 hover:bg-tech-green-500/20 hover:border-tech-green-400 transition-all duration-300 tech-glow"
            >
              <PencilIcon className="h-4 w-4 mr-2" />
              编辑并保存
            </button>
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
    </div>
  );
}