import { getNews } from '@/lib/getNews';
import { getArticles } from '@/lib/articles';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.animenationindia.online';

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const [news, articles] = await Promise.all([
    getNews().catch(() => []),
    getArticles().catch(() => []),
  ]);

  const entries = [
    ...news.map((n: any) => ({
      loc: `${SITE_URL}/news/${n.slug || encodeURIComponent(n.id || '')}`,
      title: n.title,
      date: n.publishedAt ? new Date(n.publishedAt).toISOString() : new Date().toISOString(),
    })),
    ...articles.map((a: any) => ({
      loc: `${SITE_URL}/articles/${a.slug || ''}`,
      title: a.title,
      date: a.publishedAt ? new Date(a.publishedAt).toISOString() : new Date().toISOString(),
    })),
  ].slice(0, 50);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
  ${entries
    .map(
      (e) => `<url>
    <loc>${escapeXml(e.loc)}</loc>
    <news:news>
      <news:publication>
        <news:name>Anime Nation India</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${e.date}</news:publication_date>
      <news:title>${escapeXml(e.title)}</news:title>
    </news:news>
  </url>`
    )
    .join('\n  ')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
    },
  });
}
