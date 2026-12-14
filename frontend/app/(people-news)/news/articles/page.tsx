import type { Metadata } from 'next';
import ArticlesContent from '@/components/ArticlesContent';

export const revalidate = 1800;

export const metadata: Metadata = {
  title: 'Anime Articles & In-Depth Features | Anime Nation India',
  description: 'Read curated anime articles, editorials, rankings, and in-depth guides on Anime Nation India.',
};

export default async function NewsArticlesPage() {
  return (
    <div className="bg-[#000000] min-h-screen pt-28 sm:pt-32 lg:pt-36 pb-16 relative overflow-hidden">
      <div className="container mx-auto px-4 lg:px-12 w-full max-w-[1600px] relative z-10">
        <ArticlesContent />
      </div>
    </div>
  );
}
