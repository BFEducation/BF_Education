import React, { useMemo, useState } from 'react';
import { BookOpenCheck, Search, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  DIALOGUE_TYPOGRAPHY,
  EXPRESSION_CATEGORIES,
  getExpressionsForSequence,
  getStartersForSequence,
  type ExpressionCategoryId,
} from '../data/expressionBank';
import { sound } from '../lib/sound';
import type { SequenceId } from '../types';

interface ExpressionBankDrawerProps {
  sequenceId: SequenceId;
  accentColor: string;
  showArabic: boolean;
  activeFieldLabel: string;
  onInsert: (text: string) => void;
  stickyTopClass?: string;
}

export const ExpressionBankDrawer: React.FC<ExpressionBankDrawerProps> = ({
  sequenceId,
  accentColor,
  showArabic,
  activeFieldLabel,
  onInsert,
  stickyTopClass = 'top-[56px]',
}) => {
  const [category, setCategory] = useState<ExpressionCategoryId>('all');
  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const expressions = useMemo(
    () => getExpressionsForSequence(sequenceId, category, query),
    [sequenceId, category, query]
  );

  const starters = useMemo(
    () => getStartersForSequence(sequenceId, query),
    [sequenceId, query]
  );

  const handleInsert = (text: string) => {
    sound.playTap();
    onInsert(text);
  };

  return (
    <>
      {/* Compact Sticky Expression Toolbar above editor */}
      <div
        className={`sticky ${stickyTopClass} z-20 rounded-2xl border border-[#1F2A38]/10 bg-white/95 p-3 shadow-sm backdrop-blur-md`}
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <span className="font-bold text-[#1F2A38]">
              Insertion →{' '}
              <strong style={{ color: accentColor }}>{activeFieldLabel}</strong>
            </span>
            {showArabic && (
              <span dir="rtl" className="hidden font-arabic text-[11px] text-[#1F2A38]/60 sm:inline">
                المس للإدراج المباشر
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Quick Dialogue Typography buttons */}
            <div
              dir="ltr"
              className="hidden items-center gap-1 rounded-xl bg-[#F6F2E9] p-1 sm:flex"
            >
              {DIALOGUE_TYPOGRAPHY.map((sym) => (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => handleInsert(sym.label)}
                  title={sym.hintAr}
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-xs font-extrabold text-[#1F2A38] shadow-2xs transition hover:bg-[#BFE6E8]/50 active:scale-95"
                >
                  {sym.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playTap();
                setDrawerOpen(true);
              }}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-[#1F2A38] px-3 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:opacity-92 active:scale-95"
            >
              <BookOpenCheck className="h-3.5 w-3.5 text-[#F5B82E]" />
              <span>Boîte à expressions</span>
              {showArabic && (
                <span dir="rtl" className="hidden font-arabic text-[10px] text-[#F5B82E] md:inline">
                  مكتبة العبارات
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Scrollable Category Tabs */}
        <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto pb-0.5">
          {EXPRESSION_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  sound.playTap();
                  setCategory(cat.id);
                }}
                className={`flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap transition-all ${
                  active
                    ? 'text-white shadow-xs'
                    : 'bg-[#F6F2E9] text-[#1F2A38]/75 hover:bg-[#BFE6E8]/35 hover:text-[#1F2A38]'
                }`}
                style={active ? { backgroundColor: cat.accent } : undefined}
              >
                <span>{cat.labelFr}</span>
                {showArabic && (
                  <span
                    dir="rtl"
                    className={`font-arabic text-[10px] ${active ? 'text-white/90' : 'text-[#1F2A38]/55'}`}
                  >
                    {cat.labelAr}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Horizontal Quick-Tap Chips Strip */}
        <div dir="ltr" className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
          {category === 'amorces'
            ? starters.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleInsert(st.label)}
                  className="min-h-[38px] shrink-0 rounded-xl border border-[#F5B82E]/50 bg-[#F5B82E]/12 px-3 py-1.5 text-left text-xs font-bold text-[#1F2A38] transition hover:bg-[#F5B82E]/25 active:scale-95"
                  title={st.hintAr}
                >
                  <Sparkles className="mr-1 inline h-3 w-3 text-[#D97706]" />
                  <span>{st.label}</span>
                  {showArabic && (
                    <span className="ml-1.5 font-arabic text-[10px] font-medium text-[#1F2A38]/60">
                      ({st.hintAr})
                    </span>
                  )}
                </button>
              ))
            : expressions.slice(0, 24).map((chip) => {
                const isSeqMatch = chip.sequences?.includes(sequenceId);
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => handleInsert(chip.label)}
                    className={`min-h-[38px] shrink-0 rounded-xl border px-3 py-1.5 text-xs font-bold text-[#1F2A38] transition-all active:scale-95 ${
                      isSeqMatch
                        ? 'border-[#2E9CA6]/45 bg-[#BFE6E8]/28 hover:bg-[#BFE6E8]/55'
                        : 'border-[#1F2A38]/12 bg-[#F6F2E9] hover:border-[#2E9CA6]/50 hover:bg-[#BFE6E8]/35'
                    }`}
                    title={chip.hintAr}
                  >
                    <span>{chip.label}</span>
                    {showArabic && (
                      <span className="ml-1.5 font-arabic text-[10px] font-medium text-[#1F2A38]/55">
                        ({chip.hintAr})
                      </span>
                    )}
                  </button>
                );
              })}
        </div>
      </div>

      {/* Full Slide-Up / Modal Expression Library Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#1F2A38]/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          >
            <motion.div
              initial={{ y: '100%', opacity: 0.8 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0.8 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[86dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-[#F6F2E9] shadow-2xl sm:rounded-3xl"
            >
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-3 border-b border-[#1F2A38]/10 bg-white px-5 py-4">
                <div>
                  <h3 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#1F2A38]">
                    <BookOpenCheck className="h-5 w-5 text-[#2E9CA6]" />
                    <span>Boîte à expressions BEM 4AM</span>
                  </h3>
                  {showArabic && (
                    <p dir="rtl" className="text-left font-arabic text-xs font-semibold text-[#2E9CA6]">
                      مكتبة العبارات الذهبية — اضغط على أي عبارة لإدراجها في (<bdi>{activeFieldLabel}</bdi>)
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F6F2E9] text-[#1F2A38]/70 hover:text-[#1F2A38]"
                  aria-label="Fermer la boîte à expressions"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Search + Dialogue Signs + Tabs */}
              <div className="space-y-2.5 border-b border-[#1F2A38]/8 bg-white/80 px-5 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative min-w-[200px] flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1F2A38]/40" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Rechercher : mais, opinion, oasis, أبداً، رأيي..."
                      className="w-full rounded-xl border border-[#1F2A38]/12 bg-[#F6F2E9]/60 py-2 pl-9 pr-3 text-xs font-semibold text-[#1F2A38] outline-none focus:border-[#2E9CA6] focus:bg-white"
                    />
                  </div>
                  <div dir="ltr" className="flex items-center gap-1">
                    {DIALOGUE_TYPOGRAPHY.map((sym) => (
                      <button
                        key={sym.id}
                        type="button"
                        onClick={() => {
                          handleInsert(sym.label);
                          setDrawerOpen(false);
                        }}
                        title={sym.hintAr}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F2A38]/12 bg-white text-sm font-extrabold text-[#1F2A38] hover:border-[#2E9CA6] hover:bg-[#BFE6E8]/35"
                      >
                        {sym.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                  {EXPRESSION_CATEGORIES.map((cat) => {
                    const active = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-bold whitespace-nowrap transition-all ${
                          active
                            ? 'text-white shadow-xs'
                            : 'bg-[#F6F2E9] text-[#1F2A38]/75 hover:text-[#1F2A38]'
                        }`}
                        style={active ? { backgroundColor: cat.accent } : undefined}
                      >
                        {cat.labelFr}
                        {showArabic && (
                          <span className="ml-1 font-arabic text-[10px] opacity-90">
                            · {cat.labelAr}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scrollable Drawer Content */}
              <div className="flex-1 overflow-y-auto p-5">
                {category === 'amorces' || (category === 'all' && !query) ? (
                  <div className="mb-5">
                    <h4 className="mb-2 flex items-center gap-1.5 font-display text-sm font-bold text-[#1F2A38]">
                      <Sparkles className="h-4 w-4 text-[#F5B82E]" />
                      <span>Amorces de phrases prêtes à compléter</span>
                      {showArabic && (
                        <span dir="rtl" className="font-arabic text-xs font-semibold text-[#D97706]">
                          أمثلة بدايات جمل جاهزة
                        </span>
                      )}
                    </h4>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {starters.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            handleInsert(st.label);
                            setDrawerOpen(false);
                          }}
                          className="rounded-2xl border border-[#F5B82E]/45 bg-white p-3 text-left transition hover:border-[#F5B82E] hover:bg-[#F5B82E]/10"
                        >
                          <p dir="ltr" className="text-xs font-bold text-[#1F2A38]">
                            {st.label}
                          </p>
                          {showArabic && (
                            <p dir="rtl" className="mt-1 font-arabic text-[11px] text-[#1F2A38]/65">
                              {st.hintAr}
                            </p>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {category !== 'amorces' && (
                  <>
                    <h4 className="mb-2 font-display text-sm font-bold text-[#1F2A38]">
                      Expressions ({expressions.length})
                      <span className="ml-2 text-[11px] font-medium text-[#2E9CA6]">
                        Les phrases clés de {sequenceId} sont affichées en premier
                      </span>
                    </h4>
                    {expressions.length === 0 ? (
                      <p className="rounded-2xl bg-white p-6 text-center text-xs text-[#1F2A38]/60">
                        Aucune expression ne correspond à « {query} ».
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {expressions.map((item) => {
                          const isSeqMatch = item.sequences?.includes(sequenceId);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                handleInsert(item.label);
                                setDrawerOpen(false);
                              }}
                              className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition hover:-translate-y-0.5 active:scale-95 ${
                                isSeqMatch
                                  ? 'border-[#2E9CA6]/50 bg-[#BFE6E8]/30 hover:bg-[#BFE6E8]/55'
                                  : 'border-[#1F2A38]/10 bg-white hover:border-[#2E9CA6]/45'
                              }`}
                            >
                              <span dir="ltr" className="text-xs font-bold text-[#1F2A38]">
                                {item.subGroup && (
                                  <span className="mr-1.5 rounded bg-[#1F2A38]/8 px-1.5 py-0.5 text-[10px] font-semibold text-[#1F2A38]/70">
                                    {item.subGroup}
                                  </span>
                                )}
                                {item.label}
                              </span>
                              {showArabic && (
                                <span
                                  dir="rtl"
                                  className="mt-0.5 font-arabic text-[10px] text-[#1F2A38]/65"
                                >
                                  {item.hintAr}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
