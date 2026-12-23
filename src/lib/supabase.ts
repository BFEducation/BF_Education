import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type {
  ClassName,
  QueueItem,
  SequenceId,
  SequenceProgress,
  StudentProfile,
  TextSubmission,
} from '../types';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

const QUEUE_KEY = 'bf4am_sync_queue';
const LOCAL_SUBMISSIONS_KEY = 'bf4am_local_submissions';

export function readSyncQueue(): QueueItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as QueueItem[]) : [];
  } catch {
    return [];
  }
}

function writeSyncQueue(items: QueueItem[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
  } catch {
    // ignore quota errors
  }
}

export function enqueueSyncItem(type: QueueItem['type'], payload: Record<string, unknown>) {
  const queue = readSyncQueue();
  queue.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    payload,
    createdAt: new Date().toISOString(),
  });
  writeSyncQueue(queue);
}

export function readLocalSubmissions(): TextSubmission[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_SUBMISSIONS_KEY);
    return raw ? (JSON.parse(raw) as TextSubmission[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalSubmissions(list: TextSubmission[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_SUBMISSIONS_KEY, JSON.stringify(list));
  } catch {
    // ignore quota errors
  }
}

function buildLocalStudentId(name: string, cls: ClassName): string {
  const slug = name
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-');
  return `local-${cls}-${slug || 'eleve'}`;
}

export interface AuthResult {
  student: StudentProfile;
  progress: SequenceProgress[];
  submissions: TextSubmission[];
  mode: 'cloud' | 'local';
  message?: string;
}

export async function registerOrLoginStudent(params: {
  fullName: string;
  className: ClassName;
  pin: string;
}): Promise<AuthResult> {
  const { fullName, className, pin } = params;

  if (supabase && typeof navigator !== 'undefined' && navigator.onLine) {
    try {
      const { data, error } = await supabase.rpc('register_or_login_student', {
        p_full_name: fullName.trim(),
        p_class_name: className,
        p_pin: pin,
      });
      if (error) {
        return {
          student: {
            id: buildLocalStudentId(fullName, className),
            full_name: fullName.trim(),
            class_name: className,
            pin,
            xp: 0,
            badges: [],
          },
          progress: [],
          submissions: readLocalSubmissions(),
          mode: 'local',
          message: error.message,
        };
      }
      if (data) {
        const res = data as {
          student: StudentProfile;
          progress?: SequenceProgress[];
          submissions?: TextSubmission[];
        };
        return {
          student: { ...res.student, pin },
          progress: res.progress || [],
          submissions: (res.submissions || []).map((s) => ({ ...s, synced: true })),
          mode: 'cloud',
        };
      }
    } catch {
      // gracefully fall through to local mode
    }
  }

  return {
    student: {
      id: buildLocalStudentId(fullName, className),
      full_name: fullName.trim(),
      class_name: className,
      pin,
      xp: 0,
      badges: [],
    },
    progress: [],
    submissions: readLocalSubmissions(),
    mode: 'local',
  };
}

export async function syncStudentProgress(params: {
  studentId: string;
  pin: string;
  xp: number;
  badges: SequenceId[];
  progress: SequenceProgress;
}): Promise<{ synced: boolean; queued: boolean }> {
  const payload = {
    p_student_id: params.studentId,
    p_pin: params.pin,
    p_xp: params.xp,
    p_badges: params.badges,
    p_sequence_id: params.progress.sequence_id,
    p_stage1_stars: params.progress.stage1_stars,
    p_stage2_stars: params.progress.stage2_stars,
    p_stage3_stars: params.progress.stage3_stars,
    p_stage1_completed: params.progress.stage1_completed,
    p_stage2_completed: params.progress.stage2_completed,
    p_stage3_completed: params.progress.stage3_completed,
    p_common_issues: params.progress.common_issues,
  };

  if (!supabase || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    enqueueSyncItem('progress', payload);
    return { synced: false, queued: true };
  }

  try {
    const { error } = await supabase.rpc('sync_student_progress', payload);
    if (error) {
      enqueueSyncItem('progress', payload);
      return { synced: false, queued: true };
    }
    return { synced: true, queued: false };
  } catch {
    enqueueSyncItem('progress', payload);
    return { synced: false, queued: true };
  }
}

export async function submitArgumentativeText(params: {
  student: StudentProfile;
  submission: TextSubmission;
}): Promise<{ synced: boolean; queued: boolean }> {
  const { student, submission } = params;
  const payload = {
    p_student_id: student.id,
    p_pin: student.pin,
    p_sequence_id: submission.sequence_id,
    p_topic_title: submission.topic_title,
    p_intro_text: submission.intro_text,
    p_body_text: submission.body_text,
    p_conclusion_text: submission.conclusion_text,
    p_full_text: submission.full_text,
    p_local_score: submission.local_score,
    p_checklist_json: submission.checklist_json,
    p_detected_issues: submission.detected_issues,
  };

  if (!supabase || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    enqueueSyncItem('submission', payload);
    return { synced: false, queued: true };
  }

  try {
    const { error } = await supabase.rpc('submit_argumentative_text', payload);
    if (error) {
      enqueueSyncItem('submission', payload);
      return { synced: false, queued: true };
    }
    return { synced: true, queued: false };
  } catch {
    enqueueSyncItem('submission', payload);
    return { synced: false, queued: true };
  }
}

export async function flushSyncQueue(): Promise<{
  flushed: number;
  remaining: number;
}> {
  const queue = readSyncQueue();
  if (!supabase || queue.length === 0 || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return { flushed: 0, remaining: queue.length };
  }

  const remaining: QueueItem[] = [];
  let flushed = 0;

  for (const item of queue) {
    try {
      const rpcName =
        item.type === 'progress' ? 'sync_student_progress' : 'submit_argumentative_text';
      const { error } = await supabase.rpc(rpcName, item.payload);
      if (error) {
        remaining.push(item);
      } else {
        flushed += 1;
      }
    } catch {
      remaining.push(item);
    }
  }

  writeSyncQueue(remaining);
  return { flushed, remaining: remaining.length };
}

export interface DashboardResponse {
  students: Array<{
    id: string;
    full_name: string;
    class_name: ClassName;
    xp: number;
    badges: SequenceId[];
  }>;
  progress: Array<SequenceProgress & { student_id: string }>;
  submissions: TextSubmission[];
  top_issues: Array<{ issue: string; count: number }>;
  mode: 'cloud' | 'local';
}

export async function teacherGetDashboard(params: {
  teacherPin: string;
  className: string;
  sequenceId: string;
}): Promise<{ data: DashboardResponse | null; error?: string }> {
  if (!supabase) {
    return {
      data: null,
      error: 'SUPABASE_NOT_CONFIGURED',
    };
  }

  try {
    const { data, error } = await supabase.rpc('teacher_get_dashboard', {
      p_teacher_pin: params.teacherPin,
      p_class_name: params.className === 'Toutes' ? null : params.className,
      p_sequence_id: params.sequenceId === 'Toutes' ? null : params.sequenceId,
    });
    if (error) {
      return { data: null, error: error.message };
    }
    const payload = data as Omit<DashboardResponse, 'mode'>;
    return { data: { ...payload, mode: 'cloud' } };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Erreur réseau',
    };
  }
}

export async function teacherAddFeedback(params: {
  teacherPin: string;
  submissionId: string;
  feedback: string;
  score: number;
}): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    const localSubs = readLocalSubmissions();
    const updated = localSubs.map((s) =>
      s.id === params.submissionId
        ? { ...s, teacher_feedback: params.feedback, teacher_score: params.score }
        : s
    );
    saveLocalSubmissions(updated);
    return { ok: true };
  }

  try {
    const { error } = await supabase.rpc('teacher_add_feedback', {
      p_teacher_pin: params.teacherPin,
      p_submission_id: params.submissionId,
      p_feedback: params.feedback,
      p_score: params.score,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Erreur réseau' };
  }
}
