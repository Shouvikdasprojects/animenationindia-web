'use client';

import { useState, useMemo, Fragment } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { cleanAnimeSynopsis } from '../lib/sanitize';

interface ReadMoreTextProps {
  text: string;
  maxChars?: number;
  maxLength?: number;
  className?: string;
  showSource?: boolean;
}

function SpoilerSpan({ text }: { text: string }) {
  const [revealed, setRevealed] = useState(false);
  if (revealed) {
    return (
      <span className="px-1 py-0.5 rounded-[3px] bg-[#211e23] text-[#f3ede3] border border-[#d9a93f]/30">
        {text}
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={() => setRevealed(true)}
      className="inline px-1.5 py-0.5 rounded-[3px] bg-[#211e23] hover:bg-[#2c2730] border border-[#f3e9d6]/15 text-[11px] font-bold text-[#d9a93f] cursor-pointer"
      title="Click to reveal spoiler"
    >
      Spoiler
    </button>
  );
}

function renderInlineMarkdown(line: string) {
  // Match ~!spoiler!~, [Label](https://...), **bold**, or __bold__
  const tokenRegex = /(~![\s\S]*?!~|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*|__[^_]+__)/g;
  const parts = line.split(tokenRegex);

  return parts.map((part, idx) => {
    const spoilerMatch = part.match(/^~!([\s\S]*?)!~$/);
    if (spoilerMatch) {
      return <SpoilerSpan key={idx} text={spoilerMatch[1].trim()} />;
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#d9a93f] hover:text-[#f0cf73] underline underline-offset-2 font-semibold"
        >
          {linkMatch[1]} ↗
        </a>
      );
    }

    const boldStarMatch = part.match(/^\*\*([^*]+)\*\*$/);
    if (boldStarMatch) {
      return (
        <strong key={idx} className="text-[#f3ede3] font-bold">
          {boldStarMatch[1]}
        </strong>
      );
    }

    const boldUnderMatch = part.match(/^__([^_]+)__$/);
    if (boldUnderMatch) {
      return (
        <strong key={idx} className="text-[#f3ede3] font-bold">
          {boldUnderMatch[1]}
        </strong>
      );
    }

    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export default function ReadMoreText({ text, maxChars, maxLength, className = '', showSource = true }: ReadMoreTextProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const limit = maxChars ?? maxLength ?? 340;

  const { text: cleanText, sourceAttribution } = useMemo(() => {
    return cleanAnimeSynopsis(text);
  }, [text]);

  if (!cleanText) return null;
  const shouldTruncate = cleanText.length > limit;

  const displayText = isExpanded || !shouldTruncate
    ? cleanText
    : cleanText.slice(0, limit) + '...';

  const paragraphs = displayText.split(/\n\n+/).filter(Boolean);

  return (
    <div className={`relative ${className}`}>
      <motion.div
        layout
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="text-[#d9d1c5] text-sm md:text-[15px] leading-relaxed"
      >
        {paragraphs.map((p, idx) => (
          <p key={idx} className="mb-3 last:mb-0 leading-relaxed text-[#d9d1c5] whitespace-pre-line">
            {renderInlineMarkdown(p)}
          </p>
        ))}
      </motion.div>

      {shouldTruncate && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#d9a93f] hover:text-[#f3ede3] transition-colors cursor-pointer bg-[#211e23] hover:bg-[#2b272d] border border-[#f3e9d6]/15 px-3.5 py-1.5 rounded-[6px]"
        >
          {isExpanded ? (
            <>
              Show Less <ChevronUp size={14} />
            </>
          ) : (
            <>
              Read More <ChevronDown size={14} />
            </>
          )}
        </button>
      )}

      {showSource && sourceAttribution && (
        <p className="mt-2 text-[11px] text-[#a8a096] italic">{sourceAttribution}</p>
      )}
    </div>
  );
}
