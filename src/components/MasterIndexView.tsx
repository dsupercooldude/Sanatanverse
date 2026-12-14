import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Filter,
  Layers,
  RotateCcw,
  Search,
} from 'lucide-react';
import { CANONICAL_GRAND_TOTALS, getCanonicalStructureForScripture } from '../data/canonicalStructure';
import { CORPUS_BRANCHES } from '../data/taxonomy';
import { SCRIPTURES_VERSES } from '../data/scriptures';
import { CorpusCategory, ScriptureEntry } from '../types/scripture';
import { filterMasterIndex } from '../utils/scriptureEngine';

interface MasterIndexViewProps {
  initialCategory: CorpusCategory | 'All';
  onOpenScripture: (scriptureId: string, chapterId?: string) => void;
  onQuickJump: (citation: string) => boolean;
}

export const MasterIndexView: React.FC<MasterIndexViewProps> = ({
  initialCategory,
  onOpenScripture,
  onQuickJump,
}) => {
  const [category, setCategory] = useState<CorpusCategory | 'All'>(initialCategory);
  const [language, setLanguage] = useState<
    'All' | 'Sanskrit' | 'IAST' | 'Hindi' | 'Hinglish' | 'Urdu' | 'English'
  >('All');
  const [deityQuery, setDeityQuery] = useState('');
  const [rishiQuery, setRishiQuery] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<'canonical' | 'az'>('canonical');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showCanonScope, setShowCanonScope] = useState(false);

  const filteredList = useMemo(
    () =>
      filterMasterIndex({
        category,
        language,
        deityQuery,
        rishiQuery,
        searchQuery,
        sortMode,
      }),
    [category, language, deityQuery, rishiQuery, searchQuery, sortMode]
  );

  const resetFilters = () => {
    setCategory('All');
    setLanguage('All');
    setDeityQuery('');
    setRishiQuery('');
    setSearchQuery('');
    setSortMode('canonical');
  };

  const getLoadedVerseCount = (scripture: ScriptureEntry) =>
    SCRIPTURES_VERSES.filter((v) => v.scriptureId === scripture.id).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="border-b border-[#D4AF37]/25 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-widest text-[#C85A17] dark:text-[#E59A3C] font-medium">
            Master Grantha Catalogue
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
            Complete Scripture Index
          </h1>
          <p className="text-sm text-[#665649] dark:text-[#B0A394] max-w-2xl">
            Browse every Veda, Brahmana, Upanishad, Dharmashastra, Vedanga, Darshana Sutra, Epic, all 18 Mahapuranas, Agama-Tantra, and Stotra in the archive.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowCanonScope((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
            <span>Canonical Scale ({CANONICAL_GRAND_TOTALS.combinedCanonShlokas.toLocaleString()} Indexed)</span>
            {showCanonScope ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          <div className="inline-flex rounded-lg border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] p-1">
            <button
              type="button"
              onClick={() => setSortMode('canonical')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sortMode === 'canonical'
                  ? 'bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C]'
                  : 'text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1]'
              }`}
            >
              Canonical Order
            </button>
            <button
              type="button"
              onClick={() => setSortMode('az')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sortMode === 'az'
                  ? 'bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C]'
                  : 'text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1]'
              }`}
            >
              A–Z Alphabetical
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Canonical Division Scale & Archival Scope */}
      {showCanonScope && (
        <section
          aria-label="Canonical Corpus Scale and Archival Scope"
          className="rounded-xl border border-[#D4AF37]/35 bg-[#F4EFE6]/85 dark:bg-[#171310] p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
              Canonical 546,587-Verse Structural Concordance vs. Curated Primary Reader
            </h2>
            <span className="font-mono-tabular text-xs text-[#C85A17] dark:text-[#E59A3C]">
              {SCRIPTURES_VERSES.length} complete multi-lingual verses loaded live
            </span>
          </div>
          <p className="text-xs text-[#665649] dark:text-[#B0A394] leading-relaxed">
            Every classical division across the Vedas, 7 Rāmāyaṇa Kāṇḍas, 18 Mahābhārata Parvas, and 18 Mahāpurāṇas is mapped below with critical-edition extent counts, paired with full word-by-word Sanskrit, IAST, Hindi, Hinglish, Urdu, and English study texts for foundational hymns and chapters (including complete Ṛgveda 1.1, Īśa Upaniṣad, and Māṇḍūkya Upaniṣad).
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="rounded-lg border border-[#D4AF37]/25 bg-white/80 dark:bg-[#1B1613] p-3">
              <div className="text-[#665649] dark:text-[#B0A394]">Four Vedas Samhitas</div>
              <div className="font-display text-lg font-semibold text-[#23170F] dark:text-[#F2ECE1] tabular-nums">
                {CANONICAL_GRAND_TOTALS.vedicMantras.toLocaleString()} Mantras
              </div>
              <div className="text-[11px] text-[#665649] dark:text-[#B0A394]">10 Maṇḍalas · Śuklas/Kṛṣṇa · Sāma · Atharva</div>
            </div>
            <div className="rounded-lg border border-[#D4AF37]/25 bg-white/80 dark:bg-[#1B1613] p-3">
              <div className="text-[#665649] dark:text-[#B0A394]">Valmiki Ramayana</div>
              <div className="font-display text-lg font-semibold text-[#23170F] dark:text-[#F2ECE1] tabular-nums">
                {CANONICAL_GRAND_TOTALS.ramayanaShlokas.toLocaleString()} Ślokas
              </div>
              <div className="text-[11px] text-[#665649] dark:text-[#B0A394]">All 7 Kāṇḍas · 645+ Sargas indexed</div>
            </div>
            <div className="rounded-lg border border-[#D4AF37]/25 bg-white/80 dark:bg-[#1B1613] p-3">
              <div className="text-[#665649] dark:text-[#B0A394]">Mahabharata</div>
              <div className="font-display text-lg font-semibold text-[#23170F] dark:text-[#F2ECE1] tabular-nums">
                {CANONICAL_GRAND_TOTALS.mahabharataShlokas.toLocaleString()} Ślokas
              </div>
              <div className="text-[11px] text-[#665649] dark:text-[#B0A394]">All 18 Parvas · BORI Critical Concordance</div>
            </div>
            <div className="rounded-lg border border-[#D4AF37]/25 bg-white/80 dark:bg-[#1B1613] p-3">
              <div className="text-[#665649] dark:text-[#B0A394]">18 Mahapuranas</div>
              <div className="font-display text-lg font-semibold text-[#23170F] dark:text-[#F2ECE1] tabular-nums">
                {CANONICAL_GRAND_TOTALS.puranaShlokas.toLocaleString()}+ Ślokas
              </div>
              <div className="text-[11px] text-[#665649] dark:text-[#B0A394]">Brahma through Brahmāṇḍa Purāṇa</div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#D4AF37]/25 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                Export Sanskrit Corpus &amp; {CANONICAL_GRAND_TOTALS.combinedCanonShlokas.toLocaleString()}-Coordinate Concordance
              </div>
              <div className="text-[11px] text-[#665649] dark:text-[#B0A394]">
                Download loaded multi-lingual Sanskrit texts or stream every canonical citation coordinate ({CANONICAL_GRAND_TOTALS.all66GranthasTotalShlokas.toLocaleString()} across all 66 texts) with authoritative scholarly edition links.
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="/api/export/verses?format=json"
                download="arsa-granthagara-loaded-verses.json"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D4AF37]/35 bg-white dark:bg-[#1B1613] text-xs font-medium text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17]"
              >
                <Download className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
                <span>Loaded Sanskrit (JSON)</span>
              </a>
              <a
                href="/api/export/verses?format=csv"
                download="arsa-granthagara-loaded-verses.csv"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D4AF37]/35 bg-white dark:bg-[#1B1613] text-xs font-medium text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17]"
              >
                <Download className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
                <span>Loaded Sanskrit (CSV)</span>
              </a>
              <a
                href="/api/export/verses?format=md"
                download="arsa-granthagara-loaded-verses.md"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D4AF37]/35 bg-white dark:bg-[#1B1613] text-xs font-medium text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17]"
              >
                <Download className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
                <span>Study Reader (MD)</span>
              </a>
              <a
                href="/api/export/concordance?format=csv&scope=canon546k"
                download="arsa-concordance-546k-canon.csv"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#C85A17] dark:bg-[#E59A3C] text-xs font-semibold text-white dark:text-[#110E0C] hover:bg-[#a94a11] dark:hover:bg-[#d3892d]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>546,587 Canon Coordinates (CSV)</span>
              </a>
              <a
                href="/api/export/concordance?format=jsonl&scope=all66"
                download="arsa-concordance-all-66-granthas.jsonl"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#C85A17]/40 dark:border-[#E59A3C]/40 bg-white dark:bg-[#1B1613] text-xs font-medium text-[#C85A17] dark:text-[#E59A3C] hover:bg-[#C85A17]/10"
              >
                <Download className="w-3.5 h-3.5" />
                <span>All 66 Granthas (621k JSONL)</span>
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategory('All')}
          className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            category === 'All'
              ? 'bg-[#C85A17] dark:bg-[#E59A3C] border-transparent text-white dark:text-[#110E0C]'
              : 'border-[#D4AF37]/30 bg-white/75 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17]'
          }`}
        >
          All Categories
        </button>
        {CORPUS_BRANCHES.map((branch) => (
          <button
            key={branch.category}
            type="button"
            onClick={() => setCategory(branch.category)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === branch.category
                ? 'bg-[#C85A17] dark:bg-[#E59A3C] border-transparent text-white dark:text-[#110E0C]'
                : 'border-[#D4AF37]/30 bg-white/75 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17]'
            }`}
          >
            {branch.category}
          </button>
        ))}
      </div>

      {/* Multi-Facet Filters */}
      <div className="rounded-xl border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <div>
          <label htmlFor="index-search" className="block text-xs font-medium text-[#665649] dark:text-[#B0A394] mb-1">
            Title / Code / Sanskrit
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#665649] dark:text-[#B0A394]" />
            <input
              id="index-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g. Rigveda, Gita, Purana..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#110E0C] text-[#23170F] dark:text-[#F2ECE1] focus:outline-none focus:ring-1 focus:ring-[#C85A17]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="index-deity" className="block text-xs font-medium text-[#665649] dark:text-[#B0A394] mb-1">
            Deity / Tattva
          </label>
          <input
            id="index-deity"
            type="text"
            value={deityQuery}
            onChange={(e) => setDeityQuery(e.target.value)}
            placeholder="e.g. Agni, Brahman, Dharma..."
            className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#110E0C] text-[#23170F] dark:text-[#F2ECE1] focus:outline-none focus:ring-1 focus:ring-[#C85A17]"
          />
        </div>

        <div>
          <label htmlFor="index-rishi" className="block text-xs font-medium text-[#665649] dark:text-[#B0A394] mb-1">
            Rishi / Acharya
          </label>
          <input
            id="index-rishi"
            type="text"
            value={rishiQuery}
            onChange={(e) => setRishiQuery(e.target.value)}
            placeholder="e.g. Vyasa, Patanjali, Yajnavalkya..."
            className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#110E0C] text-[#23170F] dark:text-[#F2ECE1] focus:outline-none focus:ring-1 focus:ring-[#C85A17]"
          />
        </div>

        <div>
          <label htmlFor="index-language" className="block text-xs font-medium text-[#665649] dark:text-[#B0A394] mb-1">
            Language Availability
          </label>
          <select
            id="index-language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as typeof language)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#110E0C] text-[#23170F] dark:text-[#F2ECE1] focus:outline-none focus:ring-1 focus:ring-[#C85A17]"
          >
            <option value="All">All Languages</option>
            <option value="Sanskrit">Sanskrit Devanagari</option>
            <option value="IAST">IAST Transliteration</option>
            <option value="Hindi">Hindi Bhavartha</option>
            <option value="Hinglish">Hinglish (Conversational)</option>
            <option value="Urdu">Urdu (اردو)</option>
            <option value="English">English Translation</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="text-xs text-[#665649] dark:text-[#B0A394] tabular-nums">
            <Filter className="w-3.5 h-3.5 inline mr-1" />
            {filteredList.length} texts
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#D4AF37]/30 hover:border-[#C85A17] text-[#23170F] dark:text-[#F2ECE1] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Results List */}
      {filteredList.length === 0 ? (
        <div className="rounded-xl border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] p-12 text-center space-y-3">
          <p className="font-display text-2xl text-[#23170F] dark:text-[#F2ECE1]">
            No matching texts in the Master Index
          </p>
          <p className="text-sm text-[#665649] dark:text-[#B0A394]">
            Try clearing your Rishi or Deity filter, or jump directly to a citation like BG 2.47.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] cursor-pointer"
          >
            Show All Canonical Texts
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#D4AF37]/25 rounded-xl border border-[#D4AF37]/30 bg-white/85 dark:bg-[#1B1613] overflow-hidden">
          {filteredList.map((item) => {
            const loadedCount = getLoadedVerseCount(item);
            const isExpanded = expandedId === item.id;
            return (
              <div key={item.id} className="p-5 sm:p-6 transition-colors hover:bg-[#FAF7F2]/60 dark:hover:bg-[#110E0C]/40">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    {/* Clean zero-pill metadata line */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#665649] dark:text-[#B0A394]">
                      <span className="font-mono-tabular font-semibold text-[#C85A17] dark:text-[#E59A3C]">
                        {item.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.subCategory}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {item.totalDivisions} {item.divisionLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        ~{item.estimatedVerses.toLocaleString()} verses
                      </span>
                      {item.hasSwaras && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#C85A17] dark:text-[#E59A3C]">Vedic Swaras</span>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap items-baseline gap-3">
                      <h2 className="font-display text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                        {item.title}
                      </h2>
                      <span className="font-devanagari text-lg text-[#665649] dark:text-[#B0A394]">
                        {item.sanskritTitle}
                      </span>
                    </div>

                    <p className="text-xs text-[#665649] dark:text-[#B0A394]">
                      <strong className="font-medium text-[#23170F] dark:text-[#F2ECE1]">Rishi/Acharya:</strong>{' '}
                      {item.traditionRishi}{' '}
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <strong className="font-medium text-[#23170F] dark:text-[#F2ECE1]">Tattva/Deity:</strong>{' '}
                      {item.deityTattva}
                    </p>

                    <p className="text-sm text-[#665649] dark:text-[#B0A394] leading-relaxed max-w-3xl">
                      {item.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    {loadedCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => onOpenScripture(item.id, item.chapters[0]?.id)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-xs font-semibold hover:bg-[#a94a11] dark:hover:bg-[#d3892d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Study ({loadedCount} verses)</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D4AF37]/35 text-[#23170F] dark:text-[#F2ECE1] text-xs font-medium hover:border-[#C85A17] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide Details' : 'Inspect Catalogue Record'}</span>
                      </button>
                    )}

                    {item.chapters.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className="px-3 py-2 rounded-lg border border-[#D4AF37]/30 text-xs font-medium text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isExpanded ? 'Hide Chapters' : `Chapters (${item.chapters.length})`}
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded Chapter Deep Links, Canonical Structure Map, or Catalogue Metadata */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-[#D4AF37]/20 space-y-4">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#665649] dark:text-[#B0A394]">
                      <span>IAST: {item.iastTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span>Languages: {item.languagesAvailable.join(', ')}</span>
                    </div>

                    {item.chapters.length > 0 ? (
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {item.chapters.map((ch) => (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => onOpenScripture(item.id, ch.id)}
                            className="text-left p-3 rounded-lg border border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#110E0C] hover:border-[#C85A17] dark:hover:border-[#E59A3C] transition-colors cursor-pointer"
                          >
                            <div className="text-xs font-mono-tabular text-[#C85A17] dark:text-[#E59A3C]">
                              Chapter {ch.number} · {ch.verseCount} verses
                            </div>
                            <div className="text-sm font-medium text-[#23170F] dark:text-[#F2ECE1] mt-0.5">
                              {ch.title}
                            </div>
                            <div className="font-devanagari text-xs text-[#665649] dark:text-[#B0A394] mt-0.5">
                              {ch.sanskritTitle}
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#665649] dark:text-[#B0A394]">
                        <span>
                          Indexed in Master Taxonomy ({item.totalDivisions} {item.divisionLabel}). Study companion passages or ask Dharma Guide for comparative citations.
                        </span>
                        <button
                          type="button"
                          onClick={() => onQuickJump('BG 2.47')}
                          className="text-[#C85A17] dark:text-[#E59A3C] font-medium hover:underline cursor-pointer"
                        >
                          Jump to Related Gita Portal →
                        </button>
                      </div>
                    )}

                    {(() => {
                      const canonCatalog = getCanonicalStructureForScripture(item.id);
                      if (!canonCatalog) return null;
                      return (
                        <div className="rounded-lg border border-[#D4AF37]/25 bg-[#FAF7F2]/80 dark:bg-[#110E0C]/80 p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="space-y-0.5">
                              <span className="font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                                Canonical Structure · {canonCatalog.title}
                              </span>
                              <div className="font-mono-tabular text-[11px] text-[#665649] dark:text-[#B0A394]">
                                {canonCatalog.criticalEdition}
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <a
                                href={canonCatalog.externalArchiveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#D4AF37]/35 bg-white/80 dark:bg-[#1B1613] text-[11px] font-medium text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17]"
                              >
                                <span>{canonCatalog.externalArchiveLabel}</span>
                                <ExternalLink className="w-3 h-3 text-[#C85A17] dark:text-[#E59A3C]" />
                              </a>
                              <a
                                href={`/api/export/concordance?format=csv&scriptureId=${item.id}`}
                                download={`arsa-concordance-${item.id}.csv`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#D4AF37]/35 bg-white/80 dark:bg-[#1B1613] text-[11px] font-medium text-[#C85A17] dark:text-[#E59A3C] hover:border-[#C85A17]"
                              >
                                <Download className="w-3 h-3" />
                                <span>Export {canonCatalog.totalCanonicalVerses.toLocaleString()} Coordinates</span>
                              </a>
                              {loadedCount > 0 && (
                                <a
                                  href={`/api/export/verses?format=json&scriptureId=${item.id}`}
                                  download={`arsa-verses-${item.id}.json`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#D4AF37]/35 bg-white/80 dark:bg-[#1B1613] text-[11px] font-medium text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17]"
                                >
                                  <Download className="w-3 h-3" />
                                  <span>Loaded Verses JSON</span>
                                </a>
                              )}
                            </div>
                          </div>
                          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                            {canonCatalog.divisions.map((div) => (
                              <div
                                key={div.id}
                                className="rounded border border-[#D4AF37]/20 bg-white/75 dark:bg-[#1B1613] p-2.5 text-xs space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-medium text-[#23170F] dark:text-[#F2ECE1]">
                                    {div.name}
                                  </span>
                                  <span className="font-mono-tabular text-[11px] text-[#665649] dark:text-[#B0A394]">
                                    ~{div.estimatedVerses.toLocaleString()} v.
                                  </span>
                                </div>
                                <div className="text-[11px] text-[#665649] dark:text-[#B0A394] leading-snug">
                                  {div.subDivisionCount} {div.subDivisionsLabel} · {div.keyTheme}
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                                  {div.featuredCitation ? (
                                    <button
                                      type="button"
                                      onClick={() => onQuickJump(div.featuredCitation!)}
                                      className="text-[11px] font-mono-tabular font-semibold text-[#C85A17] dark:text-[#E59A3C] hover:underline cursor-pointer"
                                    >
                                      Read {div.featuredCitation} →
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
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
