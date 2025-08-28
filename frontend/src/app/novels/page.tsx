'use client';

import { useState, useEffect } from 'react';
import { PlusIcon, DocumentTextIcon, TrashIcon, EyeIcon, CloudArrowUpIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { apiClient } from '@/lib/api';
import { NovelAnalysis } from '@/types';

export default function NovelsPage() {
  const [novels, setNovels] = useState<NovelAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [creatingChunks, setCreatingChunks] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isChunkModalOpen, setIsChunkModalOpen] = useState(false);
  const [novelToChunk, setNovelToChunk] = useState<NovelAnalysis | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploadData, setUploadData] = useState({
    title: '',
    author: '',
  });
  const [chunkParams, setChunkParams] = useState({
    chunkSize: 3000,
    overlap: 300,
  });

  useEffect(() => {
    fetchNovels();
  }, []);

  const fetchNovels = async () => {
    try {
      const novelsData = await apiClient.getNovelAnalyses();
      setNovels(novelsData);
    } catch (error) {
      console.error('Failed to fetch novels:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      // 如果用户没有输入标题，使用文件名作为默认标题
      if (!uploadData.title) {
        const fileName = selectedFile.name.replace(/\.[^/.]+$/, ""); // 移除文件扩展名
        setUploadData({ ...uploadData, title: fileName });
      }
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !uploadData.title) {
      alert('请选择文件并输入标题');
      return;
    }

    setUploading(true);
    try {
      await apiClient.uploadNovel(file, uploadData.title, uploadData.author || undefined);
      setIsModalOpen(false);
      resetUploadForm();
      await fetchNovels();
    } catch (error) {
      console.error('Failed to upload novel:', error);
      
      // 处理编码错误
      if (error instanceof Error && error.message.includes('codec can\'t decode')) {
        alert('文件编码格式不支持。请将文件保存为UTF-8编码格式后重试，或者尝试复制内容到记事本中重新保存。');
      } else if (error instanceof Error && error.message.includes('文件读取失败')) {
        alert('文件读取失败，可能是编码问题。请尝试:\n1. 将文件另存为UTF-8编码\n2. 使用记事本重新保存文件\n3. 检查文件是否损坏');
      } else {
        alert('上传失败，请重试');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleCreateChunks = async (novel: NovelAnalysis) => {
    setNovelToChunk(novel);
    setIsChunkModalOpen(true);
  };

  const handleStartChunking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novelToChunk) return;

    setCreatingChunks(novelToChunk.id);
    setIsChunkModalOpen(false);

    try {
      await apiClient.createChunks(
        novelToChunk.id,
        chunkParams.chunkSize,
        chunkParams.overlap
      );
      await fetchNovels(); // 刷新列表
    } catch (error) {
      console.error('Failed to create chunks:', error);
      alert('分块创建失败，请重试');
    } finally {
      setCreatingChunks(null);
      setNovelToChunk(null);
    }
  };

  const handleDelete = async (novelId: number, novelTitle: string) => {
    if (confirm(`确定要删除小说"${novelTitle}"吗？此操作无法撤销。`)) {
      try {
        await apiClient.deleteNovelAnalysis(novelId);
        await fetchNovels();
      } catch (error) {
        console.error('Failed to delete novel:', error);
        alert('删除失败，请重试');
      }
    }
  };

  const resetUploadForm = () => {
    setFile(null);
    setUploadData({ title: '', author: '' });
    // 重置文件输入
    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const openUploadModal = () => {
    resetUploadForm();
    setIsModalOpen(true);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
            <span className="text-tech-cyan-400">&gt;</span> 小说分析
          </h1>
          <p className="mt-2 text-tech-dark-300">上传小说文件进行AI智能分析</p>
        </div>
        <button
          onClick={openUploadModal}
          className="inline-flex items-center px-6 py-3 border border-tech-cyan-500/50 rounded-lg shadow-sm text-sm font-medium text-tech-cyan-300 bg-tech-dark-800/50 hover:bg-tech-cyan-500/10 hover:border-tech-cyan-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 transition-all duration-300 tech-glow group"
        >
          <PlusIcon className="h-4 w-4 mr-2 group-hover:text-tech-cyan-200" />
          上传小说
        </button>
      </div>

      {novels.length === 0 ? (
        <div className="text-center py-12">
          <div className="relative mb-6">
            <DocumentTextIcon className="h-16 w-16 text-tech-dark-500 mx-auto" />
            <div className="absolute inset-0 h-16 w-16 mx-auto border-2 border-tech-cyan-500/30 rounded-full animate-pulse"></div>
          </div>
          <h3 className="text-lg font-medium text-tech-dark-100 mb-2">暂无小说分析</h3>
          <p className="text-tech-dark-300 mb-8 max-w-md mx-auto">上传您的小说文件，让AI为您分析文学风格、剧情结构和写作特色</p>
          <button
            onClick={openUploadModal}
            className="inline-flex items-center px-6 py-3 border border-tech-cyan-500/50 rounded-lg shadow-sm text-sm font-medium text-tech-cyan-300 bg-tech-dark-800/50 hover:bg-tech-cyan-500/10 hover:border-tech-cyan-400 transition-all duration-300 tech-glow"
          >
            <CloudArrowUpIcon className="h-4 w-4 mr-2" />
            上传小说
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {novels.map((novel) => (
            <div key={novel.id} className="bg-tech-dark-800 rounded-lg border border-tech-dark-600 p-6 hover:border-tech-cyan-500/50 hover:bg-tech-dark-700/50 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-tech-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-tech-dark-50 group-hover:text-tech-cyan-300 transition-colors">
                      {novel.title}
                    </h3>
                    {novel.author && (
                      <p className="text-sm text-tech-dark-400 mt-1">作者：{novel.author}</p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleCreateChunks(novel)}
                      disabled={creatingChunks === novel.id}
                      className="text-tech-purple-400 hover:text-tech-purple-300 transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-50"
                      title="创建分块"
                    >
                      <SparklesIcon className={`h-4 w-4 ${creatingChunks === novel.id ? 'animate-spin' : ''}`} />
                    </button>
                    <button
                      onClick={() => window.location.href = `/novels/${novel.id}`}
                      className="text-tech-cyan-400 hover:text-tech-cyan-300 transition-colors opacity-0 group-hover:opacity-100"
                      title="查看分块详情"
                    >
                      <EyeIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(novel.id, novel.title)}
                      className="text-red-400 hover:text-red-300 transition-colors opacity-0 group-hover:opacity-100"
                      title="删除"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 text-sm text-tech-dark-300 font-mono">
                  <div>
                    <span className="text-tech-cyan-400">文件:</span> {novel.file_name}
                  </div>
                  <div>
                    <span className="text-tech-cyan-400">大小:</span> {formatFileSize(novel.file_size)}
                  </div>
                  <div>
                    <span className="text-tech-cyan-400">字数:</span> {novel.word_count.toLocaleString()}
                  </div>
                  <div>
                    <span className="text-tech-cyan-400">章节:</span> {novel.chapter_count}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-tech-dark-600">
                  <div className="flex items-center space-x-2 text-xs">
                    {creatingChunks === novel.id ? (
                      <span className="px-2 py-1 bg-tech-blue-500/20 text-tech-blue-300 rounded flex items-center">
                        <SparklesIcon className="h-3 w-3 mr-1 animate-spin" />
                        分块中...
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-tech-yellow-500/20 text-tech-yellow-300 rounded">
                        待分块
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-tech-dark-400">
                    {new Date(novel.created_at).toLocaleDateString('zh-CN')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border border-tech-dark-600 w-full max-w-md shadow-lg rounded-lg bg-tech-dark-800">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-tech-cyan-300 mb-4 flex items-center">
                <CloudArrowUpIcon className="h-5 w-5 mr-2" />
                上传小说
              </h3>
              
              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                    <span className="text-tech-cyan-400">[</span> 选择文件 * <span className="text-tech-cyan-400">]</span>
                  </label>
                  <input
                    id="file-upload"
                    type="file"
                    accept=".txt,.md,.docx"
                    onChange={handleFileChange}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-tech-cyan-500/20 file:text-tech-cyan-300 hover:file:bg-tech-cyan-500/30"
                    required
                  />
                  <p className="text-xs text-tech-dark-400 mt-1">
                    支持格式：.txt, .md, .docx (最大10MB)<br/>
                    <span className="text-tech-yellow-400">注意：请确保txt文件使用UTF-8编码保存</span>
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                    标题 *
                  </label>
                  <input
                    type="text"
                    required
                    value={uploadData.title}
                    onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
                    placeholder="小说标题"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                    作者
                  </label>
                  <input
                    type="text"
                    value={uploadData.author}
                    onChange={(e) => setUploadData({ ...uploadData, author: e.target.value })}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
                    placeholder="作者姓名（可选）"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-tech-dark-600">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    disabled={uploading}
                    className="px-4 py-2 border border-tech-dark-500 rounded-lg text-sm font-medium text-tech-dark-300 hover:bg-tech-dark-700 hover:text-tech-dark-200 hover:border-tech-dark-400 disabled:opacity-50 transition-all duration-300"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    disabled={uploading || !file}
                    className="px-4 py-2 border border-tech-cyan-500/50 rounded-lg text-sm font-medium text-tech-cyan-300 bg-tech-cyan-500/10 hover:bg-tech-cyan-500/20 hover:border-tech-cyan-400 disabled:opacity-50 transition-all duration-300 tech-glow"
                  >
                    {uploading ? '上传中...' : '上传'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Chunk Settings Modal */}
      {isChunkModalOpen && novelToChunk && (
        <div className="fixed inset-0 bg-black bg-opacity-75 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border border-tech-dark-600 w-full max-w-md shadow-lg rounded-lg bg-tech-dark-800">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-tech-purple-300 mb-4 flex items-center">
                <SparklesIcon className="h-5 w-5 mr-2" />
                分块设置 - 《{novelToChunk.title}》
              </h3>
              
              <form onSubmit={handleStartChunking} className="space-y-4">
                <div className="bg-tech-dark-700/30 rounded p-3 mb-4">
                  <p className="text-sm text-tech-dark-300 mb-2">
                    将小说文本分割成多个块，每个块可以单独进行分析。
                  </p>
                  <div className="text-xs text-tech-dark-400">
                    <span className="text-tech-cyan-400">总字数:</span> {novelToChunk.word_count.toLocaleString()} 字
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                    分块大小 (字符数)
                  </label>
                  <input
                    type="number"
                    min="1000"
                    max="8000"
                    step="500"
                    value={chunkParams.chunkSize}
                    onChange={(e) => setChunkParams({ ...chunkParams, chunkSize: parseInt(e.target.value) })}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
                  />
                  <p className="text-xs text-tech-dark-400 mt-1">
                    建议: 短文本1000-2000, 长文本3000-5000
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-tech-dark-200 mb-1">
                    重叠字符数
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="1000"
                    step="50"
                    value={chunkParams.overlap}
                    onChange={(e) => setChunkParams({ ...chunkParams, overlap: parseInt(e.target.value) })}
                    className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors"
                  />
                  <p className="text-xs text-tech-dark-400 mt-1">
                    重叠部分有助于保持上下文连贯性
                  </p>
                </div>

                <div className="bg-tech-dark-700/20 rounded p-3">
                  <h4 className="text-sm font-medium text-tech-dark-200 mb-2">预估信息</h4>
                  <div className="text-xs text-tech-dark-400 space-y-1">
                    <div>
                      预计分块数: ~{Math.ceil(novelToChunk.word_count / chunkParams.chunkSize)} 块
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-tech-dark-600">
                  <button
                    type="button"
                    onClick={() => setIsChunkModalOpen(false)}
                    className="px-4 py-2 border border-tech-dark-500 rounded-lg text-sm font-medium text-tech-dark-300 hover:bg-tech-dark-700 hover:text-tech-dark-200 hover:border-tech-dark-400 transition-all duration-300"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 border border-tech-purple-500/50 rounded-lg text-sm font-medium text-tech-purple-300 bg-tech-purple-500/10 hover:bg-tech-purple-500/20 hover:border-tech-purple-400 transition-all duration-300 tech-glow"
                  >
                    创建分块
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