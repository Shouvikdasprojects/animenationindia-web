const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.animenationindia.online';

export function buildWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Anime Nation India',
    alternateName: ['AniNation India', 'AnimeNationIndia'],
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildAnimeJsonLd(anime: {
  title: string;
  slug: string;
  description?: string;
  image?: string;
  score?: number;
  votes?: number;
  episodes?: number;
  year?: number;
  genres?: string[];
  format?: string;
}) {
  const isMovie = (anime.format || '').toUpperCase() === 'MOVIE';
  return {
    '@context': 'https://schema.org',
    '@type': isMovie ? 'Movie' : 'TVSeries',
    name: anime.title,
    url: `${SITE_URL}/series/${anime.slug}`,
    image: anime.image,
    description: anime.description,
    genre: anime.genres,
    datePublished: anime.year ? `${anime.year}-01-01` : undefined,
    numberOfEpisodes: !isMovie ? anime.episodes : undefined,
    aggregateRating: anime.score
      ? {
          '@type': 'AggregateRating',
          ratingValue: Number(anime.score.toFixed(1)),
          bestRating: 10,
          worstRating: 1,
          ratingCount: anime.votes || 1000,
        }
      : undefined,
  };
}

export function buildMangaJsonLd(manga: {
  title: string;
  slug: string;
  description?: string;
  image?: string;
  score?: number;
  votes?: number;
  genres?: string[];
  author?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: manga.title,
    url: `${SITE_URL}/manga/${manga.slug}`,
    image: manga.image,
    description: manga.description,
    genre: manga.genres,
    author: manga.author ? { '@type': 'Person', name: manga.author } : undefined,
    aggregateRating: manga.score
      ? {
          '@type': 'AggregateRating',
          ratingValue: Number(manga.score.toFixed(1)),
          bestRating: 10,
          worstRating: 1,
          ratingCount: manga.votes || 500,
        }
      : undefined,
  };
}

export function buildNewsJsonLd(article: {
  title: string;
  slug: string;
  summary?: string;
  image?: string;
  publishedAt?: string;
  source?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    url: `${SITE_URL}/news/${article.slug}`,
    image: article.image ? [article.image] : undefined,
    datePublished: article.publishedAt || new Date().toISOString(),
    description: article.summary,
    publisher: {
      '@type': 'Organization',
      name: 'Anime Nation India',
      url: SITE_URL,
    },
    author: {
      '@type': 'Organization',
      name: article.source || 'Anime Nation India Editorial',
    },
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}
