import React, { useState } from 'react';
import {
  BookOpen,
  Compass,
  Globe,
  GraduationCap,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { AppView, UiLanguageCode } from '../types/scripture';
import { t, UI_LANGUAGES } from '../utils/i18n';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  uiLanguage: UiLanguageCode;
  onChangeLanguage: (lang: UiLanguageCode) => void;
  onQuickJump: (query: string) => boolean;
  onOpenDharmaGuide: () => void;
  onOpenCommandSearch: () => void;
  bookmarkCount: number;
}

const SCRIPTURE_VIEWS: AppView[] = [
  'home',
  'index',
  'reader',
  'search',
  'bookmarks',
  'documentation',
];

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  theme,
  onToggleTheme,
  uiLanguage,
  onChangeLanguage,
  onQuickJump,
  onOpenDharmaGuide,
  onOpenCommandSearch,
  bookmarkCount,
}) => {
  const [jumpInput, setJumpInput] = useState('');
  const [jumpError, setJumpError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isScriptureMode = SCRIPTURE_VIEWS.includes(activeView);

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = jumpInput.trim();
    if (!trimmed) return;
    const found = onQuickJump(trimmed);
    if (!found) {
      setJumpError(
        `No exact citation found for "${trimmed}". Try BG 2.47, RV 1.1.1, YS 1.2, or Isha 1.`
      );
    } else {
      setJumpError('');
      setJumpInput('');
    }
  };

  const primaryNavItems: { id: AppView; label: string; isGroupActive?: boolean }[] = [
    { id: 'universe', label: t(uiLanguage, 'nav_universe'), isGroupActive: activeView === 'universe' },
    { id: 'journeys', label: t(uiLanguage, 'nav_journeys'), isGroupActive: activeView === 'journeys' },
    {
      id: 'deck',
      label: t(uiLanguage, 'nav_deck'),
      isGroupActive: activeView === 'deck' || activeView === 'character',
    },
    { id: 'link', label: t(uiLanguage, 'nav_connect'), isGroupActive: activeView === 'link' },
    { id: 'home', label: t(uiLanguage, 'nav_scriptures'), isGroupActive: isScriptureMode },
  ];

  const scriptureSubItems: { id: AppView; label: string }[] = [
    { id: 'home', label: 'Sanctuary' },
    { id: 'index', label: t(uiLanguage, 'master_index') },
    { id: 'reader', label: 'Reader' },
    { id: 'search', label: 'Verse Search' },
    { id: 'bookmarks', label: bookmarkCount > 0 ? `Saved (${bookmarkCount})` : 'Saved' },
  ];

  return (
    <div className="border-b border-[#D4AF37]/30 bg-[#FAF7F2]/95 dark:bg-[#110E0C]/95 backdrop-blur-md">
      {/* Strict 3-Zone Top Bar */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('universe')}
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#23170F] dark:text-[#F2ECE1] hover:text-[#C85A17] dark:hover:text-[#E59A3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Ārṣa Granthāgāra
        </button>

        {/* Zone 2: 5 Concise Single-Line Navigation Links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {primaryNavItems.map((item) => {
            const isActive = Boolean(item.isGroupActive);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#C85A17] dark:text-[#E59A3C]'
                    : 'text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#C85A17] dark:bg-[#E59A3C]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (+ mobile menu trigger on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenDharmaGuide}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] hover:bg-[#a94a11] dark:hover:bg-[#d3892d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t(uiLanguage, 'ask_dharma_guide')}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#D4AF37]/30 text-[#23170F] dark:text-[#F2ECE1] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Secondary Archival Utility Ribbon */}
      <div className="border-t border-[#D4AF37]/20 bg-[#F4EFE6]/70 dark:bg-[#171310]/85">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[230px]">
            <button
              type="button"
              onClick={onOpenCommandSearch}
              aria-label="Search characters and scriptures"
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs rounded-md border border-[#D4AF37]/35 bg-white/85 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
              <span>{t(uiLanguage, 'search')}</span>
              <span className="hidden sm:inline font-mono-tabular text-[10px] text-[#665649] dark:text-[#B0A394] border border-[#D4AF37]/25 rounded px-1">
                ⌘K
              </span>
            </button>

            <form
              onSubmit={handleJumpSubmit}
              className="flex items-center gap-1.5 flex-1 min-w-[180px] max-w-xs"
            >
              <label htmlFor="quick-jump-input" className="sr-only">
                Quick Jump Citation
              </label>
              <div className="relative flex-1">
                <Compass className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#665649] dark:text-[#B0A394]" />
                <input
                  id="quick-jump-input"
                  type="text"
                  value={jumpInput}
                  onChange={(e) => {
                    setJumpInput(e.target.value);
                    if (jumpError) setJumpError('');
                  }}
                  placeholder={t(uiLanguage, 'jump_placeholder')}
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-md bg-white/85 dark:bg-[#1B1613] border border-[#D4AF37]/30 text-[#23170F] dark:text-[#F2ECE1] placeholder:text-[#665649]/70 dark:placeholder:text-[#B0A394]/60 focus:outline-none focus:ring-1 focus:ring-[#C85A17] dark:focus:ring-[#E59A3C]"
                />
              </div>
              <button
                type="submit"
                className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#D4AF37]/35 bg-white/80 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t(uiLanguage, 'jump_button')}
              </button>
            </form>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1.5 text-xs">
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'learn'
                  ? 'text-[#C85A17] dark:text-[#E59A3C] font-semibold'
                  : 'text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1]'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
              <span>{t(uiLanguage, 'learning_path')}</span>
            </button>

            <span aria-hidden="true" className="hidden sm:inline text-[#D4AF37]/50">
              ·
            </span>

            <button
              type="button"
              onClick={() => onNavigate('index')}
              className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'index'
                  ? 'text-[#C85A17] dark:text-[#E59A3C] font-semibold'
                  : 'text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1]'
              }`}
            >
              {t(uiLanguage, 'master_index')}
            </button>

            <span aria-hidden="true" className="hidden sm:inline text-[#D4AF37]/50">
              ·
            </span>

            <button
              type="button"
              onClick={() => onNavigate('documentation')}
              className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'documentation'
                  ? 'text-[#C85A17] dark:text-[#E59A3C] font-semibold'
                  : 'text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t(uiLanguage, 'glossary_lineage')}</span>
            </button>

            <span aria-hidden="true" className="hidden sm:inline text-[#D4AF37]/50">
              ·
            </span>

            {/* 13-Language Switcher */}
            <label htmlFor="ui-language-select" className="sr-only">
              Select interface language
            </label>
            <div className="inline-flex items-center gap-1 rounded-md border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] px-2 py-1">
              <Globe className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C] shrink-0" />
              <select
                id="ui-language-select"
                aria-label="Select interface language"
                value={uiLanguage}
                onChange={(e) => onChangeLanguage(e.target.value as UiLanguageCode)}
                className="bg-transparent text-xs font-medium text-[#23170F] dark:text-[#F2ECE1] focus:outline-none cursor-pointer"
              >
                {UI_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-[#FAF7F2] dark:bg-[#1B1613]">
                    {lang.nativeLabel}
                  </option>
                ))}
              </select>
            </div>

            <span aria-hidden="true" className="hidden sm:inline text-[#D4AF37]/50">
              ·
            </span>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'light'
                  ? 'Switch to Dhyana Obsidian dark theme'
                  : 'Switch to Sattvic Parchment light theme'
              }
              className="inline-flex items-center gap-1.5 text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dhyana Obsidian</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>Sattvic Parchment</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Scripture Archive Sub-bar when browsing Scriptures */}
        {isScriptureMode && (
          <div className="border-t border-[#D4AF37]/15 bg-[#FAF7F2]/60 dark:bg-[#120F0D]/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center gap-4 text-xs">
              <span className="text-[11px] uppercase tracking-wider text-[#665649] dark:text-[#B0A394] font-medium">
                Scripture Archive:
              </span>
              {scriptureSubItems.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onNavigate(sub.id)}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeView === sub.id
                      ? 'text-[#C85A17] dark:text-[#E59A3C] font-semibold underline underline-offset-4'
                      : 'text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1]'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {jumpError && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2 text-xs text-[#C85A17] dark:text-[#E59A3C]">
            {jumpError}
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#D4AF37]/25 bg-[#FAF7F2] dark:bg-[#110E0C] px-4 py-3 space-y-1.5">
          {primaryNavItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium cursor-pointer ${
                item.isGroupActive
                  ? 'bg-[#C85A17]/10 text-[#C85A17] dark:bg-[#E59A3C]/15 dark:text-[#E59A3C]'
                  : 'text-[#23170F] dark:text-[#F2ECE1]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              onNavigate('learn');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium flex items-center gap-2 cursor-pointer ${
              activeView === 'learn'
                ? 'bg-[#C85A17]/10 text-[#C85A17] dark:bg-[#E59A3C]/15 dark:text-[#E59A3C]'
                : 'text-[#23170F] dark:text-[#F2ECE1]'
            }`}
          >
            <GraduationCap className="w-4 h-4 text-[#C85A17] dark:text-[#E59A3C]" />
            <span>{t(uiLanguage, 'learning_path')}</span>
          </button>
          <div className="grid grid-cols-2 gap-1.5 pt-1">
            {scriptureSubItems.slice(1).map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => {
                  onNavigate(sub.id);
                  setMobileMenuOpen(false);
                }}
                className="text-left px-3 py-2 rounded-md border border-[#D4AF37]/25 text-xs text-[#665649] dark:text-[#B0A394] cursor-pointer"
              >
                {sub.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              onOpenDharmaGuide();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 mt-2 rounded-md bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-sm font-semibold cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t(uiLanguage, 'ask_dharma_guide')}</span>
          </button>
        </div>
      )}
    </div>
  );
};

