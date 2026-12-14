export const ANIME_CATEGORY_TABS = [
  { key: 'latest', label: 'Latest' },
  { key: 'airing', label: 'Airing now' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'popular', label: 'Popular' },
  { key: 'trending', label: 'Trending' },
  { key: 'top-rated', label: 'Top rated' },
  { key: 'completed', label: 'Completed' },
  { key: 'favourites', label: 'Favourites' },
] as const;

export const ANIME_CATEGORY_SET = new Set<string>(
  ANIME_CATEGORY_TABS.map((t) => t.key)
);

export function isAnimeCategorySlug(slug: string): boolean {
  return ANIME_CATEGORY_SET.has(slug.toLowerCase());
}

export const ANIME_15_GENRES = [
  'Action',
  'Adventure',
  'Comedy',
  'Drama',
  'Fantasy',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Slice of Life',
  'Sports',
  'Supernatural',
  'Thriller',
  'Psychological',
  'Mecha',
] as const;

export const ANIME_FORMATS = ['TV', 'MOVIE', 'OVA', 'ONA', 'SPECIAL'] as const;
