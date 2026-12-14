export const revalidate = 3600; // 1-hour Edge CDN cache
import { getFilteredAnimeAniList } from '@/lib/api';
import CategoryLayout from '@/components/CategoryLayout';

interface SearchParams {
  page?: string;
  season?: string;
  seasonYear?: string;
  format?: string;
  genres?: string;
}

export default async function TypesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const resolvedParams = await searchParams;
  
  const rawPage = parseInt(resolvedParams.page || '1', 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const season = resolvedParams.season;
  const rawYear = resolvedParams.seasonYear ? parseInt(resolvedParams.seasonYear, 10) : NaN;
  const seasonYear = Number.isFinite(rawYear) && rawYear > 1900 ? rawYear : undefined;
  const format = resolvedParams.format;
  const genres = resolvedParams.genres ? resolvedParams.genres.split(',') : undefined;

  const data = await getFilteredAnimeAniList({
    page,
    season,
    seasonYear,
    format,
    genres,
    sort: 'SCORE_DESC'
  });

  const params = new URLSearchParams();
  if (season) params.set('season', season);
  if (seasonYear) params.set('seasonYear', seasonYear.toString());
  if (format) params.set('format', format);
  if (resolvedParams.genres) params.set('genres', resolvedParams.genres);

  return (
    <CategoryLayout 
      title="EXPLORE BY TYPES"
      description="Filter anime by formats like TV, Movie, OVA, etc."
      results={data.media || []}
      pageInfo={data.pageInfo || { currentPage: 1, lastPage: 1, hasNextPage: false }}
      basePath="/types"
      queryParams={params.toString()}
    />
  );
}
