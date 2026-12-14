import FilterSidebar from './FilterSidebar';
import AnimeCard from './AnimeCard';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { AniListMedia } from '../lib/api';

interface CategoryLayoutProps {
  title: string;
  description: string;
  results: AniListMedia[];
  pageInfo: {
    total?: number;
    currentPage: number;
    lastPage: number;
    hasNextPage: boolean;
  };
  basePath: string;
  queryParams: string;
  hideFilter?: boolean;
}

export default function CategoryLayout({
  title,
  description,
  results,
  pageInfo,
  basePath,
  queryParams,
  hideFilter = false,
}: CategoryLayoutProps) {
  const getPageNumbers = () => {
    const pages: number[] = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, pageInfo.currentPage - 2);
    const endPage = Math.min(pageInfo.lastPage, startPage + maxPagesToShow - 1);

    if (endPage - startPage < maxPagesToShow - 1) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }
    for (let i = startPage; i <= endPage; i++) pages.push(i);
    return pages;
  };

  const getPageUrl = (pageNum: number) => {
    const divider = queryParams ? '&' : '?';
    return `${basePath}${queryParams ? '?' + queryParams : ''}${divider}page=${pageNum}`;
  };

  return (
    <main className="min-h-screen bg-[#121114] text-[#f3ede3] pt-24 pb-24 selection:bg-[#e8402a] selection:text-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#a8a096] mb-4">
          <Link href="/home" className="hover:text-[#f3ede3]">Home</Link>
          <span>/</span>
          <Link href="/anime" className="hover:text-[#f3ede3]">Anime</Link>
          <span>/</span>
          <span className="text-[#f3ede3]">{title}</span>
        </nav>

        {/* Editorial Header */}
        <div className="pb-6 mb-8 border-b border-[#f3e9d6]/10">
          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#d9a93f]">
            ANINEXUS LIVE CATALOG
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-black text-[#f3ede3] mt-1">
            {title}
          </h1>
          <p className="text-sm text-[#a8a096] mt-1.5">{description}</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 relative items-start">
          {/* Main Content Grid */}
          <div className="flex-1 w-full order-2 lg:order-1">
            {results.length > 0 ? (
              <>
                <div
                  className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 ${
                    hideFilter ? 'lg:grid-cols-5 xl:grid-cols-6' : 'xl:grid-cols-5'
                  } gap-3 sm:gap-4 md:gap-5 mb-14`}
                >
                  {results.map((anime, idx) => (
                    <AnimeCard
                      key={`${(anime as any).slug || anime.idMal || anime.id || 'item'}-${idx}`}
                      anime={anime}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pageInfo.lastPage > 1 && (
                  <div className="flex items-center justify-center gap-2 mb-10 flex-wrap">
                    {pageInfo.currentPage > 1 && (
                      <Link
                        href={getPageUrl(pageInfo.currentPage - 1)}
                        className="inline-flex items-center gap-1 px-4 py-2 bg-[#19171b] hover:bg-[#e8402a] text-[#f3ede3] rounded-[4px] text-xs font-bold border border-[#f3e9d6]/12 transition-colors"
                      >
                        <ChevronLeft size={16} /> Prev
                      </Link>
                    )}

                    {getPageNumbers().map((pageNum) => (
                      <Link
                        key={pageNum}
                        href={getPageUrl(pageNum)}
                        className={`w-9 h-9 flex items-center justify-center rounded-[4px] text-xs font-black transition-colors border ${
                          pageInfo.currentPage === pageNum
                            ? 'bg-[#e8402a] border-[#e8402a] text-white'
                            : 'bg-[#19171b] border-[#f3e9d6]/12 text-[#c6beb3] hover:border-[#d9a93f]/55 hover:text-[#f3ede3]'
                        }`}
                      >
                        {pageNum}
                      </Link>
                    ))}

                    {pageInfo.hasNextPage && (
                      <Link
                        href={getPageUrl(pageInfo.currentPage + 1)}
                        className="inline-flex items-center gap-1 px-4 py-2 bg-[#19171b] hover:bg-[#e8402a] text-[#f3ede3] rounded-[4px] text-xs font-bold border border-[#f3e9d6]/12 transition-colors"
                      >
                        Next <ChevronRight size={16} />
                      </Link>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20 bg-[#19171b] rounded-[8px] border border-[#f3e9d6]/10 w-full">
                <h2 className="text-xl font-bold text-[#f3ede3] mb-2">No Anime Found</h2>
                <p className="text-[#a8a096] text-sm">Try adjusting your filters or check another category.</p>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          {!hideFilter && (
            <div className="w-full lg:w-[280px] xl:w-[300px] order-1 lg:order-2 shrink-0 relative">
              <FilterSidebar />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
