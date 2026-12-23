import React, { useEffect, useState } from 'react';
import {
  Award,
  Check,
  Crown,
  Gift,
  Lock,
  Play,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { getLevelInfo, PROJECTS, SEQUENCES } from '../data/curriculum';
import {
  getCurrentActiveMission,
  getOverallProgressStats,
  getPreviousSequenceId,
  isSequenceUnlocked,
  type StageNumber,
} from '../engine/locking';
import type { ProjectData, SequenceId, SequenceProgress, StudentProfile } from '../types';
import { BrandAsset } from './BrandAsset';

interface JourneyMapProps {
  student: StudentProfile;
  progressMap: Record<SequenceId, SequenceProgress>;
  showArabic: boolean;
  teacherPreview?: boolean;
  onSelectSequence: (seqId: SequenceId, preferredStage?: StageNumber) => void;
  onLockedAttempt: (seqId: SequenceId, stage: StageNumber) => void;
  onOpenCertificate: (project: ProjectData) => void;
}

const ENCOURAGEMENTS = [
  {
    fr: 'Chaque grand texte commence par une première phrase courageuse !',
    ar: 'كل نص عظيم يبدأ بجملة أولى واثقة!',
  },
  {
    fr: 'Un connecteur + une idée + un exemple = une argumentation imbattable.',
    ar: 'رابط منطقي + فكرة + مثال = حجاج قوي ومقنع!',
  },
  {
    fr: 'Tu progresses vers le niveau Champion BEM — continue pas à pas !',
    ar: 'أنت تتقدم نحو مستوى بطل البيام — واصل خطوة بخطوة!',
  },
  {
    fr: 'Valorise notre belle Algérie et Oued Souf avec tes propres mots.',
    ar: 'أبرز جمال الجزائر ووادي سوف بأسلوبك الرائع!',
  },
];

const NODE_POSITIONS: Array<{ x: number; y: number }> = [
  { x: 10, y: 50 }, // S01
  { x: 23, y: 24 }, // S02
  { x: 37, y: 66 }, // S03
  { x: 51, y: 30 }, // S04
  { x: 64, y: 68 }, // S05
  { x: 77, y: 28 }, // S06
  { x: 90, y: 54 }, // S07
];

export const JourneyMap: React.FC<JourneyMapProps> = ({
  student,
  progressMap,
  showArabic,
  teacherPreview = false,
  onSelectSequence,
  onLockedAttempt,
  onOpenCertificate,
}) => {
  const [shakingId, setShakingId] = useState<SequenceId | null>(null);
  const [encIdx, setEncIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setEncIdx((i) => (i + 1) % ENCOURAGEMENTS.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const stats = getOverallProgressStats(progressMap);
  const activeMission = getCurrentActiveMission(progressMap);
  const levelInfo = getLevelInfo(student.xp);
  const activeSeqData =
    SEQUENCES.find((s) => s.id === activeMission.sequenceId) ?? SEQUENCES[0];
  const activeIdx = SEQUENCES.findIndex((s) => s.id === activeMission.sequenceId);
  const pinPos = NODE_POSITIONS[Math.max(0, activeIdx)];

  const triggerShakeAndToast = (seqId: SequenceId) => {
    setShakingId(seqId);
    onLockedAttempt(seqId, 1);
    window.setTimeout(() => {
      setShakingId((cur) => (cur === seqId ? null : cur));
    }, 520);
  };

  // Smooth horizontal adventure trail across all 7 sequence nodes
  const pathD =
    'M 10 50 C 16 50, 17 24, 23 24 C 30 24, 30 66, 37 66 C 44 66, 44 30, 51 30 C 58 30, 58 68, 64 68 C 71 68, 71 28, 77 28 C 84 28, 84 54, 90 54';

  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - stats.overallPercent / 100);
  const currentNote = ENCOURAGEMENTS[encIdx];

  return (
    <div className="space-y-6">
      {/* =================================================================
          1. HERO COMMAND BANNER (over missions-header.jpeg)
         ================================================================= */}
      <section className="relative overflow-hidden rounded-[2rem] border border-[#1F2A38]/10 bg-[#1F2A38] shadow-lg">
        {/* Background illustration with crisp readable scrim */}
        <BrandAsset
          file="missions-header.jpeg"
          alt="Carte des missions BF Education 4AM"
          fallbackType="banner"
          accentColor="#2E9CA6"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(20,34,48,0.92) 0%, rgba(26,56,68,0.82) 52%, rgba(20,34,48,0.68) 100%)',
          }}
        />

        <div className="relative z-10 grid grid-cols-1 gap-6 p-5 text-white sm:p-7 lg:grid-cols-12 lg:items-center">
          {/* Left: Brand, Greeting, Rank & Rotating Teacher Encouragement */}
          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-xl bg-white/95 px-2.5 py-1 shadow-sm">
                <BrandAsset
                  file="bf-logo.png"
                  alt="BF Education"
                  fallbackType="logo"
                  className="h-5 w-auto object-contain"
                />
                <span className="font-display text-xs font-extrabold text-[#1F2A38]">
                  Atelier 4AM
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5B82E] px-2.5 py-1 font-display text-xs font-extrabold text-[#1F2A38] shadow-sm">
                <Crown className="h-3.5 w-3.5" />
                <span>{levelInfo.titleFr}</span>
                {showArabic && (
                  <span dir="rtl" className="font-arabic text-[11px] font-bold">
                    · {levelInfo.titleAr}
                  </span>
                )}
              </span>

              {teacherPreview && (
                <span className="rounded-xl bg-amber-500/90 px-2.5 py-1 text-[11px] font-extrabold text-[#1F2A38]">
                  Aperçu professeur actif
                </span>
              )}
            </div>

            <div>
              {showArabic && (
                <p
                  dir="rtl"
                  className="text-left font-arabic text-base font-bold text-[#BFE6E8] sm:text-lg"
                >
                  مرحباً <bdi>{student.full_name}</bdi> !
                </p>
              )}
              <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                Prêt(e) pour ta mission, {student.full_name} ?
              </h1>
              <p className="mt-0.5 text-xs font-semibold text-white/75">
                {student.class_name} · CEM Toumi Saci (Oued Souf) · 2026/2027
              </p>
            </div>

            {/* Rotating Teacher Encouragement */}
            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-[#F5B82E] bg-[#F6F2E9] p-0.5">
                <BrandAsset
                  file="teacher-thumb.png"
                  alt="L'enseignant Fadhel Bachar"
                  className="h-full w-full rounded-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p dir="ltr" className="text-xs font-semibold leading-snug text-white">
                  « {currentNote.fr} »
                </p>
                {showArabic && (
                  <p dir="rtl" className="mt-0.5 text-left font-arabic text-[11px] text-[#BFE6E8]">
                    {currentNote.ar}
                  </p>
                )}
                <p className="mt-0.5 text-[10px] font-bold text-[#F5B82E]">
                  L’enseignant : Fadhel Bachar
                </p>
              </div>
            </div>
          </div>

          {/* Right: Circular Progress Ring + Stat Pills + Floating Continue CTA */}
          <div className="flex flex-col items-stretch justify-between gap-4 lg:col-span-5 lg:items-end">
            <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-[#1F2A38]/55 p-3.5 backdrop-blur-sm sm:gap-5">
              {/* Animated SVG Circular Progress Ring */}
              <div className="relative h-24 w-24 shrink-0">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.18)"
                    strokeWidth="9"
                  />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r={ringRadius}
                    fill="none"
                    stroke="#F5B82E"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center tabular-nums">
                  <span className="font-display text-xl font-extrabold leading-none text-white">
                    {stats.overallPercent}%
                  </span>
                  <span className="mt-0.5 text-[10px] font-semibold text-[#BFE6E8]">
                    {stats.completedStages}/{stats.maxStages} étapes
                  </span>
                </div>
              </div>

              {/* 3 Stat Pills: XP, Stars / 63, Badges / 7 */}
              <div className="grid flex-1 grid-cols-1 gap-2">
                <div className="flex items-center justify-between gap-3 rounded-xl bg-white/12 px-3 py-1.5 text-xs font-bold tabular-nums">
                  <span className="text-white/80">Total XP</span>
                  <span className="font-display text-sm font-extrabold text-[#F5B82E]">
                    {student.xp} XP
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-white/12 px-3 py-1.5 text-xs font-bold tabular-nums">
                  <span className="flex items-center gap-1 text-white/80">
                    <Star className="h-3.5 w-3.5 fill-[#F5B82E] text-[#F5B82E]" />
                    Étoiles
                  </span>
                  <span className="font-display text-sm font-extrabold text-white">
                    {stats.totalStars} / {stats.maxStars}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-white/12 px-3 py-1.5 text-xs font-bold tabular-nums">
                  <span className="flex items-center gap-1 text-white/80">
                    <Award className="h-3.5 w-3.5 text-[#77C8CF]" />
                    Badges
                  </span>
                  <span className="font-display text-sm font-extrabold text-white">
                    {stats.totalBadges} / {stats.maxBadges}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick-Action Continue CTA */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectSequence(activeMission.sequenceId, activeMission.stage)}
              className="certificate-shimmer inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#F5B82E] px-6 py-3 font-display text-sm font-extrabold text-[#1F2A38] shadow-lg transition hover:brightness-105 lg:w-auto"
            >
              <Play className="h-4 w-4 fill-[#1F2A38]" />
              <span>
                {activeMission.allCompleted
                  ? 'Revoir S07 — Tout maîtrisé !'
                  : `Continuer (${activeSeqData.id} · Étape ${activeMission.stage})`}
              </span>
              {showArabic && !activeMission.allCompleted && (
                <>
                  <span aria-hidden="true">·</span>
                  <span dir="rtl" className="font-arabic text-xs font-bold opacity-85">
                    تابع رحلتك
                  </span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </section>

      {/* =================================================================
          2. CURVED STEPPING-STONE ADVENTURE TRAIL (Desktop/Tablet)
         ================================================================= */}
      <section className="hidden overflow-hidden rounded-3xl border border-[#1F2A38]/8 bg-white/95 p-5 shadow-sm md:block">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#2E9CA6]">
              Progression séquentielle · 1 → 7
            </p>
            <h2 className="font-display text-lg font-extrabold text-[#1F2A38]">
              Sentier de l’aventure argumentative
            </h2>
          </div>
          {showArabic && (
            <p dir="rtl" className="font-arabic text-xs font-semibold text-[#1F2A38]/65">
              كل مقطع يفتح المقطع الذي يليه بعد إتمام النص الكامل
            </p>
          )}
        </div>

        <div className="relative h-[190px] w-full overflow-hidden rounded-2xl bg-[#F6F2E9]/75">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {/* Soft contour dunes */}
            <path
              d="M0 78 Q 28 52, 58 76 T 100 66 L 100 100 L 0 100 Z"
              fill="#BFE6E8"
              fillOpacity="0.28"
            />
            {/* Base dashed path */}
            <path
              d={pathD}
              fill="none"
              stroke="#1F2A38"
              strokeOpacity="0.2"
              strokeWidth="3.5"
              strokeDasharray="8 8"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            {/* Animated progress overlay in gold/teal */}
            <motion.path
              d={pathD}
              fill="none"
              stroke="#2E9CA6"
              strokeWidth="4.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: Math.max(0.03, stats.completedSequences / 7) }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>

          {/* Teacher Avatar Pin hopping to current active node */}
          <motion.div
            animate={{ left: `${pinPos.x}%`, top: `${pinPos.y}%` }}
            transition={{ type: 'spring', stiffness: 180, damping: 18 }}
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[calc(100%+26px)]"
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#F5B82E] p-0.5 shadow-md"
            >
              <BrandAsset
                file="teacher-wave.png"
                alt="Mission actuelle"
                className="h-full w-full rounded-full object-contain"
              />
            </motion.div>
          </motion.div>

          {/* Sequence Nodes */}
          {SEQUENCES.map((seq, idx) => {
            const unlocked = isSequenceUnlocked(seq.id, progressMap, teacherPreview);
            const isComplete = progressMap[seq.id]?.stage3_completed === true;
            const isActive = seq.id === activeMission.sequenceId && !isComplete;
            const pos = NODE_POSITIONS[idx];
            const isShaking = shakingId === seq.id;

            return (
              <div
                key={seq.id}
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                className="absolute z-10 h-11 w-11 -translate-x-1/2 -translate-y-1/2"
              >
                <motion.button
                  type="button"
                  animate={isShaking ? { x: [-6, 6, -5, 5, -2, 0] } : { x: 0 }}
                  transition={{ duration: 0.4 }}
                  onClick={() =>
                    unlocked ? onSelectSequence(seq.id) : triggerShakeAndToast(seq.id)
                  }
                  aria-label={
                    unlocked
                      ? `Ouvrir Séquence ${seq.number} : ${seq.titleFr}`
                      : `Séquence ${seq.number} verrouillée`
                  }
                  aria-disabled={!unlocked}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border-[3px] font-display text-xs font-extrabold shadow-md transition-transform ${
                    unlocked
                      ? 'text-white hover:scale-110 active:scale-95'
                      : 'cursor-not-allowed bg-[#cbd5e1] text-[#1F2A38]/60'
                  } ${isActive ? 'ring-4 ring-[#F5B82E]/60' : ''}`}
                  style={
                    unlocked
                      ? {
                          backgroundColor: isComplete ? '#2F9E66' : seq.color,
                          borderColor: isComplete ? '#F5B82E' : '#FFFFFF',
                        }
                      : { borderColor: '#FFFFFF' }
                  }
                >
                  {isComplete ? (
                    <Check className="h-5 w-5 stroke-[3]" />
                  ) : unlocked ? (
                    seq.number
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                </motion.button>
                <span className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded-md bg-white/92 px-1.5 py-0.5 text-[10px] font-bold text-[#1F2A38] shadow-2xs">
                  {seq.id}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* =================================================================
          3. PROJECT ADVENTURE CHAPTERS + ILLUSTRATED 16:9 MISSION CARDS
         ================================================================= */}
      <div className="space-y-6">
        {PROJECTS.map((project, pIdx) => {
          const projSeqs = SEQUENCES.filter((s) => project.sequences.includes(s.id));
          const projInfo = stats.projectCompletion[project.id];
          const unlockedCert = projInfo.isComplete || teacherPreview;

          return (
            <motion.section
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: pIdx * 0.07, duration: 0.35 }}
              className="overflow-hidden rounded-3xl border border-[#1F2A38]/8 bg-white shadow-sm"
            >
              {/* Color-Coded Project Ribbon Header */}
              <div
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-white"
                style={{
                  background: `linear-gradient(120deg, ${project.color} 0%, #1F2A38 140%)`,
                }}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="rounded-lg bg-white/20 px-2 py-0.5 font-display">
                      PROJET {project.number}
                    </span>
                    <span className="rounded-lg bg-white/95 px-2 py-0.5 font-display text-[#1F2A38] tabular-nums">
                      {projInfo.completed}/{projInfo.total} validées
                    </span>
                  </div>
                  <h3 dir="ltr" className="mt-1 font-display text-lg font-extrabold sm:text-xl">
                    {project.titleFr}
                  </h3>
                  {showArabic && (
                    <p dir="rtl" className="text-left font-arabic text-xs text-white/90">
                      {project.titleAr}
                    </p>
                  )}
                </div>

                {/* Clickable Certificate Chest */}
                <button
                  type="button"
                  onClick={() => onOpenCertificate(project)}
                  disabled={!unlockedCert}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold whitespace-nowrap shadow-sm transition-all ${
                    unlockedCert
                      ? 'certificate-shimmer bg-[#F5B82E] text-[#1F2A38] hover:scale-[1.03]'
                      : 'cursor-not-allowed border border-white/25 bg-white/10 text-white/70'
                  }`}
                >
                  {unlockedCert ? (
                    <>
                      <Gift className="h-4 w-4" />
                      <span>Ouvrir le certificat</span>
                      <Sparkles className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      <span>Certificat ({projInfo.completed}/{projInfo.total})</span>
                    </>
                  )}
                </button>
              </div>

              {/* Illustrated Sequence Mission Cards */}
              <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
                {projSeqs.map((seq) => {
                  const p = progressMap[seq.id];
                  const unlocked = isSequenceUnlocked(seq.id, progressMap, teacherPreview);
                  const s1 = p?.stage1_completed === true;
                  const s2 = p?.stage2_completed === true;
                  const s3 = p?.stage3_completed === true;
                  const isActive =
                    unlocked && !s3 && seq.id === activeMission.sequenceId;
                  const totalStars =
                    (p?.stage1_stars || 0) + (p?.stage2_stars || 0) + (p?.stage3_stars || 0);
                  const prevId = getPreviousSequenceId(seq.id);
                  const isShaking = shakingId === seq.id;

                  return (
                    <motion.button
                      key={seq.id}
                      type="button"
                      animate={isShaking ? { x: [-7, 7, -6, 6, -3, 0] } : { x: 0 }}
                      transition={{ duration: 0.42 }}
                      onClick={() =>
                        unlocked ? onSelectSequence(seq.id) : triggerShakeAndToast(seq.id)
                      }
                      aria-label={
                        unlocked
                          ? `Ouvrir Séquence ${seq.number} : ${seq.titleFr}`
                          : `Séquence ${seq.number} verrouillée — termine ${prevId} d'abord`
                      }
                      aria-disabled={!unlocked}
                      className={`group relative flex flex-col overflow-hidden rounded-2xl border-2 text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2E9CA6]/40 ${
                        s3
                          ? 'border-[#2F9E66]/70 bg-white shadow-sm hover:-translate-y-1 hover:shadow-md'
                          : isActive
                          ? 'bg-white shadow-lg ring-4 ring-[#F5B82E]/30 hover:-translate-y-1'
                          : unlocked
                          ? 'border-[#1F2A38]/10 bg-white shadow-sm hover:-translate-y-1 hover:shadow-md'
                          : 'cursor-not-allowed border-[#1F2A38]/10 bg-[#F6F2E9]/60'
                      }`}
                      style={isActive ? { borderColor: project.color } : undefined}
                    >
                      {/* 16:9 Thematic Illustration Artwork */}
                      <div className="relative aspect-video w-full overflow-hidden bg-[#1F2A38]/10">
                        <BrandAsset
                          file={seq.imageFile}
                          alt={seq.titleFr}
                          fallbackType="banner"
                          accentColor={seq.color}
                          className={`h-full w-full object-cover transition-transform duration-500 ${
                            unlocked
                              ? 'group-hover:scale-105'
                              : 'grayscale-[55%] opacity-70 blur-[0.5px]'
                          }`}
                        />

                        {/* Gradient bottom veil for badge legibility */}
                        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#1F2A38]/70 to-transparent" />

                        {/* Floating Sequence ID Badge */}
                        <span
                          className="absolute left-3 top-3 rounded-lg px-2.5 py-1 font-display text-xs font-extrabold text-white shadow-sm"
                          style={{ backgroundColor: unlocked ? seq.color : '#475569' }}
                        >
                          {seq.id}
                        </span>

                        {/* Top-Right Status Badge */}
                        {s3 && (
                          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-[#2F9E66] px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm">
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                            <span>Maîtrisée</span>
                          </span>
                        )}
                        {isActive && (
                          <motion.span
                            animate={{ y: [0, -3, 0] }}
                            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                            className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-[#F5B82E] px-2.5 py-1 text-[11px] font-extrabold text-[#1F2A38] shadow-sm"
                          >
                            <Sparkles className="h-3 w-3" />
                            <span>Mission active</span>
                          </motion.span>
                        )}

                        {/* Frosted Padlock Overlay for Locked Cards */}
                        {!unlocked && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1F2A38]/40 backdrop-blur-[2px]">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/40 bg-white/85 text-[#1F2A38] shadow-md">
                              <Lock className="h-6 w-6" />
                            </div>
                            <span className="mt-2 rounded-lg bg-[#1F2A38]/80 px-2.5 py-1 text-[11px] font-bold text-white">
                              Termine {prevId} d’abord
                            </span>
                            {showArabic && (
                              <span
                                dir="rtl"
                                className="mt-0.5 font-arabic text-[10px] font-bold text-[#F5B82E]"
                              >
                                أكمل {prevId} أولاً
                              </span>
                            )}
                          </div>
                        )}

                        {/* Stars counter overlay */}
                        {unlocked && (
                          <span className="absolute bottom-2 right-3 inline-flex items-center gap-1 rounded-lg bg-[#1F2A38]/75 px-2 py-0.5 text-[11px] font-extrabold text-[#F5B82E] tabular-nums backdrop-blur-xs">
                            <Star className="h-3 w-3 fill-[#F5B82E]" />
                            {totalStars}/9
                          </span>
                        )}
                      </div>

                      {/* Card Body */}
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4
                              dir="ltr"
                              className="font-display text-[15px] font-extrabold leading-snug text-[#1F2A38]"
                            >
                              {seq.titleFr}
                            </h4>
                            {isActive && (
                              <BrandAsset
                                file="teacher-wave.png"
                                alt="Coach"
                                className="h-8 w-8 shrink-0 rounded-full border border-[#F5B82E] bg-[#F6F2E9] object-contain p-0.5"
                              />
                            )}
                          </div>
                          {showArabic && (
                            <p dir="rtl" className="mt-0.5 text-left font-arabic text-xs text-[#1F2A38]/70">
                              {seq.titleAr}
                            </p>
                          )}
                          <p dir="ltr" className="mt-1.5 text-[11px] font-medium text-[#1F2A38]/55">
                            {seq.grammarBadgeFr}
                          </p>
                        </div>

                        {/* Embedded 3-Step Mini Progress Track */}
                        <div className="mt-3.5 space-y-3 border-t border-[#1F2A38]/8 pt-3">
                          <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold">
                            {[
                              { label: '1. Phrase', done: s1, open: unlocked, stars: p?.stage1_stars || 0 },
                              { label: '2. Paragr.', done: s2, open: unlocked && s1, stars: p?.stage2_stars || 0 },
                              { label: '3. Texte', done: s3, open: unlocked && s2, stars: p?.stage3_stars || 0 },
                            ].map((st) => (
                              <div
                                key={st.label}
                                className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-1 ${
                                  st.done
                                    ? 'bg-[#2F9E66]/14 text-[#1e7449]'
                                    : st.open
                                    ? 'bg-[#F5B82E]/18 text-[#1F2A38]'
                                    : 'bg-[#1F2A38]/6 text-[#1F2A38]/40'
                                }`}
                              >
                                {st.done ? (
                                  <Check className="h-3 w-3 shrink-0 stroke-[3]" />
                                ) : st.open ? (
                                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F5B82E]" />
                                ) : (
                                  <Lock className="h-2.5 w-2.5 shrink-0" />
                                )}
                                <span className="truncate">{st.label}</span>
                              </div>
                            ))}
                          </div>

                          {/* Card Primary CTA */}
                          <div
                            className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                              s3
                                ? 'bg-[#2F9E66]/12 text-[#1e7449] group-hover:bg-[#2F9E66]/20'
                                : isActive
                                ? 'certificate-shimmer text-white shadow-sm'
                                : unlocked
                                ? 'bg-[#F6F2E9] text-[#1F2A38] group-hover:bg-[#BFE6E8]/40'
                                : 'bg-[#1F2A38]/8 text-[#1F2A38]/45'
                            }`}
                            style={isActive ? { backgroundColor: seq.color } : undefined}
                          >
                            {s3 ? (
                              <>
                                <span>Revoir la mission</span>
                                {showArabic && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span dir="rtl" className="font-arabic">
                                      مراجعة
                                    </span>
                                  </>
                                )}
                              </>
                            ) : isActive ? (
                              <>
                                <Play className="h-3.5 w-3.5 fill-white" />
                                <span>Commencer</span>
                                {showArabic && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span dir="rtl" className="font-arabic">
                                      ابدأ المهمة
                                    </span>
                                  </>
                                )}
                              </>
                            ) : unlocked ? (
                              <span>Ouvrir →</span>
                            ) : (
                              <>
                                <Lock className="h-3.5 w-3.5" />
                                <span>Verrouillée</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.section>
          );
        })}
      </div>

      {/* =================================================================
          4. BADGE TROPHY SHELF (خزانة الشارات والشهادات / Mes trophées)
         ================================================================= */}
      <section className="rounded-3xl border border-[#1F2A38]/8 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F5B82E]/20 text-[#D97706]">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#1F2A38]">
                Mes trophées & certificats
              </h3>
              {showArabic && (
                <p dir="rtl" className="text-left font-arabic text-xs font-semibold text-[#1F2A38]/65">
                  خزانة الشارات والشهادات ({stats.totalBadges}/7 شارات)
                </p>
              )}
            </div>
          </div>
          <span className="rounded-xl bg-[#F6F2E9] px-3 py-1.5 font-display text-xs font-extrabold text-[#1F2A38] tabular-nums">
            {stats.totalStars} / {stats.maxStars} ★
          </span>
        </div>

        {/* 7 Sequence Badges Strip */}
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
          {SEQUENCES.map((seq) => {
            const earned = progressMap[seq.id]?.stage3_completed === true;
            return (
              <div
                key={seq.id}
                className={`flex min-w-[116px] shrink-0 flex-col items-center rounded-2xl border-2 p-3 text-center transition ${
                  earned
                    ? 'border-[#F5B82E] bg-[#F5B82E]/10 shadow-xs'
                    : 'border-dashed border-[#1F2A38]/12 bg-[#F6F2E9]/50 opacity-65'
                }`}
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-xs ${
                    earned ? 'text-white' : 'bg-[#1F2A38]/10 text-[#1F2A38]/35'
                  }`}
                  style={earned ? { backgroundColor: seq.color } : undefined}
                >
                  {earned ? <Award className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
                </div>
                <span className="mt-2 font-display text-xs font-extrabold text-[#1F2A38]">
                  Badge {seq.id}
                </span>
                <span className="mt-0.5 line-clamp-1 text-[10px] font-semibold text-[#1F2A38]/60">
                  {earned ? 'Gagné !' : 'À débloquer'}
                </span>
              </div>
            );
          })}
        </div>

        {/* 3 Project Certificates Row */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#1F2A38]/8 pt-4 sm:grid-cols-3">
          {PROJECTS.map((proj) => {
            const info = stats.projectCompletion[proj.id];
            const ready = info.isComplete || teacherPreview;
            return (
              <button
                key={proj.id}
                type="button"
                disabled={!ready}
                onClick={() => onOpenCertificate(proj)}
                className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-3.5 text-left transition ${
                  ready
                    ? 'certificate-shimmer border-[#F5B82E] bg-[#F5B82E]/15 hover:shadow-md'
                    : 'cursor-not-allowed border-[#1F2A38]/8 bg-[#F6F2E9]/45 opacity-75'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold" style={{ color: proj.color }}>
                    Certificat Projet {proj.number}
                  </p>
                  <p dir="ltr" className="truncate font-display text-xs font-bold text-[#1F2A38]">
                    {proj.certificateTitleFr}
                  </p>
                  {showArabic && (
                    <p dir="rtl" className="truncate text-left font-arabic text-[10px] text-[#1F2A38]/65">
                      {proj.certificateTitleAr}
                    </p>
                  )}
                </div>
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    ready ? 'bg-[#F5B82E] text-[#1F2A38]' : 'bg-[#1F2A38]/10 text-[#1F2A38]/40'
                  }`}
                >
                  {ready ? <Trophy className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
