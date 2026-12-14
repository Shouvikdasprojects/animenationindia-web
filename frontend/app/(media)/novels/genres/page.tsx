import MediumGenresPage from '@/components/MediumGenresPage';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Light Novel Genres | Anime Nation India',
};

export default function NovelsGenresPage() {
  return <MediumGenresPage medium="novels" title="Light Novels" basePath="/novels" accentClass="text-[#ff4dd2]" />;
}
