// lib/mangadex-api.ts
// Powered exclusively by AniNexus Reading Engine (zero direct external API calls)

import { dataEngine } from './data-engine';

export interface MangaChapter {
  id: string;
  chapter: string;
  title: string;
  publishAt: string | null;
  readableUrl: string;
  scanlationGroup?: string;
}

export async function searchMangaDexId(title: string): Promise<string | null> {
  if (!title || !title.trim()) return null;
  const res = await dataEngine.getMangaList({ q: title.trim(), limit: 1 });
  const first = res?.manga?.[0] || res?.results?.[0] || (Array.isArray(res) ? res[0] : null);
  return first?.slug || null;
}

export async function getMangaDexChapters(titleOrSlug: string, limit = 60): Promise<MangaChapter[]> {
  if (!titleOrSlug || !titleOrSlug.trim()) return [];
  let res = await dataEngine.getMangaChapters(titleOrSlug.trim(), limit, 'en');
  let list = Array.isArray(res?.chapters) ? res.chapters : Array.isArray(res) ? res : [];
  if (list.length === 0 && /\s/.test(titleOrSlug)) {
    const resolvedSlug = await searchMangaDexId(titleOrSlug);
    if (resolvedSlug) {
      res = await dataEngine.getMangaChapters(resolvedSlug, limit, 'en');
      list = Array.isArray(res?.chapters) ? res.chapters : Array.isArray(res) ? res : [];
    }
  }
  return list.map((ch: any, idx: number) => ({
    id: String(ch.id || ch.chapterId || idx),
    chapter: String(ch.chapter || ch.chapterNumber || idx + 1),
    title: ch.title || `Chapter ${ch.chapter || idx + 1}`,
    publishAt: ch.publishedAt || ch.publishAt || null,
    readableUrl: ch.url || ch.readableUrl || res?.officialReadingUrl || '',
    scanlationGroup: ch.group || ch.scanlationGroup || 'Official / Licensed',
  }));
}
