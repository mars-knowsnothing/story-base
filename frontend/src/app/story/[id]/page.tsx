'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { PlusIcon, PencilIcon, TrashIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import ReactMarkdown from 'react-markdown';
import { apiClient } from '@/lib/api';
import { Story, Chapter, StorySettings } from '@/types';

export default function StoryDetailPage() {
  const params = useParams();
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
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">故事未找到</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Story Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{story.title}</h1>
        {story.description && (
          <p className="text-gray-600 mb-4">{story.description}</p>
        )}
        {settings && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="text-sm font-medium text-gray-900 mb-2">故事设定：{settings.name}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-gray-600">
              {settings.genre && <div><span className="font-medium">类型：</span>{settings.genre}</div>}
              {settings.style && <div><span className="font-medium">风格：</span>{settings.style}</div>}
              {settings.tone && <div><span className="font-medium">语调：</span>{settings.tone}</div>}
              {settings.theme && <div><span className="font-medium">主题：</span>{settings.theme}</div>}
            </div>
          </div>
        )}
      </div>

      {/* Generation Controls */}
      <div className="mb-6 bg-white border border-gray-200 rounded-lg p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-3">AI 章节生成</h3>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="输入生成提示（可选）..."
            value={generationPrompt}
            onChange={(e) => setGenerationPrompt(e.target.value)}
            className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={handleGenerateChapter}
            disabled={generating}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 flex items-center"
          >
            {generating ? (
              <>
                <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <PlusIcon className="h-4 w-4 mr-2" />
                生成新章节
              </>
            )}
          </button>
        </div>
      </div>

      {/* Generated Content */}
      {chapterContent && !isModalOpen && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-medium text-green-800">生成的章节内容</h3>
            <button
              onClick={openGenerationModal}
              className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
            >
              编辑并保存
            </button>
          </div>
          <div className="bg-white rounded p-4 max-h-64 overflow-y-auto">
            <h4 className="font-medium mb-2">{chapterTitle}</h4>
            <div className="text-sm text-gray-700 prose prose-sm max-w-none">
              <ReactMarkdown>{chapterContent}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}

      {/* Chapters List */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">章节列表</h2>
        </div>

        {chapters.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <p className="text-gray-500">还没有章节，开始创作吧！</p>
          </div>
        ) : (
          <div className="space-y-4">
            {chapters.map((chapter) => (
              <div key={chapter.id} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-medium text-gray-900">{chapter.title}</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleRegenerateChapter(chapter)}
                      disabled={generating}
                      className="text-blue-600 hover:text-blue-700 disabled:opacity-50"
                      title="重新生成"
                    >
                      <ArrowPathIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEditChapter(chapter)}
                      className="text-gray-600 hover:text-gray-700"
                      title="编辑"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteChapter(chapter.id)}
                      className="text-red-600 hover:text-red-700"
                      title="删除"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="text-gray-700 text-sm max-h-32 overflow-y-auto prose prose-sm max-w-none">
                  <ReactMarkdown>{chapter.content}</ReactMarkdown>
                </div>
                <div className="mt-3 text-xs text-gray-500">
                  创建时间：{new Date(chapter.created_at).toLocaleString('zh-CN')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingChapter ? '编辑章节' : '保存生成的章节'}
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">章节标题</label>
                  <input
                    type="text"
                    value={chapterTitle}
                    onChange={(e) => setChapterTitle(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">章节内容</label>
                  <textarea
                    rows={15}
                    value={chapterContent}
                    onChange={(e) => setChapterContent(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSaveChapter}
                    className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                  >
                    保存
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