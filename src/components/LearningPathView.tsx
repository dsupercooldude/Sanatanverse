import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Compass,
  GraduationCap,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { JOURNEY_TRAILS } from '../data/cosmos';
import { getRecommendedNextModule, LEARNING_STAGES } from '../data/learningCurriculum';
import { LearningProgressState, UiLanguageCode } from '../types/scripture';
import { getCharacterById } from '../utils/cosmosEngine';
import { t } from '../utils/i18n';

interface LearningPathViewProps {
  progress: LearningProgressState;
  uiLanguage?: UiLanguageCode;
  onToggleModule: (moduleId: string) => void;
  onSaveReflection: (moduleId: string, note: string) => void;
  onOpenScripture: (scriptureId: string, chapterId?: string, verseId?: string) => void;
  onQuickJump: (citation: string) => boolean;
  onSelectCharacter: (id: string) => void;
  onNavigateJourneys: () => void;
}

export const LearningPathView: React.FC<LearningPathViewProps> = ({
  progress,
  uiLanguage = 'en',
  onToggleModule,
  onSaveReflection,
  onOpenScripture,
  onQuickJump,
  onSelectCharacter,
  onNavigateJourneys,
}) => {
  const totalModules = LEARNING_STAGES.reduce((acc, s) => acc + s.modules.length, 0);
  const completedCount = progress.completedModuleIds.length;
  const quizCompletedCount = Object.keys(progress.completedQuizScores).length;
  const recommendation = getRecommendedNextModule(progress);

  const [expandedStages, setExpandedStages] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: false,
    4: false,
  });

  const toggleStage = (num: number) => {
    setExpandedStages((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  const openModuleText = (scriptureId?: string, chapterId?: string, citationQuery?: string) => {
    if (citationQuery && onQuickJump(citationQuery)) return;
    if (scriptureId) {
      onOpenScripture(scriptureId, chapterId);
    }
  };

  const percentDone = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;

  return (
    <section
      aria-label="Progressive Learning Path"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10"
    >
      {/* Header & Progress Overview */}
      <div className="border-b border-[#D4AF37]/25 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-widest text-[#C85A17] dark:text-[#E59A3C] flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4" />
            <span>{t(uiLanguage, 'learning_path')} · Svādhyāya-Krama</span>
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
            Progressive Guide to Sanatan Dharma
          </h1>
          <p className="font-prose text-base text-[#665649] dark:text-[#B0A394] leading-relaxed">
            Move intentionally from living stories and everyday ethics to the Bhagavad Gītā, Upaniṣads, Purāṇas, and accented Vedic mantras—with practical study guidance at every stage.
          </p>
        </div>

        <div className="rounded-xl border border-[#D4AF37]/30 bg-white/85 dark:bg-[#1B1613] p-4 min-w-[290px] space-y-2.5">
          <div className="flex items-center justify-between gap-4 text-xs">
            <span className="text-[#665649] dark:text-[#B0A394]">Curriculum Progress</span>
            <span className="font-mono-tabular font-semibold text-[#C85A17] dark:text-[#E59A3C]">
              {completedCount} / {totalModules} modules ({percentDone}%)
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#D4AF37]/20 overflow-hidden">
            <div
              className="h-full bg-[#C85A17] dark:bg-[#E59A3C] transition-all duration-300"
              style={{ width: `${percentDone}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#665649] dark:text-[#B0A394]">
            <span>Journey Quizzes: {quizCompletedCount} / {JOURNEY_TRAILS.length}</span>
            <button
              type="button"
              onClick={onNavigateJourneys}
              className="font-medium text-[#C85A17] dark:text-[#E59A3C] hover:underline cursor-pointer"
            >
              Take a Journey →
            </button>
          </div>
        </div>
      </div>

      {/* Recommended Next Reading Spotlight */}
      <div className="rounded-xl border border-[#C85A17]/40 dark:border-[#E59A3C]/40 bg-white/90 dark:bg-[#1B1613] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C85A17] dark:text-[#E59A3C]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t(uiLanguage, 'recommended_next')}</span>
          </span>
          <span className="text-xs font-mono-tabular text-[#665649] dark:text-[#B0A394]">
            {recommendation.stage.levelLabel} · ~{recommendation.module.estimatedMinutes} min
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
              {recommendation.module.title}
            </h2>
            <p className="text-sm text-[#665649] dark:text-[#B0A394] leading-relaxed">
              {recommendation.module.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {(recommendation.module.scriptureId || recommendation.module.citationQuery) && (
              <button
                type="button"
                onClick={() =>
                  openModuleText(
                    recommendation.module.scriptureId,
                    recommendation.module.chapterId,
                    recommendation.module.citationQuery
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-xs font-semibold hover:opacity-95 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Open Reading</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {recommendation.module.characterId && (
              <button
                type="button"
                onClick={() => onSelectCharacter(recommendation.module.characterId!)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#D4AF37]/35 text-xs font-medium text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
                <span>Explore Figure</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4-Stage Curriculum Ladder */}
      <div className="space-y-6">
        {LEARNING_STAGES.map((stage) => {
          const isOpen = expandedStages[stage.stageNumber] ?? true;
          const stageCompleted = stage.modules.filter((m) =>
            progress.completedModuleIds.includes(m.id)
          ).length;

          return (
            <div
              key={stage.stageNumber}
              className="rounded-xl border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] overflow-hidden"
            >
              {/* Stage Header */}
              <button
                type="button"
                onClick={() => toggleStage(stage.stageNumber)}
                aria-expanded={isOpen}
                className="w-full p-5 sm:p-6 text-left flex items-start justify-between gap-4 hover:bg-[#FAF7F2]/60 dark:hover:bg-[#110E0C]/40 transition-colors cursor-pointer"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono-tabular font-semibold text-[#C85A17] dark:text-[#E59A3C]">
                      {stage.levelLabel}
                    </span>
                    <span aria-hidden="true" className="text-[#D4AF37]/60">
                      ·
                    </span>
                    <span className="font-devanagari text-[#665649] dark:text-[#B0A394]">
                      {stage.sanskritTitle}
                    </span>
                    <span aria-hidden="true" className="text-[#D4AF37]/60">
                      ·
                    </span>
                    <span className="font-mono-tabular text-[#665649] dark:text-[#B0A394]">
                      {stageCompleted}/{stage.modules.length} done
                    </span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                    {stage.title}
                  </h2>
                  <p className="text-sm text-[#665649] dark:text-[#B0A394] leading-relaxed">
                    {stage.goal}
                  </p>
                </div>

                <span className="mt-1 p-1.5 rounded-lg border border-[#D4AF37]/25 text-[#665649] dark:text-[#B0A394] shrink-0">
                  {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-[#D4AF37]/20 p-5 sm:p-6 space-y-5">
                  {/* How to Study Tip */}
                  <div className="rounded-lg border border-[#D4AF37]/25 bg-[#FAF7F2]/90 dark:bg-[#110E0C]/70 px-4 py-3 text-xs leading-relaxed text-[#665649] dark:text-[#B0A394]">
                    <strong className="text-[#23170F] dark:text-[#F2ECE1]">How to study this stage:</strong>{' '}
                    {stage.howToStudy}
                  </div>

                  {/* Modules List */}
                  <div className="space-y-4">
                    {stage.modules.map((mod) => {
                      const done = progress.completedModuleIds.includes(mod.id);
                      const linkedChar = mod.characterId ? getCharacterById(mod.characterId) : undefined;
                      const noteValue = progress.reflections[mod.id] ?? '';

                      return (
                        <div
                          key={mod.id}
                          className={`rounded-xl border p-5 space-y-4 transition-colors ${
                            done
                              ? 'border-emerald-600/35 bg-emerald-500/5'
                              : 'border-[#D4AF37]/25 bg-[#FAF7F2]/60 dark:bg-[#110E0C]/60'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#665649] dark:text-[#B0A394]">
                                <span className="font-mono-tabular">~{mod.estimatedMinutes} min</span>
                                {mod.citationQuery && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono-tabular text-[#C85A17] dark:text-[#E59A3C]">
                                      {mod.citationQuery}
                                    </span>
                                  </>
                                )}
                              </div>
                              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                                {mod.title}
                              </h3>
                              <p className="text-xs sm:text-sm text-[#665649] dark:text-[#B0A394]">
                                {mod.subtitle}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => onToggleModule(mod.id)}
                              aria-pressed={done}
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
                                done
                                  ? 'bg-emerald-600 text-white'
                                  : 'border border-[#D4AF37]/40 bg-white dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17]'
                              }`}
                            >
                              {done ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Completed</span>
                                </>
                              ) : (
                                <>
                                  <Circle className="w-3.5 h-3.5" />
                                  <span>Mark Complete</span>
                                </>
                              )}
                            </button>
                          </div>

                          <p className="text-xs sm:text-sm text-[#23170F]/90 dark:text-[#F2ECE1]/90 leading-relaxed">
                            <strong className="text-[#C85A17] dark:text-[#E59A3C]">Key Takeaway:</strong>{' '}
                            {mod.keyTakeaway}
                          </p>

                          {/* Action Links */}
                          <div className="flex flex-wrap items-center gap-2.5">
                            {(mod.scriptureId || mod.citationQuery) && (
                              <button
                                type="button"
                                onClick={() =>
                                  openModuleText(mod.scriptureId, mod.chapterId, mod.citationQuery)
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C85A17]/12 dark:bg-[#E59A3C]/18 text-xs font-semibold text-[#C85A17] dark:text-[#E59A3C] hover:bg-[#C85A17]/20 cursor-pointer"
                              >
                                <BookOpen className="w-3.5 h-3.5" />
                                <span>Read Primary Text</span>
                              </button>
                            )}

                            {linkedChar && (
                              <button
                                type="button"
                                onClick={() => onSelectCharacter(linkedChar.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4AF37]/30 bg-white/80 dark:bg-[#1B1613] text-xs font-medium text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] cursor-pointer"
                              >
                                <MapPin className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
                                <span>
                                  {linkedChar.name} ({linkedChar.sanskrit})
                                </span>
                              </button>
                            )}
                          </div>

                          {/* Personal Study Reflection */}
                          <div className="pt-2 border-t border-[#D4AF37]/15 space-y-1.5">
                            <label
                              htmlFor={`reflection-${mod.id}`}
                              className="block text-xs font-medium text-[#665649] dark:text-[#B0A394]"
                            >
                              Reflection prompt: {mod.reflectionQuestion}
                            </label>
                            <textarea
                              id={`reflection-${mod.id}`}
                              rows={2}
                              value={noteValue}
                              onChange={(e) => onSaveReflection(mod.id, e.target.value)}
                              placeholder="Jot your personal takeaway or question here (saved locally)..."
                              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4AF37]/25 bg-white/85 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] placeholder:text-[#665649]/60 focus:outline-none focus:ring-1 focus:ring-[#C85A17]"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
