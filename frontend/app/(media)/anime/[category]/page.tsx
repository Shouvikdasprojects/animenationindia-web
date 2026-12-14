import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AnimeCategoryPage from '@/components/AnimeCategoryPage';
import { ANIME_CATEGORY_TABS, isAnimeCategorySlug } from '@/lib/anime-categories';

export const revalidate = 600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  if (!isAnimeCategorySlug(category)) {
    return { title: 'Anime Catalogue | Anime Nation India' };
  }
  const tab = ANIME_CATEGORY_TABS.find((t) => t.key === category.toLowerCase());
  return {
    title: `${tab?.label || 'Anime'} Anime | Anime Nation India`,
    description: 'Browse anime by category, genre, and format on Anime Nation India.',
  };
}

export default async function AnimeCategoryRoute({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { category } = await params;
  if (!isAnimeCategorySlug(category)) notFound();
  const sp = await searchParams;
  return <AnimeCategoryPage category={category} searchParams={sp} />;
}
