import type { Metadata } from 'next';
import SearchWorkspace from '@/components/SearchWorkspace';

export const metadata: Metadata = {
  title: 'Search Anime, Manga & Encyclopedia — Anime Nation India',
  description: 'Unified search across 14,500+ anime, 106,000+ manga & novels, characters, studios, and news.',
};

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    tab?: string;
    genres?: string;
    genre?: string;
    format?: string;
    status?: string;
    year?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const rawPage = parseInt(params.page || '1', 10);
  const safePage = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  return (
    <SearchWorkspace
      initialQuery={params.q || ''}
      initialTab={params.tab || 'anime'}
      initialGenre={params.genre || params.genres || ''}
      initialFormat={params.format || ''}
      initialStatus={params.status || ''}
      initialYear={params.year || ''}
      initialSort={params.sort || 'POPULARITY_DESC'}
      initialPage={safePage}
    />
  );
}
