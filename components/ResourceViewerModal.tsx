import React, { useState } from 'react';
import { X, ExternalLink, Calendar, Heart, Star, MessageCircle, Share2, ChevronLeft, ChevronRight, User } from 'lucide-react';
import { ResourceItem, Attachment } from '../types';

interface ResourceViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: ResourceItem | null;
}

export const ResourceViewerModal: React.FC<ResourceViewerModalProps> = ({
  isOpen,
  onClose,
  item
}) => {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);

  if (!isOpen || !item) return null;

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const hasMedia = item.attachments && item.attachments.length > 0;
  
  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveMediaIndex(prev => (prev > 0 ? prev - 1 : item.attachments.length - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveMediaIndex(prev => (prev < item.attachments.length - 1 ? prev + 1 : 0));
  };

  // Safe split of content to paragraphs for better rendering
  const contentParagraphs = (item.content || item.originalContent || '').split('\n');

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-0 md:p-6 overflow-hidden">
      {/* Dark Backdrop */}
      <div className="absolute inset-0 bg-black/90 backdrop-blur-sm transition-opacity" onClick={onClose} />

      {/* Main Container - Mimics XHS/Douyin Web Layout */}
      <div className="relative w-full h-full md:h-[90vh] md:max-w-6xl bg-white dark:bg-slate-900 md:rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button (Mobile Floating, Desktop Top-Right) */}
        <button 
          onClick={onClose} 
          className="absolute top-4 left-4 md:left-auto md:right-4 z-50 p-2 bg-black/40 hover:bg-black/60 text-white rounded-full transition-colors backdrop-blur-md"
        >
          <X size={20} />
        </button>

        {/* LEFT COLUMN: Media Gallery */}
        <div className={`w-full md:w-[60%] bg-black relative flex flex-col justify-center items-center group ${!hasMedia ? 'hidden md:flex' : ''}`}>
          {hasMedia ? (
            <>
              {/* Media Display */}
              <div className="w-full h-full flex items-center justify-center relative bg-zinc-900">
                {item.attachments[activeMediaIndex].type === 'video' ? (
                  <video 
                    src={item.attachments[activeMediaIndex].url} 
                    controls 
                    className="w-full h-full object-contain" 
                    autoPlay={false}
                  />
                ) : (
                  <img 
                    src={item.attachments[activeMediaIndex].url} 
                    alt="Content" 
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              {/* Navigation Arrows */}
              {item.attachments.length > 1 && (
                <>
                  <button 
                    onClick={handlePrev}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 hover:bg-white/30 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button 
                    onClick={handleNext}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 hover:bg-white/30 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronRight size={24} />
                  </button>
                  
                  {/* Dots Indicator */}
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                    {item.attachments.map((_, idx) => (
                      <div 
                        key={idx}
                        className={`w-2 h-2 rounded-full transition-all ${idx === activeMediaIndex ? 'bg-white w-4' : 'bg-white/40'}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="text-white/30 flex flex-col items-center">
              <span className="text-6xl font-serif italic opacity-20">No Media</span>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Content & Interactions */}
        <div className="w-full md:w-[40%] flex flex-col h-full bg-white dark:bg-slate-900 relative">
          
          {/* 1. Author Header */}
          <div className="flex-none p-4 border-b border-gray-100 dark:border-white/5 flex items-center justify-between bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl z-10 sticky top-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-400 to-purple-500 p-[2px]">
                <div className="w-full h-full rounded-full bg-white dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                   {item.author?.avatar ? (
                     <img src={item.author.avatar} alt="Avatar" className="w-full h-full object-cover" />
                   ) : (
                     <User size={20} className="text-gray-400" />
                   )}
                </div>
              </div>
              <span className="font-semibold text-gray-800 dark:text-gray-100 text-sm">
                {item.author?.name || "未知作者"}
              </span>
            </div>
            {/* Fake Follow Button */}
            <button className="px-4 py-1.5 rounded-full border border-indigo-500 text-indigo-600 dark:text-indigo-400 text-xs font-bold hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors">
              关注
            </button>
          </div>

          {/* 2. Scrollable Body Content */}
          <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
            {/* Title */}
            <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4 leading-relaxed">
              {item.title}
            </h1>

            {/* Main Content Text */}
            <div className="text-gray-800 dark:text-gray-200 text-[15px] leading-7 whitespace-pre-wrap mb-6 font-normal">
               {contentParagraphs.map((para, i) => (
                 <p key={i} className={`mb-2 ${para.trim() === '' ? 'h-2' : ''}`}>
                   {para}
                 </p>
               ))}
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-6">
              {item.tags.map(tag => (
                <span key={tag} className="text-indigo-600 dark:text-indigo-400 text-sm cursor-pointer hover:underline">
                  #{tag}
                </span>
              ))}
            </div>

            {/* Date */}
            <div className="text-xs text-gray-400 mb-8 pb-8 border-b border-gray-100 dark:border-white/5">
              发布于 {formatDate(item.createdAt)}
            </div>

            {/* Mock Comments Section */}
            <div className="space-y-4">
               <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">
                 笔记备注 / 个人想法
               </div>
               <div className="p-3 bg-gray-50 dark:bg-white/5 rounded-xl text-sm text-gray-600 dark:text-gray-300 italic border border-gray-100 dark:border-white/5">
                 {item.summary || "暂无备注"}
               </div>
            </div>
          </div>

          {/* 3. Footer Interactions */}
          <div className="flex-none p-4 border-t border-gray-100 dark:border-white/5 bg-white dark:bg-slate-900 flex items-center justify-between shadow-[0_-5px_20px_rgba(0,0,0,0.02)]">
            
            <div className="flex items-center gap-6">
               <button className="flex flex-col items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-500 transition-colors group">
                 <Heart size={22} className="group-hover:fill-red-500" />
                 <span className="text-[10px] font-medium">点赞</span>
               </button>
               <button className="flex flex-col items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-yellow-500 dark:hover:text-yellow-500 transition-colors group">
                 <Star size={22} className="group-hover:fill-yellow-500" />
                 <span className="text-[10px] font-medium">收藏</span>
               </button>
               <button className="flex flex-col items-center gap-1 text-gray-500 dark:text-gray-400 hover:text-indigo-500 transition-colors">
                 <MessageCircle size={22} />
                 <span className="text-[10px] font-medium">评论</span>
               </button>
            </div>

            {item.url && (
                <a 
                  href={item.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-xs font-bold transition-transform active:scale-95 shadow-lg shadow-indigo-500/30"
                >
                  去原网页
                  <ExternalLink size={14} />
                </a>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};