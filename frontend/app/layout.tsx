import type { Metadata } from "next";
import { Noto_Serif } from "next/font/google";
import "./globals.css";

const notoSerif = Noto_Serif({
  subsets: ["latin"],
  weight: ["600", "700", "900"],
  variable: "--font-display-serif",
  display: "swap",
});
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import MobileBottomNav from "@/components/MobileBottomNav";
import BackButton from "@/components/BackButton";
import Script from "next/script";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildWebsiteJsonLd } from "@/lib/seo/jsonld";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.animenationindia.online'),
  title: "Anime Nation India - Watch Anime,Live Schedule, Reviews & Watchlist, Discover & Get Full Details of Anime",
  description: "Anime Nation India is your ultimate free anime database and discovery platform. Get full details, watch official trailers, track release schedules, and build your custom watchlist for English Subbed and Dubbed Anime. Discover your next favorite anime today!",
  keywords: ["anime", "watch anime", "anime database", "anime release calendar", "anime tracker", "English subbed anime", "dubbed anime", "simulcast", "Anime Nation India", "ANI"],
  openGraph: {
    title: "Anime Nation India - Watch Anime,Live Schedule, Reviews & Watchlist, Discover & Get Full Details of Anime",
    description: "Anime Nation India is your ultimate free anime database and discovery platform. Get full details, watch official trailers, track release schedules, and build your custom watchlist.",
    siteName: "Anime Nation India",
    type: "website",
    images: [
      {
        url: "/ani-logo.png",
        width: 800,
        height: 600,
        alt: "Anime Nation India Logo",
      }
    ],
  },
  verification: {
    google: ["-lKiuYZhVfnEZPUtAqUGnFz0S9ArZeGiwP1fEAWIhuk", "Iy2BIme_V9-X_5NU_TMLqzs-PyR0x898Gkvdys1aSwg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
    },
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/icons/icon-192x192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Anime Nation India",
  },
};

import { WatchlistProvider } from "@/context/WatchlistContext";
import { MusicPlayerProvider } from "@/context/MusicPlayerContext";
import ScrollToTop from "@/components/ScrollToTop";
import InstallAppPrompt from "@/components/InstallAppPrompt";
import FloatingCyberPlayer from "@/components/FloatingCyberPlayer";
import CookieBanner from "@/components/CookieBanner";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`overflow-x-hidden dark ${notoSerif.variable}`} suppressHydrationWarning>
      <head>
        <JsonLd data={buildWebsiteJsonLd()} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <meta name="theme-color" content="#ff2a5f" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{
            __html: `(function() {
              try {
                var savedTheme = localStorage.getItem('theme');
                var theme = savedTheme ? savedTheme : 'dark';
                if (theme === 'dark') {
                  document.documentElement.classList.add('dark');
                  document.documentElement.classList.remove('light');
                } else {
                  document.documentElement.classList.add('light');
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {}
            })();`,
          }}
        />
      </head>
      <body suppressHydrationWarning className="bg-[#121114] text-[#f3ede3] min-h-screen flex flex-col font-sans selection:bg-[#ff4dd2] selection:text-white overflow-x-hidden w-full max-w-[100vw] pb-[60px] md:pb-0">
        <ScrollToTop />
        <WatchlistProvider>
          <MusicPlayerProvider>
            <Script 
              src="https://news.google.com/swg/js/v1/swg-basic.js" 
              strategy="afterInteractive" 
            />
            <Script id="swg-basic-init" strategy="afterInteractive">
              {`
                if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
                  (self.SWG_BASIC = self.SWG_BASIC || []).push( function(basicSubscriptions) {
                    try {
                      basicSubscriptions.init({
                        type: "NewsArticle",
                        isPartOfType: ["Product"],
                        isPartOfProductId: "CAow4N3HDA:openaccess",
                        clientOptions: { theme: "light", lang: "en" },
                      });
                    } catch (e) {}
                  });
                }
              `}
            </Script>
            <Navbar />
            <BackButton />
            {/* Main Content */}
            <div className="flex-grow w-full min-h-[calc(100dvh-72px)] overflow-x-hidden relative">
              {children}
            </div>
            <Footer />
            <FloatingCyberPlayer />
            <MobileBottomNav />
            <BackToTop />
            <InstallAppPrompt />
            <CookieBanner />
          </MusicPlayerProvider>
        </WatchlistProvider>
      </body>
    </html>
  );
}