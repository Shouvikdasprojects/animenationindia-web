import { BookOpen, ExternalLink, ShieldAlert } from 'lucide-react';

interface OfficialReadingSourcesProps {
  title: string;
  category: 'manga' | 'manhwa' | 'manhua' | 'novel';
}

export default function OfficialReadingSources({
  title,
  category,
}: OfficialReadingSourcesProps) {
  const q = encodeURIComponent(title);

  const publishers =
    category === 'manhwa'
      ? [
          { name: 'KakaoPage (Korean)', url: `https://page.kakao.com/search/result?keyword=${q}` },
          { name: 'WEBTOON (English)', url: `https://www.webtoons.com/en/search?keyword=${q}` },
          { name: 'Tappytoon (English)', url: `https://www.tappytoon.com/en/search?keyword=${q}` },
          { name: 'Tapas (English)', url: `https://tapas.io/search?q=${q}` },
        ]
      : category === 'novel'
      ? [
          { name: 'Yen Press (English)', url: `https://yenpress.com/search?q=${q}` },
          { name: 'J-Novel Club (English)', url: `https://j-novel.club/series?search=${q}` },
          { name: 'Seven Seas (English)', url: `https://sevenseasentertainment.com/?s=${q}` },
          { name: 'BOOK☆WALKER (Global)', url: `https://global.bookwalker.jp/search/?word=${q}` },
        ]
      : [
          { name: 'Shonen Jump (Japanese)', url: `https://www.shonenjump.com/j/rensai/` },
          { name: 'MANGA Plus (English)', url: `https://mangaplus.shueisha.co.jp/search_result?keyword=${q}` },
          { name: 'VIZ Media (English)', url: `https://www.viz.com/search?search=${q}` },
          { name: 'K MANGA / Kodansha', url: `https://kodansha.us/search/?q=${q}` },
        ];

  return (
    <section id="chapters-section" className="pt-2">
      {/* Aniwaves CH.01 目次 Section Heading */}
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-center pr-3 border-r-2 border-[#e8402a] leading-none">
            <span className="text-[10px] font-black tracking-[0.14em] text-[#d9a93f]">CH.01</span>
            <span className="text-[11px] font-bold text-[#a8a096] mt-0.5">目次</span>
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#d9a93f] block">
              READ ON ANIME NATION INDIA
            </span>
            <h2 className="font-editorial text-xl sm:text-2xl font-black text-[#f3ede3] leading-tight">
              Chapters
            </h2>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-amber-500/12 border border-amber-400/30 text-amber-300 text-[10px] font-black uppercase tracking-wider">
          <ShieldAlert size={12} /> In-Site Reading OFF
        </span>
      </div>

      {/* Aniwaves .empty-panel.chapter-empty */}
      <div className="rounded-[8px] bg-[#19171b] border border-[#f3e9d6]/12 px-6 py-8 text-center">
        <BookOpen size={28} className="mx-auto text-[#d9a93f] mb-3" />
        <h3 className="text-base font-extrabold text-[#f3ede3] mb-1.5">
          Read from official sources
        </h3>
        <p className="text-xs sm:text-[13px] text-[#a8a096] max-w-xl mx-auto mb-6">
          In-site reading isn&apos;t switched on for this site.{' '}
          <span className="text-[#f3ede3] font-semibold">{title}</span> is available from these publishers:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-[660px] mx-auto">
          {publishers.map((pub) => (
            <a
              key={pub.name}
              href={pub.url}
              target="_blank"
              rel="noopener noreferrer"
              className="h-[46px] px-4 rounded-[6px] bg-[#211e23] hover:bg-[#2b272d] border border-[#f3e9d6]/15 hover:border-[#d9a93f]/50 flex items-center justify-center gap-2 text-xs sm:text-[13px] font-bold text-[#f3ede3] transition-colors"
            >
              <span className="truncate">Read on {pub.name}</span>
              <ExternalLink size={13} className="text-[#a8a096] shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
