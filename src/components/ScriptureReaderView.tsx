import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Columns3,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Flag,
  Layers,
  ListTree,
  Rows3,
  Share2,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { getCanonicalStructureForScripture } from '../data/canonicalStructure';
import { buildChapterChunkPayload } from '../data/corpusMetadata';
import { SCRIPTURES_VERSES } from '../data/scriptures';
import { MASTER_TAXONOMY } from '../data/taxonomy';
import { resolveCitation } from '../utils/scriptureEngine';
import {
  BookmarkRecord,
  ChapterChunkPayload,
  FontSizeScale,
  ReaderSettings,
  UiLanguageCode,
  Verse,
  WordMeaning,
} from '../types/scripture';
import { parseSwaraSegments, playSwaraContour, stopSwaraChant } from '../utils/ambientAudio';
import { loadChapterChunk } from '../utils/corpusClient';
import {
  buildVersesCsv,
  buildVersesJson,
  buildVersesMarkdown,
  triggerClientDownload,
} from '../utils/corpusExport';
import { getCharacterById } from '../utils/cosmosEngine';
import { getLocalizedCharacterName, t } from '../utils/i18n';
import { FeedbackModal } from './FeedbackModal';

interface ScriptureReaderViewProps {
  selectedScriptureId: string;
  selectedChapterId: string;
  highlightedVerseId: string | null;
  onSelectScripture: (scriptureId: string, chapterId?: string) => void;
  settings: ReaderSettings;
  onUpdateSettings: (patch: Partial<ReaderSettings>) => void;
  bookmarks: BookmarkRecord[];
  onToggleBookmark: (verse: Verse) => void;
  onOpenVerseCard: (verse: Verse) => void;
  onAskAboutVerse: (verse: Verse) => void;
  uiLanguage?: UiLanguageCode;
  onSelectCharacter?: (id: string) => void;
  onOpenInUniverse?: (id: string) => void;
}

const FONT_SCALE_CLASSES: Record<FontSizeScale, { sanskrit: string; prose: string }> = {
  S: { sanskrit: 'text-lg sm:text-xl', prose: 'text-sm' },
  M: { sanskrit: 'text-xl sm:text-2xl', prose: 'text-base' },
  L: { sanskrit: 'text-2xl sm:text-3xl', prose: 'text-lg' },
  XL: { sanskrit: 'text-3xl sm:text-4xl', prose: 'text-xl' },
};

export const ScriptureReaderView: React.FC<ScriptureReaderViewProps> = ({
  selectedScriptureId,
  selectedChapterId,
  highlightedVerseId,
  onSelectScripture,
  settings,
  onUpdateSettings,
  bookmarks,
  onToggleBookmark,
  onOpenVerseCard,
  onAskAboutVerse,
  uiLanguage = 'en',
  onSelectCharacter,
  onOpenInUniverse,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedPadachheda, setExpandedPadachheda] = useState<Record<string, boolean>>({});
  const [selectedWordByVerse, setSelectedWordByVerse] = useState<Record<string, WordMeaning | null>>({});
  const [indexDrawerOpen, setIndexDrawerOpen] = useState(false);

  const [chantingVerseId, setChantingVerseId] = useState<string | null>(null);
  const [activeSwaraWordIdx, setActiveSwaraWordIdx] = useState<number | null>(null);
  const [feedbackVerse, setFeedbackVerse] = useState<Verse | null>(null);
  const [showCanonDivisions, setShowCanonDivisions] = useState(false);

  const readableScriptures = useMemo(
    () =>
      MASTER_TAXONOMY.filter((s) =>
        SCRIPTURES_VERSES.some((v) => v.scriptureId === s.id)
      ),
    []
  );

  const currentScripture =
    readableScriptures.find((s) => s.id === selectedScriptureId) ?? readableScriptures[0];

  const availableChapters = currentScripture.chapters;
  const activeChapter =
    availableChapters.find((c) => c.id === selectedChapterId) ?? availableChapters[0];
  const activeChapterId = activeChapter?.id ?? '';

  // Immediate synchronous fallback + async chapter chunk load (/api/corpus -> localStorage -> fallback)
  const syncChunk = useMemo(
    () => buildChapterChunkPayload(currentScripture.id, activeChapterId),
    [currentScripture.id, activeChapterId]
  );

  const [loadedChunk, setLoadedChunk] = useState<ChapterChunkPayload | null>(syncChunk);
  const [chunkSource, setChunkSource] = useState<string>('sync');

  useEffect(() => {
    setLoadedChunk(syncChunk);
    setChunkSource('sync');
    setSelectedWordByVerse({});
    stopSwaraChant();
    setChantingVerseId(null);
    setActiveSwaraWordIdx(null);

    let cancelled = false;
    void loadChapterChunk(currentScripture.id, activeChapterId).then((res) => {
      if (!cancelled && res.payload) {
        setLoadedChunk(res.payload);
        setChunkSource(res.source);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [currentScripture.id, activeChapterId, syncChunk]);

  useEffect(() => {
    return () => {
      stopSwaraChant();
    };
  }, []);

  useEffect(() => {
    if (!highlightedVerseId) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`verse-${highlightedVerseId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedVerseId, selectedScriptureId, selectedChapterId]);

  const verses = useMemo(() => {
    if (loadedChunk && loadedChunk.verses.length > 0) return loadedChunk.verses;
    const byScripture = SCRIPTURES_VERSES.filter((v) => v.scriptureId === currentScripture.id);
    if (!activeChapter) return byScripture;
    const byChapter = byScripture.filter((v) => v.chapterId === activeChapter.id);
    return byChapter.length > 0 ? byChapter : byScripture;
  }, [loadedChunk, currentScripture.id, activeChapter]);

  const contextBrief = loadedChunk?.contextBrief;

  const handleCopyCitation = async (verse: Verse) => {
    const extraLines = [
      verse.hinglish ? `Hinglish: ${verse.hinglish}` : '',
      verse.urdu ? `Urdu: ${verse.urdu}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    const text = `${verse.citation}\n${verse.sanskrit}\n${verse.iast}\n\nHindi: ${verse.hindi}${extraLines ? `\n${extraLines}` : ''}\nEnglish: ${verse.english}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(verse.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(verse.id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const togglePadachhedaForVerse = (verseId: string) => {
    setExpandedPadachheda((prev) => ({
      ...prev,
      [verseId]: prev[verseId] === undefined ? !settings.showPadachheda : !prev[verseId],
    }));
  };

  const handleToggleSwaraChant = (verse: Verse) => {
    if (!verse.sanskritSwara) return;
    if (chantingVerseId === verse.id) {
      stopSwaraChant();
      setChantingVerseId(null);
      setActiveSwaraWordIdx(null);
      return;
    }
    const segments = parseSwaraSegments(verse.sanskritSwara);
    setChantingVerseId(verse.id);
    playSwaraContour(
      segments,
      (idx) => setActiveSwaraWordIdx(idx),
      () => {
        setChantingVerseId(null);
        setActiveSwaraWordIdx(null);
      }
    );
  };

  const sizeClass = FONT_SCALE_CLASSES[settings.fontSize];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Scripture Selector */}
      <div className="rounded-xl border border-[#D4AF37]/30 bg-white/85 dark:bg-[#1B1613] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#665649] dark:text-[#B0A394]">
              <span className="font-mono-tabular font-semibold text-[#C85A17] dark:text-[#E59A3C]">
                {currentScripture.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentScripture.category}</span>
              <span aria-hidden="true">·</span>
              <span>{currentScripture.traditionRishi}</span>
              {chunkSource !== 'sync' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-[11px]">chunk: {chunkSource}</span>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                {currentScripture.title}
              </h1>
              <span className="font-devanagari text-xl text-[#665649] dark:text-[#B0A394]">
                {currentScripture.sanskritTitle}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center lg:justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIndexDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-[#D4AF37]/35 bg-[#FAF7F2] dark:bg-[#110E0C] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ListTree className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
              <span>Corpus Drawer</span>
            </button>

            <label htmlFor="reader-scripture-select" className="sr-only">
              Select Scripture
            </label>
            <select
              id="reader-scripture-select"
              value={currentScripture.id}
              onChange={(e) => onSelectScripture(e.target.value)}
              className="max-w-[210px] px-3 py-2 text-xs font-medium rounded-lg border border-[#D4AF37]/35 bg-[#FAF7F2] dark:bg-[#110E0C] text-[#23170F] dark:text-[#F2ECE1] focus:outline-none focus:ring-1 focus:ring-[#C85A17]"
            >
              {readableScriptures.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} · {s.title}
                </option>
              ))}
            </select>

            {availableChapters.length > 0 && (
              <>
                <label htmlFor="reader-chapter-select" className="sr-only">
                  Select Chapter
                </label>
                <select
                  id="reader-chapter-select"
                  value={activeChapter?.id ?? ''}
                  onChange={(e) => onSelectScripture(currentScripture.id, e.target.value)}
                  className="max-w-[230px] px-3 py-2 text-xs font-medium rounded-lg border border-[#D4AF37]/35 bg-[#FAF7F2] dark:bg-[#110E0C] text-[#23170F] dark:text-[#F2ECE1] focus:outline-none focus:ring-1 focus:ring-[#C85A17]"
                >
                  {availableChapters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>
        </div>

        {/* Live Reader Toolbar */}
        <div className="pt-4 border-t border-[#D4AF37]/20 flex flex-wrap items-center justify-between gap-4">
          {/* Language & Swara Visibility Toggles */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: 'showSanskrit', label: 'Sanskrit' },
                { key: 'showSwaras', label: 'Vedic Swaras' },
                { key: 'showIast', label: 'IAST' },
                { key: 'showHindi', label: 'Hindi' },
                { key: 'showHinglish', label: 'Hinglish' },
                { key: 'showUrdu', label: 'Urdu (اردو)' },
                { key: 'showEnglish', label: 'English' },
                { key: 'showPlainEssence', label: t(uiLanguage, 'plain_essence') },
                { key: 'showPadachheda', label: 'Padachheda' },
              ] as const
            ).map((toggle) => {
              const active = settings[toggle.key];
              return (
                <button
                  key={toggle.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdateSettings({ [toggle.key]: !active })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#C85A17]/12 dark:bg-[#E59A3C]/18 border-[#C85A17]/50 dark:border-[#E59A3C]/50 text-[#C85A17] dark:text-[#E59A3C]'
                      : 'border-[#D4AF37]/25 text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1]'
                  }`}
                >
                  {toggle.label}
                </button>
              );
            })}
          </div>

          {/* Layout & Font Scale Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-md border border-[#D4AF37]/30 p-0.5 bg-[#FAF7F2] dark:bg-[#110E0C]">
              <button
                type="button"
                onClick={() => onUpdateSettings({ layout: 'stacked' })}
                aria-label="Stacked Classic Layout"
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  settings.layout === 'stacked'
                    ? 'bg-white dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] shadow-xs'
                    : 'text-[#665649] dark:text-[#B0A394]'
                }`}
              >
                <Rows3 className="w-3.5 h-3.5" />
                <span>Stacked</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ layout: 'columns' })}
                aria-label="Tri-Column Parallel Layout"
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  settings.layout === 'columns'
                    ? 'bg-white dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] shadow-xs'
                    : 'text-[#665649] dark:text-[#B0A394]'
                }`}
              >
                <Columns3 className="w-3.5 h-3.5" />
                <span>Parallel</span>
              </button>
            </div>

            <div className="inline-flex items-center rounded-md border border-[#D4AF37]/30 p-0.5 bg-[#FAF7F2] dark:bg-[#110E0C]">
              {(['S', 'M', 'L', 'XL'] as FontSizeScale[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onUpdateSettings({ fontSize: sz })}
                  className={`px-2 py-1 text-xs font-mono-tabular font-medium rounded transition-colors cursor-pointer ${
                    settings.fontSize === sz
                      ? 'bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C]'
                      : 'text-[#665649] dark:text-[#B0A394]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 rounded-md border border-[#D4AF37]/30 p-0.5 bg-[#FAF7F2] dark:bg-[#110E0C]">
              <span className="px-1.5 text-[11px] text-[#665649] dark:text-[#B0A394] inline-flex items-center gap-1">
                <Download className="w-3 h-3 text-[#C85A17] dark:text-[#E59A3C]" />
                <span>Export</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  triggerClientDownload(
                    `arsa-${currentScripture.id}-${activeChapterId || 'verses'}.json`,
                    buildVersesJson(verses),
                    'application/json;charset=utf-8'
                  )
                }
                className="px-2 py-1 text-[11px] font-mono-tabular font-medium rounded text-[#23170F] dark:text-[#F2ECE1] hover:bg-white dark:hover:bg-[#1B1613] cursor-pointer"
              >
                JSON
              </button>
              <button
                type="button"
                onClick={() =>
                  triggerClientDownload(
                    `arsa-${currentScripture.id}-${activeChapterId || 'verses'}.csv`,
                    buildVersesCsv(verses),
                    'text/csv;charset=utf-8'
                  )
                }
                className="px-2 py-1 text-[11px] font-mono-tabular font-medium rounded text-[#23170F] dark:text-[#F2ECE1] hover:bg-white dark:hover:bg-[#1B1613] cursor-pointer"
              >
                CSV
              </button>
              <button
                type="button"
                onClick={() =>
                  triggerClientDownload(
                    `arsa-${currentScripture.id}-${activeChapterId || 'verses'}.md`,
                    buildVersesMarkdown(verses, `${currentScripture.title} (${activeChapter?.title ?? 'Selection'})`),
                    'text/markdown;charset=utf-8'
                  )
                }
                className="px-2 py-1 text-[11px] font-mono-tabular font-medium rounded text-[#23170F] dark:text-[#F2ECE1] hover:bg-white dark:hover:bg-[#1B1613] cursor-pointer"
              >
                MD
              </button>
              <a
                href={`/api/export/concordance?format=csv&scriptureId=${currentScripture.id}`}
                download={`arsa-concordance-${currentScripture.id}.csv`}
                title={`Stream full ${currentScripture.title} canonical coordinate concordance`}
                className="px-2 py-1 text-[11px] font-mono-tabular font-medium rounded text-[#C85A17] dark:text-[#E59A3C] hover:bg-white dark:hover:bg-[#1B1613]"
              >
                Full Canon
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Context Before the Verse */}
      {contextBrief && (
        <section
          aria-label="Context Before the Verse"
          className="rounded-xl border border-[#D4AF37]/30 bg-[#F4EFE6]/75 dark:bg-[#171310] p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#C85A17] dark:text-[#E59A3C]">
              {t(uiLanguage, 'context_before_verse')}
            </h2>
            <span className="font-mono-tabular text-[11px] text-[#665649] dark:text-[#B0A394]">
              Format: {contextBrief.canonicalFormat} · {contextBrief.attribution}
            </span>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-[#665649] dark:text-[#B0A394]">
                Speaker → Listener
              </span>
              <span className="font-medium text-[#23170F] dark:text-[#F2ECE1]">
                {contextBrief.speaker} → {contextBrief.listener}
              </span>
            </div>
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-[#665649] dark:text-[#B0A394]">
                Setting
              </span>
              <span className="font-medium text-[#23170F] dark:text-[#F2ECE1]">
                {contextBrief.setting}
              </span>
            </div>
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-[#665649] dark:text-[#B0A394]">
                Why It Matters
              </span>
              <span className="text-[#23170F]/90 dark:text-[#F2ECE1]/90 leading-relaxed">
                {contextBrief.whyItMatters}
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Compact Expandable Canonical Grantha Divisions */}
      {(() => {
        const canonStruct = getCanonicalStructureForScripture(currentScripture.id);
        if (!canonStruct) return null;
        return (
          <section className="rounded-xl border border-[#D4AF37]/25 bg-white/75 dark:bg-[#1B1613]/85 px-5 py-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-[#665649] dark:text-[#B0A394]">
                <strong className="text-[#23170F] dark:text-[#F2ECE1]">Canonical Grantha Divisions:</strong>{' '}
                {canonStruct.title} · {canonStruct.totalCanonicalVerses.toLocaleString()} traditional verses
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={canonStruct.externalArchiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#665649] dark:text-[#B0A394] hover:text-[#C85A17] dark:hover:text-[#E59A3C] hover:underline"
                >
                  <span>{canonStruct.externalArchiveLabel}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setShowCanonDivisions((v) => !v)}
                  className="text-xs font-semibold text-[#C85A17] dark:text-[#E59A3C] hover:underline cursor-pointer"
                >
                  {showCanonDivisions
                    ? 'Hide Divisions'
                    : `Inspect All ${canonStruct.divisions.length} Divisions`}
                </button>
              </div>
            </div>
            {showCanonDivisions && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t border-[#D4AF37]/20">
                {canonStruct.divisions.map((div) => (
                  <div
                    key={div.id}
                    className="rounded-lg border border-[#D4AF37]/20 bg-[#FAF7F2]/80 dark:bg-[#110E0C]/80 p-3 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                        {div.name}
                      </span>
                      <span className="font-mono-tabular text-[11px] text-[#665649] dark:text-[#B0A394]">
                        ~{div.estimatedVerses.toLocaleString()} v.
                      </span>
                    </div>
                    <p className="text-[11px] text-[#665649] dark:text-[#B0A394]">
                      {div.subDivisionCount} {div.subDivisionsLabel} · {div.keyTheme}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      {div.featuredCitation ? (
                        <button
                          type="button"
                          onClick={() => {
                            const resolved = resolveCitation(div.featuredCitation!);
                            if (resolved) {
                              onSelectScripture(resolved.scripture.id, resolved.verse.chapterId);
                            }
                          }}
                          className="text-[11px] font-mono-tabular font-semibold text-[#C85A17] dark:text-[#E59A3C] hover:underline cursor-pointer"
                        >
                          Jump to {div.featuredCitation} →
                        </button>
                      ) : (
                        <span className="text-[10px] text-[#665649] dark:text-[#B0A394]">
                          Div. {div.number} Indexed
                        </span>
                      )}
                      <a
                        href={div.externalEditionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#665649] dark:text-[#B0A394] hover:text-[#C85A17] dark:hover:text-[#E59A3C] hover:underline"
                      >
                        <span>{div.externalEditionLabel}</span>
                        <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })()}

      {/* Verse Stream */}
      <div className="space-y-6">
        {verses.map((verse) => {
          const isBookmarked = bookmarks.some((b) => b.verseId === verse.id);
          const isHighlighted = highlightedVerseId === verse.id;
          const showPad =
            expandedPadachheda[verse.id] !== undefined
              ? expandedPadachheda[verse.id]
              : settings.showPadachheda;

          const sanskritToDisplay =
            settings.showSwaras && verse.sanskritSwara ? verse.sanskritSwara : verse.sanskrit;
          const swaraSegments =
            settings.showSwaras && verse.sanskritSwara
              ? parseSwaraSegments(verse.sanskritSwara)
              : null;
          const isChantingThis = chantingVerseId === verse.id;
          const activeWord = selectedWordByVerse[verse.id] ?? null;

          return (
            <article
              key={verse.id}
              id={`verse-${verse.id}`}
              className={`rounded-xl border p-6 sm:p-8 transition-colors ${
                isHighlighted
                  ? 'border-[#C85A17] dark:border-[#E59A3C] bg-white dark:bg-[#1F1915]'
                  : 'border-[#D4AF37]/30 bg-white/85 dark:bg-[#1B1613]'
              }`}
            >
              {/* Verse Metadata & Action Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D4AF37]/20">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#665649] dark:text-[#B0A394]">
                  <span className="font-mono-tabular font-semibold text-[#C85A17] dark:text-[#E59A3C]">
                    {verse.citation}
                  </span>
                  {verse.chhandas && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{verse.chhandas}</span>
                    </>
                  )}
                  {verse.rishi && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Rishi: {verse.rishi}</span>
                    </>
                  )}
                  {verse.devata && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Devata: {verse.devata}</span>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(verse)}
                    aria-label={isBookmarked ? `Remove bookmark ${verse.citation}` : `Bookmark ${verse.citation}`}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                      isBookmarked
                        ? 'border-[#C85A17] dark:border-[#E59A3C] bg-[#C85A17]/10 text-[#C85A17] dark:text-[#E59A3C]'
                        : 'border-[#D4AF37]/30 text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1]'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
                    <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyCitation(verse)}
                    aria-label={`Copy citation ${verse.citation}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#D4AF37]/30 text-xs font-medium text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] transition-colors cursor-pointer"
                  >
                    {copiedId === verse.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenVerseCard(verse)}
                    aria-label={`Create shareable verse card for ${verse.citation}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#D4AF37]/30 text-xs font-medium text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Verse Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFeedbackVerse(verse)}
                    aria-label={`Report issue on ${verse.citation}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#D4AF37]/30 text-xs text-[#665649] dark:text-[#B0A394] hover:text-[#C85A17] dark:hover:text-[#E59A3C] cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onAskAboutVerse(verse)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#C85A17]/10 dark:bg-[#E59A3C]/15 text-xs font-semibold text-[#C85A17] dark:text-[#E59A3C] hover:bg-[#C85A17]/20 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t(uiLanguage, 'ask_dharma_guide')}</span>
                  </button>
                </div>
              </div>

              {/* Verse Body: Stacked vs Tri-Column Parallel */}
              <div
                className={`pt-5 ${
                  settings.layout === 'columns'
                    ? 'grid lg:grid-cols-3 gap-6 items-start'
                    : 'space-y-4'
                }`}
              >
                {/* Column 1: Sanskrit + Swara Guide + IAST */}
                {(settings.showSanskrit || settings.showIast) && (
                  <div className="space-y-3">
                    {settings.showSanskrit && (
                      <p
                        className={`font-devanagari ${sizeClass.sanskrit} leading-[1.75] font-medium text-[#23170F] dark:text-[#F2ECE1]`}
                      >
                        {sanskritToDisplay}
                      </p>
                    )}

                    {/* Vedic Swara Chanting Guide (Udātta / Anudātta / Svarita) */}
                    {swaraSegments && swaraSegments.length > 0 && (
                      <div className="rounded-lg border border-[#D4AF37]/25 bg-[#FAF7F2]/85 dark:bg-[#110E0C]/75 p-3 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#665649] dark:text-[#B0A394]">
                            {t(uiLanguage, 'swara_guide')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleSwaraChant(verse)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-[11px] font-semibold cursor-pointer"
                          >
                            {isChantingThis ? (
                              <>
                                <Square className="w-3 h-3" />
                                <span>Stop Swara Guide</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3" />
                                <span>Play Swara Guide</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="flex flex-wrap items-baseline font-devanagari text-sm leading-loose">
                          {swaraSegments.map((seg, sIdx) => {
                            const isActiveStep = isChantingThis && activeSwaraWordIdx === sIdx;
                            const toneStyle =
                              seg.tone === 'svarita'
                                ? 'border-t-2 border-[#C85A17] dark:border-[#E59A3C] text-[#C85A17] dark:text-[#E59A3C]'
                                : seg.tone === 'anudatta'
                                  ? 'border-b-2 border-sky-600/70 dark:border-sky-400/70 text-[#665649] dark:text-[#B0A394]'
                                  : 'text-[#23170F] dark:text-[#F2ECE1]';
                            return (
                              <span
                                key={`${verse.id}-swara-${sIdx}`}
                                title={
                                  seg.tone === 'svarita'
                                    ? 'Svarita (High falling accent)'
                                    : seg.tone === 'anudatta'
                                      ? 'Anudātta (Low pitch accent)'
                                      : 'Udātta (Steady mid-high pitch)'
                                }
                                className={`${seg.startsWord && sIdx > 0 ? 'ml-2 ' : ''}px-0.5 py-0.5 rounded transition-colors ${toneStyle} ${
                                  isActiveStep ? 'bg-[#C85A17]/20 dark:bg-[#E59A3C]/25 ring-1 ring-[#C85A17]' : ''
                                }`}
                              >
                                {seg.text}
                              </span>
                            );
                          })}
                        </div>
                        <p className="text-[10px] text-[#665649] dark:text-[#B0A394]">
                          Anudātta (underline · low) · Udātta (steady · mid) · Svarita (overline · high-falling)
                        </p>
                      </div>
                    )}

                    {settings.showIast && (
                      <p className="text-sm italic text-[#665649] dark:text-[#B0A394] leading-relaxed">
                        {verse.iast}
                      </p>
                    )}

                    {/* Interactive Word Breakdown Chips */}
                    {verse.padachheda.length > 0 && (
                      <div className="space-y-2 pt-1">
                        <div className="flex flex-wrap gap-1.5">
                          {verse.padachheda.map((w, idx) => {
                            const isPicked = activeWord?.word === w.word && activeWord?.iast === w.iast;
                            return (
                              <button
                                key={`${verse.id}-chip-${idx}`}
                                type="button"
                                onClick={() =>
                                  setSelectedWordByVerse((prev) => ({
                                    ...prev,
                                    [verse.id]: isPicked ? null : w,
                                  }))
                                }
                                className={`px-2 py-0.5 rounded border text-xs font-devanagari transition-colors cursor-pointer ${
                                  isPicked
                                    ? 'border-[#C85A17] dark:border-[#E59A3C] bg-[#C85A17]/15 text-[#C85A17] dark:text-[#E59A3C] font-semibold'
                                    : 'border-dotted border-[#D4AF37]/50 text-[#23170F]/85 dark:text-[#F2ECE1]/85 hover:border-[#C85A17]'
                                }`}
                              >
                                {w.word}
                              </button>
                            );
                          })}
                        </div>
                        {activeWord && (
                          <div className="rounded-lg border border-[#D4AF37]/35 bg-[#FAF7F2] dark:bg-[#110E0C] px-3 py-2 text-xs flex flex-wrap items-baseline gap-2">
                            <span className="font-devanagari font-semibold text-sm text-[#23170F] dark:text-[#F2ECE1]">
                              {activeWord.word}
                            </span>
                            <span className="italic text-[#C85A17] dark:text-[#E59A3C]">
                              ({activeWord.iast})
                            </span>
                            {activeWord.grammar && (
                              <span className="text-[11px] text-[#665649] dark:text-[#B0A394]">
                                [{activeWord.grammar}]
                              </span>
                            )}
                            <span className="text-[#23170F] dark:text-[#F2ECE1]">
                              — {activeWord.meaning}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Column 2: Hindi, Hinglish & Urdu Study Tracks */}
                {(settings.showHindi || settings.showHinglish || settings.showUrdu) && (
                  <div className="space-y-4">
                    {settings.showHindi && (
                      <div className="space-y-1">
                        <p className="text-[11px] uppercase tracking-wider text-[#665649] dark:text-[#B0A394] font-medium">
                          Hindi Bhavartha
                        </p>
                        <p
                          className={`font-devanagari ${sizeClass.prose} leading-relaxed text-[#23170F]/90 dark:text-[#F2ECE1]/90`}
                        >
                          {verse.hindi}
                        </p>
                      </div>
                    )}

                    {settings.showHinglish && verse.hinglish && (
                      <div className="space-y-1">
                        <p className="text-[11px] uppercase tracking-wider text-[#C85A17] dark:text-[#E59A3C] font-medium">
                          Hinglish (Conversational Hindi)
                        </p>
                        <p
                          className={`font-prose ${sizeClass.prose} leading-relaxed text-[#23170F]/90 dark:text-[#F2ECE1]/90`}
                        >
                          {verse.hinglish}
                        </p>
                      </div>
                    )}

                    {settings.showUrdu && verse.urdu && (
                      <div
                        dir="rtl"
                        lang="ur"
                        className="space-y-1.5 rounded-lg border border-[#D4AF37]/25 bg-[#FAF7F2]/75 dark:bg-[#110E0C]/75 p-3.5 text-right"
                      >
                        <p className="text-xs text-[#C85A17] dark:text-[#E59A3C] font-semibold">
                          اردو مفہوم (Urdu)
                        </p>
                        <p
                          className={`${sizeClass.prose} leading-[1.9] text-[#23170F]/95 dark:text-[#F2ECE1]/95`}
                        >
                          {verse.urdu}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Column 3: English Translation */}
                {settings.showEnglish && (
                  <div className="space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-[#665649] dark:text-[#B0A394] font-medium">
                      English Translation
                    </p>
                    <p
                      className={`font-prose ${sizeClass.prose} leading-relaxed text-[#23170F]/90 dark:text-[#F2ECE1]/90`}
                    >
                      {verse.english}
                    </p>
                  </div>
                )}
              </div>

              {/* Plain Essence (For First-Time Readers) */}
              {settings.showPlainEssence && verse.plainEssence && (
                <div className="mt-4 rounded-lg border border-[#C85A17]/25 dark:border-[#E59A3C]/25 bg-[#FAF7F2]/90 dark:bg-[#110E0C]/75 p-4 space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C85A17] dark:text-[#E59A3C]">
                    {t(uiLanguage, 'plain_essence')} (First-Time Study)
                  </p>
                  <p className="font-prose text-sm leading-relaxed text-[#23170F] dark:text-[#F2ECE1]">
                    {verse.plainEssence}
                  </p>
                </div>
              )}

              {/* Commentary Note, Comparative Perspectives & Padachheda Grid */}
              <div className="mt-5 pt-4 border-t border-[#D4AF37]/20 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-[#665649] dark:text-[#B0A394] max-w-3xl leading-relaxed">
                    <strong className="text-[#23170F] dark:text-[#F2ECE1]">Commentary Note:</strong>{' '}
                    {verse.commentarySummary}
                  </p>
                  {verse.padachheda.length > 0 && (
                    <button
                      type="button"
                      onClick={() => togglePadachhedaForVerse(verse.id)}
                      className="text-xs font-medium text-[#C85A17] dark:text-[#E59A3C] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {showPad ? 'Hide Padachheda' : `Show Padachheda (${verse.padachheda.length} words)`}
                    </button>
                  )}
                </div>

                {/* Comparative Bhashya Perspectives */}
                {verse.traditionCommentaries && verse.traditionCommentaries.length > 0 && (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                    {verse.traditionCommentaries.map((tc) => (
                      <div
                        key={tc.tradition}
                        className="rounded-lg border border-[#D4AF37]/20 bg-[#FAF7F2]/60 dark:bg-[#110E0C]/60 p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center gap-1 font-semibold text-[#C85A17] dark:text-[#E59A3C]">
                          <Layers className="w-3 h-3" />
                          <span>{tc.tradition}</span>
                        </div>
                        <p className="text-[#665649] dark:text-[#B0A394] leading-relaxed">{tc.note}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Linked Characters in This Verse */}
                {verse.characterIds && verse.characterIds.length > 0 && (onSelectCharacter || onOpenInUniverse) && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    <span className="text-[#665649] dark:text-[#B0A394]">Figures in this verse:</span>
                    {verse.characterIds.map((cid) => {
                      const ch = getCharacterById(cid);
                      if (!ch) return null;
                      return (
                        <span
                          key={cid}
                          className="inline-flex items-center gap-1 rounded-md border border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#110E0C] px-2 py-1"
                        >
                          {onSelectCharacter && (
                            <button
                              type="button"
                              onClick={() => onSelectCharacter(cid)}
                              className="font-medium text-[#23170F] dark:text-[#F2ECE1] hover:text-[#C85A17] dark:hover:text-[#E59A3C] cursor-pointer"
                            >
                              {getLocalizedCharacterName(ch, uiLanguage)}
                            </button>
                          )}
                          {onOpenInUniverse && (
                            <button
                              type="button"
                              onClick={() => onOpenInUniverse(cid)}
                              title={`Locate ${ch.name} in 3D Universe`}
                              className="text-[#C85A17] dark:text-[#E59A3C] hover:opacity-80 cursor-pointer"
                            >
                              <Compass className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      );
                    })}
                  </div>
                )}

                {showPad && verse.padachheda.length > 0 && (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2">
                    {verse.padachheda.map((w, idx) => (
                      <div
                        key={`${verse.id}-word-${idx}`}
                        className="p-2.5 rounded-lg border border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#110E0C]"
                      >
                        <div className="font-devanagari text-sm font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                          {w.word}
                        </div>
                        <div className="text-[11px] italic text-[#C85A17] dark:text-[#E59A3C]">
                          {w.iast}
                        </div>
                        <div className="text-xs text-[#665649] dark:text-[#B0A394] mt-0.5">
                          {w.meaning}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Slide-Out Corpus Drawer */}
      {indexDrawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label="Close corpus drawer"
            onClick={() => setIndexDrawerOpen(false)}
            className="flex-1 bg-black/45 cursor-pointer"
          />
          <aside className="w-full max-w-md bg-[#FAF7F2] dark:bg-[#110E0C] border-l border-[#D4AF37]/30 p-6 overflow-y-auto space-y-5">
            <div className="flex items-center justify-between border-b border-[#D4AF37]/25 pb-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                  Reader Corpus Drawer
                </h2>
                <p className="text-xs text-[#665649] dark:text-[#B0A394]">
                  Switch immediately between scriptures with loaded verses
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIndexDrawerOpen(false)}
                aria-label="Close drawer"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#D4AF37]/30 text-[#23170F] dark:text-[#F2ECE1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {readableScriptures.map((s) => {
                const isSelected = s.id === currentScripture.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onSelectScripture(s.id, s.chapters[0]?.id);
                      setIndexDrawerOpen(false);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#C85A17] dark:border-[#E59A3C] bg-white dark:bg-[#1B1613]'
                        : 'border-[#D4AF37]/25 bg-white/70 dark:bg-[#1B1613]/70 hover:border-[#C85A17]'
                    }`}
                  >
                    <div className="text-xs font-mono-tabular text-[#C85A17] dark:text-[#E59A3C]">
                      {s.code} · {s.category}
                    </div>
                    <div className="font-display text-lg font-semibold text-[#23170F] dark:text-[#F2ECE1] mt-0.5">
                      {s.title}
                    </div>
                    <div className="font-devanagari text-xs text-[#665649] dark:text-[#B0A394]">
                      {s.sanskritTitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}

      {feedbackVerse && (
        <FeedbackModal
          open={Boolean(feedbackVerse)}
          onClose={() => setFeedbackVerse(null)}
          targetType="verse"
          targetId={feedbackVerse.id}
          targetLabel={`${feedbackVerse.citation} (${currentScripture.title})`}
        />
      )}
    </div>
  );
};

