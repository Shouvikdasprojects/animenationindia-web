export const revalidate = 1800;
import Link from 'next/link';
import { dataEngine, normalizeAnimeToMedia } from '@/lib/data-engine';
import CategoryLayout from '@/components/CategoryLayout';

interface SearchParams {
  page?: string;
  lang?: string;
}

export default async function DubbedPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const resolvedParams = await searchParams;
  const page = Math.max(1, parseInt(resolvedParams.page || '1', 10) || 1);
  const lang = String(resolvedParams.lang || 'hindi').toLowerCase() === 'english' ? 'english' : 'hindi';

  const res = await dataEngine.filterMedia(`dub=${lang}&limit=24&page=${page}`).catch(() => null);
  const rawList: any[] = Array.isArray(res?.results)
    ? res.results
    : Array.isArray(res?.franchises)
    ? res.franchises
    : [];

  const results = rawList.map(normalizeAnimeToMedia).filter(Boolean);
  const total = Number(res?.total || results.length);
  const lastPage = Math.max(1, Math.ceil(total / 24));

  const params = new URLSearchParams();
  params.set('lang', lang);

  return (
    <div className="bg-[#121114] min-h-screen">
      {/* Language Switcher Bar (Hindi Dub / English Dub) */}
      <div className="container mx-auto max-w-[1600px] px-4 lg:px-12 pt-24 pb-0 flex flex-wrap items-center gap-2.5">
        <Link
          href="/dubbed?lang=hindi"
          className={`px-4 py-2 rounded-[4px] text-xs font-black uppercase tracking-wider border transition-colors ${
            lang === 'hindi'
              ? 'bg-[#e8402a] border-[#e8402a] text-white'
              : 'bg-[#19171b] border-[#f3e9d6]/12 text-[#c6beb3] hover:border-[#d9a93f]/50'
          }`}
        >
          Hindi Dub
        </Link>
        <Link
          href="/dubbed?lang=english"
          className={`px-4 py-2 rounded-[4px] text-xs font-black uppercase tracking-wider border transition-colors ${
            lang === 'english'
              ? 'bg-[#e8402a] border-[#e8402a] text-white'
              : 'bg-[#19171b] border-[#f3e9d6]/12 text-[#c6beb3] hover:border-[#d9a93f]/50'
          }`}
        >
          English Dub
        </Link>
        <span className="text-xs text-[#a8a096] ml-2">
          {total.toLocaleString()} verified {lang === 'hindi' ? 'Hindi' : 'English'}-dubbed titles in AniNexus
        </span>
      </div>

      <CategoryLayout
        title={lang === 'hindi' ? 'HINDI DUBBED ANIME' : 'ENGLISH DUBBED ANIME'}
        description={
          lang === 'hindi'
            ? 'Verified Hindi-dubbed anime directly from AniNexus Vaults.'
            : 'Verified English-dubbed anime directly from AniNexus Vaults.'
        }
        results={results as any}
        pageInfo={{
          currentPage: page,
          lastPage,
          hasNextPage: page < lastPage,
        }}
        basePath="/dubbed"
        queryParams={params.toString()}
      />
    </div>
  );
}
