import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  GraduationCap,
  Library,
  Sparkles,
} from 'lucide-react';
import { CORPUS_BRANCHES, MASTER_TAXONOMY } from '../data/taxonomy';
import { DAILY_SUBHASHITAS, SCRIPTURES_VERSES } from '../data/scriptures';
import { AppView, CorpusCategory, UiLanguageCode } from '../types/scripture';

interface HomeViewProps {
  uiLanguage?: UiLanguageCode;
  onNavigate: (view: AppView) => void;
  onOpenIndexCategory: (category: CorpusCategory) => void;
  onOpenScripture: (scriptureId: string, chapterId?: string, verseId?: string) => void;
  onQuickJump: (citation: string) => boolean;
  onOpenDharmaGuide: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  uiLanguage = 'en',
  onNavigate,
  onOpenIndexCategory,
  onOpenScripture,
  onQuickJump,
  onOpenDharmaGuide,
}) => {
  const [subhashitaIdx, setSubhashitaIdx] = useState(0);
  const currentSubhashita = DAILY_SUBHASHITAS[subhashitaIdx];

  const cycleSubhashita = (dir: -1 | 1) => {
    setSubhashitaIdx((prev) => (prev + dir + DAILY_SUBHASHITAS.length) % DAILY_SUBHASHITAS.length);
  };

  const featuredPortals = [
    {
      scriptureId: 'rigveda',
      chapterId: 'rv-1-1',
      code: 'RV 1.1',
      title: 'Rigveda · Agni Suktam',
      sanskrit: 'ऋग्वेद · अग्निसूक्तम्',
      detail: 'Complete 9 mantras with Vedic Swaras, Padachheda, Hindi & English',
      count: '9 Mantras',
    },
    {
      scriptureId: 'isha-upanishad',
      chapterId: 'isha-1',
      code: 'Isha 1–18',
      title: 'Ishavasya Upanishad',
      sanskrit: 'ईशावास्योपनिषद्',
      detail: 'Shanti Patha and all 18 mantras of Shukla Yajurveda Adhyaya 40',
      count: '19 Verses',
    },
    {
      scriptureId: 'bhagavad-gita',
      chapterId: 'bg-2',
      code: 'BG 2.47',
      title: 'Shrimad Bhagavad Gita',
      sanskrit: 'श्रीमद्भगवद्गीता',
      detail: 'Sankhya, Karma Yoga, and Sharanagati core shlokas across Chapters 2, 4 & 18',
      count: '12 Key Shlokas',
    },
  ];

  const totalTextsCount = MASTER_TAXONOMY.length;
  const totalLoadedVerses = SCRIPTURES_VERSES.length;

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section: Two-column editorial marquee */}
      <section className="relative overflow-hidden border-b border-[#D4AF37]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Column: Editorial Lead + Quick Jump + Daily Subhashita */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#C85A17] dark:text-[#E59A3C]">
                  Sanatan Dharma Digital Archive · Shruti to Grantha
                </p>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.08] font-semibold text-[#23170F] dark:text-[#F2ECE1] text-balance">
                  Timeless Revelation in Tri-Lingual Clarity
                </h1>
                <p className="font-prose text-base sm:text-lg text-[#665649] dark:text-[#B0A394] leading-relaxed max-w-2xl">
                  Explore the complete hierarchical canon of Sanatan Dharma—from Rigvedic mantras with Swara accents and the Principal Upanishads to Patanjali’s Yoga Sutras, the Bhagavad Gita, 18 Mahapuranas, and Agama-Tantra traditions.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('index')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-sm font-semibold hover:bg-[#aa4a10] dark:hover:bg-[#d3892d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Library className="w-4 h-4" />
                    <span>Explore Master Index</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenScripture('bhagavad-gita', 'bg-2', 'bg-2-47')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#D4AF37]/40 bg-white/80 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] text-sm font-medium hover:border-[#C85A17] dark:hover:border-[#E59A3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Open Gita Reader</span>
                  </button>
                </div>

                {/* Quick Citation Shortcuts */}
                <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-[#665649] dark:text-[#B0A394]">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Compass className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
                    <span>Direct Jump:</span>
                  </span>
                  {['BG 2.47', 'RV 1.1.1', 'Isha 1', 'YS 1.2', 'MS 6.92', 'DM 5.14'].map((cit) => (
                    <button
                      key={cit}
                      type="button"
                      onClick={() => onQuickJump(cit)}
                      className="px-2.5 py-1 rounded border border-[#D4AF37]/30 bg-white/60 dark:bg-[#1B1613]/80 hover:border-[#C85A17] dark:hover:border-[#E59A3C] font-mono-tabular text-[#23170F] dark:text-[#F2ECE1] transition-colors cursor-pointer"
                    >
                      {cit}
                    </button>
                  ))}
                </div>
              </div>

              {/* Daily Subhashita Rotator */}
              <div className="rounded-xl border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613]/90 backdrop-blur-md p-6 space-y-3">
                <div className="flex items-start sm:items-center justify-between gap-3 border-b border-[#D4AF37]/20 pb-3">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#665649] dark:text-[#B0A394]">
                    <span className="font-semibold text-[#C85A17] dark:text-[#E59A3C] whitespace-nowrap shrink-0">
                      Daily Subhashita
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums whitespace-nowrap shrink-0">
                      {subhashitaIdx + 1} / {DAILY_SUBHASHITAS.length}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{currentSubhashita.source}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => cycleSubhashita(-1)}
                      aria-label="Previous Subhashita"
                      className="w-8 h-8 inline-flex items-center justify-center rounded border border-[#D4AF37]/30 hover:border-[#C85A17] dark:hover:border-[#E59A3C] text-[#23170F] dark:text-[#F2ECE1] cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => cycleSubhashita(1)}
                      aria-label="Next Subhashita"
                      className="w-8 h-8 inline-flex items-center justify-center rounded border border-[#D4AF37]/30 hover:border-[#C85A17] dark:hover:border-[#E59A3C] text-[#23170F] dark:text-[#F2ECE1] cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="font-devanagari text-lg sm:text-xl leading-relaxed text-[#23170F] dark:text-[#F2ECE1] font-medium">
                  {currentSubhashita.sanskrit}
                </p>
                <p className="text-xs italic text-[#665649] dark:text-[#B0A394]">
                  {currentSubhashita.iast}
                </p>
                <p className="font-prose text-sm text-[#23170F]/90 dark:text-[#F2ECE1]/90 leading-relaxed">
                  {uiLanguage === 'hinglish' && currentSubhashita.hinglish
                    ? currentSubhashita.hinglish
                    : uiLanguage === 'hi' || uiLanguage === 'mr'
                      ? currentSubhashita.hindi
                      : currentSubhashita.english}
                </p>
                {uiLanguage === 'ur' && currentSubhashita.urdu && (
                  <p
                    dir="rtl"
                    lang="ur"
                    className="text-sm text-[#23170F]/95 dark:text-[#F2ECE1]/95 leading-loose text-right"
                  >
                    {currentSubhashita.urdu}
                  </p>
                )}
                {currentSubhashita.citationTarget && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onQuickJump(currentSubhashita.citationTarget!)}
                      className="text-xs font-medium text-[#C85A17] dark:text-[#E59A3C] hover:underline cursor-pointer"
                    >
                      Study related mantra ({currentSubhashita.citationTarget}) →
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Temple Architecture Hero Artwork + Archive Metrics */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="relative flex-1 min-h-[280px] rounded-xl overflow-hidden border border-[#D4AF37]/30 bg-[#EBE5DA] dark:bg-[#1B1613]">
                <img
                  src="/src/assets/images/hero_temple_sanctum_1797113676624.jpg"
                  alt="Carved sandstone temple colonnade beside still reflective water at dawn"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-6 text-white">
                  <p className="text-xs tracking-wider uppercase text-amber-200/90">
                    Archival Canon
                  </p>
                  <p className="font-display text-2xl font-medium mt-1">
                    {totalTextsCount} Indexed Granthas · {totalLoadedVerses} Tri-Lingual Verses
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Portals Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D4AF37]/25 pb-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#C85A17] dark:text-[#E59A3C] font-medium">
              Primary Study Portals
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#23170F] dark:text-[#F2ECE1] mt-1">
              Curated Sacred Texts
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('reader')}
            className="text-sm font-medium text-[#C85A17] dark:text-[#E59A3C] hover:underline cursor-pointer"
          >
            Enter Tri-Lingual Reader →
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {featuredPortals.map((portal) => (
            <button
              key={portal.scriptureId}
              type="button"
              onClick={() => onOpenScripture(portal.scriptureId, portal.chapterId)}
              className="text-left rounded-xl border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] p-6 hover:border-[#C85A17] dark:hover:border-[#E59A3C] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#665649] dark:text-[#B0A394]">
                  <span className="font-mono-tabular font-medium text-[#C85A17] dark:text-[#E59A3C]">
                    {portal.code}
                  </span>
                  <span className="tabular-nums">{portal.count}</span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                  {portal.title}
                </h3>
                <p className="font-devanagari text-sm text-[#665649] dark:text-[#B0A394]">
                  {portal.sanskrit}
                </p>
                <p className="text-sm text-[#665649] dark:text-[#B0A394] leading-relaxed pt-1">
                  {portal.detail}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C85A17] dark:text-[#E59A3C]">
                <span>Read Verses</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 6 Branches of Sanatan Dharma Literature */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="border-b border-[#D4AF37]/25 pb-4">
          <p className="text-xs uppercase tracking-widest text-[#C85A17] dark:text-[#E59A3C] font-medium">
            Complete Taxonomy
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#23170F] dark:text-[#F2ECE1] mt-1">
            Six Pillars of Sanatan Dharma Literature
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CORPUS_BRANCHES.map((branch, index) => {
            const countInBranch = MASTER_TAXONOMY.filter((s) => s.category === branch.category).length;
            return (
              <button
                key={branch.category}
                type="button"
                onClick={() => onOpenIndexCategory(branch.category)}
                className="text-left rounded-xl border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] p-6 hover:border-[#C85A17] dark:hover:border-[#E59A3C] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#665649] dark:text-[#B0A394]">
                    <span className="font-mono-tabular">0{index + 1} · {branch.category}</span>
                    <span className="tabular-nums">{countInBranch} Granthas</span>
                  </div>
                  <h3 className="font-devanagari text-xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                    {branch.sanskritName}
                  </h3>
                  <p className="text-xs font-medium text-[#C85A17] dark:text-[#E59A3C]">
                    {branch.subtitle}
                  </p>
                  <p className="text-sm text-[#665649] dark:text-[#B0A394] leading-relaxed">
                    {branch.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#23170F] dark:text-[#F2ECE1]">
                  <span>Browse {branch.category} Index</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Editorial Archival Pair: Manuscript Lineage + Contemplative AI & Video */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="rounded-xl border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] overflow-hidden flex flex-col">
            <div className="aspect-[16/10] bg-[#EBE5DA] dark:bg-[#171310]">
              <img
                src="/src/assets/images/manuscript_palm_leaf_1797113675742.jpg"
                alt="Traditional antique palm-leaf manuscript bound with red silk cord beside brass stylus"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <p className="text-xs text-[#665649] dark:text-[#B0A394]">
                  Parampara · Vedic Glossary · Padachheda Methodology
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                  Grantha Lineage & Lexicon
                </h3>
                <p className="text-sm text-[#665649] dark:text-[#B0A394] leading-relaxed">
                  Consult definitions of Shruti, Smriti, Rta, Swara, and Chhandas alongside the historical transmission lineage from Vedic Rishis to Bhashyakaras.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('documentation')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#C85A17] dark:text-[#E59A3C] hover:underline cursor-pointer"
                >
                  <span>Open Glossary & Lineage</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] overflow-hidden flex flex-col">
            <div className="aspect-[16/10] bg-[#EBE5DA] dark:bg-[#171310]">
              <img
                src="/src/assets/images/dharma_meditation_lamp_1797113677121.jpg"
                alt="Handcrafted bronze temple oil lamp glowing beside carved stone lotus reliefs"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <p className="text-xs text-[#665649] dark:text-[#B0A394]">
                  Progressive Learning Path · Dharma Guide AI
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                  Guided Study & Deep Comprehension
                </h3>
                <p className="text-sm text-[#665649] dark:text-[#B0A394] leading-relaxed">
                  Progress step-by-step from living stories and Gītā essentials to Vedic Swaras and Darśanas, or consult Dharma Guide for Sandhi-Samāsa and Bhāṣya insights.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('learn')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C85A17] dark:text-[#E59A3C] hover:underline cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Open Learning Path</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenDharmaGuide}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#23170F] dark:text-[#F2ECE1] hover:underline cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#C85A17] dark:text-[#E59A3C]" />
                  <span>Open Dharma Guide</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
