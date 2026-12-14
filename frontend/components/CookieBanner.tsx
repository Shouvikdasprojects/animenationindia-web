'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Cookie, X } from 'lucide-react';

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem('ani_cookie_consent');
      if (!consent) setVisible(true);
    } catch {}
  }, []);

  const handleChoice = (choice: 'accepted' | 'rejected') => {
    try {
      localStorage.setItem('ani_cookie_consent', choice);
      localStorage.setItem('cookie_analytics', choice === 'accepted' ? 'true' : 'false');
      localStorage.setItem('cookie_marketing', 'false');
    } catch {}
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-16 md:bottom-5 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-[90] rounded-2xl bg-[#0d0e1c]/95 backdrop-blur-xl border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.85)] p-4 sm:p-5 text-white">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Cookie size={18} className="text-[#ff4dd2] shrink-0" />
          <span>Cookie Preferences</span>
        </div>
        <button
          onClick={() => handleChoice('rejected')}
          aria-label="Close cookie banner"
          className="text-gray-400 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>
      </div>
      <p className="text-xs text-gray-300 leading-relaxed mt-2">
        We use essential cookies for Email/2FA login &amp; watchlist sync, and optional analytics cookies to improve Anime Nation India.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          onClick={() => handleChoice('accepted')}
          className="px-4 py-2 rounded-xl bg-[#ff4dd2] hover:bg-[#e63ec0] text-white text-xs font-bold transition-colors cursor-pointer"
        >
          Accept All
        </button>
        <button
          onClick={() => handleChoice('rejected')}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-gray-200 text-xs font-semibold transition-colors cursor-pointer"
        >
          Reject Non-Essential
        </button>
        <Link
          href="/cookies"
          className="px-3 py-2 text-xs font-semibold text-[#ff4dd2] hover:underline ml-auto"
        >
          Customize
        </Link>
      </div>
    </div>
  );
}
