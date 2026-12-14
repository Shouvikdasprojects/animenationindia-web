import { permanentRedirect } from 'next/navigation';

export default async function LegacySeriesRedirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  permanentRedirect(`/series/anime/${encodeURIComponent(id)}`);
}
