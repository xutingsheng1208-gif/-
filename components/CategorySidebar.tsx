import React, { useState } from 'react';
import { ChevronRight, Folder, Hash, Settings, Sparkles } from 'lucide-react';
import { CategoryNode } from '../types';

interface CategorySidebarProps {
  categories: CategoryNode[];
  selectedCategory: string | null;
  selectedSubCategory: string | null;
  onSelectCategory: (category: string | null, subCategory: string | null) => void;
  onManageCategories: () => void;
  className?: string;
}

export const CategorySidebar: React.FC<CategorySidebarProps> = ({
  categories,
  selectedCategory,
  selectedSubCategory,
  onSelectCategory,
  onManageCategories,
  className = ''
}) => {
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  const toggleExpand = (categoryName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedCategories(prev => ({
      ...prev,
      [categoryName]: !prev[categoryName]
    }));
  };

  return (
    <div className={`flex flex-col h-full rounded-2xl border border-white/40 dark:border-white/5 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl shadow-xl overflow-hidden transition-colors duration-300 ${className}`}>
      
      {/* Header */}
      <div className="p-5 border-b border-white/20 dark:border-white/5 flex items-center justify-between bg-white/20 dark:bg-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-500/10 rounded-lg">
                <Folder size={16} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <h2 className="text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">资源分类</h2>
        </div>
        <button 
          onClick={onManageCategories}
          className="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-white/50 dark:hover:bg-white/10 p-1.5 rounded-lg transition-all"
          title="管理分类"
        >
          <Settings size={14} />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
        {/* All Items */}
        <div 
          onClick={() => onSelectCategory(null, null)}
          className={`flex items-center px-4 py-3 rounded-xl cursor-pointer text-sm font-medium transition-all duration-200 border ${
            !selectedCategory 
              ? 'bg-gradient-to-r from-slate-800 to-slate-900 text-white border-transparent shadow-lg shadow-slate-900/20' 
              : 'border-transparent text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-white/5 hover:border-white/30'
          }`}
        >
          <Sparkles size={16} className={`mr-3 ${!selectedCategory ? 'text-yellow-300' : 'text-gray-400'}`} />
          全部资源
        </div>

        <div className="my-2 border-t border-white/20 dark:border-white/5 mx-2" />

        {/* Dynamic Categories */}
        {categories.map((cat) => {
          const isExpanded = expandedCategories[cat.name] || selectedCategory === cat.name;
          const isActive = selectedCategory === cat.name && !selectedSubCategory;

          return (
            <div key={cat.name} className="space-y-1">
              {/* Main Category Item */}
              <div 
                onClick={() => {
                  onSelectCategory(cat.name, null);
                  if (!isExpanded) setExpandedCategories(prev => ({...prev, [cat.name]: true}));
                }}
                className={`group flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer text-sm font-medium transition-all border ${
                  isActive 
                    ? 'bg-white/80 dark:bg-white/10 text-indigo-700 dark:text-indigo-300 border-white/50 dark:border-white/10 shadow-sm' 
                    : 'border-transparent text-gray-600 dark:text-gray-400 hover:bg-white/40 dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center">
                  <span 
                    className={`mr-2 p-0.5 rounded-md hover:bg-gray-200/50 dark:hover:bg-gray-700/50 transition-all ${isExpanded ? 'rotate-90' : ''}`} 
                    onClick={(e) => toggleExpand(cat.name, e)}
                  >
                     <ChevronRight size={14} className="text-gray-400" />
                  </span>
                  {cat.name}
                </div>
                {isActive && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />}
              </div>

              {/* Sub Categories */}
              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="ml-4 space-y-1 border-l border-white/30 dark:border-white/10 pl-2 my-1">
                    {cat.subCategories.map(sub => {
                        const isSubActive = selectedCategory === cat.name && selectedSubCategory === sub;
                        return (
                        <div
                            key={sub}
                            onClick={() => onSelectCategory(cat.name, sub)}
                            className={`px-3 py-2 rounded-lg cursor-pointer text-xs transition-all flex items-center ${
                            isSubActive 
                                ? 'bg-indigo-50/80 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-medium translate-x-1' 
                                : 'text-gray-500 dark:text-gray-500 hover:text-gray-800 dark:hover:text-gray-300 hover:translate-x-1'
                            }`}
                        >
                            <Hash size={12} className={`mr-2 ${isSubActive ? 'opacity-100' : 'opacity-40'}`} />
                            {sub}
                        </div>
                        );
                    })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};