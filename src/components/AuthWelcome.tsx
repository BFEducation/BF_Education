import React, { useState } from 'react';
import { ArrowRight, Lock, Sparkles, WifiOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { isSupabaseConfigured } from '../lib/supabase';
import type { ClassName } from '../types';
import { BrandAsset } from './BrandAsset';
import { PWAInstallButton } from './PWAInstallButton';

interface AuthWelcomeProps {
  showArabic: boolean;
  onToggleArabic: () => void;
  onLogin: (payload: { fullName: string; className: ClassName; pin: string }) => Promise<void>;
  onOpenTeacher: () => void;
}

const CLASSES: ClassName[] = ['4AM1', '4AM2', '4AM3', '4AM4'];

export const AuthWelcome: React.FC<AuthWelcomeProps> = ({
  showArabic,
  onToggleArabic,
  onLogin,
  onOpenTeacher,
}) => {
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState<ClassName>('4AM1');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 3) {
      setError('Écris ton prénom et ton nom (au moins 3 caractères).');
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      setError('Choisis un code PIN de 4 chiffres (ex : 1234).');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onLogin({ fullName: fullName.trim(), className, pin });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh px-4 py-6 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-6xl">
        {/* Top bar */}
        <header className="mb-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandAsset
              file="bf-logo.png"
              alt="BF Education"
              className="h-10 w-auto object-contain sm:h-11"
              fallbackType="logo"
            />
            <span className="font-display text-lg font-extrabold tracking-tight text-[#1F2A38] whitespace-nowrap">
              BF Education
            </span>
          </div>

          <div className="flex items-center gap-2">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={onToggleArabic}
              className="inline-flex min-h-[40px] items-center rounded-xl border border-[#1F2A38]/12 bg-white px-3 py-1.5 text-xs font-bold text-[#1F2A38] shadow-xs hover:bg-[#BFE6E8]/30 whitespace-nowrap"
            >
              {showArabic ? 'عربي / FR' : 'FR فقط'}
            </button>
          </div>
        </header>

        {/* Main 2-column Hero + Auth Gate */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Hero Story */}
          <div className="relative lg:col-span-7">
            {/* Animated SVG Paper Airplane Trail */}
            <svg
              viewBox="0 0 360 110"
              className="pointer-events-none absolute -top-12 right-2 hidden h-24 w-64 sm:block"
              aria-hidden="true"
            >
              <path
                d="M 18 82 C 95 20, 210 92, 322 24"
                fill="none"
                stroke="#2E9CA6"
                strokeWidth="2"
                strokeDasharray="6 6"
                strokeOpacity="0.4"
              />
              <motion.g
                animate={{ x: [0, 14, 0], y: [0, -6, 0] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <polygon
                  points="314,18 342,16 324,38 321,27"
                  fill="#2E9CA6"
                />
              </motion.g>
            </svg>

            <p className="text-xs font-bold text-[#2E9CA6]">
              CEM Toumi Saci · Oued Souf · 2026/2027
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight text-[#1F2A38] sm:text-5xl [text-wrap:balance]">
              Atelier Argumentatif <span className="text-[#2E9CA6]">4AM</span>
            </h1>
            {showArabic && (
              <p
                dir="rtl"
                className="mt-2 text-left font-arabic text-base font-semibold leading-relaxed text-[#1F2A38]/80 sm:text-lg"
              >
                تعلّم كتابة النص الحجاجي خطوةً بخطوة: 3 حجج وأمثلة واضحة بثقة ومتعة!
              </p>
            )}
            <p dir="ltr" className="mt-3 max-w-xl text-sm leading-relaxed text-[#1F2A38]/75 sm:text-base">
              Progresse à travers les <strong>3 projets et 7 séquences</strong> officielles : de la phrase jusqu’au texte complet avec correction immédiate <strong>100% hors ligne</strong>.
            </p>

            {/* Floating Hero Teacher Illustration */}
            <div className="relative mt-6 flex items-end justify-center overflow-hidden rounded-3xl border border-[#1F2A38]/8 bg-[#FDFBF5] shadow-sm sm:justify-between sm:pl-6">
              <div className="relative z-10 hidden space-y-2 py-6 sm:block">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2E9CA6]">
                  <Sparkles className="h-4 w-4 text-[#F5B82E]" />
                  <span>3 étapes guidées par séquence</span>
                </div>
                <ul className="space-y-1 text-sm font-semibold text-[#1F2A38]/85">
                  <li>1. La phrase (jeu interactif)</li>
                  <li>2. Le paragraphe (guidé)</li>
                  <li>3. Le texte complet (carte PNG)</li>
                </ul>
                <p className="pt-2 text-xs font-bold text-[#1F2A38]/55">
                  L’enseignant : Fadhel Bachar
                </p>
              </div>
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative w-64 sm:w-80"
              >
                <div className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-12 bg-gradient-to-r from-[#FDFBF5] to-transparent sm:block" />
                <BrandAsset
                  file="teacher-hero.png"
                  alt="Illustration d'accueil BF Education"
                  className="h-auto w-full object-contain"
                  fallbackType="hero"
                />
              </motion.div>
            </div>
          </div>

          {/* Right Student Login Card */}
          <div className="lg:col-span-5">
            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="rounded-3xl border border-[#1F2A38]/10 bg-white p-6 shadow-md sm:p-7"
            >
              <h2 className="font-display text-xl font-extrabold text-[#1F2A38]">
                Accès Élève
              </h2>
              {showArabic && (
                <p dir="rtl" className="text-left font-arabic text-xs text-[#1F2A38]/70">
                  سجّل دخولك أو أنشئ حسابك لحفظ تقدّمك وشاراتك
                </p>
              )}

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="student-name"
                    className="mb-1 block text-xs font-bold text-[#1F2A38]"
                  >
                    Prénom et nom · الاسم واللقب
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    dir="ltr"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex : Amina Benali"
                    className="min-h-[46px] w-full rounded-xl border border-[#1F2A38]/15 bg-[#F6F2E9]/50 px-3.5 text-sm font-semibold text-[#1F2A38] outline-none transition focus:border-[#2E9CA6] focus:bg-white"
                    required
                  />
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-bold text-[#1F2A38]">
                    Classe · القسم
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {CLASSES.map((cls) => (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setClassName(cls)}
                        className={`min-h-[42px] rounded-xl border-2 text-xs font-extrabold transition-all ${
                          className === cls
                            ? 'border-[#2E9CA6] bg-[#2E9CA6] text-white'
                            : 'border-[#1F2A38]/10 bg-[#F6F2E9]/50 text-[#1F2A38] hover:border-[#2E9CA6]/40'
                        }`}
                      >
                        {cls}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="student-pin"
                    className="mb-1 block text-xs font-bold text-[#1F2A38]"
                  >
                    Code PIN (4 chiffres) · رمز سري
                  </label>
                  <input
                    id="student-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="••••"
                    className="min-h-[46px] w-full rounded-xl border border-[#1F2A38]/15 bg-[#F6F2E9]/50 px-3.5 text-center font-display text-lg font-extrabold tracking-[0.5em] text-[#1F2A38] outline-none transition focus:border-[#2E9CA6] focus:bg-white"
                    required
                  />
                </div>
              </div>

              {error && (
                <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#2E9CA6] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
              >
                <span>{submitting ? 'Ouverture...' : 'Commencer l’aventure'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {!isSupabaseConfigured && (
                <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#1F2A38]/55">
                  <WifiOff className="h-3.5 w-3.5 text-[#D97706]" />
                  <span>Mode Hors Ligne local actif</span>
                </div>
              )}

              <div className="mt-5 border-t border-[#1F2A38]/8 pt-4 text-center">
                <button
                  type="button"
                  onClick={onOpenTeacher}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F2A38]/55 hover:text-[#1F2A38]"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Espace Enseignant (Fadhel Bachar)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
