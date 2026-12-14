import { dataEngine } from './data-engine';

export interface NewsItem {
  id: string;
  title: string;
  link: string;
  date: string;
  dateFormatted: string;
  snippet: string;
  fullContent: string;
  image: string;
  source: string;
  categories: string[];
  author: string;
}

const FALLBACK_IMAGE = '/ani-logo.png';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
}

function formatDate(iso?: string): string {
  if (!iso) return 'Recent';
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}

function decodeHtmlEntities(str: string): string {
  return (str || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&hellip;/gi, '…')
    .replace(/&amp;/gi, '&')
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&rdquo;/gi, '”')
    .replace(/&ldquo;/gi, '“')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasRealImage(raw: any): boolean {
  const img = raw?.imageUrl || raw?.coverImage || raw?.image || '';
  return typeof img === 'string' && /^https?:\/\//i.test(img.trim());
}

function mapNexusNewsItem(raw: any): NewsItem {
  const title = decodeHtmlEntities(raw.title || 'Anime News Update');
  const date = raw.publishedAt || raw.createdAt || new Date().toISOString();
  const snippet = decodeHtmlEntities(raw.summary || raw.content || '').slice(0, 220);
  return {
    id: raw.slug || raw._id || slugify(title),
    title,
    link: raw.sourceUrl || raw.url || '',
    date,
    dateFormatted: formatDate(date),
    snippet,
    fullContent: raw.content || raw.summary || snippet,
    image: (raw.imageUrl || raw.coverImage || raw.image || '').trim() || FALLBACK_IMAGE,
    source: raw.source || 'AniNexus News',
    categories: Array.isArray(raw.tags) && raw.tags.length > 0
      ? raw.tags
      : [raw.category === 'article' ? 'Features' : 'Anime News'],
    author: raw.author || raw.source || 'Anime Nation India',
  };
}

export async function getNews(): Promise<NewsItem[]> {
  const newsRes = await dataEngine.getNews(60);
  const rawNews = Array.isArray(newsRes?.news) ? newsRes.news : Array.isArray(newsRes) ? newsRes : [];

  // News = strictly items from /api/v1/news that carry a real visual image
  const combined: NewsItem[] = rawNews.filter(hasRealImage).map(mapNexusNewsItem);
  const seen = new Set<string>();
  const unique = combined.filter((item) => {
    const key = item.title.toLowerCase().slice(0, 60);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  unique.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return unique;
}

export function getNewsById(items: NewsItem[], id: string): NewsItem | undefined {
  return items.find((item) => item.id === id);
}

export function getNewsByCategory(items: NewsItem[], category: string): NewsItem[] {
  return items.filter((item) =>
    item.categories.some((c) => c.toLowerCase() === category.toLowerCase())
  );
}
