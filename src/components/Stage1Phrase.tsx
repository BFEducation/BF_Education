import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { calculateStarsFromPercent } from '../data/curriculum';
import { sound } from '../lib/sound';
import type { SequenceData, Stage1Exercise, TeacherPose } from '../types';

interface Stage1PhraseProps {
  sequence: SequenceData;
  showArabic: boolean;
  onCoach: (pose: TeacherPose, fr: string, ar: string) => void;
  onComplete: (stars: number, xpEarned: number) => void;
}

function deterministicShuffle(items: string[], seed: string): string[] {
  const arr = [...items];
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 10000;
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    hash = (hash * 9301 + 49297) % 233280;
    const j = hash % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure order differs from original when possible
  if (arr.length > 1 && arr.every((v, idx) => v === items[idx])) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export const Stage1Phrase: React.FC<Stage1PhraseProps> = ({
  sequence,
  showArabic,
  onCoach,
  onComplete,
}) => {
  const [exIndex, setExIndex] = useState(0);
  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [checkedState, setCheckedState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [results, setResults] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);

  const exercise: Stage1Exercise = sequence.stage1[exIndex];

  const availableChunks = useMemo(() => {
    if (exercise.type !== 'reorder') return [];
    const shuffled = deterministicShuffle(exercise.chunks, exercise.id);
    // Keep track of counts in case of duplicate words
    const remaining = [...shuffled];
    for (const picked of selectedChips) {
      const idx = remaining.indexOf(picked);
      if (idx !== -1) remaining.splice(idx, 1);
    }
    return remaining;
  }, [exercise, selectedChips]);

  const handleResetCurrent = () => {
    sound.playTap();
    setSelectedChips([]);
    setSelectedOption(null);
    setCheckedState('idle');
  };

  const handleCheck = () => {
    let isRight = false;
    if (exercise.type === 'reorder') {
      isRight =
        selectedChips.length === exercise.correctOrder.length &&
        selectedChips.every((c, idx) => c === exercise.correctOrder[idx]);
    } else {
      isRight = selectedOption === exercise.correctOption;
    }

    setCheckedState(isRight ? 'correct' : 'wrong');

    if (isRight) {
      sound.playCorrect();
      onCoach(
        'thumb',
        `Bravo ! Phrase validée (${exIndex + 1}/${sequence.stage1.length}).`,
        'أحسنت! جملة صحيحة، واصل بنفس الحماس.'
      );
    } else {
      sound.playWrong();
      onCoach(
        'think',
        'Pas encore ! Lis l’indice et réessaie.',
        exercise.hintAr
      );
    }

    setResults((prev) => {
      const next = [...prev];
      next[exIndex] = isRight;
      return next;
    });
  };

  const handleNext = () => {
    sound.playTap();
    if (exIndex + 1 < sequence.stage1.length) {
      setExIndex((prev) => prev + 1);
      setSelectedChips([]);
      setSelectedOption(null);
      setCheckedState('idle');
    } else {
      const correctCount = results.filter(Boolean).length;
      const pct = Math.round((correctCount / sequence.stage1.length) * 100);
      const stars = calculateStarsFromPercent(pct);
      setFinished(true);
      if (pct >= 70) {
        sound.playUnlock();
        void confetti({ particleCount: 70, spread: 60, origin: { y: 0.65 } });
        onCoach(
          'cheer',
          `Étape 1 réussie à ${pct}% ! L’Étape 2 (Le paragraphe) est déverrouillée.`,
          `ممتاز! نجحت بنسبة ${pct}% وتم فتح المرحلة الثانية (الفقرة)!`
        );
        onComplete(stars, 40 + stars * 10);
      } else {
        onCoach(
          'book',
          `Score : ${pct}%. Il faut au moins 70% pour déverrouiller l’Étape 2.`,
          `النتيجة ${pct}%. تحتاج 70% على الأقل لفتح المرحلة الثانية.`
        );
      }
    }
  };

  const handleRetryAll = () => {
    sound.playTap();
    setExIndex(0);
    setSelectedChips([]);
    setSelectedOption(null);
    setCheckedState('idle');
    setResults([]);
    setFinished(false);
  };

  const correctTotal = results.filter(Boolean).length;
  const pct = Math.round((correctTotal / sequence.stage1.length) * 100);

  if (finished) {
    const passed = pct >= 70;
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-3xl border border-[#1F2A38]/8 bg-white p-6 text-center shadow-sm sm:p-8"
      >
        <div
          className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full ${
            passed ? 'bg-[#2F9E66]/15 text-[#2F9E66]' : 'bg-[#E07A35]/15 text-[#E07A35]'
          }`}
        >
          {passed ? <Sparkles className="h-8 w-8" /> : <RotateCcw className="h-8 w-8" />}
        </div>
        <h3 className="font-display text-2xl font-extrabold text-[#1F2A38]">
          {passed ? 'Étape 1 validée !' : 'Presque réussi !'}
        </h3>
        <p className="mt-1 font-display text-4xl font-extrabold tabular-nums" style={{ color: sequence.color }}>
          {pct}%
        </p>
        <p className="mt-1 text-sm text-[#1F2A38]/70">
          {correctTotal}/{sequence.stage1.length} phrases réussies
        </p>
        {showArabic && (
          <p dir="rtl" className="mt-2 font-arabic text-sm text-[#1F2A38]/75">
            {passed
              ? 'رائع! تم فتح المرحلة 2 (بناء الفقرة) الآن.'
              : 'حاول مرة أخرى لتحقيق 70% وفتح المرحلة الثانية.'}
          </p>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={handleRetryAll}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1F2A38]/15 bg-white px-5 py-2.5 text-sm font-bold text-[#1F2A38] hover:bg-[#F6F2E9]"
          >
            <RotateCcw className="h-4 w-4" />
            Recommencer
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="rounded-3xl border border-[#1F2A38]/8 bg-white p-5 shadow-sm sm:p-6">
      {/* Progress Header */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="text-xs font-bold text-[#1F2A38]/60">
          Exercice <span className="font-display text-sm text-[#1F2A38] tabular-nums">{exIndex + 1}/{sequence.stage1.length}</span>
          <span aria-hidden="true" className="mx-1.5 text-[#1F2A38]/25">·</span>
          <span className="capitalize" style={{ color: sequence.color }}>
            {exercise.part === 'these' ? 'Thèse' : exercise.part}
          </span>
        </div>
        <div className="flex gap-1.5">
          {sequence.stage1.map((item, i) => (
            <span
              key={item.id}
              className={`h-2 w-7 rounded-full transition-colors ${
                i < exIndex
                  ? results[i]
                    ? 'bg-[#2F9E66]'
                    : 'bg-rose-400'
                  : i === exIndex
                  ? 'bg-[#2E9CA6]'
                  : 'bg-[#1F2A38]/10'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Instructions */}
      <h3 dir="ltr" className="font-display text-lg font-bold text-[#1F2A38]">
        {exercise.instructionFr}
      </h3>
      {showArabic && (
        <p dir="rtl" className="mt-0.5 font-arabic text-sm text-[#1F2A38]/75">
          {exercise.instructionAr}
        </p>
      )}

      {/* Exercise Body */}
      <div className="mt-5">
        {exercise.type === 'reorder' ? (
          <div className="space-y-4">
            {/* Built sentence tray */}
            <div
              dir="ltr"
              className={`min-h-[82px] rounded-2xl border-2 border-dashed p-3.5 transition-colors ${
                checkedState === 'correct'
                  ? 'border-[#2F9E66] bg-[#2F9E66]/8'
                  : checkedState === 'wrong'
                  ? 'border-rose-400 bg-rose-50/70'
                  : 'border-[#2E9CA6]/40 bg-[#F6F2E9]/70'
              }`}
            >
              {selectedChips.length === 0 ? (
                <p className="py-3 text-center text-xs font-medium text-[#1F2A38]/45">
                  Touche les étiquettes ci-dessous pour construire la phrase…
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedChips.map((chunk, idx) => (
                    <motion.button
                      key={`${chunk}-${idx}`}
                      layout
                      type="button"
                      disabled={checkedState === 'correct'}
                      onClick={() => {
                        sound.playTap();
                        setSelectedChips((prev) => prev.filter((_, i) => i !== idx));
                        setCheckedState('idle');
                      }}
                      className="min-h-[40px] rounded-xl bg-[#2E9CA6] px-3.5 py-2 text-sm font-bold text-white shadow-sm active:scale-95"
                    >
                      {chunk}
                    </motion.button>
                  ))}
                </div>
              )}
            </div>

            {/* Available chip pool */}
            <div dir="ltr" className="flex flex-wrap gap-2">
              {availableChunks.map((chunk, idx) => (
                <motion.button
                  key={`${chunk}-pool-${idx}`}
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={() => {
                    sound.playTap();
                    setSelectedChips((prev) => [...prev, chunk]);
                    setCheckedState('idle');
                  }}
                  className="min-h-[42px] rounded-xl border border-[#1F2A38]/15 bg-white px-3.5 py-2 text-sm font-semibold text-[#1F2A38] shadow-sm transition-colors hover:border-[#2E9CA6] hover:bg-[#BFE6E8]/25"
                >
                  {chunk}
                </motion.button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              dir="ltr"
              className="rounded-2xl bg-[#F6F2E9]/85 p-4 text-base font-semibold leading-relaxed text-[#1F2A38]"
            >
              {exercise.sentenceTemplate.split('___').map((part, i, arr) => (
                <React.Fragment key={i}>
                  {part}
                  {i < arr.length - 1 && (
                    <span
                      className={`mx-1.5 inline-block min-w-[84px] rounded-lg border-b-2 px-2.5 py-0.5 text-center font-display font-bold ${
                        checkedState === 'correct'
                          ? 'border-[#2F9E66] bg-[#2F9E66]/15 text-[#2F9E66]'
                          : checkedState === 'wrong'
                          ? 'border-rose-500 bg-rose-100 text-rose-700'
                          : 'border-[#2E9CA6] bg-white text-[#2E9CA6]'
                      }`}
                    >
                      {selectedOption || '…'}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>

            <div dir="ltr" className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {exercise.options.map((opt) => {
                const isSelected = selectedOption === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={checkedState === 'correct'}
                    onClick={() => {
                      sound.playTap();
                      setSelectedOption(opt);
                      setCheckedState('idle');
                    }}
                    className={`min-h-[46px] rounded-xl border-2 px-4 py-2.5 text-left text-sm font-bold transition-all active:scale-[0.98] ${
                      isSelected
                        ? 'border-[#2E9CA6] bg-[#2E9CA6]/10 text-[#1F2A38]'
                        : 'border-[#1F2A38]/10 bg-white text-[#1F2A38] hover:border-[#2E9CA6]/50'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Feedback Banner */}
      {checkedState !== 'idle' && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mt-4 flex items-start gap-2.5 rounded-2xl border p-3.5 text-sm ${
            checkedState === 'correct'
              ? 'border-[#2F9E66]/30 bg-[#2F9E66]/10 text-[#1F2A38]'
              : 'border-rose-300 bg-rose-50 text-[#1F2A38]'
          }`}
        >
          {checkedState === 'correct' ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2F9E66]" />
          ) : (
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          )}
          <div className="min-w-0 flex-1 space-y-1">
            {checkedState === 'correct' ? (
              <p dir="ltr" className="font-semibold">
                {exercise.type === 'choice'
                  ? exercise.explanationFr
                  : `Parfait ! Structure repérée : ${exercise.targetCue}`}
              </p>
            ) : (
              <p dir="ltr" className="font-semibold">
                {exercise.type === 'reorder'
                  ? `Réponse attendue : ${exercise.correctOrder.join(' ')}`
                  : `La bonne réponse est « ${exercise.correctOption} ».`}
              </p>
            )}
            {showArabic && (
              <p dir="rtl" className="font-arabic text-xs text-[#1F2A38]/80">
                {exercise.hintAr}
              </p>
            )}
          </div>
        </motion.div>
      )}

      {/* Action Footer */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleResetCurrent}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-[#1F2A38]/65 hover:bg-[#F6F2E9]"
        >
          <RotateCcw className="h-4 w-4" />
          Effacer
        </button>

        {checkedState === 'idle' ? (
          <button
            type="button"
            disabled={
              exercise.type === 'reorder'
                ? selectedChips.length < exercise.correctOrder.length
                : !selectedOption
            }
            onClick={handleCheck}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#2E9CA6] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Vérifier la phrase
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#1F2A38] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:opacity-95"
          >
            <span>{exIndex + 1 < sequence.stage1.length ? 'Suivant' : 'Voir mon score'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
