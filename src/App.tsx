import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Eye,
  Lock,
  LockOpen,
  LogOut,
  RefreshCw,
  Shield,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import confetti from 'canvas-confetti';
import { getSequence, SEQUENCES } from './data/curriculum';
import {
  getPrerequisiteInfo,
  isSequenceUnlocked,
  isStageUnlocked,
  sanitizeProgressMap,
  SEQUENCE_ORDER,
  type PrerequisiteInfo,
  type StageNumber,
} from './engine/locking';
import { sound } from './lib/sound';
import {
  flushSyncQueue,
  isSupabaseConfigured,
  readLocalSubmissions,
  readSyncQueue,
  registerOrLoginStudent,
  saveLocalSubmissions,
  submitArgumentativeText,
  syncStudentProgress,
} from './lib/supabase';
import type {
  CheckerResult,
  ClassName,
  ProjectData,
  SequenceId,
  SequenceProgress,
  Stage3Sections,
  StudentProfile,
  TeacherPose,
  TextSubmission,
  WritingTopic,
} from './types';
import { AuthWelcome } from './components/AuthWelcome';
import { BrandAsset } from './components/BrandAsset';
import { ExportCardModal } from './components/ExportCardModal';
import { JourneyMap } from './components/JourneyMap';
import { PWAInstallButton } from './components/PWAInstallButton';
import { Stage1Phrase } from './components/Stage1Phrase';
import { Stage2Paragraph } from './components/Stage2Paragraph';
import { Stage3FullText } from './components/Stage3FullText';
import { TeacherCoach } from './components/TeacherCoach';
import { TeacherDashboard } from './components/TeacherDashboard';

const SESSION_KEY = 'bf4am_student_session';
const PROGRESS_KEY = 'bf4am_progress_map';
const ARABIC_KEY = 'bf4am_show_arabic';

export default function App() {
  const [student, setStudent] = useState<StudentProfile | null>(() => {
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (raw) return JSON.parse(raw) as StudentProfile;
      // Optional ?autostart=1 shortcut for automated testing/demos (still STRICTLY locked to S01 Stage 1)
      if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) {
        return {
          id: 'local-4AM1-demo',
          full_name: 'Élève Démo',
          class_name: '4AM1',
          pin: '1234',
          xp: 45,
          badges: [],
        };
      }
      return null;
    } catch {
      return null;
    }
  });

  const [progressMap, setProgressMap] = useState<Record<SequenceId, SequenceProgress>>(() => {
    try {
      const raw = window.localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Record<SequenceId, Partial<SequenceProgress>>>;
        return sanitizeProgressMap(parsed);
      }
    } catch {
      // ignore storage errors
    }
    return sanitizeProgressMap(undefined);
  });

  const [submissions, setSubmissions] = useState<TextSubmission[]>(() => readLocalSubmissions());
  const [showArabic, setShowArabic] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(ARABIC_KEY) !== '0';
    } catch {
      return true;
    }
  });
  const [muted, setMuted] = useState<boolean>(() => sound.isMuted());
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [pendingQueue, setPendingQueue] = useState<number>(() => readSyncQueue().length);
  const [syncing, setSyncing] = useState(false);

  // Strictly in-memory read-only teacher preview (always resets on logout/reload)
  const [teacherPreview, setTeacherPreview] = useState(false);

  const [activeSeqId, setActiveSeqId] = useState<SequenceId | null>(null);
  const [activeStage, setActiveStage] = useState<StageNumber>(1);
  const [showToolbox, setShowToolbox] = useState(true);
  const [shakingStage, setShakingStage] = useState<StageNumber | null>(null);

  const [lockToast, setLockToast] = useState<PrerequisiteInfo | null>(null);
  const [unlockBanner, setUnlockBanner] = useState<{ fr: string; ar: string } | null>(null);

  const [coach, setCoach] = useState<{ pose: TeacherPose; fr: string; ar: string }>({
    pose: 'wave',
    fr: 'Bienvenue dans ton Atelier Argumentatif 4AM ! Commence par la mission active.',
    ar: 'مرحبًا بك في ورشة النص الحجاجي! ابدأ بالمهمة المتاحة.',
  });

  const [exportModal, setExportModal] = useState<{
    mode: 'production' | 'certificate';
    submission?: TextSubmission;
    project?: ProjectData;
  } | null>(null);
  const [showTeacher, setShowTeacher] = useState(false);

  const updateCoach = useCallback((pose: TeacherPose, fr: string, ar: string) => {
    setCoach({ pose, fr, ar });
  }, []);

  const showLockToast = useCallback(
    (seqId: SequenceId, stage: StageNumber) => {
      sound.playWrong();
      const info = getPrerequisiteInfo(seqId, stage, progressMap);
      setLockToast(info);
    },
    [progressMap]
  );

  // Auto-dismiss lock toast after 6 seconds
  useEffect(() => {
    if (!lockToast) return;
    const t = window.setTimeout(() => setLockToast(null), 6000);
    return () => window.clearTimeout(t);
  }, [lockToast]);

  // Auto-dismiss unlock banner after 4.5 seconds
  useEffect(() => {
    if (!unlockBanner) return;
    const t = window.setTimeout(() => setUnlockBanner(null), 4500);
    return () => window.clearTimeout(t);
  }, [unlockBanner]);

  const triggerUnlockCelebration = useCallback(
    (fr: string, ar: string) => {
      setUnlockBanner({ fr, ar });
      updateCoach('cheer', fr, ar);
      sound.playUnlock();
      void confetti({
        particleCount: 95,
        spread: 72,
        origin: { y: 0.55 },
        colors: ['#F5B82E', '#2E9CA6', '#2F9E66', '#77C8CF'],
      });
    },
    [updateCoach]
  );

  // Persist student, progress, and Arabic preference
  useEffect(() => {
    try {
      if (student) {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(student));
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [student]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progressMap));
    } catch {
      // ignore
    }
  }, [progressMap]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ARABIC_KEY, showArabic ? '1' : '0');
    } catch {
      // ignore
    }
  }, [showArabic]);

  // Network listeners & auto-flush offline queue
  const handleManualSync = useCallback(async () => {
    if (!isSupabaseConfigured || !navigator.onLine) return;
    setSyncing(true);
    const res = await flushSyncQueue();
    setPendingQueue(res.remaining);
    if (res.flushed > 0) {
      updateCoach(
        'thumb',
        `${res.flushed} enregistrement(s) synchronisé(s) avec le tableau de l’enseignant !`,
        `تمت مزامنة ${res.flushed} عمل مع الأستاذ بنجاح!`
      );
    }
    setSyncing(false);
  }, [updateCoach]);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      void handleManualSync();
    };
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [handleManualSync]);

  const handleLogin = async (payload: {
    fullName: string;
    className: ClassName;
    pin: string;
  }) => {
    sound.playTap();
    setTeacherPreview(false);
    const res = await registerOrLoginStudent(payload);
    setStudent(res.student);
    if (res.progress.length > 0) {
      const merged: Partial<Record<SequenceId, Partial<SequenceProgress>>> = {};
      res.progress.forEach((p) => {
        merged[p.sequence_id] = p;
      });
      setProgressMap(sanitizeProgressMap(merged));
    } else {
      setProgressMap(sanitizeProgressMap(undefined));
    }
    if (res.submissions.length > 0) {
      setSubmissions(res.submissions);
      saveLocalSubmissions(res.submissions);
    }
    updateCoach(
      'wave',
      `Bonjour ${res.student.full_name} ! Prêt(e) à relever ta mission 4AM ?`,
      `أهلًا ${res.student.full_name}! مستعد لخوض التحدي الحجاجي؟`
    );
  };

  const handleLogout = () => {
    sound.playTap();
    setTeacherPreview(false);
    setStudent(null);
    setActiveSeqId(null);
    setLockToast(null);
  };

  const handleToggleMute = () => {
    setMuted(sound.toggleMute());
  };

  const handleToggleArabic = () => {
    sound.playTap();
    setShowArabic((v) => !v);
  };

  /**
   * Guarded sequence selector: refuses to open locked sequences for students.
   */
  const handleSelectSequence = useCallback(
    (seqId: SequenceId, preferredStage?: StageNumber) => {
      if (!isSequenceUnlocked(seqId, progressMap, teacherPreview)) {
        showLockToast(seqId, 1);
        return;
      }
      sound.playTap();
      setLockToast(null);
      const seq = getSequence(seqId);
      const p = progressMap[seqId];

      let nextStage: StageNumber = preferredStage ?? (p?.stage2_completed ? 3 : p?.stage1_completed ? 2 : 1);
      if (!isStageUnlocked(seqId, nextStage, progressMap, teacherPreview)) {
        nextStage = p?.stage1_completed ? 2 : 1;
      }

      setActiveSeqId(seqId);
      setActiveStage(nextStage);
      setShowToolbox(true);
      updateCoach(
        'book',
        `Séquence ${seq.number} : ${seq.titleFr} — Lis la Boîte à outils puis lance-toi !`,
        `المقطع ${seq.number}: ${seq.titleAr} — اقرأ صندوق الأدوات ثم ابدأ!`
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [progressMap, teacherPreview, showLockToast, updateCoach]
  );

  /**
   * Guarded stage selector: shakes locked padlock and triggers bilingual toast.
   */
  const handleSelectStage = (stage: StageNumber) => {
    if (!activeSeqId) return;
    if (!isStageUnlocked(activeSeqId, stage, progressMap, teacherPreview)) {
      setShakingStage(stage);
      showLockToast(activeSeqId, stage);
      window.setTimeout(() => {
        setShakingStage((cur) => (cur === stage ? null : cur));
      }, 480);
      return;
    }
    sound.playTap();
    setLockToast(null);
    setActiveStage(stage);
  };

  const persistProgressAndSync = async (
    nextStudent: StudentProfile,
    nextSeqProgress: SequenceProgress
  ) => {
    setStudent(nextStudent);
    setProgressMap((prev) => ({
      ...prev,
      [nextSeqProgress.sequence_id]: nextSeqProgress,
    }));
    const syncRes = await syncStudentProgress({
      studentId: nextStudent.id,
      pin: nextStudent.pin,
      xp: nextStudent.xp,
      badges: nextStudent.badges,
      progress: nextSeqProgress,
    });
    if (syncRes.queued) {
      setPendingQueue(readSyncQueue().length);
    }
  };

  const handleStage1Complete = (stars: number, xpEarned: number) => {
    if (!student || !activeSeqId) return;
    const current = progressMap[activeSeqId];
    const wasUnlocked = current.stage1_completed;
    const nextProgress: SequenceProgress = {
      ...current,
      stage1_completed: true,
      stage1_stars: Math.max(current.stage1_stars, stars),
    };
    const nextStudent: StudentProfile = {
      ...student,
      xp: student.xp + (wasUnlocked ? Math.round(xpEarned / 2) : xpEarned),
    };
    void persistProgressAndSync(nextStudent, nextProgress);

    if (!wasUnlocked) {
      triggerUnlockCelebration(
        "Nouvelle étape débloquée ! L'étape 2 (Le paragraphe) est ouverte.",
        'تم فتح المرحلة الجديدة! يمكنك الآن كتابة الفقرة (المرحلة 2)!'
      );
    }
    setTimeout(() => setActiveStage(2), 1100);
  };

  const handleStage2Complete = (stars: number, xpEarned: number, issues: string[]) => {
    if (!student || !activeSeqId) return;
    const current = progressMap[activeSeqId];
    const wasUnlocked = current.stage2_completed;
    const nextProgress: SequenceProgress = {
      ...current,
      stage2_completed: true,
      stage2_stars: Math.max(current.stage2_stars, stars),
      common_issues: Array.from(new Set([...current.common_issues, ...issues])),
    };
    const nextStudent: StudentProfile = {
      ...student,
      xp: student.xp + (wasUnlocked ? Math.round(xpEarned / 2) : xpEarned),
    };
    void persistProgressAndSync(nextStudent, nextProgress);

    if (!wasUnlocked) {
      triggerUnlockCelebration(
        "Nouvelle étape débloquée ! L'étape 3 (Le texte complet) est ouverte.",
        'تم فتح المرحلة الجديدة! يمكنك الآن كتابة النص الكامل (المرحلة 3)!'
      );
    }
    setTimeout(() => setActiveStage(3), 1100);
  };

  const handleStage3Submit = async (payload: {
    topic: WritingTopic;
    sections: Stage3Sections;
    result: CheckerResult;
    stars: number;
    xpEarned: number;
  }) => {
    if (!student || !activeSeqId) return;
    const current = progressMap[activeSeqId];
    const passed = payload.result.passed;
    const wasSeqCompleted = current.stage3_completed;
    const nextBadges =
      passed && !student.badges.includes(activeSeqId)
        ? [...student.badges, activeSeqId]
        : student.badges;

    const nextProgress: SequenceProgress = {
      ...current,
      stage3_completed: wasSeqCompleted || passed,
      stage3_stars: Math.max(current.stage3_stars, payload.stars),
      best_score: Math.max(current.best_score || 0, payload.result.score.total),
      common_issues: Array.from(
        new Set([...current.common_issues, ...payload.result.detectedIssues])
      ),
    };

    const nextStudent: StudentProfile = {
      ...student,
      xp: student.xp + payload.xpEarned,
      badges: nextBadges,
    };

    const bodyText = [payload.sections.arg1, payload.sections.arg2, payload.sections.arg3]
      .filter(Boolean)
      .join('\n\n');
    const fullText = [payload.sections.intro, bodyText, payload.sections.conclusion]
      .filter(Boolean)
      .join('\n\n');

    const newSub: TextSubmission = {
      id: `sub-${Date.now()}`,
      student_id: student.id,
      student_name: student.full_name,
      class_name: student.class_name,
      sequence_id: activeSeqId,
      topic_title: payload.topic.titleFr,
      intro_text: payload.sections.intro.trim(),
      body_text: bodyText,
      conclusion_text: payload.sections.conclusion.trim(),
      full_text: fullText,
      local_score: payload.result.score.total,
      checklist_json: payload.result,
      detected_issues: payload.result.detectedIssues,
      created_at: new Date().toISOString(),
      synced: false,
    };

    void persistProgressAndSync(nextStudent, nextProgress);

    if (passed && !wasSeqCompleted) {
      const idx = SEQUENCE_ORDER.indexOf(activeSeqId);
      const nextSeqId = idx >= 0 && idx < SEQUENCE_ORDER.length - 1 ? SEQUENCE_ORDER[idx + 1] : null;
      if (nextSeqId) {
        triggerUnlockCelebration(
          `Séquence ${nextSeqId} débloquée ! Bravo pour ton badge ${activeSeqId} !`,
          `مبروك! حصلت على شارة ${activeSeqId} وتم فتح المقطع ${nextSeqId}!`
        );
      } else {
        triggerUnlockCelebration(
          'Félicitations ! Tu as complété les 7 séquences de 4AM !',
          'مبروك! لقد أكملت جميع المقاطع السبعة بنجاح!'
        );
      }
    }

    const subRes = await submitArgumentativeText({
      student: nextStudent,
      submission: newSub,
    });
    const finalSub: TextSubmission = { ...newSub, synced: subRes.synced };
    const updatedSubs = [finalSub, ...submissions];
    setSubmissions(updatedSubs);
    saveLocalSubmissions(updatedSubs);
    setPendingQueue(readSyncQueue().length);

    setExportModal({ mode: 'production', submission: finalSub });
  };

  const activeSequence = useMemo(
    () => (activeSeqId ? getSequence(activeSeqId) : null),
    [activeSeqId]
  );
  const activeSeqProgress = activeSeqId ? progressMap[activeSeqId] : null;

  return (
    <MotionConfig reducedMotion="user">
      {!student ? (
        <>
          <AuthWelcome
            showArabic={showArabic}
            onToggleArabic={handleToggleArabic}
            onLogin={handleLogin}
            onOpenTeacher={() => setShowTeacher(true)}
          />
          {showTeacher && (
            <TeacherDashboard
              teacherPreview={teacherPreview}
              onToggleTeacherPreview={(v) => setTeacherPreview(v)}
              onClose={() => setShowTeacher(false)}
            />
          )}
        </>
      ) : (
        <div className="min-h-dvh pb-16">
          {/* Compact Sticky Header (<= 56px) */}
          <header className="no-print sticky top-0 z-30 border-b border-[#1F2A38]/8 bg-white/92 backdrop-blur-md">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
              <button
                type="button"
                onClick={() => {
                  sound.playTap();
                  setActiveSeqId(null);
                  updateCoach(
                    'wave',
                    'Choisis ta mission active sur la carte d’aventure !',
                    'اختر مهمتك المتاحة على خريطة المغامرة!'
                  );
                }}
                className="flex min-w-0 items-center gap-2 text-left"
              >
                <BrandAsset
                  file="bf-logo.png"
                  alt="BF Education"
                  className="h-8 w-auto shrink-0 object-contain"
                  fallbackType="logo"
                />
                <span className="truncate font-display text-sm font-extrabold text-[#1F2A38] sm:text-base">
                  BF 4AM
                </span>
              </button>

              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <span className="hidden items-center gap-1 rounded-xl bg-[#F5B82E]/18 px-2.5 py-1 font-display text-xs font-extrabold text-[#1F2A38] tabular-nums sm:inline-flex">
                  <Star className="h-3.5 w-3.5 fill-[#F5B82E] text-[#F5B82E]" />
                  {student.xp} XP
                </span>

                <PWAInstallButton compact />

                <button
                  type="button"
                  onClick={handleToggleArabic}
                  className="inline-flex min-h-[36px] items-center rounded-xl border border-[#1F2A38]/12 bg-[#F6F2E9] px-2.5 py-1 text-[11px] font-bold text-[#1F2A38] whitespace-nowrap hover:bg-[#BFE6E8]/40"
                >
                  {showArabic ? 'عربي / FR' : 'FR فقط'}
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[#1F2A38]/70 hover:bg-[#F6F2E9]"
                  aria-label={muted ? 'Activer le son' : 'Couper le son'}
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setShowTeacher(true)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[#1F2A38]/70 hover:bg-[#F6F2E9]"
                  aria-label="Espace enseignant"
                >
                  <Shield className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[#1F2A38]/70 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Changer d'élève"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </header>

          {/* Teacher Read-Only Preview Notice Banner */}
          {teacherPreview && (
            <div className="no-print border-b border-amber-400/50 bg-amber-100/90">
              <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-1.5 text-xs font-bold text-[#1F2A38]">
                <span className="flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5 text-amber-700" />
                  <span>
                    Mode aperçu professeur (lecture libre temporaire — les élèves restent strictement verrouillés)
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setTeacherPreview(false)}
                  className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#1F2A38] shadow-2xs"
                >
                  Quitter l’aperçu
                </button>
              </div>
            </div>
          )}

          {/* Offline / Pending Sync Banner */}
          {(!isOnline || pendingQueue > 0) && (
            <div className="no-print border-b border-[#F5B82E]/35 bg-[#F5B82E]/18">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs font-semibold text-[#1F2A38]">
                <div className="flex items-center gap-2">
                  <WifiOff className="h-3.5 w-3.5 text-[#D97706]" />
                  <span>
                    {!isOnline
                      ? 'Mode hors ligne — Tout est sauvegardé sur ton appareil.'
                      : `${pendingQueue} élément(s) en attente de sync`}
                  </span>
                  {showArabic && (
                    <span dir="rtl" className="font-arabic text-[11px] text-[#1F2A38]/75">
                      في انتظار الاتصال
                    </span>
                  )}
                </div>
                {isOnline && isSupabaseConfigured && pendingQueue > 0 && (
                  <button
                    type="button"
                    disabled={syncing}
                    onClick={() => void handleManualSync()}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#1F2A38] shadow-xs"
                  >
                    <RefreshCw className={`h-3 w-3 ${syncing ? 'animate-spin' : ''}`} />
                    <span>Synchroniser</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Main Workspace */}
          <main className="mx-auto max-w-6xl space-y-5 px-3 pt-4 sm:px-6 sm:pt-5">
            <AnimatePresence mode="wait">
              {!activeSequence ? (
                <motion.div
                  key="journey-view"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-6"
                >
                  {/* Gamified Illustrated Mission Board */}
                  <JourneyMap
                    student={student}
                    progressMap={progressMap}
                    showArabic={showArabic}
                    teacherPreview={teacherPreview}
                    onSelectSequence={handleSelectSequence}
                    onLockedAttempt={showLockToast}
                    onOpenCertificate={(project) =>
                      setExportModal({ mode: 'certificate', project })
                    }
                  />

                  {/* Recent Submissions */}
                  {submissions.length > 0 && (
                    <section className="rounded-3xl border border-[#1F2A38]/8 bg-white p-5 shadow-sm">
                      <h3 className="font-display text-lg font-bold text-[#1F2A38]">
                        Mes productions enregistrées ({submissions.length})
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {submissions.slice(0, 6).map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => setExportModal({ mode: 'production', submission: sub })}
                            className="flex flex-col justify-between rounded-2xl border border-[#1F2A38]/8 bg-[#F6F2E9]/55 p-3.5 text-left transition-all hover:border-[#2E9CA6]/40 hover:bg-white"
                          >
                            <div>
                              <div className="flex items-center justify-between text-xs font-bold">
                                <span className="text-[#2E9CA6]">{sub.sequence_id}</span>
                                <span className="text-[#1F2A38] tabular-nums">
                                  {sub.local_score}/20
                                </span>
                              </div>
                              <p
                                dir="ltr"
                                className="mt-1 line-clamp-1 font-display text-sm font-bold text-[#1F2A38]"
                              >
                                {sub.topic_title}
                              </p>
                            </div>
                            <p className="mt-2 text-[11px] font-semibold text-[#1F2A38]/55">
                              Ouvrir la carte PNG / PDF →
                            </p>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Footer */}
                  <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1F2A38]/8 pt-4 text-xs text-[#1F2A38]/55">
                    <span>BF Education · CEM Toumi Saci (Oued Souf) · 2026/2027</span>
                    <button
                      type="button"
                      onClick={() => setShowTeacher(true)}
                      className="font-bold text-[#1F2A38]/70 hover:text-[#2E9CA6]"
                    >
                      L’enseignant : Fadhel Bachar
                    </button>
                  </footer>
                </motion.div>
              ) : (
                <motion.div
                  key={`seq-${activeSequence.id}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  {/* Teacher Coach Companion (Compact inside Sequence Workspace) */}
                  <TeacherCoach
                    pose={coach.pose}
                    messageFr={coach.fr}
                    messageAr={coach.ar}
                    showArabic={showArabic}
                    accentColor={activeSequence.color}
                    compact
                  />

                  {/* Compact Sequence Header Card with Thematic JPEG Banner */}
                  <div className="overflow-hidden rounded-3xl border border-[#1F2A38]/8 bg-white shadow-sm">
                    <div className="relative h-36 w-full overflow-hidden sm:h-44">
                      <BrandAsset
                        file={activeSequence.imageFile}
                        alt={activeSequence.titleFr}
                        fallbackType="banner"
                        accentColor={activeSequence.color}
                        className="h-full w-full object-cover"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(20,34,48,0.45) 0%, rgba(20,34,48,0.88) 100%)',
                        }}
                      />

                      <div className="absolute left-4 right-4 top-3 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            sound.playTap();
                            setActiveSeqId(null);
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-extrabold text-[#1F2A38] shadow-sm hover:bg-white"
                        >
                          <ChevronLeft className="h-4 w-4 text-[#2E9CA6]" />
                          <span>Carte des missions</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setShowToolbox((v) => !v)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-bold text-[#1F2A38] shadow-sm hover:bg-white"
                        >
                          <BookOpen className="h-4 w-4 text-[#2E9CA6]" />
                          <span>Boîte à outils</span>
                          {showToolbox ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      <div className="absolute bottom-3.5 left-4 right-4 text-white">
                        <p className="text-[11px] font-bold text-[#F5B82E]">
                          Séquence {activeSequence.number} · {activeSequence.resourceLabelFr}
                        </p>
                        <h2
                          dir="ltr"
                          className="font-display text-xl font-extrabold leading-tight sm:text-2xl"
                        >
                          {activeSequence.titleFr}
                        </h2>
                        {showArabic && (
                          <p dir="rtl" className="text-left font-arabic text-xs text-[#BFE6E8]">
                            {activeSequence.titleAr} — {activeSequence.objectiveAr}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Collapsible Toolbox */}
                    <AnimatePresence>
                      {showToolbox && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
                            {activeSequence.toolbox.map((tb, idx) => (
                              <div key={idx} className="rounded-2xl bg-[#F6F2E9]/70 p-3.5">
                                <h3 dir="ltr" className="font-display text-sm font-bold text-[#1F2A38]">
                                  {tb.titleFr}
                                </h3>
                                {showArabic && (
                                  <p dir="rtl" className="font-arabic text-xs font-semibold text-[#2E9CA6]">
                                    {tb.titleAr}
                                  </p>
                                )}
                                <p dir="ltr" className="mt-1 text-xs text-[#1F2A38]/80">
                                  {tb.ruleFr}
                                </p>
                                {showArabic && (
                                  <p dir="rtl" className="mt-0.5 font-arabic text-xs text-[#1F2A38]/70">
                                    {tb.ruleAr}
                                  </p>
                                )}
                                <ul dir="ltr" className="mt-2 space-y-1">
                                  {tb.examples.map((ex, i) => (
                                    <li
                                      key={i}
                                      className="rounded-lg bg-white/85 px-2.5 py-1 text-xs font-medium text-[#1F2A38]"
                                    >
                                      • {ex}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Strictly Locked 3-Stage Stepper (tappable when locked to show shake + bilingual toast) */}
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {(
                      [
                        {
                          stage: 1 as StageNumber,
                          fr: '1. La phrase',
                          ar: 'الجملة',
                          stars: activeSeqProgress?.stage1_stars || 0,
                        },
                        {
                          stage: 2 as StageNumber,
                          fr: '2. Le paragraphe',
                          ar: 'الفقرة',
                          stars: activeSeqProgress?.stage2_stars || 0,
                        },
                        {
                          stage: 3 as StageNumber,
                          fr: '3. Texte complet',
                          ar: 'النص الكامل',
                          stars: activeSeqProgress?.stage3_stars || 0,
                        },
                      ] as const
                    ).map((tab) => {
                      const unlocked = isStageUnlocked(
                        activeSequence.id,
                        tab.stage,
                        progressMap,
                        teacherPreview
                      );
                      const active = activeStage === tab.stage;
                      const isShaking = shakingStage === tab.stage;

                      return (
                        <motion.button
                          key={tab.stage}
                          type="button"
                          animate={isShaking ? { x: [-6, 6, -5, 5, -2, 0] } : { x: 0 }}
                          transition={{ duration: 0.4 }}
                          aria-disabled={!unlocked}
                          onClick={() => handleSelectStage(tab.stage)}
                          className={`flex min-h-[60px] flex-col items-center justify-center rounded-2xl border-2 px-2 py-2 text-center transition-all ${
                            active
                              ? 'border-[#2E9CA6] bg-[#2E9CA6] text-white shadow-sm'
                              : unlocked
                              ? 'border-[#1F2A38]/10 bg-white text-[#1F2A38] hover:border-[#2E9CA6]/50'
                              : 'cursor-not-allowed border-[#1F2A38]/10 bg-[#1F2A38]/6 text-[#1F2A38]/45'
                          }`}
                        >
                          <div className="flex items-center gap-1 text-xs font-extrabold sm:text-sm">
                            {!unlocked && <Lock className="h-3.5 w-3.5 shrink-0" />}
                            <span>{tab.fr}</span>
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                            {showArabic && (
                              <span
                                dir="rtl"
                                className={`font-arabic ${active ? 'text-white/90' : ''}`}
                              >
                                {tab.ar}
                              </span>
                            )}
                            {tab.stars > 0 && (
                              <span className="font-bold text-[#F5B82E] tabular-nums">
                                {'★'.repeat(tab.stars)}
                              </span>
                            )}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* Active Stage Content (strictly guarded) */}
                  {activeStage === 1 && (
                    <Stage1Phrase
                      key={`s1-${activeSequence.id}`}
                      sequence={activeSequence}
                      showArabic={showArabic}
                      onCoach={updateCoach}
                      onComplete={handleStage1Complete}
                    />
                  )}
                  {activeStage === 2 &&
                    isStageUnlocked(activeSequence.id, 2, progressMap, teacherPreview) && (
                      <Stage2Paragraph
                        key={`s2-${activeSequence.id}`}
                        sequence={activeSequence}
                        showArabic={showArabic}
                        onCoach={updateCoach}
                        onComplete={handleStage2Complete}
                      />
                    )}
                  {activeStage === 3 &&
                    isStageUnlocked(activeSequence.id, 3, progressMap, teacherPreview) && (
                      <Stage3FullText
                        key={`s3-${activeSequence.id}`}
                        sequence={activeSequence}
                        showArabic={showArabic}
                        onCoach={updateCoach}
                        onSubmitProduction={handleStage3Submit}
                      />
                    )}
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* Celebratory Unlock Banner */}
          <AnimatePresence>
            {unlockBanner && (
              <motion.div
                initial={{ opacity: 0, y: -32, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -24, scale: 0.95 }}
                className="no-print fixed left-1/2 top-16 z-50 w-[92%] max-w-md -translate-x-1/2 overflow-hidden rounded-2xl border-2 border-[#F5B82E] bg-[#1F2A38] p-4 text-white shadow-2xl"
              >
                <div className="flex items-start gap-3">
                  <motion.div
                    initial={{ rotate: -20, scale: 0.8 }}
                    animate={{ rotate: 0, scale: 1.05 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 14 }}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5B82E] text-[#1F2A38]"
                  >
                    <LockOpen className="h-6 w-6" />
                  </motion.div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 font-display text-sm font-extrabold text-[#F5B82E]">
                      <Sparkles className="h-4 w-4" />
                      <span>Nouvelle étape débloquée !</span>
                    </p>
                    <p dir="ltr" className="mt-0.5 text-xs text-white/90">
                      {unlockBanner.fr}
                    </p>
                    {showArabic && (
                      <p dir="rtl" className="mt-0.5 text-left font-arabic text-xs text-[#BFE6E8]">
                        {unlockBanner.ar}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setUnlockBanner(null)}
                    className="text-white/60 hover:text-white"
                    aria-label="Fermer la notification"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Locked Attempt Bilingual Toast + Quick Jump CTA */}
          <AnimatePresence>
            {lockToast && (
              <motion.div
                initial={{ opacity: 0, y: 40, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 30, scale: 0.96 }}
                className="no-print fixed bottom-4 left-1/2 z-50 w-[94%] max-w-lg -translate-x-1/2 rounded-2xl border-2 border-[#E07A35] bg-white p-4 shadow-2xl"
                role="alert"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E07A35]/15 text-[#E07A35]">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p dir="ltr" className="font-display text-xs font-extrabold text-[#1F2A38] sm:text-sm">
                      {lockToast.fr}
                    </p>
                    {showArabic && (
                      <p dir="rtl" className="mt-0.5 text-left font-arabic text-xs font-semibold text-[#E07A35]">
                        {lockToast.ar}
                      </p>
                    )}
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setLockToast(null);
                          handleSelectSequence(lockToast.targetSeqId, lockToast.targetStage);
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#2E9CA6] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs hover:brightness-105"
                      >
                        <span>
                          Y aller ({lockToast.targetSeqId} · Étape {lockToast.targetStage})
                        </span>
                        {showArabic && <span className="font-arabic">· اذهب إليها</span>}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setLockToast(null)}
                        className="min-h-[36px] rounded-xl bg-[#F6F2E9] px-3 py-1.5 text-xs font-bold text-[#1F2A38]/70 hover:text-[#1F2A38]"
                      >
                        Fermer
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {exportModal && (
            <ExportCardModal
              mode={exportModal.mode}
              student={student}
              submission={exportModal.submission}
              project={exportModal.project}
              showArabic={showArabic}
              onClose={() => setExportModal(null)}
            />
          )}

          {showTeacher && (
            <TeacherDashboard
              teacherPreview={teacherPreview}
              onToggleTeacherPreview={(v) => setTeacherPreview(v)}
              onClose={() => setShowTeacher(false)}
            />
          )}
        </div>
      )}
    </MotionConfig>
  );
}
