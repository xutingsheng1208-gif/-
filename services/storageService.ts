import { ResourceItem, CategoryNode } from "../types";

const DB_NAME = 'InspoVaultDB';
const STORE_NAME = 'resources';
const DB_VERSION = 1;
const CATEGORY_KEY = 'inspo_vault_categories_v1';

const DEFAULT_CATEGORIES: CategoryNode[] = [
  { name: '时尚', subCategories: ['OOTD', '配饰', '鞋履', '美妆'] },
  { name: '美食', subCategories: ['食谱', '探店', '零食', '饮品'] },
  { name: '科技', subCategories: ['AI', '数码', '编程', '桌面搭配'] },
  { name: '旅行', subCategories: ['酒店', '攻略', 'Vlog', '贴士'] },
  { name: '生活', subCategories: ['家居', 'Vlog', '励志', '好物'] },
  { name: '知识', subCategories: ['教程', '新闻', '书籍', '职场'] }
];

// Helper to open DB
const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
};

// --- Async Resource Operations (IndexedDB) ---

export const getResources = async (): Promise<ResourceItem[]> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();
      
      request.onsuccess = () => {
        // Sort by createdAt desc by default
        const results = request.result as ResourceItem[];
        resolve(results.sort((a, b) => b.createdAt - a.createdAt));
      };
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error("Failed to load resources from DB", e);
    return [];
  }
};

export const saveResource = async (resource: ResourceItem): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(resource);
    
    request.onsuccess = () => {
      // Also update categories if needed
      if (resource.category) {
        ensureCategory(resource.category, resource.subCategory);
      }
      resolve();
    };
    request.onerror = () => reject(request.error);
  });
};

export const deleteResource = async (id: string): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);
    
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

// --- Sync Category Operations (LocalStorage is fine for small metadata) ---

export const getCategories = (): CategoryNode[] => {
  try {
    const data = localStorage.getItem(CATEGORY_KEY);
    return data ? JSON.parse(data) : DEFAULT_CATEGORIES;
  } catch (e) {
    return DEFAULT_CATEGORIES;
  }
};

export const saveCategories = (categories: CategoryNode[]): void => {
  localStorage.setItem(CATEGORY_KEY, JSON.stringify(categories));
};

export const ensureCategory = (categoryName: string, subCategoryName?: string) => {
  const categories = getCategories();
  let category = categories.find(c => c.name === categoryName);

  let updated = false;

  if (!category) {
    category = { name: categoryName, subCategories: [] };
    categories.push(category);
    updated = true;
  }

  if (subCategoryName && !category.subCategories.includes(subCategoryName)) {
    category.subCategories.push(subCategoryName);
    updated = true;
  }

  if (updated) {
    localStorage.setItem(CATEGORY_KEY, JSON.stringify(categories));
  }
};