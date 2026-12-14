import Link from 'next/link';
import { Metadata } from 'next';
import { getScheduleAniList, type AiringSchedule } from '@/lib/api';
import ScheduleList from './ScheduleList';

export const metadata: Metadata = {
  title: 'Release Schedule | Anime Nation India',
  description: 'Track upcoming anime episodes and simulcast release times.',
};

export const revalidate = 1800;

export default async function SchedulePage() {
  const nowSec = Math.floor(Date.now() / 1000);
  const start = nowSec - 3 * 86400;
  const end = nowSec + 8 * 86400;

  const rawSchedule = await getScheduleAniList(start, end);
  const schedule: AiringSchedule[] = rawSchedule || [];

  return (
    <main className="bg-[#121114] text-[#f3ede3] min-h-screen pt-24 pb-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#a8a096] mb-4">
          <Link href="/home" className="hover:text-[#f3ede3]">Home</Link>
          <span>/</span>
          <Link href="/anime" className="hover:text-[#f3ede3]">Anime</Link>
          <span>/</span>
          <span className="text-[#f3ede3]">Schedule</span>
        </nav>
        <ScheduleList initialSchedule={schedule} />
      </div>
    </main>
  );
}
