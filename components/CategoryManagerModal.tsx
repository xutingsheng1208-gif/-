import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Folder, CornerDownRight, Settings } from 'lucide-react';
import { CategoryNode } from '../types';
import { Button } from './Button';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryNode[];
  onSave: (categories: CategoryNode[]) => void;
}

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  isOpen,
  onClose,
  categories: initialCategories,
  onSave
}) => {
  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [newCatName, setNewCatName] = useState('');
  const [newSubCatName, setNewSubCatName] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setCategories(JSON.parse(JSON.stringify(initialCategories)));
    }
  }, [isOpen, initialCategories]);

  const handleAddCategory = () => {
    if (!newCatName.trim()) return;
    if (categories.some(c => c.name === newCatName.trim())) return;
    setCategories([...categories, { name: newCatName.trim(), subCategories: [] }]);
    setNewCatName('');
  };

  const handleDeleteCategory = (name: string) => {
    if (confirm(`确定要删除分类 "${name}" 吗？该操作不会删除分类下的资源。`)) {
      setCategories(categories.filter(c => c.name !== name));
    }
  };

  const handleAddSubCategory = (catName: string) => {
    const subName = newSubCatName[catName]?.trim();
    if (!subName) return;
    
    setCategories(categories.map(c => {
      if (c.name === catName) {
        if (c.subCategories.includes(subName)) return c;
        return { ...c, subCategories: [...c.subCategories, subName] };
      }
      return c;
    }));
    
    setNewSubCatName(prev => ({ ...prev, [catName]: '' }));
  };

  const handleDeleteSubCategory = (catName: string, subName: string) => {
    setCategories(categories.map(c => {
      if (c.name === catName) {
        return { ...c, subCategories: c.subCategories.filter(s => s !== subName) };
      }
      return c;
    }));
  };

  const handleSave = () => {
    onSave(categories);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/30 dark:bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl border border-white/50 dark:border-white/10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-2xl transition-all animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/20 dark:border-white/10 flex items-center justify-between sticky top-0 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md rounded-t-3xl z-10">
          <div className="flex items-center gap-2 text-gray-800 dark:text-white">
            <Settings className="text-indigo-600 dark:text-indigo-400" size={20} />
            <h2 className="text-xl font-bold">管理分类</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full text-gray-500 dark:text-gray-400 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Add New Category */}
          <div className="bg-indigo-50/50 dark:bg-indigo-900/20 p-5 rounded-2xl border border-indigo-100 dark:border-white/5 shadow-inner">
            <label className="block text-xs font-bold text-indigo-900 dark:text-indigo-300 uppercase mb-3 tracking-wide">新建主分类</label>
            <div className="flex gap-3">
              <input 
                value={newCatName}
                onChange={e => setNewCatName(e.target.value)}
                placeholder="输入分类名称..."
                className="flex-1 px-4 py-2.5 border border-white/60 dark:border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white/80 dark:bg-black/30 text-gray-800 dark:text-white"
                onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
              />
              <Button onClick={handleAddCategory} disabled={!newCatName.trim()} className="bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30">
                <Plus size={16} className="mr-2" /> 添加
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {categories.map(cat => (
              <div key={cat.name} className="border border-white/40 dark:border-white/10 rounded-2xl p-4 bg-white/40 dark:bg-white/5 shadow-sm backdrop-blur-md">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/20 dark:border-white/10">
                  <div className="flex items-center gap-2 font-bold text-gray-800 dark:text-gray-200">
                    <Folder size={18} className="text-indigo-500 dark:text-indigo-400" />
                    {cat.name}
                  </div>
                  <button 
                    onClick={() => handleDeleteCategory(cat.name)}
                    className="text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1.5 rounded-lg transition-colors"
                    title="删除分类"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="ml-6 space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {cat.subCategories.map(sub => (
                      <div key={sub} className="flex items-center justify-between bg-white/50 dark:bg-black/20 px-3 py-2 rounded-lg border border-white/20 dark:border-white/5 text-sm group hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors">
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                          <CornerDownRight size={14} className="text-gray-300 dark:text-gray-600" />
                          {sub}
                        </div>
                        <button 
                          onClick={() => handleDeleteSubCategory(cat.name, sub)}
                          className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                  
                  {/* Add Sub input */}
                  <div className="flex items-center gap-2 mt-3 pt-1">
                    <CornerDownRight size={14} className="text-gray-300 ml-1" />
                    <input 
                      value={newSubCatName[cat.name] || ''}
                      onChange={e => setNewSubCatName(prev => ({ ...prev, [cat.name]: e.target.value }))}
                      placeholder="添加子分类..."
                      className="flex-1 px-3 py-1.5 border border-white/30 dark:border-white/10 bg-white/30 dark:bg-black/20 rounded-lg text-xs focus:outline-none focus:border-indigo-500 transition-colors text-gray-800 dark:text-gray-200"
                      onKeyDown={e => e.key === 'Enter' && handleAddSubCategory(cat.name)}
                    />
                    <button 
                      onClick={() => handleAddSubCategory(cat.name)}
                      disabled={!newSubCatName[cat.name]?.trim()}
                      className="p-1.5 bg-white/50 dark:bg-white/10 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 transition-colors"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            
            {categories.length === 0 && (
              <div className="text-center py-8 text-gray-400 dark:text-gray-500 text-sm">
                暂无分类，请添加一个。
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-white/20 dark:border-white/10 bg-white/50 dark:bg-slate-900/50 rounded-b-3xl flex justify-end gap-3 sticky bottom-0 backdrop-blur-md">
          <Button variant="ghost" onClick={onClose}>取消</Button>
          <Button onClick={handleSave}>保存更改</Button>
        </div>
      </div>
    </div>
  );
};