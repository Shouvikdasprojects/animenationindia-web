import { BACKEND_URL } from '@/lib/config';
import { getNews } from '@/lib/getNews';
import { dataEngine } from '@/lib/data-engine';

export const revalidate = 600;

function safeCdata(val: string): string {
  return String(val || '').replace(/]]>/g, ']]]]><![CDATA[>');
}

function safeUtcDate(raw?: string): string {
  const d = raw ? new Date(raw) : new Date();
  return Number.isNaN(d.getTime()) ? new Date().toUTCString() : d.toUTCString();
}

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.animenationindia.online';

  try {
    const res = await fetch(`${BACKEND_URL}/api/news/feed.xml`, {
      headers: { Accept: 'application/xml' },
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(3000),
    });
    if (res.ok) {
      const xml = await res.text();
      if (xml.includes('<item>')) {
        return new Response(xml, {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=600, s-maxage=3600, stale-while-revalidate=86400',
          },
        });
      }
    }
  } catch {
    // Fall through to local RSS generation
  }

  const [newsItems, articlesRes] = await Promise.all([
    getNews().catch(() => []),
    dataEngine.getArticles(20).catch(() => null),
  ]);

  const rawArticles = Array.isArray(articlesRes?.articles)
    ? articlesRes.articles
    : Array.isArray(articlesRes)
      ? articlesRes
      : [];

  const combined = [
    ...newsItems.slice(0, 25).map((n) => ({
      title: n.title,
      slug: n.id,
      date: n.date,
      summary: n.snippet || '',
      path: `/news/${encodeURIComponent(n.id)}`,
    })),
    ...rawArticles.slice(0, 15).map((a: any) => ({
      title: a.title || 'Article',
      slug: a.slug || a._id,
      date: a.publishedAt || a.createdAt,
      summary: (a.summary || a.content || '').replace(/<[^>]+>/g, '').slice(0, 220),
      path: `/articles/${encodeURIComponent(a.slug || a._id)}`,
    })),
  ];

  const itemsXml = combined
    .map(
      (item) => `    <item>
      <title><![CDATA[${safeCdata(item.title)}]]></title>
      <link>${siteUrl}${item.path}</link>
      <guid>${siteUrl}${item.path}</guid>
      <pubDate>${safeUtcDate(item.date)}</pubDate>
      <description><![CDATA[${safeCdata(item.summary)}]]></description>
    </item>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Anime Nation India News &amp; Articles</title>
    <link>${siteUrl}/news</link>
    <description>Latest Anime News, Articles, Trailers &amp; Updates</description>
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=600, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
