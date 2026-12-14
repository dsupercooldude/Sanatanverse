import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  Flag,
  GitBranch,
  Layers,
  Sparkles,
} from 'lucide-react';
import { UiLanguageCode } from '../types/scripture';
import {
  getCharacterById,
  getCharacterLinkCount,
  getDeckById,
  getGroupedConnections,
} from '../utils/cosmosEngine';
import { getLocalizedCharacterName, t } from '../utils/i18n';
import { DeckArtwork } from './DeckArtwork';
import { FeedbackModal } from './FeedbackModal';
import { LinkedProse } from './LinkedProse';

interface CharacterDetailViewProps {
  characterId: string;
  uiLanguage?: UiLanguageCode;
  onBackToUniverse: () => void;
  onBackToDeck: () => void;
  onSelectCharacter: (id: string) => void;
  onOpenStoryLink: (fromId: string, toId: string) => void;
  onOpenInUniverse: (id: string) => void;
  onOpenScriptureSource: (scriptureId?: string, chapterId?: string, citationQuery?: string) => void;
  onAskDharmaGuide: (characterName: string, summary: string) => void;
}

export const CharacterDetailView: React.FC<CharacterDetailViewProps> = ({
  characterId,
  uiLanguage = 'en',
  onBackToUniverse,
  onBackToDeck,
  onSelectCharacter,
  onOpenStoryLink,
  onOpenInUniverse,
  onOpenScriptureSource,
  onAskDharmaGuide,
}) => {
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const character = getCharacterById(characterId);
  if (!character) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="font-display text-3xl text-[#23170F] dark:text-[#F2ECE1]">
          Card not found
        </p>
        <button
          type="button"
          onClick={onBackToDeck}
          className="px-4 py-2 rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-sm font-semibold cursor-pointer"
        >
          Browse The Deck
        </button>
      </div>
    );
  }

  const deck = getDeckById(character.deckId);
  const linkCount = getCharacterLinkCount(character.id);
  const connectionGroups = getGroupedConnections(character.id);

  return (
    <article className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Top Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/25 pb-4 text-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToUniverse}
            className="inline-flex items-center gap-1.5 text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Universe</span>
          </button>
          <span aria-hidden="true" className="text-[#D4AF37]/50">
            ·
          </span>
          <button
            type="button"
            onClick={onBackToDeck}
            className="text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] cursor-pointer"
          >
            {t(uiLanguage, 'nav_deck')}
          </button>
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono-tabular text-[#665649] dark:text-[#B0A394]">
            {deck.name} · {character.cardNumber} · ✦ {linkCount} connections
          </span>
          <button
            type="button"
            onClick={() => setFeedbackOpen(true)}
            className="inline-flex items-center gap-1 text-[#665649] dark:text-[#B0A394] hover:text-[#C85A17] dark:hover:text-[#E59A3C] cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>{t(uiLanguage, 'spotted_error')}</span>
          </button>
        </div>
      </div>

      {/* Main Dossier Split */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Artwork & Card Plate */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-[#D4AF37]/35 bg-white/90 dark:bg-[#1B1613] overflow-hidden">
            <div className="aspect-[4/3] w-full">
              <DeckArtwork character={character} deck={deck} className="w-full h-full" />
            </div>
            <div className="p-4 border-t border-[#D4AF37]/20 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#665649] dark:text-[#B0A394]">
                <span>{deck.sanskritName}</span>
                <span className="font-mono-tabular">{character.cardNumber}</span>
              </div>
              {character.artAttribution && (
                <p className="text-[11px] leading-snug text-[#665649]/85 dark:text-[#B0A394]/85">
                  {character.artAttribution}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenInUniverse(character.id)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-xs font-semibold hover:opacity-95 whitespace-nowrap cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>Locate in Universe</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenStoryLink(character.id, character.id === 'hanuman' ? 'ganesha' : 'hanuman')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#D4AF37]/40 bg-white/80 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] text-xs font-medium hover:border-[#C85A17] dark:hover:border-[#E59A3C] whitespace-nowrap cursor-pointer"
            >
              <GitBranch className="w-4 h-4 text-[#C85A17] dark:text-[#E59A3C]" />
              <span>Connect to another</span>
            </button>
          </div>
        </div>

        {/* Biography & Attributes */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#C85A17] dark:text-[#E59A3C]">
              {deck.name} · {character.lenses.filter((l) => l !== 'All').join(' · ')}
            </p>
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                {getLocalizedCharacterName(character, uiLanguage)}
              </h1>
              <span className="font-devanagari text-2xl text-[#665649] dark:text-[#B0A394]">
                {character.sanskrit}
              </span>
            </div>
            <p className="font-prose italic text-lg text-[#23170F]/85 dark:text-[#F2ECE1]/85 leading-relaxed pt-1">
              <LinkedProse
                text={character.hook}
                excludeCharacterId={character.id}
                onSelectCharacter={onSelectCharacter}
              />
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-prose text-base leading-relaxed text-[#23170F]/90 dark:text-[#F2ECE1]/90">
              <LinkedProse
                text={character.biography}
                excludeCharacterId={character.id}
                onSelectCharacter={onSelectCharacter}
              />
            </p>
            <p className="text-[11px] text-[#665649] dark:text-[#B0A394]">
              Tip: Click highlighted character names to jump directly, or hover/tap dotted Sanskrit terms for definitions.
            </p>
          </div>

          {/* Key Attributes */}
          <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3 border-t border-b border-[#D4AF37]/25 py-5 text-sm">
            {character.attributes.map((attr) => (
              <div key={attr.label}>
                <dt className="text-xs uppercase tracking-wider text-[#665649] dark:text-[#B0A394]">
                  {attr.label}
                </dt>
                <dd className="text-[#23170F] dark:text-[#F2ECE1] font-medium mt-0.5">
                  {attr.value}
                </dd>
              </div>
            ))}
          </dl>

          <button
            type="button"
            onClick={() => onAskDharmaGuide(character.name, `${character.hook} ${character.biography}`)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D4AF37]/40 bg-white/80 dark:bg-[#1B1613] text-xs font-medium text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C] cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
            <span>Ask Dharma Guide about {character.name}</span>
          </button>
        </div>
      </div>

      {/* How Different Traditions View This Figure */}
      {character.traditionViews && character.traditionViews.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#D4AF37]/25 pb-3">
            <Layers className="w-4 h-4 text-[#C85A17] dark:text-[#E59A3C]" />
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
              {t(uiLanguage, 'tradition_views')}
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {character.traditionViews.map((tv) => (
              <div
                key={tv.tradition}
                className="rounded-xl border border-[#D4AF37]/25 bg-white/80 dark:bg-[#1B1613] p-5 space-y-2"
              >
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C85A17] dark:text-[#E59A3C]">
                  {tv.tradition}
                </h3>
                <p className="font-prose text-sm leading-relaxed text-[#23170F]/90 dark:text-[#F2ECE1]/90">
                  <LinkedProse
                    text={tv.summary}
                    excludeCharacterId={character.id}
                    onSelectCharacter={onSelectCharacter}
                  />
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Grouped Connections ("Tap How -> for the full story") */}
      <section className="space-y-6">
        <div className="border-b border-[#D4AF37]/25 pb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-3xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
            Connections
          </h2>
          <span className="text-xs text-[#665649] dark:text-[#B0A394]">
            {linkCount} threads · Click “How →” to read the connected story
          </span>
        </div>

        <div className="space-y-8">
          {connectionGroups.map((group) => (
            <div key={group.groupLabel} className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C85A17] dark:text-[#E59A3C]">
                {group.groupLabel} · {group.items.length}
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {group.items.map(({ edge, partner, relationLabel }) => (
                  <div
                    key={edge.id}
                    className="rounded-xl border border-[#D4AF37]/25 bg-white/80 dark:bg-[#1B1613] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectCharacter(partner.id)}
                          className="font-display text-xl font-semibold text-[#23170F] dark:text-[#F2ECE1] hover:text-[#C85A17] dark:hover:text-[#E59A3C] cursor-pointer"
                        >
                          {getLocalizedCharacterName(partner, uiLanguage)}{' '}
                          <span className="font-devanagari text-sm font-normal text-[#665649] dark:text-[#B0A394]">
                            {partner.sanskrit}
                          </span>
                        </button>
                      </div>
                      <p className="text-xs italic text-[#C85A17] dark:text-[#E59A3C]">
                        {relationLabel}
                      </p>
                      <p className="text-xs sm:text-sm text-[#665649] dark:text-[#B0A394] leading-relaxed">
                        <LinkedProse
                          text={edge.story}
                          excludeCharacterId={character.id}
                          onSelectCharacter={onSelectCharacter}
                        />
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#D4AF37]/15 text-xs">
                      <button
                        type="button"
                        onClick={() => onOpenStoryLink(character.id, partner.id)}
                        className="inline-flex items-center gap-1 font-semibold text-[#C85A17] dark:text-[#E59A3C] hover:underline cursor-pointer"
                      >
                        <span>How</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[11px] text-[#665649] dark:text-[#B0A394] truncate max-w-[65%]">
                        {edge.sources[0]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Primary Scripture Sources */}
      <section className="space-y-4 border-t border-[#D4AF37]/25 pt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
            Primary Scripture Sources
          </h2>
          <button
            type="button"
            onClick={() => setFeedbackOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs text-[#665649] dark:text-[#B0A394] hover:text-[#C85A17] dark:hover:text-[#E59A3C] cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>{t(uiLanguage, 'spotted_error')}</span>
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {character.sources.map((src) => {
            const clickable = Boolean(src.scriptureId || src.citationQuery);
            return clickable ? (
              <button
                key={src.label}
                type="button"
                onClick={() => onOpenScriptureSource(src.scriptureId, src.chapterId, src.citationQuery)}
                className="text-left px-4 py-3 rounded-xl border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] hover:border-[#C85A17] dark:hover:border-[#E59A3C] flex items-center justify-between gap-3 cursor-pointer"
              >
                <span className="text-sm font-medium text-[#23170F] dark:text-[#F2ECE1]">
                  {src.label}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C85A17] dark:text-[#E59A3C] shrink-0">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Open in Reader</span>
                </span>
              </button>
            ) : (
              <div
                key={src.label}
                className="px-4 py-3 rounded-xl border border-[#D4AF37]/20 bg-white/60 dark:bg-[#1B1613]/60 text-sm text-[#665649] dark:text-[#B0A394]"
              >
                {src.label}
              </div>
            );
          })}
        </div>
      </section>

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        targetType="character"
        targetId={character.id}
        targetLabel={`${character.name} (${character.sanskrit})`}
      />
    </article>
  );
};

