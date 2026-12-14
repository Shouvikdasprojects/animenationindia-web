import { MetadataRoute } from 'next';
import { getNews } from '@/lib/getNews';
import { getArticles } from '@/lib/articles';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.animenationindia.online';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // All public website pages (excluding private/auth pages)
  const staticRoutes = [
    '',
    '/home',
    '/browse/all',
    '/browse/manga',
    '/browse/calendar',
    '/browse/genres',
    '/browse/news',
    '/search',
    '/schedule',
    '/genres',
    '/genre',
    '/types',
    '/trailers',
    '/news',
    '/news/articles',
    '/news/announcements',
    '/news/features',
    '/news/latest',
    '/news/spotlight',
    '/news/trending',
    '/announcements',
    '/new',
    '/new/last-24-hours',
    '/new/past-week',
    '/new/past-month',
    '/newest',
    '/ongoing',
    '/popular',
    '/upcoming',
    '/trending',
    '/dubbed',
    '/simulcast',
    '/characters',
    '/staff',
    '/studios',
    '/awards',
    '/manga',
    '/manhwa',
    '/manhua',
    '/novels',
    '/manga/genres',
    '/manhwa/genres',
    '/manhua/genres',
    '/novels/genres',
    '/forums',
    '/forums/general',
    '/forums/manga-novels',
    '/forums/recommendations',
    '/forums/trending',
    '/reviews',
    '/privacy',
    '/terms',
    '/cookies',
    '/disclaimer',
    '/contact',
    '/faq'
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' || route === '/home' ? 1.0 : 0.8,
  }));

  // Dynamically fetch top 50 anime links for SEO from AniNexus Intelligence Engine
  let dynamicAnimeRoutes: MetadataRoute.Sitemap = [];
  try {
    const { dataEngine } = await import('@/lib/data-engine');
    const animeRes = await dataEngine.getTopAnime('popular', 50, 1);
    const animeList = Array.isArray(animeRes?.franchises) ? animeRes.franchises : [];
    dynamicAnimeRoutes = animeList.map((anime: any) => ({
      url: `${SITE_URL}/series/anime/${anime.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    }));
  } catch (error) {
    console.error("Error fetching anime for sitemap:", error);
  }

  // Dynamically fetch top 50 manga links for SEO from AniNexus Reading Engine
  let dynamicMangaRoutes: MetadataRoute.Sitemap = [];
  try {
    const { dataEngine } = await import('@/lib/data-engine');
    const mangaRes = await dataEngine.getTopManga('popular', 50);
    const mangaList = Array.isArray(mangaRes?.manga) ? mangaRes.manga : [];
    dynamicMangaRoutes = mangaList.map((manga: any) => {
      const country = (manga.countryOfOrigin || '').toUpperCase();
      const fmt = (manga.format || '').toUpperCase();
      const segment =
        country === 'KR' || fmt === 'MANHWA'
          ? 'manhwa'
          : country === 'CN' || fmt === 'MANHUA'
            ? 'manhua'
            : fmt === 'NOVEL' || fmt === 'LIGHT NOVEL'
              ? 'novels'
              : 'manga';
      return {
        url: `${SITE_URL}/${segment}/${manga.slug || manga.id}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.9,
      };
    });
  } catch (error) {
    console.error("Error fetching manga for sitemap:", error);
  }

  // Dynamically fetch custom MongoDB articles for Google News & Discover (Priority 0.9)
  let dynamicCustomArticleRoutes: MetadataRoute.Sitemap = [];
  try {
    const customList = await getArticles({ limit: 100 });
    if (customList && customList.length > 0) {
      dynamicCustomArticleRoutes = customList.map((article) => ({
        url: `${SITE_URL}/news/${article.slug}`,
        lastModified: new Date(article.publishedAt),
        changeFrequency: 'daily' as const,
        priority: 0.9,
      }));
    }
  } catch (error) {
    console.error("Error fetching custom articles for sitemap:", error);
  }

  // Dynamically fetch latest RSS news article links for SEO
  let dynamicNewsRoutes: MetadataRoute.Sitemap = [];
  try {
    const newsList = await getNews();
    if (newsList && newsList.length > 0) {
      dynamicNewsRoutes = newsList.slice(0, 50).map((article) => ({
        url: `${SITE_URL}/news/${article.id}`,
        lastModified: new Date(article.date),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }));
    }
  } catch (error) {
    console.error("Error fetching news for sitemap:", error);
  }

  return [
    ...staticRoutes,
    ...dynamicCustomArticleRoutes,
    ...dynamicAnimeRoutes,
    ...dynamicMangaRoutes,
    ...dynamicNewsRoutes,
  ];
}
