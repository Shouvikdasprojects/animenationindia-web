import MediumGenresPage from '@/components/MediumGenresPage';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Web Novels Genres | Anime Nation India',
};

export default function WebNovelsGenresPage() {
  return <MediumGenresPage medium="webnovels" title="Web Novels" basePath="/webnovels" accentClass="text-fuchsia-400" />;
}
