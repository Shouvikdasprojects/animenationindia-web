import { redirect } from 'next/navigation';

export default async function LegacyReadMangaDetailRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/manga/${id}`);
}
