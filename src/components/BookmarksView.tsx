import React from 'react';
import { ArrowRight, Bookmark, Trash2 } from 'lucide-react';
import { SCRIPTURES_VERSES } from '../data/scriptures';
import { MASTER_TAXONOMY } from '../data/taxonomy';
import { BookmarkRecord, Verse } from '../types/scripture';

interface BookmarksViewProps {
  bookmarks: BookmarkRecord[];
  onOpenVerse: (verse: Verse) => void;
  onUpdateNote: (verseId: string, note: string) => void;
  onRemoveBookmark: (verseId: string) => void;
  onBrowseIndex: () => void;
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  bookmarks,
  onOpenVerse,
  onUpdateNote,
  onRemoveBookmark,
  onBrowseIndex,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-[#D4AF37]/25 pb-6 space-y-2">
        <p className="text-xs uppercase tracking-widest text-[#C85A17] dark:text-[#E59A3C] font-medium">
          Personal Svadhyaya Journal
        </p>
        <h1 className="font-display text-4xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
          Saved Verses & Study Notes
        </h1>
        <p className="text-sm text-[#665649] dark:text-[#B0A394]">
          Your saved mantras and reflections are persisted locally across sessions in this browser.
        </p>
      </div>

      {bookmarks.length === 0 ? (
        <div className="rounded-xl border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] p-12 text-center space-y-4">
          <Bookmark className="w-8 h-8 mx-auto text-[#C85A17] dark:text-[#E59A3C]" />
          <h2 className="font-display text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
            No verses saved yet
          </h2>
          <p className="text-sm text-[#665649] dark:text-[#B0A394] max-w-md mx-auto">
            Click “Save” on any shloka or mantra inside the Scripture Reader to build your personal Svadhyaya study collection.
          </p>
          <button
            type="button"
            onClick={onBrowseIndex}
            className="px-5 py-2.5 rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-sm font-semibold cursor-pointer"
          >
            Browse Master Index
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {bookmarks.map((bm) => {
            const verse = SCRIPTURES_VERSES.find((v) => v.id === bm.verseId);
            if (!verse) return null;
            const scripture = MASTER_TAXONOMY.find((s) => s.id === verse.scriptureId);

            return (
              <div
                key={bm.verseId}
                className="rounded-xl border border-[#D4AF37]/30 bg-white/85 dark:bg-[#1B1613] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#665649] dark:text-[#B0A394]">
                    <span className="font-mono-tabular font-semibold text-[#C85A17] dark:text-[#E59A3C]">
                      {verse.citation}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{scripture?.title}</span>
                    <span aria-hidden="true">·</span>
                    <span>Saved {new Date(bm.savedAt).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenVerse(verse)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C85A17] dark:text-[#E59A3C] hover:underline cursor-pointer"
                    >
                      <span>Open in Reader</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveBookmark(bm.verseId)}
                      aria-label={`Remove saved verse ${verse.citation}`}
                      className="inline-flex items-center gap-1 text-xs text-[#665649] dark:text-[#B0A394] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>

                <p className="font-devanagari text-lg text-[#23170F] dark:text-[#F2ECE1] leading-relaxed">
                  {verse.sanskrit}
                </p>
                <p className="font-prose text-sm text-[#665649] dark:text-[#B0A394] leading-relaxed">
                  {verse.english}
                </p>

                <div>
                  <label
                    htmlFor={`note-${bm.verseId}`}
                    className="block text-xs font-medium text-[#665649] dark:text-[#B0A394] mb-1"
                  >
                    Personal Reflection Note
                  </label>
                  <textarea
                    id={`note-${bm.verseId}`}
                    rows={2}
                    value={bm.note}
                    onChange={(e) => onUpdateNote(bm.verseId, e.target.value)}
                    placeholder="Record grammatical insights, philosophical parallels, or meditation notes..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#110E0C] text-[#23170F] dark:text-[#F2ECE1] focus:outline-none focus:ring-1 focus:ring-[#C85A17]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
