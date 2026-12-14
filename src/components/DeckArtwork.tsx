import React, { useState } from 'react';
import { CosmosCharacter, DeckDefinition } from '../types/scripture';

interface DeckArtworkProps {
  character: CosmosCharacter;
  deck: DeckDefinition;
  className?: string;
}

function renderDeckMotifSvg(motif: DeckDefinition['motif']) {
  switch (motif) {
    case 'om':
    case 'sun':
      return (
        <svg viewBox="0 0 120 120" className="w-20 h-20 opacity-35" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="60" cy="60" r="36" />
          <circle cx="60" cy="60" r="18" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="60"
              y1="60"
              x2={60 + Math.cos((deg * Math.PI) / 180) * 50}
              y2={60 + Math.sin((deg * Math.PI) / 180) * 50}
              strokeDasharray="2 4"
            />
          ))}
        </svg>
      );
    case 'chakra':
      return (
        <svg viewBox="0 0 120 120" className="w-20 h-20 opacity-35" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="60" cy="60" r="40" />
          <circle cx="60" cy="60" r="24" />
          <circle cx="60" cy="60" r="7" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1={60 + Math.cos((deg * Math.PI) / 180) * 7}
              y1={60 + Math.sin((deg * Math.PI) / 180) * 7}
              x2={60 + Math.cos((deg * Math.PI) / 180) * 44}
              y2={60 + Math.sin((deg * Math.PI) / 180) * 44}
            />
          ))}
        </svg>
      );
    case 'trishul':
      return (
        <svg viewBox="0 0 120 120" className="w-20 h-20 opacity-35" fill="none" stroke="currentColor" strokeWidth="1.8">
          <line x1="60" y1="16" x2="60" y2="104" />
          <path d="M36 28 C36 52 84 52 84 28" />
          <path d="M48 64 L72 74 L48 84 L72 64 Z" />
        </svg>
      );
    case 'yantra':
      return (
        <svg viewBox="0 0 120 120" className="w-20 h-20 opacity-35" fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="60" cy="60" r="42" />
          <polygon points="60,22 94,80 26,80" />
          <polygon points="60,98 94,40 26,40" />
          <circle cx="60" cy="60" r="6" />
        </svg>
      );
    case 'bow':
      return (
        <svg viewBox="0 0 120 120" className="w-20 h-20 opacity-35" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M40 20 C76 42 76 78 40 100" />
          <line x1="40" y1="20" x2="40" y2="100" strokeDasharray="3 3" />
          <line x1="24" y1="60" x2="96" y2="60" />
          <polyline points="86,52 96,60 86,68" />
        </svg>
      );
    case 'conch':
      return (
        <svg viewBox="0 0 120 120" className="w-20 h-20 opacity-35" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M60 22 C82 22 94 42 90 66 C86 88 64 98 52 98 C38 98 30 82 34 62 C38 44 48 22 60 22 Z" />
          <path d="M60 36 C72 36 78 48 74 62 C70 76 58 80 50 74" />
          <circle cx="60" cy="56" r="5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 120" className="w-20 h-20 opacity-35" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="60" cy="60" r="38" />
          <path d="M60 26 C72 44 72 76 60 94 C48 76 48 44 60 26 Z" />
          <path d="M26 60 C44 48 76 48 94 60 C76 72 44 72 26 60 Z" />
        </svg>
      );
  }
}

export const DeckArtwork: React.FC<DeckArtworkProps> = ({ character, deck, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (character.image && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#1D1714] ${className}`}>
        <img
          src={character.image}
          alt={`${character.name} (${character.sanskrit})`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex flex-col items-center justify-center bg-[#EFE7D8] dark:bg-[#191411] text-[#23170F] dark:text-[#F2ECE1] ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle at 50% 42%, ${deck.darkColor}26 0%, transparent 70%)`,
      }}
    >
      <div
        className="pointer-events-none select-none flex items-center justify-center"
        style={{ color: deck.lightColor }}
      >
        {renderDeckMotifSvg(deck.motif)}
      </div>
      <span className="font-devanagari text-2xl sm:text-3xl font-semibold tracking-wide mt-1 opacity-90 select-none">
        {character.sanskrit}
      </span>
    </div>
  );
};
