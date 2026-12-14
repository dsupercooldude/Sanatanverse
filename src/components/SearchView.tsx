import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { CORPUS_BRANCHES } from '../data/taxonomy';
import { CorpusCategory, Verse } from '../types/scripture';
import { searchVerses } from '../utils/scriptureEngine';

interface SearchViewProps {
  onOpenVerse: (verse: Verse) => void;
}

function HighlightText({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={idx}
            className="bg-[#C85A17]/20 dark:bg-[#E59A3C]/25 text-[#23170F] dark:text-[#F2ECE1] px-0.5 rounded"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

export const SearchView: React.FC<SearchViewProps> = ({ onOpenVerse }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CorpusCategory | 'All'>('All');

  const results = useMemo(() => searchVerses(query, category), [query, category]);

  const sampleQueries = ['अग्निमीळे', 'Dharma', 'BG 2.47', 'Yoga', 'कर्म', 'Isha 1'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-[#D4AF37]/25 pb-6 space-y-2">
        <p className="text-xs uppercase tracking-widest text-[#C85A17] dark:text-[#E59A3C] font-medium">
          Multi-Script Concordance
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
          Search Across Sanskrit, IAST, Hindi & English
        </h1>
        <p className="text-sm text-[#665649] dark:text-[#B0A394] max-w-2xl">
          Instant diacritic-aware search across Devanagari mantras, IAST transliterations, Hindi meanings, English translations, and verse citations.
        </p>
      </div>

      {/* Search Bar */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-[#665649] dark:text-[#B0A394]" />
          <label htmlFor="multi-script-search-input" className="sr-only">
            Search scriptures across Sanskrit, IAST, Hindi, and English
          </label>
          <input
            id="multi-script-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Devanagari (अग्निमीळे), IAST (citta-vrtti), Hindi (कर्म), English (Dharma), or citation (BG 2.47)..."
            className="w-full pl-12 pr-12 py-3.5 text-sm rounded-xl border border-[#D4AF37]/35 bg-white/90 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] placeholder:text-[#665649]/65 dark:placeholder:text-[#B0A394]/60 focus:outline-none focus:ring-2 focus:ring-[#C85A17]/50"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded-md text-[#665649] hover:text-[#23170F] dark:text-[#B0A394] dark:hover:text-[#F2ECE1] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sample Query Buttons */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#665649] dark:text-[#B0A394]">
          <span>Try:</span>
          {sampleQueries.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setQuery(sample)}
              className="px-2.5 py-1 rounded border border-[#D4AF37]/30 bg-white/75 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C] transition-colors cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === 'All'
                ? 'bg-[#C85A17] dark:bg-[#E59A3C] border-transparent text-white dark:text-[#110E0C]'
                : 'border-[#D4AF37]/30 bg-white/75 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1]'
            }`}
          >
            All Branches
          </button>
          {CORPUS_BRANCHES.map((b) => (
            <button
              key={b.category}
              type="button"
              onClick={() => setCategory(b.category)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === b.category
                  ? 'bg-[#C85A17] dark:bg-[#E59A3C] border-transparent text-white dark:text-[#110E0C]'
                  : 'border-[#D4AF37]/30 bg-white/75 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1]'
              }`}
            >
              {b.category}
            </button>
          ))}
        </div>

        <span className="text-xs text-[#665649] dark:text-[#B0A394] tabular-nums">
          {results.length} matching {results.length === 1 ? 'verse' : 'verses'}
        </span>
      </div>

      {/* Results List */}
      {results.length === 0 ? (
        <div className="rounded-xl border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] p-12 text-center space-y-2">
          <p className="font-display text-2xl text-[#23170F] dark:text-[#F2ECE1]">
            No verses matched “{query}”
          </p>
          <p className="text-sm text-[#665649] dark:text-[#B0A394]">
            Try searching a simpler root term like Dharma, Agni, Atman, Yoga, or clear the category filter.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {results.map(({ verse, scripture, matchedFields }) => (
            <div
              key={verse.id}
              className="rounded-xl border border-[#D4AF37]/30 bg-white/85 dark:bg-[#1B1613] p-6 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#665649] dark:text-[#B0A394]">
                  <span className="font-mono-tabular font-semibold text-[#C85A17] dark:text-[#E59A3C]">
                    {verse.citation}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{scripture.title}</span>
                  <span aria-hidden="true">·</span>
                  <span>{scripture.category}</span>
                  {matchedFields.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Matched in: {matchedFields.join(', ')}</span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenVerse(verse)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C85A17] dark:text-[#E59A3C] hover:underline cursor-pointer"
                >
                  <span>Open in Reader</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="font-devanagari text-lg text-[#23170F] dark:text-[#F2ECE1] leading-relaxed">
                <HighlightText text={verse.sanskrit} query={query} />
              </p>
              <p className="text-xs italic text-[#665649] dark:text-[#B0A394]">
                <HighlightText text={verse.iast} query={query} />
              </p>
              <p className="font-devanagari text-sm text-[#23170F]/85 dark:text-[#F2ECE1]/85 leading-relaxed">
                <HighlightText text={verse.hindi} query={query} />
              </p>
              <p className="font-prose text-sm text-[#23170F]/90 dark:text-[#F2ECE1]/90 leading-relaxed">
                <HighlightText text={verse.english} query={query} />
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
