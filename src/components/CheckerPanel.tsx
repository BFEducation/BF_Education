import React from 'react';
import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { CheckerResult } from '../types';

interface CheckerPanelProps {
  result: CheckerResult;
  showArabic: boolean;
}

export const CheckerPanel: React.FC<CheckerPanelProps> = ({ result, showArabic }) => {
  return (
    <div className="space-y-4 rounded-2xl border border-[#1F2A38]/10 bg-white p-4 shadow-sm sm:p-5">
      {/* Header & /20 Score */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1F2A38]/8 pb-3">
        <div>
          <h4 className="font-display text-base font-bold text-[#1F2A38]">
            Grille d’analyse hors ligne (CEM 4AM)
          </h4>
          {showArabic && (
            <p dir="rtl" className="font-arabic text-xs text-[#1F2A38]/70">
              تقييم آلي فوري للبنية، الروابط، الأمثلة والموارد اللغوية
            </p>
          )}
        </div>
        <div className="text-right tabular-nums">
          <div className="flex items-baseline gap-1">
            <span
              className={`font-display text-3xl font-extrabold ${
                result.passed ? 'text-[#2F9E66]' : result.score.total >= 9 ? 'text-[#E07A35]' : 'text-rose-600'
              }`}
            >
              {result.score.total}
            </span>
            <span className="text-sm font-bold text-[#1F2A38]/50">/ 20</span>
          </div>
          <p className="text-[11px] font-semibold text-[#1F2A38]/55">
            {result.wordCount} mots
          </p>
        </div>
      </div>

      {/* Mini CEM Rubric Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: 'Pertinence', val: result.score.pertinence, max: 5 },
          { label: 'Cohérence', val: result.score.coherence, max: 6 },
          { label: 'Ressources', val: result.score.ressources, max: 5 },
          { label: 'Langue', val: result.score.langue, max: 4 },
        ].map((item) => (
          <div key={item.label} className="rounded-xl bg-[#F6F2E9]/80 px-3 py-2 text-center">
            <p className="text-[11px] font-semibold text-[#1F2A38]/60">{item.label}</p>
            <p className="font-display text-base font-extrabold text-[#1F2A38] tabular-nums">
              {item.val}
              <span className="text-xs font-semibold text-[#1F2A38]/45">/{item.max}</span>
            </p>
          </div>
        ))}
      </div>

      {/* Summary Banner */}
      <div
        className={`rounded-xl border px-3.5 py-2.5 text-sm ${
          result.passed
            ? 'border-[#2F9E66]/30 bg-[#2F9E66]/10 text-[#1F2A38]'
            : 'border-[#E07A35]/30 bg-[#E07A35]/10 text-[#1F2A38]'
        }`}
      >
        <p dir="ltr" className="font-semibold">
          {result.summaryFr}
        </p>
        {showArabic && (
          <p dir="rtl" className="mt-0.5 font-arabic text-xs text-[#1F2A38]/80">
            {result.summaryAr}
          </p>
        )}
      </div>

      {/* Checklist Items */}
      <ul className="space-y-2.5">
        {result.criteria.map((c) => {
          const Icon =
            c.status === 'pass' ? CheckCircle2 : c.status === 'warn' ? AlertCircle : XCircle;
          const colorCls =
            c.status === 'pass'
              ? 'text-[#2F9E66]'
              : c.status === 'warn'
              ? 'text-[#D97706]'
              : 'text-rose-600';
          const bgCls =
            c.status === 'pass'
              ? 'border-[#2F9E66]/20 bg-[#2F9E66]/5'
              : c.status === 'warn'
              ? 'border-[#F5B82E]/40 bg-[#F5B82E]/10'
              : 'border-rose-200 bg-rose-50/70';

          return (
            <li key={c.id} className={`rounded-xl border p-3 ${bgCls}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${colorCls}`} />
                  <div className="min-w-0">
                    <p dir="ltr" className="text-xs font-bold text-[#1F2A38] sm:text-sm">
                      {c.labelFr}
                    </p>
                    {showArabic && (
                      <p dir="rtl" className="font-arabic text-[11px] font-medium text-[#1F2A38]/75">
                        {c.labelAr}
                      </p>
                    )}
                  </div>
                </div>
                <span className="shrink-0 font-display text-xs font-bold text-[#1F2A38]/70 tabular-nums">
                  {c.points}/{c.maxPoints}
                </span>
              </div>

              <p dir="ltr" className="mt-1.5 pl-6 text-xs text-[#1F2A38]/80">
                {c.hintFr}
              </p>
              {showArabic && (
                <p dir="rtl" className="mt-0.5 font-arabic text-[11px] text-[#1F2A38]/70">
                  {c.hintAr}
                </p>
              )}

              {c.detectedCues.length > 0 && (
                <div dir="ltr" className="mt-2 flex flex-wrap gap-1.5 pl-6">
                  {c.detectedCues.slice(0, 6).map((cue) => (
                    <span
                      key={cue}
                      className="cue-underline text-[11px] font-semibold text-[#1F2A38]"
                    >
                      {cue}
                    </span>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* Automatic check disclaimer */}
      <div className="flex items-start gap-2 rounded-xl bg-[#BFE6E8]/35 px-3 py-2 text-[11px] text-[#1F2A38]/75">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2E9CA6]" />
        <div>
          <p dir="ltr">
            La vérification automatique évalue la structure, les connecteurs et les indices linguistiques ciblés. L’enseignant évalue ensuite le sens exact et la créativité.
          </p>
          {showArabic && (
            <p dir="rtl" className="mt-0.5 font-arabic text-[#1F2A38]/70">
              يركز التصحيح الآلي على البنية والروابط والمؤشرات اللغوية، ويقيّم الأستاذ المعنى الدقيق والإبداع بعد الإرسال.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
