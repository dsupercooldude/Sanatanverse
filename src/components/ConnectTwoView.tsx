import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Compass,
  Flag,
  GitBranch,
  Sparkles,
} from 'lucide-react';
import { COSMOS_CHARACTERS } from '../data/cosmos';
import {
  filterDeckCharacters,
  findShortestStoryPath,
  getCharacterById,
  StoryPathResult,
} from '../utils/cosmosEngine';
import { CharacterCardTile } from './CharacterCardTile';
import { FeedbackModal } from './FeedbackModal';
import { LinkedProse } from './LinkedProse';

interface ConnectTwoViewProps {
  initialFromId?: string | null;
  initialToId?: string | null;
  onSyncRoute: (fromId: string | null, toId: string | null) => void;
  onReadCharacter: (id: string) => void;
  onShowInUniverse: (thread: StoryPathResult) => void;
  onOpenCitation: (citationQuery: string) => void;
  onAskDharmaGuideAboutThread: (thread: StoryPathResult) => void;
}

const PRESET_PAIRS: { from: string; to: string; label: string }[] = [
  { from: 'hanuman', to: 'ganesha', label: 'Hanuman → Ganesha' },
  { from: 'krishna', to: 'narasimha', label: 'Krishna → Narasimha' },
  { from: 'hanuman', to: 'bhima', label: 'Hanuman → Bhima' },
  { from: 'ganesha', to: 'vyasa', label: 'Ganesha → Vyasa' },
  { from: 'ravana', to: 'shiva', label: 'Ravana → Shiva' },
  { from: 'dhruva', to: 'vishnu', label: 'Dhruva → Vishnu' },
  { from: 'sita', to: 'lakshmi', label: 'Sita → Lakshmi' },
  { from: 'adi_shankara', to: 'patanjali', label: 'Adi Shankara → Patanjali' },
  { from: 'karna', to: 'surya', label: 'Karna → Surya' },
  { from: 'madhvacharya', to: 'hanuman', label: 'Madhvacharya → Hanuman' },
];

interface CharacterPickerInputProps {
  id: string;
  label: string;
  placeholder: string;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

const CharacterPickerInput: React.FC<CharacterPickerInputProps> = ({
  id,
  label,
  placeholder,
  selectedId,
  onSelect,
}) => {
  const selectedChar = selectedId ? getCharacterById(selectedId) : undefined;
  const [text, setText] = useState(selectedChar?.name ?? '');
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    setText(selectedChar?.name ?? '');
  }, [selectedChar]);

  const suggestions = useMemo(() => {
    const q = text.trim();
    if (!q || (selectedChar && q.toLowerCase() === selectedChar.name.toLowerCase())) {
      return COSMOS_CHARACTERS.slice(0, 12);
    }
    return filterDeckCharacters({ query: q, deckId: 'All', lens: 'All' }).slice(0, 12);
  }, [text, selectedChar]);

  return (
    <div className="relative flex-1">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        type="search"
        value={text}
        placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 160)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && suggestions.length > 0) {
            e.preventDefault();
            const pick = suggestions[0];
            onSelect(pick.id);
            setText(pick.name);
            setFocused(false);
          }
        }}
        onChange={(e) => {
          const val = e.target.value;
          setText(val);
          if (!val.trim()) {
            onSelect(null);
            return;
          }
          const exact = COSMOS_CHARACTERS.find(
            (c) => c.name.toLowerCase() === val.trim().toLowerCase()
          );
          if (exact) {
            onSelect(exact.id);
          }
        }}
        className="w-full px-4 py-3 text-sm rounded-xl border border-[#D4AF37]/35 bg-white/90 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] placeholder:text-[#665649]/70 dark:placeholder:text-[#B0A394]/60 focus:outline-none focus:ring-2 focus:ring-[#C85A17] dark:focus:ring-[#E59A3C]"
      />

      {focused && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-xl border border-[#D4AF37]/35 bg-[#FAF7F2] dark:bg-[#1B1613] shadow-xl max-h-64 overflow-y-auto py-1">
          <div className="px-3.5 py-1 text-[10px] uppercase tracking-wider text-[#665649] dark:text-[#B0A394] border-b border-[#D4AF37]/15">
            Search across {COSMOS_CHARACTERS.length.toLocaleString()} figures
          </div>
          {suggestions.map((char) => (
            <button
              key={char.id}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onSelect(char.id);
                setText(char.name);
                setFocused(false);
              }}
              className="w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-[#C85A17]/10 dark:hover:bg-[#E59A3C]/15 text-[#23170F] dark:text-[#F2ECE1] cursor-pointer"
            >
              <span className="font-medium truncate">
                {char.name}{' '}
                <span className="font-devanagari text-[#665649] dark:text-[#B0A394]">
                  {char.sanskrit}
                </span>
              </span>
              <span className="text-[11px] text-[#665649] dark:text-[#B0A394] shrink-0">{char.cardNumber}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const ConnectTwoView: React.FC<ConnectTwoViewProps> = ({
  initialFromId = null,
  initialToId = null,
  onSyncRoute,
  onReadCharacter,
  onShowInUniverse,
  onOpenCitation,
  onAskDharmaGuideAboutThread,
}) => {
  const [fromId, setFromId] = useState<string | null>(initialFromId);
  const [toId, setToId] = useState<string | null>(initialToId);
  const [showAltThread, setShowAltThread] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  useEffect(() => {
    setFromId(initialFromId ?? null);
    setToId(initialToId ?? null);
    setShowAltThread(false);
  }, [initialFromId, initialToId]);

  const updatePair = (nextFrom: string | null, nextTo: string | null) => {
    setFromId(nextFrom);
    setToId(nextTo);
    setShowAltThread(false);
    onSyncRoute(nextFrom, nextTo);
  };

  const thread = useMemo(() => {
    if (!fromId || !toId) return null;
    return findShortestStoryPath(fromId, toId);
  }, [fromId, toId]);

  const activeSteps =
    showAltThread && thread?.alternateSteps ? thread.alternateSteps : thread?.steps ?? [];

  return (
    <section
      aria-label="Connect two characters"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8"
    >
      <div className="space-y-2 border-b border-[#D4AF37]/25 pb-5">
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
          Connect any two
        </h1>
        <p className="font-prose text-base text-[#665649] dark:text-[#B0A394]">
          Choose any two deities, sages, or epic figures. Discover the shortest chain of scripture-backed stories linking them.
        </p>
      </div>

      {/* Dual Autocomplete Picker + Swap */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <CharacterPickerInput
          id="connect-first-character"
          label="First character"
          placeholder="From: start typing a name (e.g. Hanuman)..."
          selectedId={fromId}
          onSelect={(id) => updatePair(id, toId)}
        />

        <button
          type="button"
          onClick={() => updatePair(toId, fromId)}
          aria-label="Swap the two characters"
          title="Swap characters"
          className="self-center w-11 h-11 inline-flex items-center justify-center rounded-full border border-[#D4AF37]/40 bg-white/85 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C] shrink-0 cursor-pointer"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </button>

        <CharacterPickerInput
          id="connect-second-character"
          label="Second character"
          placeholder="To: and another (e.g. Ganesha)..."
          selectedId={toId}
          onSelect={(id) => updatePair(fromId, id)}
        />
      </div>

      {/* Curated Preset Threads */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="italic text-[#665649] dark:text-[#B0A394] mr-1">try:</span>
        {PRESET_PAIRS.map((preset) => {
          const isCurrent = fromId === preset.from && toId === preset.to;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => updatePair(preset.from, preset.to)}
              className={`px-3 py-1.5 rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                isCurrent
                  ? 'border-[#C85A17] dark:border-[#E59A3C] bg-[#C85A17]/10 dark:bg-[#E59A3C]/15 text-[#C85A17] dark:text-[#E59A3C] font-semibold'
                  : 'border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C]'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Empty Prompt State OR Resolved Story Thread */}
      {!thread ? (
        <div className="rounded-xl border border-dashed border-[#D4AF37]/40 bg-white/60 dark:bg-[#1B1613]/60 py-14 px-6 text-center space-y-2">
          <p className="font-display text-2xl italic text-[#23170F] dark:text-[#F2ECE1]">
            Pick two cards to find their thread
          </p>
          <p className="text-sm text-[#665649] dark:text-[#B0A394]">
            Deities, Ṛṣis, warriors, Navagrahas, or Ācāryas—every pair links together across Sanatan Dharma lore.
          </p>
        </div>
      ) : thread.stepCount === 0 ? (
        <div className="rounded-xl border border-[#D4AF37]/35 bg-white/80 dark:bg-[#1B1613] p-8 text-center space-y-3">
          <p className="font-display text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
            {thread.from.name} ({thread.from.sanskrit})
          </p>
          <p className="text-sm text-[#665649] dark:text-[#B0A394]">
            You selected the same figure on both sides. Pick a different second character—or click below to read {thread.from.name}’s full dossier.
          </p>
          <button
            type="button"
            onClick={() => onReadCharacter(thread.from.id)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-xs font-semibold cursor-pointer"
          >
            Open {thread.from.name} Dossier
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start pt-2">
          {/* Left Character Card */}
          <div className="lg:col-span-3 lg:sticky lg:top-6">
            <CharacterCardTile
              character={thread.from}
              onClick={() => onReadCharacter(thread.from.id)}
            />
          </div>

          {/* Center Story Thread Timeline */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/25 pb-4">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                  {thread.from.name} → {thread.to.name}
                </h2>
                <p className="text-xs font-medium text-[#C85A17] dark:text-[#E59A3C] mt-1 tabular-nums">
                  {activeSteps.length} {activeSteps.length === 1 ? 'step' : 'steps'} apart
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {thread.alternateSteps && (
                  <button
                    type="button"
                    onClick={() => setShowAltThread((v) => !v)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#D4AF37]/35 bg-white/80 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C] cursor-pointer"
                  >
                    {showAltThread ? 'Show shortest thread' : 'View alternate thread'}
                  </button>
                )}
              </div>
            </div>

            {/* Step-by-Step Story Cards */}
            <ol className="space-y-6">
              {activeSteps.map((step, idx) => (
                <li
                  key={`${step.edge.id}-${idx}`}
                  className="rounded-xl border border-[#D4AF37]/30 bg-white/85 dark:bg-[#1B1613] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#665649] dark:text-[#B0A394]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular font-semibold text-[#C85A17] dark:text-[#E59A3C]">
                        Step {idx + 1} · {step.edge.groupLabel}
                      </span>
                      <span className="px-2 py-0.5 rounded border border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#110E0C] text-[11px] font-medium text-[#23170F] dark:text-[#F2ECE1]">
                        {step.edge.relationType}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 font-medium text-[#23170F] dark:text-[#F2ECE1]">
                      <button
                        type="button"
                        onClick={() => onReadCharacter(step.fromChar.id)}
                        className="hover:text-[#C85A17] dark:hover:text-[#E59A3C] underline underline-offset-2 cursor-pointer"
                      >
                        {step.fromChar.name}
                      </button>
                      <span aria-hidden="true">→</span>
                      <button
                        type="button"
                        onClick={() => onReadCharacter(step.toChar.id)}
                        className="hover:text-[#C85A17] dark:hover:text-[#E59A3C] underline underline-offset-2 cursor-pointer"
                      >
                        {step.toChar.name}
                      </button>
                    </div>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                    {step.edge.headline}
                  </h3>

                  <p className="text-xs italic text-[#665649] dark:text-[#B0A394]">
                    {step.fromChar.name} ↔ {step.toChar.name}: {step.relationSummary}
                  </p>

                  <div className="rounded-lg border border-[#D4AF37]/20 bg-[#FAF7F2]/80 dark:bg-[#110E0C]/70 p-4">
                    <p className="font-prose text-sm sm:text-[15px] leading-relaxed text-[#23170F] dark:text-[#F2ECE1]">
                      <LinkedProse
                        text={step.edge.story}
                        onSelectCharacter={onReadCharacter}
                      />
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#665649] dark:text-[#B0A394]">
                    <span>
                      Sources: <span className="text-[#23170F] dark:text-[#F2ECE1]">{step.edge.sources.join(' · ')}</span>
                    </span>
                    {step.edge.scriptureCitation && (
                      <button
                        type="button"
                        onClick={() => onOpenCitation(step.edge.scriptureCitation!)}
                        className="inline-flex items-center gap-1 font-medium text-[#C85A17] dark:text-[#E59A3C] hover:underline cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Read {step.edge.scriptureCitation}</span>
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            {/* Thread Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onShowInUniverse(thread)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-xs font-semibold hover:opacity-95 cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Show this thread in Universe</span>
              </button>

              <button
                type="button"
                onClick={() => onAskDharmaGuideAboutThread(thread)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#D4AF37]/40 bg-white/80 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] text-xs font-medium hover:border-[#C85A17] dark:hover:border-[#E59A3C] cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#C85A17] dark:text-[#E59A3C]" />
                <span>Ask Dharma Guide about this connection</span>
              </button>

              <button
                type="button"
                onClick={() => setFeedbackOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs text-[#665649] dark:text-[#B0A394] hover:text-[#C85A17] dark:hover:text-[#E59A3C] cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Spotted an error?</span>
              </button>
            </div>

            {/* Mutual Connections ("Both are connected to") */}
            {thread.mutualNeighbors.length > 0 && (
              <div className="rounded-xl border border-[#D4AF37]/25 bg-white/70 dark:bg-[#1B1613]/70 p-4 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#665649] dark:text-[#B0A394] flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
                  <span>Both are connected directly to</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {thread.mutualNeighbors.map((neighbor) => (
                    <button
                      key={neighbor.id}
                      type="button"
                      onClick={() => onReadCharacter(neighbor.id)}
                      className="px-3 py-1.5 rounded-lg border border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#110E0C] text-xs font-medium text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C] cursor-pointer"
                    >
                      {neighbor.name} ({neighbor.sanskrit})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Character Card */}
          <div className="lg:col-span-3 lg:sticky lg:top-6">
            <CharacterCardTile
              character={thread.to}
              onClick={() => onReadCharacter(thread.to.id)}
            />
          </div>
        </div>
      )}

      {thread && (
        <FeedbackModal
          open={feedbackOpen}
          onClose={() => setFeedbackOpen(false)}
          targetType="story"
          targetId={`${thread.from.id}-${thread.to.id}`}
          targetLabel={`${thread.from.name} → ${thread.to.name}`}
        />
      )}
    </section>
  );
};
