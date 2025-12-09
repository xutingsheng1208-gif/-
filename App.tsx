import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Layers, LayoutGrid, Menu, Moon, Sun } from 'lucide-react';
import { ResourceItem, CategoryNode } from './types';
import { getResources, saveResource, deleteResource, getCategories, saveCategories } from './services/storageService';
import { ResourceCard } from './components/ResourceCard';
import { ResourceModal } from './components/ResourceModal';
import { ResourceViewerModal } from './components/ResourceViewerModal';
import { CategorySidebar } from './components/CategorySidebar';
import { CategoryManagerModal } from './components/CategoryManagerModal';
import { Button } from './components/Button';

const App: React.FC = () => {
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [categories, setCategories] = useState<CategoryNode[]>([]);
  
  // Theme State
  const [isDark, setIsDark] = useState(false);

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState<string | null>(null);
  
  // UI States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile sidebar toggle
  const [editingItem, setEditingItem] = useState<ResourceItem | null>(null);
  const [viewingItem, setViewingItem] = useState<ResourceItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load initial data
  const loadData = async () => {
    try {
      setIsLoading(true);
      const data = await getResources();
      setResources(data);
      setCategories(getCategories());
    } catch (err) {
      console.error("Failed to load data", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Check system preference
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDark(true);
    }
  }, []);

  const filteredResources = useMemo(() => {
    return resources.filter(item => {
      // 1. Search Text
      const matchesSearch = 
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));
      
      // 2. Category Filter
      let matchesCategory = true;
      if (selectedCategory) {
        matchesCategory = item.category === selectedCategory;
        if (matchesCategory && selectedSubCategory) {
          matchesCategory = item.subCategory === selectedSubCategory;
        }
      }

      return matchesSearch && matchesCategory;
    });
  }, [resources, searchTerm, selectedCategory, selectedSubCategory]);

  const handleSave = async (item: ResourceItem) => {
    await saveResource(item);
    await loadData(); // Reload all to refresh UI
    setEditingItem(null);
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定要删除这条资源吗?')) {
      await deleteResource(id);
      await loadData();
    }
  };

  const handleUpdateCategories = (newCategories: CategoryNode[]) => {
    saveCategories(newCategories);
    setCategories(newCategories); // Optimistic update
  };

  const openAddModal = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: ResourceItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };
  
  const openViewModal = (item: ResourceItem) => {
    setViewingItem(item);
  };

  const handleCategorySelect = (cat: string | null, sub: string | null) => {
    setSelectedCategory(cat);
    setSelectedSubCategory(sub);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false); // Close sidebar on mobile after selection
    }
  };

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  return (
    <div className={`${isDark ? 'dark' : ''} h-screen flex flex-col font-sans overflow-hidden transition-colors duration-500`}>
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-indigo-100 via-purple-100 to-pink-100 dark:from-slate-900 dark:via-purple-950 dark:to-slate-950 transition-colors duration-500">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-300/30 dark:bg-purple-600/20 rounded-full blur-[100px] animate-blob"></div>
        <div className="absolute top-[20%] right-[-10%] w-[30%] h-[30%] bg-indigo-300/30 dark:bg-indigo-600/20 rounded-full blur-[100px] animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-10%] left-[20%] w-[30%] h-[30%] bg-pink-300/30 dark:bg-pink-600/20 rounded-full blur-[100px] animate-blob animation-delay-4000"></div>
      </div>

      {/* Top Navigation Bar - Glass Effect */}
      <header className="z-30 flex-none h-20 px-4 md:px-8 flex items-center justify-between">
        <div className="w-full max-w-[1600px] mx-auto flex items-center justify-between bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/40 dark:border-white/10 rounded-2xl px-6 py-3 shadow-lg shadow-indigo-500/5">
            <div className="flex items-center gap-4">
              <button 
                className="md:hidden p-2 -ml-2 text-gray-600 dark:text-gray-300 hover:bg-white/20 rounded-lg transition-colors"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              >
                <Menu size={20} />
              </button>
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-500/30">
                  <Layers size={20} />
                </div>
                <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white hidden sm:block">
                  Inspo<span className="text-indigo-600 dark:text-indigo-400">Vault</span>
                </h1>
              </div>
            </div>
            
            <div className="flex items-center flex-1 max-w-xl mx-4 lg:mx-8">
              <div className="relative w-full group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                <input 
                  type="text" 
                  placeholder="搜索标题、标签或内容..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/50 dark:bg-black/20 border border-white/40 dark:border-white/10 rounded-xl text-sm focus:bg-white dark:focus:bg-black/40 focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent transition-all outline-none text-gray-800 dark:text-gray-200 placeholder-gray-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
               <button 
                  onClick={toggleTheme}
                  className="p-2.5 rounded-xl bg-white/50 dark:bg-white/5 hover:bg-white/80 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300 transition-all border border-white/40 dark:border-white/10"
               >
                 {isDark ? <Sun size={20} /> : <Moon size={20} />}
               </button>
               <Button onClick={openAddModal} className="hidden sm:inline-flex shadow-lg shadow-indigo-500/30 hover:scale-105 active:scale-95 transition-transform">
                  <Plus size={18} className="mr-2" />
                  添加
               </Button>
            </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden relative z-10 px-4 md:px-8 pb-8 pt-4 max-w-[1600px] mx-auto w-full gap-6">
        
        {/* Sidebar (Desktop: Visible, Mobile: Overlay) */}
        <div className={`
          fixed inset-y-0 left-0 z-20 w-72 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 pt-24 md:pt-0 pl-4 md:pl-0
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <CategorySidebar 
            categories={categories}
            selectedCategory={selectedCategory}
            selectedSubCategory={selectedSubCategory}
            onSelectCategory={handleCategorySelect}
            onManageCategories={() => setIsCategoryManagerOpen(true)}
            className="h-full"
          />
        </div>
        
        {/* Mobile Backdrop */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-10 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto rounded-3xl no-scrollbar pb-20 md:pb-0">
          <div className="h-full flex flex-col">
            
            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sticky top-0 z-10 py-2 backdrop-blur-sm">
               <div className="flex items-center gap-3">
                 <div className="bg-white/30 dark:bg-white/5 backdrop-blur-md px-4 py-2 rounded-xl border border-white/30 dark:border-white/10 shadow-sm">
                    <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                      {selectedCategory ? (selectedSubCategory ? `${selectedCategory} / ${selectedSubCategory}` : selectedCategory) : '全部资源'}
                      <span className="bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 text-xs px-2 py-0.5 rounded-full min-w-[20px] text-center">
                        {isLoading ? '...' : filteredResources.length}
                      </span>
                    </h2>
                 </div>
               </div>
            </div>

            {/* Grid */}
            {isLoading ? (
               <div className="flex-1 flex items-center justify-center">
                 <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
               </div>
            ) : filteredResources.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-6">
                {filteredResources.map(item => (
                  <ResourceCard 
                    key={item.id} 
                    item={item} 
                    onEdit={openEditModal} 
                    onDelete={handleDelete}
                    onView={openViewModal}
                  />
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-500 dark:text-gray-400">
                <div className="bg-white/40 dark:bg-white/5 p-8 rounded-full shadow-xl mb-6 backdrop-blur-md border border-white/50 dark:border-white/10">
                  <LayoutGrid size={64} className="text-indigo-300 dark:text-indigo-500/50" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">暂无内容</h3>
                <p className="max-w-xs mx-auto mb-8 text-sm opacity-80">
                  {searchTerm 
                    ? '找不到符合条件的资源' 
                    : '该分类下还没有资源。'}
                </p>
                <Button onClick={openAddModal} variant="primary" className="shadow-xl shadow-indigo-500/20">
                  <Plus size={16} className="mr-2" />
                  添加新资源
                </Button>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Floating Action Button for Mobile */}
      <button 
        onClick={openAddModal}
        className="fixed bottom-6 right-6 md:hidden bg-slate-900 dark:bg-indigo-600 text-white p-4 rounded-full shadow-2xl shadow-slate-900/40 active:scale-95 transition-transform z-40 border-2 border-white/20"
      >
        <Plus size={24} />
      </button>

      {/* Modals */}
      <ResourceModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSave}
        initialData={editingItem}
      />
      
      <ResourceViewerModal 
        isOpen={!!viewingItem}
        onClose={() => setViewingItem(null)}
        item={viewingItem}
      />

      <CategoryManagerModal
        isOpen={isCategoryManagerOpen}
        onClose={() => setIsCategoryManagerOpen(false)}
        categories={categories}
        onSave={handleUpdateCategories}
      />

    </div>
  );
};

export default App;