import type { ProjectId, SequenceId, SequenceProgress } from '../types';

export const SEQUENCE_ORDER: SequenceId[] = [
  'S01',
  'S02',
  'S03',
  'S04',
  'S05',
  'S06',
  'S07',
];

export const PROJECT_SEQUENCES: Record<ProjectId, SequenceId[]> = {
  P01: ['S01', 'S02', 'S03'],
  P02: ['S04', 'S05'],
  P03: ['S06', 'S07'],
};

export type StageNumber = 1 | 2 | 3;

export interface PrerequisiteInfo {
  fr: string;
  ar: string;
  shortFr: string;
  shortAr: string;
  targetSeqId: SequenceId;
  targetStage: StageNumber;
}

export interface ActiveMission {
  sequenceId: SequenceId;
  stage: StageNumber;
  allCompleted: boolean;
}

export interface OverallProgressStats {
  totalStars: number;
  maxStars: number; // 7 * 3 * 3 = 63
  totalBadges: number;
  maxBadges: number; // 7
  completedStages: number;
  maxStages: number; // 21
  completedSequences: number;
  overallPercent: number;
  projectCompletion: Record<ProjectId, { completed: number; total: number; isComplete: boolean }>;
}

/**
 * Returns the previous sequence ID in the strict linear progression (S01 -> null, S02 -> S01, ...).
 */
export function getPreviousSequenceId(seqId: SequenceId): SequenceId | null {
  const idx = SEQUENCE_ORDER.indexOf(seqId);
  if (idx <= 0) return null;
  return SEQUENCE_ORDER[idx - 1];
}

/**
 * Strictly determines whether a sequence is unlocked for a student.
 * - S01 is ALWAYS unlocked by default.
 * - S02..S07 are STRICTLY LOCKED until the previous sequence's stage3_completed === true.
 * - teacherPreview bypasses locks ONLY inside an authenticated read-only Teacher preview session.
 */
export function isSequenceUnlocked(
  seqId: SequenceId,
  progressMap: Record<SequenceId, SequenceProgress>,
  teacherPreview = false
): boolean {
  if (teacherPreview) return true;
  if (seqId === 'S01') return true;
  const prevId = getPreviousSequenceId(seqId);
  if (!prevId) return true;
  return progressMap[prevId]?.stage3_completed === true;
}

/**
 * Strictly determines whether a stage (1, 2, or 3) inside a sequence is unlocked.
 * - Stage 1: unlocked iff the sequence itself is unlocked.
 * - Stage 2: STRICTLY LOCKED until progress[seqId].stage1_completed === true (>= 70% / >= 1 star).
 * - Stage 3: STRICTLY LOCKED until progress[seqId].stage2_completed === true (passed Stage 2 checker).
 */
export function isStageUnlocked(
  seqId: SequenceId,
  stage: StageNumber,
  progressMap: Record<SequenceId, SequenceProgress>,
  teacherPreview = false
): boolean {
  if (teacherPreview) return true;
  if (!isSequenceUnlocked(seqId, progressMap, false)) return false;
  if (stage === 1) return true;
  const seqProg = progressMap[seqId];
  if (stage === 2) return seqProg?.stage1_completed === true;
  return seqProg?.stage1_completed === true && seqProg?.stage2_completed === true;
}

/**
 * Resolves the exact prerequisite message and jump target when a student clicks a locked mission or stage.
 */
export function getPrerequisiteInfo(
  seqId: SequenceId,
  stage: StageNumber,
  progressMap: Record<SequenceId, SequenceProgress>
): PrerequisiteInfo {
  // First check sequence-level lock
  if (!isSequenceUnlocked(seqId, progressMap, false)) {
    // Walk back to the first incomplete unlocked sequence so the quick-jump CTA is always reachable!
    for (const candidate of SEQUENCE_ORDER) {
      const prog = progressMap[candidate];
      if (!prog?.stage3_completed) {
        const nextStage: StageNumber = !prog?.stage1_completed
          ? 1
          : !prog?.stage2_completed
          ? 2
          : 3;
        const prevDirect = getPreviousSequenceId(seqId) ?? candidate;
        return {
          fr: `Termine d'abord la séquence ${prevDirect} (étape 3) pour débloquer ${seqId} !`,
          ar: `أكمل المقطع ${prevDirect} (المرحلة 3) أولاً لفتح ${seqId}!`,
          shortFr: `Termine ${prevDirect} d'abord`,
          shortAr: `أكمل ${prevDirect} أولاً`,
          targetSeqId: candidate,
          targetStage: nextStage,
        };
      }
      if (candidate === seqId) break;
    }
  }

  // Stage-level locks inside an unlocked sequence
  if (stage === 2 && progressMap[seqId]?.stage1_completed !== true) {
    return {
      fr: "Termine l'étape 1 (score ≥ 70 %) pour débloquer l'étape 2 !",
      ar: 'أكمل المرحلة 1 (70%+) لفتح المرحلة 2!',
      shortFr: 'Valide étape 1 (70%+)',
      shortAr: 'أكمل المرحلة 1',
      targetSeqId: seqId,
      targetStage: 1,
    };
  }

  if (stage === 3) {
    if (progressMap[seqId]?.stage1_completed !== true) {
      return {
        fr: "Commence par l'étape 1 (70 %+) puis l'étape 2 pour débloquer le texte complet !",
        ar: 'ابدأ بالمرحلة 1 (70%+) ثم المرحلة 2 لفتح النص الكامل!',
        shortFr: 'Valide étapes 1 & 2',
        shortAr: 'أكمل المرحلتين 1 و2',
        targetSeqId: seqId,
        targetStage: 1,
      };
    }
    return {
      fr: "Termine l'étape 2 (paragraphe validé) pour débloquer l'étape 3 !",
      ar: 'أكمل المرحلة 2 (قبول الفقرة) لفتح المرحلة 3!',
      shortFr: 'Valide étape 2',
      shortAr: 'أكمل المرحلة 2',
      targetSeqId: seqId,
      targetStage: 2,
    };
  }

  return {
    fr: 'Cette mission est prête !',
    ar: 'هذه المهمة متاحة الآن!',
    shortFr: 'Disponible',
    shortAr: 'متاحة',
    targetSeqId: seqId,
    targetStage: stage,
  };
}

/**
 * Returns the student's current active mission (first unlocked incomplete sequence + next incomplete stage).
 */
export function getCurrentActiveMission(
  progressMap: Record<SequenceId, SequenceProgress>
): ActiveMission {
  for (const seqId of SEQUENCE_ORDER) {
    const p = progressMap[seqId];
    if (!p?.stage1_completed) {
      return { sequenceId: seqId, stage: 1, allCompleted: false };
    }
    if (!p?.stage2_completed) {
      return { sequenceId: seqId, stage: 2, allCompleted: false };
    }
    if (!p?.stage3_completed) {
      return { sequenceId: seqId, stage: 3, allCompleted: false };
    }
  }
  return { sequenceId: 'S07', stage: 3, allCompleted: true };
}

/**
 * Computes global XP-independent progress metrics (Stars / 63, Badges / 7, Stages / 21, Project completion).
 */
export function getOverallProgressStats(
  progressMap: Record<SequenceId, SequenceProgress>
): OverallProgressStats {
  let totalStars = 0;
  let totalBadges = 0;
  let completedStages = 0;
  let completedSequences = 0;

  for (const seqId of SEQUENCE_ORDER) {
    const p = progressMap[seqId];
    if (!p) continue;
    totalStars += (p.stage1_stars || 0) + (p.stage2_stars || 0) + (p.stage3_stars || 0);
    if (p.stage1_completed) completedStages += 1;
    if (p.stage2_completed) completedStages += 1;
    if (p.stage3_completed) {
      completedStages += 1;
      completedSequences += 1;
      totalBadges += 1;
    }
  }

  const maxStages = SEQUENCE_ORDER.length * 3;
  const maxStars = SEQUENCE_ORDER.length * 9;
  const maxBadges = SEQUENCE_ORDER.length;
  const overallPercent = Math.round((completedStages / maxStages) * 100);

  const projectCompletion = (Object.keys(PROJECT_SEQUENCES) as ProjectId[]).reduce(
    (acc, projId) => {
      const seqs = PROJECT_SEQUENCES[projId];
      const completed = seqs.filter((id) => progressMap[id]?.stage3_completed === true).length;
      acc[projId] = {
        completed,
        total: seqs.length,
        isComplete: completed === seqs.length,
      };
      return acc;
    },
    {} as OverallProgressStats['projectCompletion']
  );

  return {
    totalStars,
    maxStars,
    totalBadges,
    maxBadges,
    completedStages,
    maxStages,
    completedSequences,
    overallPercent,
    projectCompletion,
  };
}

/**
 * Normalizes any persisted progress record map so missing sequences are strictly locked by default.
 */
export function sanitizeProgressMap(
  incoming: Partial<Record<SequenceId, Partial<SequenceProgress>>> | undefined | null
): Record<SequenceId, SequenceProgress> {
  const result = {} as Record<SequenceId, SequenceProgress>;
  for (const seqId of SEQUENCE_ORDER) {
    const raw = incoming?.[seqId];
    result[seqId] = {
      sequence_id: seqId,
      stage1_completed: raw?.stage1_completed === true,
      stage2_completed: raw?.stage2_completed === true && raw?.stage1_completed === true,
      stage3_completed:
        raw?.stage3_completed === true &&
        raw?.stage2_completed === true &&
        raw?.stage1_completed === true,
      stage1_stars: typeof raw?.stage1_stars === 'number' ? raw.stage1_stars : 0,
      stage2_stars: typeof raw?.stage2_stars === 'number' ? raw.stage2_stars : 0,
      stage3_stars: typeof raw?.stage3_stars === 'number' ? raw.stage3_stars : 0,
      best_score: typeof raw?.best_score === 'number' ? raw.best_score : 0,
      common_issues: Array.isArray(raw?.common_issues) ? raw.common_issues : [],
    };
  }
  return result;
}
