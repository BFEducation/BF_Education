import React, { useMemo, useState } from 'react';
import { Award, BookMarked, Send } from 'lucide-react';
import confetti from 'canvas-confetti';
import { calculateStarsFromScore20 } from '../data/curriculum';
import { evaluateStage3 } from '../engine/checker';
import { sound } from '../lib/sound';
import type {
  CheckerResult,
  SequenceData,
  Stage3Sections,
  TeacherPose,
  WritingTopic,
} from '../types';
import { BrandAsset } from './BrandAsset';
import { CheckerPanel } from './CheckerPanel';
import { ExpressionBankDrawer } from './ExpressionBankDrawer';

interface Stage3FullTextProps {
  sequence: SequenceData;
  showArabic: boolean;
  onCoach: (pose: TeacherPose, fr: string, ar: string) => void;
  onSubmitProduction: (payload: {
    topic: WritingTopic;
    sections: Stage3Sections;
    result: CheckerResult;
    stars: number;
    xpEarned: number;
  }) => void;
}

type FieldKey = keyof Stage3Sections;

export const Stage3FullText: React.FC<Stage3FullTextProps> = ({
  sequence,
  showArabic,
  onCoach,
  onSubmitProduction,
}) => {
  const [selectedTopicId, setSelectedTopicId] = useState(sequence.topics[0].id);
  const [sections, setSections] = useState<Stage3Sections>({
    intro: '',
    arg1: '',
    arg2: '',
    arg3: '',
    conclusion: '',
  });
  const [activeField, setActiveField] = useState<FieldKey>('intro');
  const [showIdeas, setShowIdeas] = useState(false);

  const topic =
    sequence.topics.find((t) => t.id === selectedTopicId) || sequence.topics[0];

  const liveResult = useMemo(
    () => evaluateStage3(sequence.id, sections),
    [sequence.id, sections]
  );

  const insertChip = (label: string) => {
    sound.playTap();
    setSections((prev) => {
      const current = prev[activeField];
      const sep = current.length === 0 || current.endsWith(' ') ? '' : ' ';
      return { ...prev, [activeField]: `${current}${sep}${label} ` };
    });
  };

  const applyStarter = () => {
    sound.playTap();
    setSections((prev) => ({
      ...prev,
      intro: topic.starterIntroFr,
    }));
    setActiveField('arg1');
    onCoach(
      'book',
      'Super départ ! Complète maintenant tes 3 arguments avec des exemples.',
      'بداية ممتازة! أكمل الآن حججك الثلاث مع الأمثلة.'
    );
  };

  const handleSubmit = () => {
    const stars = Math.max(1, calculateStarsFromScore20(liveResult.score.total));
    if (liveResult.passed) {
      sound.playBadge();
      void confetti({ particleCount: 110, spread: 75, origin: { y: 0.6 } });
      onCoach(
        'cheer',
        `Félicitations ! Badge Séquence ${sequence.number} gagné (${liveResult.score.total}/20).`,
        `مبروك! حصلت على شارة المقطع ${sequence.number} بنتيجة ${liveResult.score.total}/20!`
      );
    } else {
      sound.playTap();
      onCoach(
        'thumb',
        `Production enregistrée (${liveResult.score.total}/20). Tu peux encore l’améliorer !`,
        `تم حفظ نصك (${liveResult.score.total}/20). يمكنك أيضًا تحسينه أكثر!`
      );
    }

    onSubmitProduction({
      topic,
      sections,
      result: liveResult,
      stars: liveResult.passed ? stars : 0,
      xpEarned: liveResult.passed ? 100 + stars * 15 : 25,
    });
  };

  const cards: Array<{
    key: FieldKey;
    labelFr: string;
    labelAr: string;
    hintFr: string;
    placeholder: string;
  }> = [
    {
      key: 'intro',
      labelFr: 'Introduction (Thème + Thèse)',
      labelAr: 'المقدمة (الموضوع + الرأي)',
      hintFr: 'Présente le sujet et exprime clairement ton point de vue.',
      placeholder: topic.starterIntroFr,
    },
    {
      key: 'arg1',
      labelFr: 'Argument 1 + Exemple',
      labelAr: 'الحجة 1 + مثال',
      hintFr: 'Commence par « D’abord, » + ton idée + « par exemple / comme ».',
      placeholder: "D'abord, ... par exemple, ...",
    },
    {
      key: 'arg2',
      labelFr: 'Argument 2 + Exemple',
      labelAr: 'الحجة 2 + مثال',
      hintFr: 'Utilise « Ensuite, » ou « De plus, » + ton idée + exemple.',
      placeholder: 'Ensuite, ... notamment, ...',
    },
    {
      key: 'arg3',
      labelFr: 'Argument 3 + Exemple',
      labelAr: 'الحجة 3 + مثال',
      hintFr: 'Ajoute un 3e argument (« De plus, » / « Enfin, ») + exemple.',
      placeholder: 'Enfin, ... comme ...',
    },
    {
      key: 'conclusion',
      labelFr: 'Conclusion (Inciter)',
      labelAr: 'الخاتمة (الدعوة والعمل)',
      hintFr: 'Clôture avec « En conclusion, / Donc, / C’est pourquoi, » + incitation.',
      placeholder: 'En conclusion, il faut ... !',
    },
  ];

  const activeCardLabel = cards.find((c) => c.key === activeField)?.labelFr || 'Introduction';

  return (
    <div className="space-y-5">
      {/* Topic Selector with Thematic Illustration Banner */}
      <div className="overflow-hidden rounded-2xl border border-[#1F2A38]/8 bg-white shadow-sm">
        <div className="relative h-28 w-full overflow-hidden sm:h-32">
          <BrandAsset
            file={sequence.imageFile}
            alt={sequence.titleFr}
            fallbackType="banner"
            accentColor={sequence.color}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1F2A38]/80 via-[#1F2A38]/35 to-transparent" />
          <div className="absolute inset-x-4 bottom-3 flex flex-wrap items-end justify-between gap-2 text-white">
            <div className="min-w-0">
              <span
                className="inline-block rounded-lg px-2 py-0.5 font-display text-[10px] font-extrabold uppercase tracking-wide text-white"
                style={{ backgroundColor: sequence.color }}
              >
                Étape 3 · Production finale · {sequence.id}
              </span>
              <h3 className="mt-0.5 font-display text-base font-extrabold leading-tight sm:text-lg">
                Choisis ton sujet de rédaction
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setShowIdeas((v) => !v);
              }}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-bold text-[#1F2A38] shadow-xs hover:bg-white"
            >
              <BookMarked className="h-3.5 w-3.5 text-[#2E9CA6]" />
              <span>{showIdeas ? 'Masquer la banque' : 'Banque d’idées'}</span>
            </button>
          </div>
        </div>

        <div className="p-4">

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {sequence.topics.map((t) => {
            const active = t.id === selectedTopicId;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  sound.playTap();
                  setSelectedTopicId(t.id);
                }}
                className={`rounded-2xl border-2 p-3.5 text-left transition-all ${
                  active
                    ? 'border-[#2E9CA6] bg-[#2E9CA6]/8'
                    : 'border-[#1F2A38]/10 bg-[#F6F2E9]/45 hover:border-[#2E9CA6]/40'
                }`}
              >
                <p className="text-[11px] font-bold" style={{ color: sequence.color }}>
                  {t.scope === 'local' ? 'Sujet local (Oued Souf / CEM)' : 'Sujet national (Algérie)'}
                </p>
                <p dir="ltr" className="mt-0.5 font-display text-sm font-bold text-[#1F2A38]">
                  {t.titleFr}
                </p>
                {showArabic && (
                  <p dir="rtl" className="mt-0.5 font-arabic text-xs text-[#1F2A38]/70">
                    {t.titleAr}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F6F2E9]/70 px-3.5 py-2.5 text-xs">
          <div className="min-w-0 flex-1">
            <p dir="ltr" className="font-medium text-[#1F2A38]/85">
              {topic.promptFr}
            </p>
            {showArabic && (
              <p dir="rtl" className="mt-0.5 font-arabic text-[#1F2A38]/70">
                {topic.promptAr}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={applyStarter}
            className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#2E9CA6] shadow-xs hover:bg-[#BFE6E8]/30"
          >
            Insérer l’amorce
          </button>
        </div>

        {showIdeas && (
          <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-[#1F2A38]/8 pt-3 sm:grid-cols-3">
            {sequence.ideas.map((idea, idx) => (
              <div key={idx} className="rounded-xl bg-[#F6F2E9]/65 p-3 text-xs">
                <p className="font-bold" style={{ color: sequence.color }}>
                  {idea.scope === 'local' ? 'Oued Souf · Local' : 'Algérie · National'}
                </p>
                <p dir="ltr" className="mt-1 font-bold text-[#1F2A38]">
                  {idea.labelFr}
                </p>
                <p dir="ltr" className="mt-1 text-[#1F2A38]/75">
                  {idea.argumentFr} {idea.exampleFr}
                </p>
                {showArabic && (
                  <p dir="rtl" className="mt-1 font-arabic text-[11px] text-[#1F2A38]/65">
                    {idea.labelAr}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
        </div>
      </div>

      {/* Expanded BEM 4AM Expression Bank & Drawer */}
      <ExpressionBankDrawer
        sequenceId={sequence.id}
        accentColor={sequence.color}
        showArabic={showArabic}
        activeFieldLabel={activeCardLabel.split(' ')[0]}
        onInsert={insertChip}
        stickyTopClass="top-[56px]"
      />

      {/* 5-Card Editor + Live Checker */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-3.5 lg:col-span-7">
          {cards.map((card) => {
            const isActive = activeField === card.key;
            return (
              <div
                key={card.key}
                className={`rounded-2xl border-2 bg-white p-4 shadow-sm transition-colors ${
                  isActive ? 'border-[#2E9CA6]' : 'border-[#1F2A38]/8'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor={`s3-${card.key}`}
                    dir="ltr"
                    className="font-display text-sm font-bold text-[#1F2A38]"
                  >
                    {card.labelFr}
                  </label>
                  {showArabic && (
                    <span dir="rtl" className="font-arabic text-xs text-[#1F2A38]/65">
                      {card.labelAr}
                    </span>
                  )}
                </div>
                <p dir="ltr" className="mt-0.5 text-[11px] text-[#1F2A38]/60">
                  {card.hintFr}
                </p>
                <textarea
                  id={`s3-${card.key}`}
                  dir="ltr"
                  rows={card.key === 'intro' || card.key === 'conclusion' ? 3 : 3}
                  value={sections[card.key]}
                  onFocus={() => setActiveField(card.key)}
                  onChange={(e) =>
                    setSections((prev) => ({ ...prev, [card.key]: e.target.value }))
                  }
                  placeholder={card.placeholder}
                  className="mt-2 w-full resize-y rounded-xl border border-[#1F2A38]/15 bg-[#F6F2E9]/45 p-3 text-sm leading-relaxed text-[#1F2A38] outline-none transition focus:border-[#2E9CA6] focus:bg-white"
                />
              </div>
            );
          })}

          <button
            type="button"
            disabled={liveResult.wordCount < 10}
            onClick={handleSubmit}
            className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1F2A38] px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {liveResult.passed ? (
              <Award className="h-5 w-5 text-[#F5B82E]" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>
              {liveResult.passed
                ? 'Valider, gagner le badge & exporter ma carte'
                : 'Enregistrer & ouvrir ma carte de production'}
            </span>
          </button>
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[168px]">
            <CheckerPanel result={liveResult} showArabic={showArabic} />
          </div>
        </div>
      </div>
    </div>
  );
};
