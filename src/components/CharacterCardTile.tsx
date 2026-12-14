import React from 'react';
import { CosmosCharacter } from '../types/scripture';
import { getCharacterLinkCount, getDeckById } from '../utils/cosmosEngine';
import { DeckArtwork } from './DeckArtwork';

interface CharacterCardTileProps {
  character: CosmosCharacter;
  onClick?: () => void;
  compact?: boolean;
}

export const CharacterCardTile: React.FC<CharacterCardTileProps> = ({
  character,
  onClick,
  compact = false,
}) => {
  const deck = getDeckById(character.deckId);
  const links = getCharacterLinkCount(character.id);

  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={`group text-left w-full rounded-xl border border-[#D4AF37]/30 bg-white/90 dark:bg-[#1B1613] overflow-hidden transition-colors flex flex-col ${
        onClick
          ? 'hover:border-[#C85A17] dark:hover:border-[#E59A3C] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C85A17]'
          : ''
      }`}
    >
      {/* Top Archival Metadata Strip (Zero Pills) */}
      <div className="px-3.5 py-2 flex items-center justify-between gap-2 text-[11px] text-[#665649] dark:text-[#B0A394] border-b border-[#D4AF37]/15">
        <span className="inline-flex items-center gap-1.5 font-medium truncate">
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: deck.darkColor }}
          />
          <span className="truncate">{deck.name}</span>
        </span>
        <span className="font-mono-tabular shrink-0">{character.cardNumber}</span>
      </div>

      {/* Artwork Frame */}
      <div className={compact ? 'aspect-[16/10] w-full' : 'aspect-[4/3] w-full'}>
        <DeckArtwork character={character} deck={deck} className="w-full h-full" />
      </div>

      {/* Nameplate + Hook + Footer */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5 text-center">
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1] leading-tight group-hover:text-[#C85A17] dark:group-hover:text-[#E59A3C] transition-colors">
            {character.name}
          </h3>
          <p className="font-devanagari text-xs text-[#665649] dark:text-[#B0A394]">
            {character.sanskrit}
          </p>
          <p
            className={`font-prose italic text-xs sm:text-sm text-[#23170F]/85 dark:text-[#F2ECE1]/85 leading-relaxed pt-1 ${
              compact ? 'line-clamp-2' : 'line-clamp-3'
            }`}
          >
            {character.hook}
          </p>
        </div>

        <div className="pt-2 border-t border-[#D4AF37]/15 flex items-center justify-between text-[11px] text-[#665649] dark:text-[#B0A394]">
          <span className="tabular-nums font-medium">✦ {links} links</span>
          <span>Ārṣa Cosmos</span>
        </div>
      </div>
    </Wrapper>
  );
};
