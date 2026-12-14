import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { COSMOS_CHARACTERS, DECK_DEFINITIONS, SAMPRADAYA_LENSES } from '../data/cosmos';
import { DeckId, SampradayaLens } from '../types/scripture';
import { filterDeckCharacters } from '../utils/cosmosEngine';
import { CharacterCardTile } from './CharacterCardTile';

interface DeckViewProps {
  onSelectCharacter: (id: string) => void;
}

const PAGE_SIZE = 48;

export const DeckView: React.FC<DeckViewProps> = ({ onSelectCharacter }) => {
  const [query, setQuery] = useState('');
  const [selectedDeck, setSelectedDeck] = useState<DeckId | 'All'>('All');
  const [selectedLens, setSelectedLens] = useState<SampradayaLens>('All');
  const [page, setPage] = useState(1);

  const filteredCharacters = useMemo(
    () => filterDeckCharacters({ query, deckId: selectedDeck, lens: selectedLens }),
    [query, selectedDeck, selectedLens]
  );

  useEffect(() => {
    setPage(1);
  }, [query, selectedDeck, selectedLens]);

  const totalPages = Math.max(1, Math.ceil(filteredCharacters.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pagedCharacters = filteredCharacters.slice(startIdx, startIdx + PAGE_SIZE);

  const deckCounts = useMemo(() => {
    const map = new Map<DeckId, number>();
    for (const c of COSMOS_CHARACTERS) {
      map.set(c.deckId, (map.get(c.deckId) ?? 0) + 1);
    }
    return map;
  }, []);

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    setPage(clamped);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section aria-label="The Deck" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2 border-b border-[#D4AF37]/25 pb-5">
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
          The Deck
        </h1>
        <p className="font-prose text-base text-[#665649] dark:text-[#B0A394]">
          Every character, deity, ṛṣi, and ācārya in the Living Cosmos. Filter by constellation deck, Sampradaya lens, or name.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="deck-filter-search" className="sr-only">
              Filter cards by name
            </label>
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#665649] dark:text-[#B0A394]" />
            <input
              id="deck-filter-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by name, Sanskrit, or story..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#D4AF37]/35 bg-white/85 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] focus:outline-none focus:ring-2 focus:ring-[#C85A17] dark:focus:ring-[#E59A3C]"
            />
          </div>

          {/* Sampradaya Lens Selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            {SAMPRADAYA_LENSES.map((lens) => (
              <button
                key={lens}
                type="button"
                onClick={() => setSelectedLens(lens)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  selectedLens === lens
                    ? 'border-[#C85A17] dark:border-[#E59A3C] bg-[#C85A17]/10 dark:bg-[#E59A3C]/15 text-[#C85A17] dark:text-[#E59A3C]'
                    : 'border-[#D4AF37]/25 bg-white/70 dark:bg-[#1B1613] text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1]'
                }`}
              >
                {lens}
              </button>
            ))}
          </div>
        </div>

        {/* Deck Buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedDeck('All')}
            aria-pressed={selectedDeck === 'All'}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              selectedDeck === 'All'
                ? 'bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C]'
                : 'border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C]'
            }`}
          >
            All · {COSMOS_CHARACTERS.length}
          </button>

          {DECK_DEFINITIONS.map((deck) => {
            const count = deckCounts.get(deck.id) ?? 0;
            const active = selectedDeck === deck.id;
            return (
              <button
                key={deck.id}
                type="button"
                onClick={() => setSelectedDeck(deck.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C]'
                    : 'border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: deck.darkColor }}
                />
                <span>
                  {deck.name} · {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count + Top Page Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#665649] dark:text-[#B0A394] tabular-nums">
          {filteredCharacters.length === 0
            ? `Showing 0 of ${COSMOS_CHARACTERS.length} cards`
            : `Showing ${startIdx + 1}–${Math.min(startIdx + PAGE_SIZE, filteredCharacters.length)} of ${filteredCharacters.length} matching cards (${COSMOS_CHARACTERS.length} total)`}
        </p>

        {totalPages > 1 && (
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => goToPage(safePage - 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            <span className="font-mono-tabular text-[#665649] dark:text-[#B0A394] px-1">
              Page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => goToPage(safePage + 1)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Cards Grid */}
      {filteredCharacters.length === 0 ? (
        <div className="rounded-xl border border-[#D4AF37]/30 bg-white/75 dark:bg-[#1B1613] p-10 text-center space-y-2">
          <p className="font-display text-2xl text-[#23170F] dark:text-[#F2ECE1]">
            No matching cards in this deck
          </p>
          <p className="text-sm text-[#665649] dark:text-[#B0A394]">
            Try clearing the text search or switching the Sampradaya lens back to All.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {pagedCharacters.map((char) => (
            <CharacterCardTile
              key={char.id}
              character={char}
              onClick={() => onSelectCharacter(char.id)}
            />
          ))}
        </div>
      )}

      {/* Bottom Pagination Bar */}
      {totalPages > 1 && (
        <nav aria-label="Deck pagination" className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => goToPage(safePage - 1)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] text-xs font-medium text-[#23170F] dark:text-[#F2ECE1] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>
          <span className="px-3 py-1.5 text-xs font-mono-tabular text-[#665649] dark:text-[#B0A394]">
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => goToPage(safePage + 1)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] text-xs font-medium text-[#23170F] dark:text-[#F2ECE1] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </nav>
      )}
    </section>
  );
};
