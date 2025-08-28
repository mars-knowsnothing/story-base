'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ChevronLeftIcon, DocumentTextIcon, SparklesIcon, PlayIcon, PencilIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { apiClient } from '@/lib/api';
import { NovelAnalysis, NovelChunk } from '@/types';

export default function NovelDetailPage() {
  const params = useParams();
  const router = useRouter();
  const novelId = parseInt(params.id as string);
  
  const [novel, setNovel] = useState<NovelAnalysis | null>(null);
  const [allChunks, setAllChunks] = useState<NovelChunk[]>([]);
  const [displayedChunks, setDisplayedChunks] = useState<NovelChunk[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [analyzing, setAnalyzing] = useState<number | null>(null);
  const [editingPrompt, setEditingPrompt] = useState<number | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  
  // 分页参数
  const CHUNKS_PER_PAGE = 10;
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  // 监听滚动的ref
  const observerRef = useRef<IntersectionObserver>();
  const lastChunkElementRef = useCallback((node: HTMLDivElement) => {
    if (loading) return;
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !loadingMore) {
        loadMoreChunks();
      }
    });
    if (node) observerRef.current.observe(node);
  }, [loading, hasMore, loadingMore]);

  useEffect(() => {
    fetchNovelAndChunks();
  }, [novelId]);

  const fetchNovelAndChunks = async () => {
    try {
      const [novelData, chunksData] = await Promise.all([
        apiClient.getNovelAnalysis(novelId),
        apiClient.getChunks(novelId)
      ]);
      setNovel(novelData);
      setAllChunks(chunksData);
      
      // 初始显示前10个分块
      const initialChunks = chunksData.slice(0, CHUNKS_PER_PAGE);
      setDisplayedChunks(initialChunks);
      setHasMore(chunksData.length > CHUNKS_PER_PAGE);
      setCurrentPage(1);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMoreChunks = () => {
    if (loadingMore || !hasMore) return;
    
    setLoadingMore(true);
    
    // 模拟网络延迟
    setTimeout(() => {
      const nextPage = currentPage + 1;
      const startIndex = (nextPage - 1) * CHUNKS_PER_PAGE;
      const endIndex = startIndex + CHUNKS_PER_PAGE;
      const newChunks = allChunks.slice(startIndex, endIndex);
      
      setDisplayedChunks(prev => [...prev, ...newChunks]);
      setCurrentPage(nextPage);
      setHasMore(endIndex < allChunks.length);
      setLoadingMore(false);
    }, 300);
  };

  const handleAnalyzeChunk = async (chunk: NovelChunk) => {
    if (!customPrompt.trim()) {
      alert('请输入分析提示词');
      return;
    }

    setAnalyzing(chunk.id);
    try {
      const updatedChunk = await apiClient.analyzeChunk(chunk.id, customPrompt);
      // 更新所有分块数据
      setAllChunks(prev => prev.map(c => c.id === chunk.id ? updatedChunk : c));
      setDisplayedChunks(prev => prev.map(c => c.id === chunk.id ? updatedChunk : c));
      setEditingPrompt(null);
      setCustomPrompt('');
    } catch (error) {
      console.error('Failed to analyze chunk:', error);
      alert('分析失败，请重试');
    } finally {
      setAnalyzing(null);
    }
  };

  const startEditingPrompt = (chunk: NovelChunk) => {
    setEditingPrompt(chunk.id);
    setCustomPrompt(chunk.analysis_prompt || getDefaultPrompt());
  };

  const cancelEditing = () => {
    setEditingPrompt(null);
    setCustomPrompt('');
  };

  const getDefaultPrompt = () => {
    return `请对这段文本进行详细的文学分析，包括：

1. **内容分析**
   - 这段内容的主要情节和关键事件
   - 人物刻画和对话特点
   - 情节推进和转折点

2. **写作技巧分析**
   - 叙述手法和视角运用
   - 语言风格和文字特色
   - 修辞手法和表现技巧

3. **文学价值分析**
   - 情感氛围的营造
   - 主题表达和深层含义
   - 在整体作品中的作用和地位

4. **创作技法总结**
   - 值得学习的写作技巧
   - 语言表达的特色和优点
   - 对其他创作者的借鉴价值

请用直白、准确的语言进行分析，提供具体而有价值的见解。`;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getChunkStatus = (chunk: NovelChunk) => {
    if (analyzing === chunk.id) return '分析中...';
    if (chunk.is_analyzed) return '已分析';
    return '待分析';
  };

  const getChunkStatusColor = (chunk: NovelChunk) => {
    if (analyzing === chunk.id) return 'text-tech-blue-300 bg-tech-blue-500/20';
    if (chunk.is_analyzed) return 'text-tech-green-300 bg-tech-green-500/20';
    return 'text-tech-yellow-300 bg-tech-yellow-500/20';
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

  if (!novel) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-tech-dark-50">小说未找到</h1>
          <button
            onClick={() => router.push('/novels')}
            className="mt-4 inline-flex items-center px-4 py-2 border border-tech-cyan-500/50 rounded-lg text-sm font-medium text-tech-cyan-300 bg-tech-dark-800/50 hover:bg-tech-cyan-500/10 transition-all duration-300"
          >
            返回列表
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center mb-8">
        <button
          onClick={() => router.push('/novels')}
          className="mr-4 p-2 rounded-lg border border-tech-dark-600 text-tech-dark-300 hover:text-tech-cyan-300 hover:border-tech-cyan-500/50 transition-all duration-300"
        >
          <ChevronLeftIcon className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-tech-dark-50 font-tech">
            <span className="text-tech-cyan-400">&gt;</span> 《{novel.title}》分块分析
          </h1>
          <p className="mt-2 text-tech-dark-300">
            {novel.author && <span>作者：{novel.author} | </span>}
            {formatFileSize(novel.file_size)} | {novel.word_count.toLocaleString()} 字 | {allChunks.length} 个分块
          </p>
        </div>
      </div>

      {/* Chunks Display */}
      {allChunks.length === 0 ? (
        <div className="text-center py-12">
          <DocumentTextIcon className="h-16 w-16 text-tech-dark-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-tech-dark-100 mb-2">暂无分块</h3>
          <p className="text-tech-dark-300 mb-8">请先回到列表页面创建分块</p>
          <button
            onClick={() => router.push('/novels')}
            className="inline-flex items-center px-6 py-3 border border-tech-cyan-500/50 rounded-lg text-sm font-medium text-tech-cyan-300 bg-tech-dark-800/50 hover:bg-tech-cyan-500/10 transition-all duration-300"
          >
            返回列表
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Chunks Grid */}
          <div className="grid grid-cols-1 gap-6">
            {displayedChunks.map((chunk, index) => (
              <div
                key={chunk.id}
                ref={index === displayedChunks.length - 1 ? lastChunkElementRef : null}
                className="bg-tech-dark-800 rounded-lg border border-tech-dark-600 overflow-hidden hover:border-tech-cyan-500/50 transition-all duration-300 group relative"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-tech-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative z-10 p-6">
                  {/* Chunk Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-tech-dark-50 mb-2">
                        分块 #{chunk.chunk_index}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-tech-dark-300 font-mono">
                        <span>
                          <span className="text-tech-cyan-400">位置:</span> {chunk.start_position}-{chunk.end_position}
                        </span>
                        <span>
                          <span className="text-tech-cyan-400">长度:</span> {chunk.chunk_content.length}字
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getChunkStatusColor(chunk)}`}>
                        {getChunkStatus(chunk)}
                      </span>
                    </div>
                  </div>

                  {/* Chunk Content - Full Display */}
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-tech-dark-200 mb-2">完整内容</h4>
                    <div className="bg-tech-dark-700/30 rounded p-4 max-h-80 overflow-y-auto">
                      <p className="text-tech-dark-200 text-sm leading-relaxed whitespace-pre-wrap font-mono">
                        {chunk.chunk_content}
                      </p>
                    </div>
                  </div>

                  {/* Analysis Section */}
                  <div className="border-t border-tech-dark-600 pt-4">
                    {/* Analysis Prompt Editor */}
                    {editingPrompt === chunk.id ? (
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-tech-dark-200 mb-2">
                          分析提示词
                        </label>
                        <textarea
                          value={customPrompt}
                          onChange={(e) => setCustomPrompt(e.target.value)}
                          rows={6}
                          className="block w-full bg-tech-dark-700 border border-tech-dark-500 rounded-lg px-3 py-2 text-tech-dark-100 placeholder-tech-dark-400 focus:outline-none focus:ring-2 focus:ring-tech-cyan-500 focus:border-tech-cyan-400 transition-colors resize-vertical font-mono text-sm"
                          placeholder="输入您的分析要求..."
                        />
                        <div className="flex justify-end space-x-2 mt-3">
                          <button
                            onClick={cancelEditing}
                            className="inline-flex items-center px-3 py-1.5 border border-tech-dark-500 rounded text-sm font-medium text-tech-dark-300 hover:bg-tech-dark-700 hover:text-tech-dark-200 transition-all duration-300"
                          >
                            <XMarkIcon className="h-4 w-4 mr-1" />
                            取消
                          </button>
                          <button
                            onClick={() => handleAnalyzeChunk(chunk)}
                            disabled={analyzing === chunk.id || !customPrompt.trim()}
                            className="inline-flex items-center px-3 py-1.5 border border-tech-green-500/50 rounded text-sm font-medium text-tech-green-300 bg-tech-green-500/10 hover:bg-tech-green-500/20 hover:border-tech-green-400 disabled:opacity-50 transition-all duration-300 tech-glow"
                          >
                            <CheckIcon className="h-4 w-4 mr-1" />
                            开始分析
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div>
                          {chunk.analysis_prompt && (
                            <p className="text-sm text-tech-dark-400 mb-2">
                              使用提示词: {chunk.analysis_prompt.substring(0, 50)}...
                            </p>
                          )}
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => startEditingPrompt(chunk)}
                            className="inline-flex items-center px-3 py-1.5 border border-tech-purple-500/50 rounded text-sm font-medium text-tech-purple-300 bg-tech-purple-500/10 hover:bg-tech-purple-500/20 hover:border-tech-purple-400 transition-all duration-300"
                          >
                            <PencilIcon className="h-4 w-4 mr-1" />
                            {chunk.analysis_prompt ? '编辑提示词' : '设置分析'}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Analysis Result */}
                    {chunk.analysis_result && (
                      <div className="mt-4 bg-tech-dark-700/50 rounded-lg p-4">
                        <h4 className="text-sm font-medium text-tech-green-300 mb-2 flex items-center">
                          <SparklesIcon className="h-4 w-4 mr-1" />
                          分析结果
                        </h4>
                        <div className="bg-tech-dark-800 rounded p-3 max-h-80 overflow-y-auto">
                          <pre className="text-tech-dark-200 text-sm leading-relaxed whitespace-pre-wrap">
                            {chunk.analysis_result}
                          </pre>
                        </div>
                      </div>
                    )}

                    {/* Loading State */}
                    {analyzing === chunk.id && (
                      <div className="mt-4 flex items-center justify-center py-8">
                        <div className="flex items-center space-x-2">
                          <SparklesIcon className="h-5 w-5 text-tech-blue-400 animate-spin" />
                          <span className="text-tech-blue-300">AI正在分析中...</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Load More Indicator */}
          {loadingMore && (
            <div className="flex items-center justify-center py-8">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-tech-cyan-400 border-t-transparent"></div>
                <span className="text-tech-cyan-300">加载更多分块...</span>
              </div>
            </div>
          )}

          {/* End Message */}
          {!hasMore && displayedChunks.length > 0 && (
            <div className="text-center py-8">
              <p className="text-tech-dark-400">已显示全部 {allChunks.length} 个分块</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}