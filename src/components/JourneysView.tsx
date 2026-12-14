import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  XCircle,
} from 'lucide-react';
import { JOURNEY_TRAILS } from '../data/cosmos';
import { JourneyTrail, LearningProgressState } from '../types/scripture';
import { getCharacterById } from '../utils/cosmosEngine';
import { CharacterCardTile } from './CharacterCardTile';
import { LinkedProse } from './LinkedProse';

interface JourneysViewProps {
  onReadCharacter: (id: string) => void;
  onOpenInUniverse: (id: string) => void;
  onOpenCitation: (citation: string) => void;
  progress?: LearningProgressState;
  onRecordQuizScore?: (trailId: string, score: number, total: number) => void;
  onContinueLearningPath?: () => void;
}

export const JourneysView: React.FC<JourneysViewProps> = ({
  onReadCharacter,
  onOpenInUniverse,
  onOpenCitation,
  progress,
  onRecordQuizScore,
  onContinueLearningPath,
}) => {
  const [activeTrail, setActiveTrail] = useState<JourneyTrail | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  const startTrail = (trail: JourneyTrail) => {
    setActiveTrail(trail);
    setStepIdx(0);
    setQuizAnswers({});
  };

  if (!activeTrail) {
    return (
      <section
        aria-label="Guided Journeys"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8"
      >
        <div className="space-y-2 border-b border-[#D4AF37]/25 pb-5">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
            Journeys
          </h1>
          <p className="font-prose text-base text-[#665649] dark:text-[#B0A394]">
            Short guided trails weaving across the cosmic map and scriptures. Each journey concludes with a brief quiz built from the connections you walked.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {JOURNEY_TRAILS.map((trail) => {
            const savedScore = progress?.completedQuizScores[trail.id];
            return (
              <button
                key={trail.id}
                type="button"
                onClick={() => startTrail(trail)}
                className="text-left rounded-xl border border-[#D4AF37]/30 bg-white/85 dark:bg-[#1B1613] p-6 hover:border-[#C85A17] dark:hover:border-[#E59A3C] transition-colors flex flex-col justify-between gap-5 cursor-pointer"
              >
                <div className="space-y-2">
                  <p className="text-xs italic text-[#C85A17] dark:text-[#E59A3C]">
                    {trail.kicker}
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                    {trail.title}
                  </h2>
                  <p className="text-sm text-[#665649] dark:text-[#B0A394] leading-relaxed">
                    {trail.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#D4AF37]/20 flex items-center justify-between text-xs text-[#665649] dark:text-[#B0A394]">
                  <span className="tabular-nums font-medium">{trail.stops.length} stops</span>
                  <span className={savedScore ? 'font-semibold text-emerald-600 dark:text-emerald-400' : ''}>
                    {savedScore
                      ? `Quiz ${savedScore.score}/${savedScore.total} ✓`
                      : 'quiz at the end →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  const isQuizStep = stepIdx >= activeTrail.stops.length;
  const currentStop = !isQuizStep ? activeTrail.stops[stepIdx] : null;
  const stopCharacter = currentStop ? getCharacterById(currentStop.characterId) : undefined;
  const quizCorrectCount = activeTrail.quiz.filter(
    (q, idx) => quizAnswers[idx] === q.correctIndex
  ).length;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/25 pb-4">
        <button
          type="button"
          onClick={() => setActiveTrail(null)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Journeys</span>
        </button>
        <span className="text-xs font-mono-tabular text-[#C85A17] dark:text-[#E59A3C]">
          {isQuizStep
            ? 'Final Quiz'
            : `Stop ${stepIdx + 1} of ${activeTrail.stops.length}`}
        </span>
      </div>

      {/* Trail Title & Progress Dots */}
      <div className="space-y-4">
        <div>
          <p className="text-xs italic text-[#C85A17] dark:text-[#E59A3C]">{activeTrail.kicker}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
            {activeTrail.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeTrail.stops.map((stop, idx) => (
            <button
              key={stop.characterId}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                stepIdx === idx
                  ? 'bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] border-transparent'
                  : 'border-[#D4AF37]/30 bg-white/75 dark:bg-[#1B1613] text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1]'
              }`}
            >
              {idx + 1}. {getCharacterById(stop.characterId)?.name ?? stop.characterId}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setStepIdx(activeTrail.stops.length)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              isQuizStep
                ? 'bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] border-transparent'
                : 'border-[#D4AF37]/30 bg-white/75 dark:bg-[#1B1613] text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1]'
            }`}
          >
            Quiz ({activeTrail.quiz.length})
          </button>
        </div>
      </div>

      {/* Stop Content OR Quiz */}
      {!isQuizStep && currentStop && stopCharacter ? (
        <div className="grid md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5">
            <CharacterCardTile
              character={stopCharacter}
              onClick={() => onReadCharacter(stopCharacter.id)}
            />
          </div>

          <div className="md:col-span-7 rounded-xl border border-[#D4AF37]/30 bg-white/85 dark:bg-[#1B1613] p-6 space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-mono-tabular text-[#C85A17] dark:text-[#E59A3C]">
                Stop {stepIdx + 1} · {stopCharacter.name} ({stopCharacter.sanskrit})
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                {currentStop.title}
              </h2>
            </div>

            <p className="font-prose text-base leading-relaxed text-[#23170F]/90 dark:text-[#F2ECE1]/90">
              <LinkedProse
                text={currentStop.narrative}
                excludeCharacterId={stopCharacter.id}
                onSelectCharacter={onReadCharacter}
              />
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => onOpenInUniverse(stopCharacter.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4AF37]/35 text-xs font-medium text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] dark:hover:border-[#E59A3C] cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-[#C85A17] dark:text-[#E59A3C]" />
                <span>Locate star in Universe</span>
              </button>

              {currentStop.scriptureCitation && (
                <button
                  type="button"
                  onClick={() => onOpenCitation(currentStop.scriptureCitation!)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4AF37]/35 text-xs font-medium text-[#C85A17] dark:text-[#E59A3C] hover:border-[#C85A17] dark:hover:border-[#E59A3C] cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Read {currentStop.scriptureCitation}</span>
                </button>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#D4AF37]/20">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D4AF37]/30 text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                onClick={() => setStepIdx((i) => i + 1)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-xs font-semibold cursor-pointer"
              >
                <span>
                  {stepIdx === activeTrail.stops.length - 1 ? 'Start Quiz' : 'Next stop'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#D4AF37]/30 bg-white/85 dark:bg-[#1B1613] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/20 pb-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                Journey Reflection Quiz
              </h2>
              <p className="text-xs text-[#665649] dark:text-[#B0A394]">
                Test your recall across the threads in {activeTrail.title}.
              </p>
            </div>
            <span className="font-mono-tabular text-sm font-semibold text-[#C85A17] dark:text-[#E59A3C]">
              Score: {quizCorrectCount} / {activeTrail.quiz.length}
            </span>
          </div>

          <div className="space-y-6">
            {activeTrail.quiz.map((q, qIdx) => {
              const chosen = quizAnswers[qIdx];
              const answered = chosen !== undefined;
              return (
                <div
                  key={q.question}
                  className="rounded-xl border border-[#D4AF37]/25 bg-[#FAF7F2]/80 dark:bg-[#110E0C]/70 p-5 space-y-3"
                >
                  <p className="font-medium text-sm sm:text-base text-[#23170F] dark:text-[#F2ECE1]">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((opt, oIdx) => {
                      const isSelected = chosen === oIdx;
                      const isRight = oIdx === q.correctIndex;
                      let stateClass =
                        'border-[#D4AF37]/30 bg-white/90 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17]';
                      if (answered && isRight) {
                        stateClass =
                          'border-emerald-600/60 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-medium';
                      } else if (answered && isSelected && !isRight) {
                        stateClass =
                          'border-red-500/60 bg-red-500/10 text-red-800 dark:text-red-300';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            const nextAnswers = { ...quizAnswers, [qIdx]: oIdx };
                            setQuizAnswers(nextAnswers);
                            if (
                              onRecordQuizScore &&
                              Object.keys(nextAnswers).length === activeTrail.quiz.length
                            ) {
                              const nextScore = activeTrail.quiz.filter(
                                (item, idx) => nextAnswers[idx] === item.correctIndex
                              ).length;
                              onRecordQuizScore(activeTrail.id, nextScore, activeTrail.quiz.length);
                            }
                          }}
                          className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${stateClass}`}
                        >
                          <span>{opt}</span>
                          {answered && isRight && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                          {answered && isSelected && !isRight && (
                            <XCircle className="w-4 h-4 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {answered && (
                    <p className="text-xs text-[#665649] dark:text-[#B0A394] pt-1 leading-relaxed">
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStepIdx(activeTrail.stops.length - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D4AF37]/30 text-xs font-medium cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Review last stop</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {onContinueLearningPath && (
                <button
                  type="button"
                  onClick={onContinueLearningPath}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#D4AF37]/40 bg-white dark:bg-[#1B1613] text-xs font-medium text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4 text-[#C85A17] dark:text-[#E59A3C]" />
                  <span>Continue on Learning Path</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTrail(null)}
                className="px-5 py-2.5 rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] text-xs font-semibold cursor-pointer"
              >
                Explore more Journeys
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
