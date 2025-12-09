import React from 'react';
import { ExternalLink, Edit2, Trash2, Calendar, Folder, PlayCircle, Image as ImageIcon } from 'lucide-react';
import { ResourceItem } from '../types';

interface ResourceCardProps {
  item: ResourceItem;
  onEdit: (item: ResourceItem) => void;
  onDelete: (id: string) => void;
  onView: (item: ResourceItem) => void;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({ item, onEdit, onDelete, onView }) => {
  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const coverImage = item.attachments?.find(a => a.type === 'image' || a.type === 'video')?.url;
  const isVideo = item.attachments?.some(a => a.type === 'video');
  const hasMultiple = item.attachments?.length > 1;

  return (
    <div 
      onClick={() => onView(item)}
      className="group relative flex flex-col h-full rounded-2xl border border-white/40 dark:border-white/10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-md shadow-lg shadow-indigo-100/20 dark:shadow-none hover:shadow-xl hover:shadow-indigo-200/30 dark:hover:shadow-indigo-900/20 hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer"
    >
      
      {/* Decorative Gradient Blob on Hover */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 rounded-full bg-indigo-500/10 blur-2xl group-hover:bg-indigo-500/20 transition-all duration-500 pointer-events-none" />

      {/* Cover Image / Video Preview */}
      {coverImage && (
        <div className="relative w-full h-40 bg-gray-100 dark:bg-black/20 overflow-hidden shrink-0">
          {item.attachments.find(a => a.url === coverImage)?.type === 'video' ? (
             <video src={coverImage} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
          ) : (
             <img src={coverImage} alt="cover" className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity transform group-hover:scale-105 duration-500" />
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          
          {isVideo && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-white/30 backdrop-blur-md p-2 rounded-full">
                <PlayCircle className="text-white" size={32} />
              </div>
            </div>
          )}

          {hasMultiple && !isVideo && (
             <div className="absolute bottom-2 right-2 bg-black/50 backdrop-blur-md text-white text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
               <ImageIcon size={10} />
               <span>{item.attachments.length}</span>
             </div>
          )}
        </div>
      )}

      {/* Card Header */}
      <div className="p-5 relative z-10 flex flex-col flex-grow">
        <div className="flex items-center justify-end mb-2 h-6 absolute top-4 right-4 z-20">
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white/80 dark:bg-black/50 backdrop-blur-sm p-1 rounded-lg shadow-sm">
              <button 
                onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                className="p-1.5 rounded-md text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-white/10 dark:text-gray-300 dark:hover:text-indigo-400 transition-colors"
                title="编辑"
              >
                <Edit2 size={14} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                className="p-1.5 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-white/10 dark:text-gray-300 dark:hover:text-red-400 transition-colors"
                title="删除"
              >
                <Trash2 size={14} />
              </button>
            </div>
        </div>
        
        <h3 className="font-bold text-gray-800 dark:text-gray-100 text-lg leading-snug line-clamp-2 mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {item.title}
        </h3>

        {/* Category Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mb-4 bg-white/30 dark:bg-black/20 w-fit px-2 py-1 rounded-md border border-white/20 dark:border-white/5">
          <Folder size={12} className="text-indigo-500" />
          <span>{item.category || '未分类'}</span>
          {item.subCategory && (
            <>
              <span className="text-gray-300">/</span>
              <span className="font-medium text-indigo-600 dark:text-indigo-400">{item.subCategory}</span>
            </>
          )}
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3 mb-4 leading-relaxed">
          {item.summary || "暂无摘要"}
        </p>
        
        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mt-auto">
          {item.tags.slice(0, 3).map(tag => (
            <span key={tag} className="px-2 py-0.5 bg-white/50 dark:bg-white/5 text-gray-500 dark:text-gray-400 rounded text-[10px] border border-white/40 dark:border-white/10 backdrop-blur-sm">
              #{tag}
            </span>
          ))}
          {item.tags.length > 3 && (
            <span className="px-2 py-0.5 bg-white/30 text-gray-400 rounded text-[10px] border border-white/20">+{item.tags.length - 3}</span>
          )}
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="px-5 py-3 border-t border-white/40 dark:border-white/5 bg-white/30 dark:bg-black/20 backdrop-blur-sm flex items-center justify-between">
        <span className="text-[10px] text-gray-400 dark:text-gray-500 flex items-center gap-1.5 font-medium">
           <Calendar size={12} />
           {formatDate(item.createdAt)}
        </span>

        {item.url && (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            查看详情
            <ExternalLink size={12} />
          </div>
        )}
      </div>
    </div>
  );
};