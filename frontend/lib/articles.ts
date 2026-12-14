import { BACKEND_URL } from './config';
import { dataEngine } from './data-engine';

export interface ArticleItem {
  _id: string;
  title: string;
  slug: string;
  snippet: string;
  content: string;
  coverImage: string;
  category: string;
  tags: string[];
  author: string;
  authorAvatar?: string;
  views: number;
  featured: boolean;
  publishedAt: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ArticlesResponse {
  success: boolean;
  data: ArticleItem[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  message?: string;
}

export interface SingleArticleResponse {
  success: boolean;
  data?: ArticleItem;
  related?: ArticleItem[];
  message?: string;
}

export interface ArticleQuery {
  category?: string;
  search?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
}

/**
 * Fetch list of custom articles from MongoDB Atlas
 */
export async function getArticles(query: ArticleQuery = {}): Promise<ArticleItem[]> {
  try {
    const res = await dataEngine.getArticles(query.limit || 30);
    const list: any[] = Array.isArray(res?.articles) ? res.articles : Array.isArray(res?.items) ? res.items : Array.isArray(res) ? res : [];
    const mapped: ArticleItem[] = list.map((a: any, idx: number) => ({
      _id: String(a._id || a.slug || idx),
      title: a.title || 'Editorial Feature',
      slug: a.slug || String(a._id || idx),
      snippet: (a.summary || a.content || '').replace(/<[^>]+>/g, '').slice(0, 220),
      content: a.content || a.summary || '',
      coverImage: a.imageUrl || a.image || '/ani-logo.png',
      category: a.category || 'Features',
      tags: Array.isArray(a.tags) ? a.tags : ['Anime'],
      author: a.author || a.source || 'Anime Nation India',
      views: Number(a.views || 0),
      featured: Boolean(a.featured),
      publishedAt: a.publishedAt || a.createdAt || new Date().toISOString(),
    }));
    if (query.search) {
      const q = query.search.toLowerCase();
      return mapped.filter((m) => m.title.toLowerCase().includes(q) || m.snippet.toLowerCase().includes(q));
    }
    return mapped;
  } catch (error) {
    console.error('[getArticles] Failed to fetch articles:', error);
    return [];
  }
}

export async function getArticleBySlug(slug: string): Promise<{ article: ArticleItem | null; related: ArticleItem[] }> {
  try {
    const all = await getArticles({ limit: 50 });
    const target = slug.toLowerCase();
    const article = all.find((a) => a.slug.toLowerCase() === target) || null;
    const related = all.filter((a) => a.slug.toLowerCase() !== target).slice(0, 4);
    return { article, related };
  } catch (error) {
    console.error(`[getArticleBySlug] Failed to fetch slug "${slug}":`, error);
    return { article: null, related: [] };
  }
}

/**
 * Create a new custom article in MongoDB Atlas (Admin Passcode required)
 */
export async function createArticle(
  articleData: Partial<ArticleItem> & { adminPasscode: string }
): Promise<{ success: boolean; data?: ArticleItem; message?: string }> {
  try {
    const { adminPasscode, ...payload } = articleData;
    const res = await fetch(`${BACKEND_URL}/api/articles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-passcode': adminPasscode,
      },
      body: JSON.stringify(payload),
    });

    const result = await res.json();
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || 'Network error while creating article' };
  }
}

/**
 * Delete an article by ID (Admin Passcode required)
 */
export async function deleteArticle(
  id: string,
  adminPasscode: string
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/articles/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {
        'x-admin-passcode': adminPasscode,
      },
    });

    const result = await res.json();
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || 'Network error while deleting article' };
  }
}
