import { useCallback, useEffect, useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { UniverseView } from './components/UniverseView';
import { JourneysView } from './components/JourneysView';
import { DeckView } from './components/DeckView';
import { ConnectTwoView } from './components/ConnectTwoView';
import { CharacterDetailView } from './components/CharacterDetailView';
import { CommandSearchModal } from './components/CommandSearchModal';
import { HomeView } from './components/HomeView';
import { MasterIndexView } from './components/MasterIndexView';
import { ScriptureReaderView } from './components/ScriptureReaderView';
import { SearchView } from './components/SearchView';
import { BookmarksView } from './components/BookmarksView';
import { DocumentationView } from './components/DocumentationView';
import { LearningPathView } from './components/LearningPathView';
import { VerseCardModal } from './components/VerseCardModal';
import { DharmaGuideDrawer, ExternalGuidePrompt } from './components/DharmaGuideDrawer';
import { DiagnosticsModal } from './components/DiagnosticsModal';
import { loadLearningProgress, saveLearningProgress } from './data/learningCurriculum';
import { SCRIPTURES_VERSES } from './data/scriptures';
import {
  AppView,
  BookmarkRecord,
  CorpusCategory,
  DiagnosticReport,
  LearningProgressState,
  ReaderSettings,
  Verse,
} from './types/scripture';
import { buildDiagnosticReport, resolveCitation } from './utils/scriptureEngine';
import { StoryPathResult } from './utils/cosmosEngine';

const SETTINGS_STORAGE_KEY = 'arsa_granthagara_settings_v1';
const BOOKMARKS_STORAGE_KEY = 'arsa_granthagara_bookmarks_v1';

const DEFAULT_SETTINGS: ReaderSettings = {
  theme: 'dark',
  fontSize: 'M',
  layout: 'stacked',
  showSanskrit: true,
  showSwaras: true,
  showIast: true,
  showHindi: true,
  showHinglish: false,
  showUrdu: false,
  showEnglish: true,
  showPlainEssence: true,
  showPadachheda: false,
  uiLanguage: 'en',
};

function loadInitialSettings(): ReaderSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadInitialBookmarks(): BookmarkRecord[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface ParsedHashRoute {
  view: AppView;
  characterId?: string;
  linkFrom?: string | null;
  linkTo?: string | null;
}

function parseHashRoute(hashStr: string): ParsedHashRoute {
  const clean = hashStr.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'universe') return { view: 'universe' };

  const parts = clean.split('/').filter(Boolean);
  const head = parts[0];

  if (head === 'learn' || head === 'learning-path') return { view: 'learn' };
  if (head === 'journeys') return { view: 'journeys' };
  if (head === 'deck') return { view: 'deck' };
  if (head === 'link') {
    return {
      view: 'link',
      linkFrom: parts[1] ?? null,
      linkTo: parts[2] ?? null,
    };
  }
  if (head === 'c' && parts[1]) {
    return { view: 'character', characterId: parts[1] };
  }
  if (head === 'scriptures' || head === 'sanctuary' || head === 'home') {
    return { view: 'home' };
  }
  if (head === 'index') return { view: 'index' };
  if (head === 'reader') return { view: 'reader' };
  if (head === 'search') return { view: 'search' };
  if (head === 'bookmarks') return { view: 'bookmarks' };
  if (head === 'documentation') return { view: 'documentation' };

  return { view: 'universe' };
}

function buildHashForRoute(
  view: AppView,
  characterId?: string,
  linkFrom?: string | null,
  linkTo?: string | null
): string {
  if (view === 'universe') return '#/universe';
  if (view === 'journeys') return '#/journeys';
  if (view === 'deck') return '#/deck';
  if (view === 'character' && characterId) return `#/c/${characterId}`;
  if (view === 'link') {
    if (linkFrom && linkTo) return `#/link/${linkFrom}/${linkTo}`;
    if (linkFrom) return `#/link/${linkFrom}`;
    return '#/link';
  }
  if (view === 'home') return '#/scriptures';
  return `#/${view}`;
}

export default function App() {
  const initialRoute = useMemo(
    () => parseHashRoute(typeof window !== 'undefined' ? window.location.hash : ''),
    []
  );

  const [activeView, setActiveView] = useState<AppView>(initialRoute.view);
  const [universeSelectedId, setUniverseSelectedId] = useState<string | null>(null);
  const [activeCharacterId, setActiveCharacterId] = useState<string>(
    initialRoute.characterId ?? 'hanuman'
  );
  const [linkPair, setLinkPair] = useState<{ from: string | null; to: string | null }>({
    from: initialRoute.linkFrom ?? null,
    to: initialRoute.linkTo ?? null,
  });
  const [highlightedThread, setHighlightedThread] = useState<StoryPathResult | null>(null);

  const [indexCategory, setIndexCategory] = useState<CorpusCategory | 'All'>('All');
  const [selectedScriptureId, setSelectedScriptureId] = useState<string>('rigveda');
  const [selectedChapterId, setSelectedChapterId] = useState<string>('rv-1-1');
  const [highlightedVerseId, setHighlightedVerseId] = useState<string | null>(null);

  const [settings, setSettings] = useState<ReaderSettings>(loadInitialSettings);
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>(loadInitialBookmarks);
  const [learningProgress, setLearningProgress] = useState<LearningProgressState>(() =>
    loadLearningProgress()
  );

  const [commandSearchOpen, setCommandSearchOpen] = useState(false);
  const [verseCardTarget, setVerseCardTarget] = useState<Verse | null>(null);
  const [dharmaGuideOpen, setDharmaGuideOpen] = useState(false);
  const [guideVerseContext, setGuideVerseContext] = useState<Verse | null>(null);
  const [externalGuidePrompt, setExternalGuidePrompt] = useState<ExternalGuidePrompt | null>(null);

  const [aiConfigured, setAiConfigured] = useState(false);
  const [diagnosticReport, setDiagnosticReport] = useState<DiagnosticReport | null>(() =>
    buildDiagnosticReport({
      aiConnected: false,
      storage: typeof window !== 'undefined' ? window.localStorage : undefined,
      hasDocument: typeof document !== 'undefined',
    })
  );
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false);

  const navigateWithHash = useCallback(
    (
      view: AppView,
      opts?: { characterId?: string; linkFrom?: string | null; linkTo?: string | null }
    ) => {
      if (view === 'index') setIndexCategory('All');
      setActiveView(view);
      if (opts?.characterId) setActiveCharacterId(opts.characterId);
      if (opts && ('linkFrom' in opts || 'linkTo' in opts)) {
        setLinkPair({ from: opts.linkFrom ?? null, to: opts.linkTo ?? null });
      }
      const nextHash = buildHashForRoute(
        view,
        opts?.characterId ?? activeCharacterId,
        opts?.linkFrom,
        opts?.linkTo
      );
      if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash);
      }
      if (view !== 'universe') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [activeCharacterId]
  );

  // Sync browser back/forward or manual hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute(window.location.hash);
      setActiveView(parsed.view);
      if (parsed.characterId) setActiveCharacterId(parsed.characterId);
      if (parsed.view === 'link') {
        setLinkPair({ from: parsed.linkFrom ?? null, to: parsed.linkTo ?? null });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global Cmd/Ctrl + K search shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Sync Tailwind dark class and persist reader settings
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore restricted storage
    }
  }, [settings]);

  // Persist bookmarks
  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore restricted storage
    }
  }, [bookmarks]);

  // Persist progressive learning path progress
  useEffect(() => {
    saveLearningProgress(learningProgress);
  }, [learningProgress]);

  const executePostDeploymentChecks = useCallback(async () => {
    let aiLive = false;
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        aiLive = Boolean(data.aiConfigured);
      }
    } catch {
      aiLive = false;
    }

    setAiConfigured(aiLive);
    const report = buildDiagnosticReport({
      aiConnected: aiLive,
      storage: typeof window !== 'undefined' ? window.localStorage : undefined,
      hasDocument: typeof document !== 'undefined',
    });
    setDiagnosticReport(report);
    console.info('[Ārṣa Granthāgāra Post-Deployment Verification]', report);
  }, []);

  useEffect(() => {
    void executePostDeploymentChecks();
  }, [executePostDeploymentChecks]);

  const activeReaderVerse = useMemo(() => {
    if (highlightedVerseId) {
      const found = SCRIPTURES_VERSES.find((v) => v.id === highlightedVerseId);
      if (found) return found;
    }
    return (
      SCRIPTURES_VERSES.find(
        (v) => v.scriptureId === selectedScriptureId && v.chapterId === selectedChapterId
      ) ??
      SCRIPTURES_VERSES.find((v) => v.scriptureId === selectedScriptureId) ??
      SCRIPTURES_VERSES[0]
    );
  }, [highlightedVerseId, selectedScriptureId, selectedChapterId]);

  const handleOpenScripture = (scriptureId: string, chapterId?: string, verseId?: string) => {
    setSelectedScriptureId(scriptureId);
    if (chapterId) {
      setSelectedChapterId(chapterId);
    } else {
      const firstVerse = SCRIPTURES_VERSES.find((v) => v.scriptureId === scriptureId);
      if (firstVerse) setSelectedChapterId(firstVerse.chapterId);
    }
    setHighlightedVerseId(verseId ?? null);
    navigateWithHash('reader');
  };

  const handleQuickJump = (query: string): boolean => {
    const resolved = resolveCitation(query);
    if (!resolved) return false;
    handleOpenScripture(resolved.scripture.id, resolved.verse.chapterId, resolved.verse.id);
    return true;
  };

  const handleOpenVerse = (verse: Verse) => {
    handleOpenScripture(verse.scriptureId, verse.chapterId, verse.id);
  };

  const handleToggleBookmark = (verse: Verse) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.verseId === verse.id);
      if (exists) {
        return prev.filter((b) => b.verseId !== verse.id);
      }
      return [
        {
          verseId: verse.id,
          citation: verse.citation,
          note: '',
          savedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const handleUpdateNote = (verseId: string, note: string) => {
    setBookmarks((prev) => prev.map((b) => (b.verseId === verseId ? { ...b, note } : b)));
  };

  const handleRemoveBookmark = (verseId: string) => {
    setBookmarks((prev) => prev.filter((b) => b.verseId !== verseId));
  };

  const handleUpdateSettings = (patch: Partial<ReaderSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleLearningModule = (moduleId: string) => {
    setLearningProgress((prev) => {
      const exists = prev.completedModuleIds.includes(moduleId);
      return {
        ...prev,
        completedModuleIds: exists
          ? prev.completedModuleIds.filter((id) => id !== moduleId)
          : [...prev.completedModuleIds, moduleId],
      };
    });
  };

  const handleSaveLearningReflection = (moduleId: string, note: string) => {
    setLearningProgress((prev) => ({
      ...prev,
      reflections: {
        ...prev.reflections,
        [moduleId]: note,
      },
    }));
  };

  const handleRecordQuizScore = (trailId: string, score: number, total: number) => {
    setLearningProgress((prev) => ({
      ...prev,
      completedQuizScores: {
        ...prev.completedQuizScores,
        [trailId]: { score, total, completedAt: new Date().toISOString() },
      },
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#23170F] dark:bg-[#110E0C] dark:text-[#F2ECE1] transition-colors">
      <Navbar
        activeView={activeView}
        onNavigate={(view) => navigateWithHash(view)}
        theme={settings.theme}
        onToggleTheme={() =>
          handleUpdateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })
        }
        uiLanguage={settings.uiLanguage}
        onChangeLanguage={(lang) =>
          handleUpdateSettings({
            uiLanguage: lang,
            ...(lang === 'hinglish' ? { showHinglish: true } : {}),
            ...(lang === 'ur' ? { showUrdu: true } : {}),
          })
        }
        onQuickJump={handleQuickJump}
        onOpenDharmaGuide={() => {
          setGuideVerseContext(activeView === 'reader' ? activeReaderVerse : null);
          setDharmaGuideOpen(true);
        }}
        onOpenCommandSearch={() => setCommandSearchOpen(true)}
        bookmarkCount={bookmarks.length}
      />

      <main className="flex-1">
        {activeView === 'universe' && (
          <UniverseView
            theme={settings.theme}
            uiLanguage={settings.uiLanguage}
            selectedCharacterId={universeSelectedId}
            onSelectCharacter={setUniverseSelectedId}
            onReadCharacter={(id) => navigateWithHash('character', { characterId: id })}
            onConnectCharacter={(id) =>
              navigateWithHash('link', {
                linkFrom: id,
                linkTo: id === 'hanuman' ? 'ganesha' : null,
              })
            }
            highlightedThread={highlightedThread}
            onClearHighlightedThread={() => setHighlightedThread(null)}
            onReturnToThread={() => {
              if (highlightedThread) {
                navigateWithHash('link', {
                  linkFrom: highlightedThread.from.id,
                  linkTo: highlightedThread.to.id,
                });
              }
            }}
          />
        )}

        {activeView === 'learn' && (
          <LearningPathView
            progress={learningProgress}
            uiLanguage={settings.uiLanguage}
            onToggleModule={handleToggleLearningModule}
            onSaveReflection={handleSaveLearningReflection}
            onOpenScripture={handleOpenScripture}
            onQuickJump={handleQuickJump}
            onSelectCharacter={(id) => navigateWithHash('character', { characterId: id })}
            onNavigateJourneys={() => navigateWithHash('journeys')}
          />
        )}

        {activeView === 'journeys' && (
          <JourneysView
            progress={learningProgress}
            onRecordQuizScore={handleRecordQuizScore}
            onContinueLearningPath={() => navigateWithHash('learn')}
            onReadCharacter={(id) => navigateWithHash('character', { characterId: id })}
            onOpenInUniverse={(id) => {
              setUniverseSelectedId(id);
              navigateWithHash('universe');
            }}
            onOpenCitation={(cit) => {
              if (!handleQuickJump(cit)) navigateWithHash('index');
            }}
          />
        )}

        {activeView === 'deck' && (
          <DeckView
            onSelectCharacter={(id) => navigateWithHash('character', { characterId: id })}
          />
        )}

        {activeView === 'link' && (
          <ConnectTwoView
            initialFromId={linkPair.from}
            initialToId={linkPair.to}
            onSyncRoute={(from, to) => {
              setLinkPair({ from, to });
              const nextHash = buildHashForRoute('link', undefined, from, to);
              if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
                window.history.replaceState(null, '', nextHash);
              }
            }}
            onReadCharacter={(id) => navigateWithHash('character', { characterId: id })}
            onShowInUniverse={(thread) => {
              setHighlightedThread(thread);
              setUniverseSelectedId(thread.from.id);
              navigateWithHash('universe');
            }}
            onOpenCitation={(cit) => {
              if (!handleQuickJump(cit)) navigateWithHash('index');
            }}
            onAskDharmaGuideAboutThread={(thread) => {
              setGuideVerseContext(null);
              setExternalGuidePrompt({
                id: `${thread.from.id}-${thread.to.id}-${Date.now()}`,
                label: `${thread.from.name} → ${thread.to.name}`,
                prompt: `Explain the Purāṇic and devotional stories connecting ${thread.from.name} and ${thread.to.name} (${thread.steps
                  .map((s) => `${s.fromChar.name} → ${s.toChar.name}: ${s.edge.headline}`)
                  .join('; ')}), citing scripture sources and philosophical symbolism.`,
              });
              setDharmaGuideOpen(true);
            }}
          />
        )}

        {activeView === 'character' && (
          <CharacterDetailView
            characterId={activeCharacterId}
            uiLanguage={settings.uiLanguage}
            onBackToUniverse={() => {
              setUniverseSelectedId(activeCharacterId);
              navigateWithHash('universe');
            }}
            onBackToDeck={() => navigateWithHash('deck')}
            onSelectCharacter={(id) => navigateWithHash('character', { characterId: id })}
            onOpenStoryLink={(fromId, toId) =>
              navigateWithHash('link', { linkFrom: fromId, linkTo: toId })
            }
            onOpenInUniverse={(id) => {
              setUniverseSelectedId(id);
              navigateWithHash('universe');
            }}
            onOpenScriptureSource={(scriptureId, chapterId, citationQuery) => {
              if (citationQuery && handleQuickJump(citationQuery)) return;
              if (scriptureId) {
                const hasVerses = SCRIPTURES_VERSES.some((v) => v.scriptureId === scriptureId);
                if (hasVerses) {
                  handleOpenScripture(scriptureId, chapterId);
                } else {
                  setIndexCategory('All');
                  navigateWithHash('index');
                }
              }
            }}
            onAskDharmaGuide={(name, summary) => {
              setGuideVerseContext(null);
              setExternalGuidePrompt({
                id: `char-${name}-${Date.now()}`,
                label: name,
                prompt: `Tell me the deeper scriptural significance, primary sources, and key Purāṇic/Itihasic episodes of ${name}. Context: ${summary}`,
              });
              setDharmaGuideOpen(true);
            }}
          />
        )}

        {activeView === 'home' && (
          <HomeView
            uiLanguage={settings.uiLanguage}
            onNavigate={(view) => navigateWithHash(view)}
            onOpenIndexCategory={(category) => {
              setIndexCategory(category);
              navigateWithHash('index');
            }}
            onOpenScripture={handleOpenScripture}
            onQuickJump={handleQuickJump}
            onOpenDharmaGuide={() => {
              setGuideVerseContext(null);
              setDharmaGuideOpen(true);
            }}
          />
        )}

        {activeView === 'index' && (
          <MasterIndexView
            key={indexCategory}
            initialCategory={indexCategory}
            onOpenScripture={handleOpenScripture}
            onQuickJump={handleQuickJump}
          />
        )}

        {activeView === 'reader' && (
          <ScriptureReaderView
            selectedScriptureId={selectedScriptureId}
            selectedChapterId={selectedChapterId}
            highlightedVerseId={highlightedVerseId}
            onSelectScripture={handleOpenScripture}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onOpenVerseCard={(verse) => setVerseCardTarget(verse)}
            onAskAboutVerse={(verse) => {
              setGuideVerseContext(verse);
              setDharmaGuideOpen(true);
            }}
            uiLanguage={settings.uiLanguage}
            onSelectCharacter={(id) => navigateWithHash('character', { characterId: id })}
            onOpenInUniverse={(id) => {
              setUniverseSelectedId(id);
              navigateWithHash('universe');
            }}
          />
        )}

        {activeView === 'search' && <SearchView onOpenVerse={handleOpenVerse} />}

        {activeView === 'bookmarks' && (
          <BookmarksView
            bookmarks={bookmarks}
            onOpenVerse={handleOpenVerse}
            onUpdateNote={handleUpdateNote}
            onRemoveBookmark={handleRemoveBookmark}
            onBrowseIndex={() => navigateWithHash('index')}
          />
        )}

        {activeView === 'documentation' && <DocumentationView />}
      </main>

      {/* Clean Editorial Footer with Post-Deployment Verification */}
      <footer className="border-t border-[#D4AF37]/25 bg-[#F4EFE6]/70 dark:bg-[#171310]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#665649] dark:text-[#B0A394]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-base font-semibold text-[#23170F] dark:text-[#F2ECE1]">
              Ārṣa Granthāgāra
            </span>
            <span aria-hidden="true">·</span>
            <span>Living Cosmos & Digital Scripture Archive</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigateWithHash('universe')}
              className="hover:text-[#23170F] dark:hover:text-[#F2ECE1] cursor-pointer"
            >
              Universe
            </button>
            <button
              type="button"
              onClick={() => navigateWithHash('link', { linkFrom: 'hanuman', linkTo: 'ganesha' })}
              className="hover:text-[#23170F] dark:hover:text-[#F2ECE1] cursor-pointer"
            >
              Connect Two
            </button>
            <button
              type="button"
              onClick={() => navigateWithHash('index')}
              className="hover:text-[#23170F] dark:hover:text-[#F2ECE1] cursor-pointer"
            >
              Master Index
            </button>
            <button
              type="button"
              onClick={() => setDiagnosticsOpen(true)}
              className="inline-flex items-center gap-1.5 hover:text-[#23170F] dark:hover:text-[#F2ECE1] transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
              <span>Archive Verification</span>
            </button>
          </div>
        </div>
      </footer>

      <CommandSearchModal
        open={commandSearchOpen}
        onClose={() => setCommandSearchOpen(false)}
        onSelectCharacter={(id) => {
          setUniverseSelectedId(id);
          navigateWithHash('character', { characterId: id });
        }}
        onSelectVerse={(scriptureId, chapterId, verseId) =>
          handleOpenScripture(scriptureId, chapterId, verseId)
        }
        onSelectScripture={(scriptureId) => {
          const hasVerses = SCRIPTURES_VERSES.some((v) => v.scriptureId === scriptureId);
          if (hasVerses) handleOpenScripture(scriptureId);
          else navigateWithHash('index');
        }}
      />

      <VerseCardModal verse={verseCardTarget} onClose={() => setVerseCardTarget(null)} />

      <DharmaGuideDrawer
        open={dharmaGuideOpen}
        onClose={() => setDharmaGuideOpen(false)}
        activeVerse={guideVerseContext}
        aiConfigured={aiConfigured}
        externalPrompt={externalGuidePrompt}
      />

      <DiagnosticsModal
        open={diagnosticsOpen}
        report={diagnosticReport}
        onClose={() => setDiagnosticsOpen(false)}
        onRerun={() => void executePostDeploymentChecks()}
      />
    </div>
  );
}
