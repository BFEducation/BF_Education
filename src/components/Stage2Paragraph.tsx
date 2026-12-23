import React, { useMemo, useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { calculateStarsFromScore20 } from '../data/curriculum';
import { evaluateStage2 } from '../engine/checker';
import { sound } from '../lib/sound';
import type { SequenceData, Stage2Sections, TeacherPose } from '../types';
import { CheckerPanel } from './CheckerPanel';
import { ExpressionBankDrawer } from './ExpressionBankDrawer';

interface Stage2ParagraphProps {
  sequence: SequenceData;
  showArabic: boolean;
  onCoach: (pose: TeacherPose, fr: string, ar: string) => void;
  onComplete: (stars: number, xpEarned: number, issues: string[]) => void;
}

type FieldKey = keyof Stage2Sections;

export const Stage2Paragraph: React.FC<Stage2ParagraphProps> = ({
  sequence,
  showArabic,
  onCoach,
  onComplete,
}) => {
  const [sections, setSections] = useState<Stage2Sections>({
    intro: '',
    argBlock: '',
    conclusion: '',
  });
  const [activeField, setActiveField] = useState<FieldKey>('intro');
  const [submitted, setSubmitted] = useState(false);

  const liveResult = useMemo(
    () => evaluateStage2(sequence.id, sections),
    [sequence.id, sections]
  );

  const insertChip = (label: string) => {
    sound.playTap();
    setSections((prev) => {
      const current = prev[activeField];
      const separator = current.length === 0 || current.endsWith(' ') ? '' : ' ';
      return { ...prev, [activeField]: `${current}${separator}${label} ` };
    });
  };

  const handleValidate = () => {
    setSubmitted(true);
    if (liveResult.passed) {
      const stars = Math.max(1, calculateStarsFromScore20(liveResult.score.total));
      sound.playUnlock();
      void confetti({ particleCount: 80, spread: 65, origin: { y: 0.65 } });
      onCoach(
        'cheer',
        `Paragraphe validé (${liveResult.score.total}/20) ! L’Étape 3 (Texte complet) est déverrouillée.`,
        `ممتاز! الفقرة مقبولة وتم فتح المرحلة الثالثة (النص الكامل)!`
      );
      onComplete(stars, 60 + stars * 10, liveResult.detectedIssues);
    } else {
      sound.playWrong();
      onCoach(
        'think',
        'Vérifie les éléments manquants dans la grille ci-dessous puis clique à nouveau.',
        'تحقق من العناصر الناقصة في شبكة التقييم أسفله ثم أعد المحاولة.'
      );
    }
  };

  const blocks: Array<{
    key: FieldKey;
    titleFr: string;
    promptFr: string;
    promptAr: string;
    placeholder: string;
  }> = [
    {
      key: 'intro',
      titleFr: '1. Introduction (Thème + Thèse)',
      promptFr: sequence.stage2Guidance.introPromptFr,
      promptAr: sequence.stage2Guidance.introPromptAr,
      placeholder: 'Ex : Je pense que Oued Souf est une ville magnifique située au sud-est...',
    },
    {
      key: 'argBlock',
      titleFr: '2. Argument + Exemple',
      promptFr: sequence.stage2Guidance.argPromptFr,
      promptAr: sequence.stage2Guidance.argPromptAr,
      placeholder: "Ex : D'abord, ses dunes dorées sont uniques, par exemple...",
    },
    {
      key: 'conclusion',
      titleFr: '3. Conclusion (Inciter)',
      promptFr: sequence.stage2Guidance.conclusionPromptFr,
      promptAr: sequence.stage2Guidance.conclusionPromptAr,
      placeholder: 'Ex : En conclusion, visitez vite cette superbe région !',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Expanded BEM 4AM Expression Bank & Drawer */}
      <ExpressionBankDrawer
        sequenceId={sequence.id}
        accentColor={sequence.color}
        showArabic={showArabic}
        activeFieldLabel={
          activeField === 'intro'
            ? 'Introduction'
            : activeField === 'argBlock'
            ? 'Argument + Exemple'
            : 'Conclusion'
        }
        onInsert={insertChip}
        stickyTopClass="top-[56px]"
      />

      {/* 3 Mini-blocks */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {blocks.map((block) => {
            const isActive = activeField === block.key;
            return (
              <div
                key={block.key}
                className={`rounded-2xl border-2 bg-white p-4 shadow-sm transition-colors ${
                  isActive ? 'border-[#2E9CA6]' : 'border-[#1F2A38]/8'
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label
                    htmlFor={`s2-${block.key}`}
                    dir="ltr"
                    className="font-display text-sm font-bold text-[#1F2A38]"
                  >
                    {block.titleFr}
                  </label>
                </div>
                <p dir="ltr" className="text-xs text-[#1F2A38]/70">
                  {block.promptFr}
                </p>
                {showArabic && (
                  <p dir="rtl" className="mt-0.5 font-arabic text-xs text-[#1F2A38]/65">
                    {block.promptAr}
                  </p>
                )}
                <textarea
                  id={`s2-${block.key}`}
                  dir="ltr"
                  rows={3}
                  value={sections[block.key]}
                  onFocus={() => setActiveField(block.key)}
                  onChange={(e) =>
                    setSections((prev) => ({ ...prev, [block.key]: e.target.value }))
                  }
                  placeholder={block.placeholder}
                  className="mt-2.5 w-full resize-y rounded-xl border border-[#1F2A38]/15 bg-[#F6F2E9]/50 p-3 text-sm leading-relaxed text-[#1F2A38] outline-none transition focus:border-[#2E9CA6] focus:bg-white"
                />
              </div>
            );
          })}

          <button
            type="button"
            onClick={handleValidate}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#2E9CA6] px-6 py-3 text-sm font-bold text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.99]"
          >
            {liveResult.passed ? (
              <Sparkles className="h-4 w-4" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            <span>Valider le paragraphe et déverrouiller l’Étape 3</span>
          </button>
          {submitted && !liveResult.passed && showArabic && (
            <p dir="rtl" className="text-center font-arabic text-xs text-rose-700">
              أكمل الملاحظات في شبكة التحقق ثم اضغط مرة أخرى لفتح المرحلة الثالثة.
            </p>
          )}
        </div>

        {/* Live Offline Checker */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-20">
            <CheckerPanel result={liveResult} showArabic={showArabic} />
          </div>
        </div>
      </div>
    </div>
  );
};
