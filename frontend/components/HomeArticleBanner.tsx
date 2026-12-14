import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';

interface ArticlePreview {
  slug: string;
  title: string;
  snippet?: string;
  publishedAt?: string;
  author?: string;
  category?: string;
}

export default function HomeArticleBanner({ articles }: { articles: ArticlePreview[] }) {
  if (!Array.isArray(articles) || articles.length === 0) return null;

  const lead = articles[0];
  const side = articles.slice(1, 4);
  const formattedDate = lead.publishedAt
    ? new Date(lead.publishedAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';

  return (
    <section className="w-full my-10">
      <div className="rounded-3xl bg-[#19171b] border border-[#f3e9d6]/12 p-6 sm:p-8 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Lead Editorial Article */}
        <div className="lg:col-span-7 flex flex-col gap-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#d9a93f]/15 border border-[#d9a93f]/35 text-[#d9a93f] text-[10px] font-black uppercase tracking-[0.16em]">
              <BookOpen size={12} /> Featured Article
            </span>
            {formattedDate && (
              <span className="text-[11px] font-medium text-[#a8a096]">{formattedDate}</span>
            )}
          </div>

          <Link href={`/articles/${lead.slug}`} className="group">
            <h2 className="font-editorial text-2xl sm:text-3xl font-black text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors leading-tight line-clamp-2">
              {lead.title}
            </h2>
          </Link>

          {lead.snippet && (
            <p className="text-xs sm:text-sm text-[#d9d1c5]/85 leading-relaxed line-clamp-2 max-w-2xl">
              {lead.snippet}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href={`/articles/${lead.slug}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#e8402a] hover:bg-[#bf2f1c] text-white text-xs font-black uppercase tracking-wider transition-colors"
            >
              Read Full Article <ArrowRight size={14} />
            </Link>
            <Link
              href="/articles"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#e8402a] hover:text-white transition-colors"
            >
              All Articles <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        {/* More Articles List */}
        {side.length > 0 && (
          <div className="lg:col-span-5 flex flex-col gap-2.5 border-t lg:border-t-0 lg:border-l border-[#f3e9d6]/10 pt-5 lg:pt-0 lg:pl-6">
            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#a8a096] mb-1">
              More From Articles &amp; Features
            </span>
            {side.map((art) => (
              <Link
                key={art.slug}
                href={`/articles/${art.slug}`}
                className="group rounded-xl bg-[#211e23]/70 hover:bg-[#2b272d] border border-[#f3e9d6]/8 hover:border-[#d9a93f]/40 px-4 py-3 transition-all"
              >
                <p className="text-xs sm:text-[13px] font-bold text-[#f3ede3] group-hover:text-[#d9a93f] transition-colors line-clamp-2">
                  {art.title}
                </p>
                {art.author && (
                  <p className="text-[10px] text-[#a8a096] mt-1">{art.author}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
