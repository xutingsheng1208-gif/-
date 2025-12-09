export interface Attachment {
  id: string;
  type: 'image' | 'video' | 'audio' | 'document' | 'other';
  url: string;
  name?: string; // Optional name/label
}

export interface Author {
  name: string;
  avatar?: string; // Optional URL to avatar image
}

export interface ResourceItem {
  id: string;
  originalContent: string; // The raw text/link pasted by user
  title: string;
  summary: string; // Short summary
  content: string; // Full formatted content
  tags: string[];
  url?: string;
  attachments: Attachment[];
  author?: Author; // New: Creator info
  category?: string;
  subCategory?: string;
  createdAt: number;
  lastModified: number;
}

export interface ExtractionResult {
  title: string;
  summary: string;
  content: string;
  tags: string[];
  url?: string;
  authorName?: string;
  suggestedCategory?: string;
  suggestedSubCategory?: string;
  mediaUrls?: string[];
}

export interface CategoryNode {
  name: string;
  subCategories: string[];
}