import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Library, Search, Sparkles, X } from 'lucide-react';
import { searchCosmosAndScriptures } from '../utils/cosmosEngine';

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectCharacter: (id: string) => void;
  onSelectVerse: (scriptureId: string, chapterId: string, verseId: string) => void;
  onSelectScripture: (scriptureId: string) => void;
}

export const CommandSearchModal: React.FC<CommandSearchModalProps> = ({
  open,
  onClose,
  onSelectCharacter,
  onSelectVerse,
  onSelectScripture,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => searchCosmosAndScriptures(query), [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/55 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Global Cosmos and Scripture Search"
        className="w-full max-w-2xl rounded-xl border border-[#D4AF37]/40 bg-[#FAF7F2] dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#D4AF37]/25">
          <Search className="w-4 h-4 text-[#C85A17] dark:text-[#E59A3C] shrink-0" />
          <label htmlFor="global-cosmos-search" className="sr-only">
            Search characters, stories, scriptures, or verses
          </label>
          <input
            ref={inputRef}
            id="global-cosmos-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Hanuman, Ganesha, Shani, BG 2.47, Isha 1, Yoga Sutras..."
            className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-[#665649]/70 dark:placeholder:text-[#B0A394]/60"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close global search"
            className="p-1.5 rounded-md text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
          {/* Characters Section */}
          {results.characters.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#665649] dark:text-[#B0A394] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
                <span>{query.trim() ? 'Cosmos Characters & Stories' : 'Featured Stars'}</span>
              </p>
              <div className="grid sm:grid-cols-2 gap-2">
                {results.characters.map((char) => (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => {
                      onSelectCharacter(char.id);
                      onClose();
                    }}
                    className="text-left px-3 py-2.5 rounded-lg border border-[#D4AF37]/25 bg-white/80 dark:bg-[#110E0C]/80 hover:border-[#C85A17] dark:hover:border-[#E59A3C] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm">{char.name}</span>
                      <span className="font-devanagari text-xs text-[#665649] dark:text-[#B0A394]">
                        {char.sanskrit}
                      </span>
                    </div>
                    <p className="text-xs text-[#665649] dark:text-[#B0A394] line-clamp-1 mt-0.5">
                      {char.hook}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Scriptures Section */}
          {results.scriptures.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#665649] dark:text-[#B0A394] flex items-center gap-1.5">
                <Library className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
                <span>Canonical Scriptures</span>
              </p>
              <div className="space-y-1.5">
                {results.scriptures.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onSelectScripture(s.id);
                      onClose();
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg border border-[#D4AF37]/25 bg-white/80 dark:bg-[#110E0C]/80 hover:border-[#C85A17] dark:hover:border-[#E59A3C] flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <span className="text-sm font-medium">
                      {s.title}{' '}
                      <span className="font-devanagari text-xs text-[#665649] dark:text-[#B0A394]">
                        · {s.sanskritTitle}
                      </span>
                    </span>
                    <span className="text-[11px] text-[#C85A17] dark:text-[#E59A3C] shrink-0">
                      {s.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Verses Section */}
          {results.verses.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#665649] dark:text-[#B0A394] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
                <span>Tri-Lingual Verses</span>
              </p>
              <div className="space-y-1.5">
                {results.verses.map(({ verse }) => (
                  <button
                    key={verse.id}
                    type="button"
                    onClick={() => {
                      onSelectVerse(verse.scriptureId, verse.chapterId, verse.id);
                      onClose();
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg border border-[#D4AF37]/25 bg-white/80 dark:bg-[#110E0C]/80 hover:border-[#C85A17] dark:hover:border-[#E59A3C] space-y-0.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[#C85A17] dark:text-[#E59A3C]">
                      <span>{verse.citation}</span>
                      <span className="font-devanagari">{verse.sanskrit.slice(0, 32)}...</span>
                    </div>
                    <p className="text-xs text-[#665649] dark:text-[#B0A394] line-clamp-1">
                      {verse.english}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {query.trim() &&
            results.characters.length === 0 &&
            results.verses.length === 0 &&
            results.scriptures.length === 0 && (
              <p className="text-sm text-center py-6 text-[#665649] dark:text-[#B0A394]">
                No cosmos cards or scripture citations matched "{query}".
              </p>
            )}
        </div>
      </div>
    </div>
  );
};
