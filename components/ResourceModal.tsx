import React, { useState, useEffect, useRef } from 'react';
import { X, Sparkles, Link as LinkIcon, Save, FolderTree, Edit2, Image as ImageIcon, Video, File, Plus, Trash2, User, Upload, DownloadCloud } from 'lucide-react';
import { ResourceItem, CategoryNode, Attachment } from '../types';
import { extractContentInfo } from '../services/geminiService';
import { getCategories } from '../services/storageService';
import { Button } from './Button';

interface ResourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (resource: ResourceItem) => void;
  initialData?: ResourceItem | null;
}

export const ResourceModal: React.FC<ResourceModalProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  initialData 
}) => {
  const [content, setContent] = useState(''); // This serves as the Input buffer
  const [fullContent, setFullContent] = useState(''); // The actual body content
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [url, setUrl] = useState('');
  const [authorName, setAuthorName] = useState('');
  
  // Attachments State
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaType, setNewMediaType] = useState<Attachment['type']>('image');
  
  // File Upload State
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Category State
  const [availableCategories, setAvailableCategories] = useState<CategoryNode[]>([]);
  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [isCustomSubCategory, setIsCustomSubCategory] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<string>('');

  useEffect(() => {
    setAvailableCategories(getCategories());
  }, [isOpen]);

  useEffect(() => {
    if (initialData) {
      setContent(initialData.originalContent); // Just for reference
      setFullContent(initialData.content || initialData.originalContent); // Load existing content
      setTitle(initialData.title);
      setSummary(initialData.summary);
      setTags(initialData.tags);
      setUrl(initialData.url || '');
      setAuthorName(initialData.author?.name || '');
      setCategory(initialData.category || '');
      setSubCategory(initialData.subCategory || '');
      setAttachments(initialData.attachments || []);
    } else {
      resetForm();
    }
  }, [initialData, isOpen]);

  const resetForm = () => {
    setContent('');
    setFullContent('');
    setTitle('');
    setSummary('');
    setTags([]);
    setTagInput('');
    setUrl('');
    setAuthorName('');
    setCategory('');
    setSubCategory('');
    setAttachments([]);
    setNewMediaUrl('');
    setIsCustomCategory(false);
    setIsCustomSubCategory(false);
    setDownloadStatus('');
  };

  // Helper to try and download media to base64
  const downloadMediaToBlob = async (url: string): Promise<string> => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      const blob = await response.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (e) {
      console.warn("Failed to download media (likely CORS), using remote URL:", url);
      return url; // Fallback to remote URL
    }
  };

  const handleAnalyze = async () => {
    if (!content.trim()) return;
    
    setIsAnalyzing(true);
    setDownloadStatus('正在分析内容...');
    
    try {
      const result = await extractContentInfo(content);
      setTitle(result.title);
      setSummary(result.summary);
      setFullContent(result.content);
      setTags(result.tags);
      if (result.url) setUrl(result.url);
      if (result.authorName) setAuthorName(result.authorName);
      
      if (result.suggestedCategory) {
        setCategory(result.suggestedCategory);
        const exists = availableCategories.some(c => c.name === result.suggestedCategory);
        setIsCustomCategory(!exists);
      }
      
      if (result.suggestedSubCategory) {
        setSubCategory(result.suggestedSubCategory);
      }

      // Automatically add suggested media with download attempt
      if (result.mediaUrls && result.mediaUrls.length > 0) {
        setDownloadStatus(`发现 ${result.mediaUrls.length} 个媒体文件，正在尝试保存到本地...`);
        
        const newAttachments: Attachment[] = [];
        
        for (const mediaUrl of result.mediaUrls) {
          const isVideo = mediaUrl.match(/\.(mp4|mov|webm)/i) || mediaUrl.includes('video');
          const finalUrl = await downloadMediaToBlob(mediaUrl);
          
          newAttachments.push({
            id: crypto.randomUUID(),
            type: isVideo ? 'video' : 'image',
            url: finalUrl
          });
        }
        
        // Avoid duplicates based on ID or URL similarity? ID is random, so just append.
        setAttachments(prev => [...prev, ...newAttachments]);
        setDownloadStatus('提取完成');
      } else {
        setDownloadStatus('分析完成 (未发现直接媒体链接)');
      }

    } catch (err) {
      console.error(err);
      setDownloadStatus('提取失败，请重试');
    } finally {
      setIsAnalyzing(false);
      // Clear status after 3 seconds
      setTimeout(() => setDownloadStatus(''), 3000);
    }
  };

  const handleAddAttachment = () => {
    if (!newMediaUrl.trim()) return;
    
    // We can also try to download manually added URLs
    const add = async () => {
      let finalUrl = newMediaUrl.trim();
      // Optional: try to download user input URL too? 
      // Let's keep it simple and just use it, or user can use the "Upload" for local.
      
      const newAttachment: Attachment = {
        id: crypto.randomUUID(),
        type: newMediaType,
        url: finalUrl
      };
      
      setAttachments([...attachments, newAttachment]);
      setNewMediaUrl('');
    };
    add();
  };

  // NEW: Handle File Upload to Base64
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simple validation (IndexedDB can handle blobs, but for simplicity we use Base64 string here)
    if (file.size > 20 * 1024 * 1024) { // 20MB limit warning
      if(!confirm("文件较大 (>20MB)，保存可能会导致浏览器卡顿。是否继续？")) return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      const type = file.type.startsWith('video/') ? 'video' : 'image';
      
      const newAttachment: Attachment = {
        id: crypto.randomUUID(),
        type: type,
        url: base64, // Storing Base64 directly in IndexedDB via App structure
        name: file.name
      };
      
      setAttachments(prev => [...prev, newAttachment]);
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(attachments.filter(a => a.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newResource: ResourceItem = {
      id: initialData?.id || crypto.randomUUID(),
      originalContent: content, // Keep the raw input
      content: fullContent, // The formatted body
      title: title || '未命名资源',
      summary,
      tags,
      url,
      author: authorName ? { name: authorName } : undefined,
      attachments,
      category,
      subCategory,
      createdAt: initialData?.createdAt || Date.now(),
      lastModified: Date.now()
    };
    onSave(newResource);
    onClose();
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const activeCategoryNode = availableCategories.find(c => c.name === category);
  const availableSubCategories = activeCategoryNode ? activeCategoryNode.subCategories : [];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/30 dark:bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      {/* Modal Content */}
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/50 dark:border-white/10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-2xl flex flex-col transition-all animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/20 dark:border-white/10 flex items-center justify-between sticky top-0 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md z-10">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            {initialData ? <Edit2 size={20} className="text-indigo-500" /> : <Sparkles size={20} className="text-indigo-500" />}
            {initialData ? '编辑资源' : '提取新内容'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors">
            <X size={20} className="text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 flex-1">
          
          {/* Input Area */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
              粘贴内容 / 链接 <span className="text-red-400">*</span>
            </label>
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-200" />
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="在此粘贴小红书/抖音的文案或链接 (推荐使用'复制链接'功能)..."
                className="relative w-full h-24 p-4 bg-white dark:bg-slate-950 border border-white/40 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 resize-none text-sm leading-relaxed text-gray-800 dark:text-gray-200 placeholder-gray-400 shadow-inner"
              />
              <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2">
                {downloadStatus && (
                  <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium animate-pulse bg-white/80 dark:bg-black/50 px-2 py-1 rounded-md">
                    {downloadStatus}
                  </span>
                )}
                <Button 
                  type="button" 
                  size="sm" 
                  onClick={handleAnalyze} 
                  disabled={!content.trim()} 
                  isLoading={isAnalyzing}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3 py-1.5 shadow-lg shadow-indigo-500/30"
                >
                  <Sparkles size={14} className="mr-1.5" />
                  {isAnalyzing ? '分析与下载中...' : '智能提取 & 保存'}
                </Button>
              </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 pl-1">Gemini AI 将尝试解析链接，若发现图片/视频会自动下载保存到本地数据库。</p>
          </div>

          <hr className="border-gray-200 dark:border-white/10" />

          {/* Form Fields */}
          <form id="resourceForm" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">标题</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white/50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-gray-800 dark:text-gray-200"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide flex items-center gap-1">
                  <User size={12} /> 作者名称
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="@用户名"
                  className="w-full px-4 py-2.5 bg-white/50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-gray-800 dark:text-gray-200"
                />
              </div>
            </div>

            {/* Attachments Section */}
            <div className="bg-white/40 dark:bg-black/10 rounded-2xl p-4 border border-white/40 dark:border-white/5">
              <label className="text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wide mb-3 block flex items-center justify-between">
                <div className="flex items-center gap-2"><ImageIcon size={14} /> 媒体素材 (相册/视频)</div>
                <div className="text-[10px] font-normal text-gray-400 flex items-center gap-1">
                   <DownloadCloud size={10} />
                   已存入本地数据库
                </div>
              </label>
              
              {/* Existing Attachments */}
              {attachments.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  {attachments.map(att => (
                    <div key={att.id} className="group relative aspect-square bg-gray-100 dark:bg-slate-800 rounded-lg overflow-hidden border border-gray-200 dark:border-white/10">
                      {att.type === 'image' ? (
                        <img src={att.url} alt="att" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-black">
                           {/* Show a mini video element but not autoplay to save resources */}
                           <video src={att.url} className="w-full h-full object-cover opacity-60" />
                           <Video size={24} className="text-white absolute" />
                        </div>
                      )}
                      
                      {/* Badge for Base64/Local */}
                      {att.url.startsWith('data:') && (
                        <div className="absolute top-1 left-1 bg-green-500/80 text-white text-[8px] px-1 rounded backdrop-blur-md">
                          LOCAL
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveAttachment(att.id)}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity z-10"
                      >
                        <Trash2 size={12} />
                      </button>
                      <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] px-2 py-0.5 truncate">
                        {att.type}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add New Attachment */}
              <div className="flex flex-col gap-3">
                 {/* URL Input */}
                 <div className="flex gap-2 items-center">
                    <select
                      value={newMediaType}
                      onChange={(e) => setNewMediaType(e.target.value as any)}
                      className="px-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-white/10 rounded-lg text-sm text-gray-700 dark:text-gray-200 focus:outline-none"
                    >
                      <option value="image">网络图片</option>
                      <option value="video">网络视频</option>
                      <option value="document">文档链接</option>
                    </select>
                    <input 
                      type="text"
                      value={newMediaUrl}
                      onChange={(e) => setNewMediaUrl(e.target.value)}
                      placeholder="粘贴 URL..."
                      className="flex-1 px-3 py-2 bg-white/50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-gray-800 dark:text-gray-200"
                    />
                    <Button type="button" onClick={handleAddAttachment} variant="secondary" disabled={!newMediaUrl.trim()} className="px-3">
                      <Plus size={16} />
                    </Button>
                  </div>
                  
                  {/* Local Upload */}
                  <div className="flex items-center gap-2">
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      className="hidden" 
                      accept="image/*,video/*"
                      onChange={handleFileUpload}
                    />
                    <Button type="button" onClick={() => fileInputRef.current?.click()} className="w-full bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 shadow-none">
                      <Upload size={16} className="mr-2" />
                      上传本地文件 (保存到数据库)
                    </Button>
                  </div>
              </div>
            </div>

            {/* Content Body */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">正文详情 (保存到数据库)</label>
              <textarea
                value={fullContent}
                onChange={(e) => setFullContent(e.target.value)}
                rows={6}
                placeholder="完整的内容..."
                className="w-full px-4 py-2.5 bg-white/50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm text-gray-800 dark:text-gray-200"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">摘要备注 (可选)</label>
              <input
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full px-4 py-2.5 bg-white/50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm text-gray-800 dark:text-gray-200"
              />
            </div>

            {/* Category Selection */}
            <div className="bg-indigo-50/50 dark:bg-indigo-900/10 p-5 rounded-2xl border border-indigo-100 dark:border-white/5">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-1.5 bg-indigo-100 dark:bg-indigo-500/20 rounded-lg">
                  <FolderTree size={16} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">分类整理</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Main Category */}
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">一级分类</label>
                    <button 
                      type="button" 
                      onClick={() => { setIsCustomCategory(!isCustomCategory); setCategory(''); setSubCategory(''); }}
                      className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      {isCustomCategory ? '选择现有' : '新建分类'}
                    </button>
                  </div>
                  {isCustomCategory ? (
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="输入新分类名称"
                      className="w-full px-3 py-2 bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-gray-800 dark:text-gray-200"
                    />
                  ) : (
                    <select
                      value={category}
                      onChange={(e) => {
                        setCategory(e.target.value);
                        setSubCategory(''); 
                        setIsCustomSubCategory(false);
                      }}
                      className="w-full px-3 py-2 bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-gray-800 dark:text-gray-200"
                    >
                      <option value="">选择分类...</option>
                      {availableCategories.map(c => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Sub Category */}
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">二级分类</label>
                    <button 
                      type="button"
                      onClick={() => { setIsCustomSubCategory(!isCustomSubCategory); setSubCategory(''); }} 
                      className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline"
                      disabled={!category && !isCustomCategory}
                    >
                       {isCustomSubCategory ? '选择现有' : '新建子分类'}
                    </button>
                  </div>
                  {isCustomSubCategory || !activeCategoryNode ? (
                    <input
                      type="text"
                      value={subCategory}
                      onChange={(e) => setSubCategory(e.target.value)}
                      placeholder="输入子分类名称"
                      disabled={!category}
                      className="w-full px-3 py-2 bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:opacity-50 text-gray-800 dark:text-gray-200"
                    />
                  ) : (
                    <select
                      value={subCategory}
                      onChange={(e) => setSubCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-gray-800 dark:text-gray-200"
                    >
                      <option value="">选择子分类...</option>
                      {availableSubCategories.map(sub => (
                        <option key={sub} value={sub}>{sub}</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">原始链接 (可选)</label>
              <div className="relative">
                <LinkIcon size={14} className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full pl-9 pr-3 py-2.5 bg-white/50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm text-gray-800 dark:text-gray-200"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">标签</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {tags.map(tag => (
                  <span key={tag} className="inline-flex items-center px-2 py-1 bg-white dark:bg-white/10 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 rounded-md text-xs shadow-sm">
                    #{tag}
                    <button 
                      type="button" 
                      onClick={() => removeTag(tag)}
                      className="ml-1.5 hover:text-red-500 transition-colors"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  placeholder="添加标签 (回车)"
                  className="flex-1 px-4 py-2 bg-white/50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm text-gray-800 dark:text-gray-200"
                />
                <Button type="button" onClick={addTag} variant="secondary" className="px-3">添加</Button>
              </div>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white/50 dark:bg-slate-900/50 border-t border-white/20 dark:border-white/10 flex justify-end gap-3 sticky bottom-0 backdrop-blur-md">
          <Button variant="ghost" onClick={onClose}>取消</Button>
          <Button form="resourceForm" type="submit">
            <Save size={16} className="mr-2" />
            保存内容
          </Button>
        </div>
      </div>
    </div>
  );
};