import { redirect } from 'next/navigation';

export default function LegacyReadMangaRedirect() {
  redirect('/manga');
}
