import { redirect } from 'next/navigation';

export default function LegacyReadNovelsRedirect() {
  redirect('/novels');
}
