import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Eye,
  Lock,
  MessageSquare,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ISSUE_LABELS } from '../engine/checker';
import {
  isSupabaseConfigured,
  readLocalSubmissions,
  teacherAddFeedback,
  teacherGetDashboard,
} from '../lib/supabase';
import type { DashboardResponse } from '../lib/supabase';
import type { TextSubmission } from '../types';

interface TeacherDashboardProps {
  teacherPreview?: boolean;
  onToggleTeacherPreview?: (enabled: boolean) => void;
  onClose: () => void;
}

const CLASSES = ['Toutes', '4AM1', '4AM2', '4AM3', '4AM4'];
const SEQ_FILTERS = ['Toutes', 'S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07'];

function buildLocalDashboard(
  className: string,
  sequenceId: string
): DashboardResponse {
  const allSubs = readLocalSubmissions();
  const filtered = allSubs.filter((s) => {
    const okClass = className === 'Toutes' || s.class_name === className;
    const okSeq = sequenceId === 'Toutes' || s.sequence_id === sequenceId;
    return okClass && okSeq;
  });

  const issueCounts: Record<string, number> = {};
  filtered.forEach((s) => {
    (s.detected_issues || []).forEach((iss) => {
      issueCounts[iss] = (issueCounts[iss] || 0) + 1;
    });
  });

  const studentMap = new Map<string, { id: string; full_name: string; class_name: '4AM1' | '4AM2' | '4AM3' | '4AM4'; xp: number; badges: [] }>();
  filtered.forEach((s) => {
    if (!studentMap.has(s.student_id)) {
      studentMap.set(s.student_id, {
        id: s.student_id,
        full_name: s.student_name || 'Élève local',
        class_name: s.class_name || '4AM1',
        xp: 0,
        badges: [],
      });
    }
  });

  return {
    students: Array.from(studentMap.values()),
    progress: [],
    submissions: filtered,
    top_issues: Object.entries(issueCounts)
      .map(([issue, count]) => ({ issue, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    mode: 'local',
  };
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  teacherPreview = false,
  onToggleTeacherPreview,
  onClose,
}) => {
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [classFilter, setClassFilter] = useState('Toutes');
  const [seqFilter, setSeqFilter] = useState('Toutes');
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [draftFeedback, setDraftFeedback] = useState<Record<string, string>>({});
  const [draftScore, setDraftScore] = useState<Record<string, string>>({});
  const [saveNote, setSaveNote] = useState<string | null>(null);

  const loadData = async (teacherPin: string, cls: string, seq: string) => {
    setLoading(true);
    setError(null);
    if (!isSupabaseConfigured) {
      setDashboard(buildLocalDashboard(cls, seq));
      setUnlocked(true);
      setLoading(false);
      return;
    }

    const res = await teacherGetDashboard({
      teacherPin,
      className: cls,
      sequenceId: seq,
    });
    if (res.data) {
      setDashboard(res.data);
      setUnlocked(true);
    } else {
      setError(res.error || 'Code PIN enseignant refusé ou erreur réseau.');
    }
    setLoading(false);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSupabaseConfigured && !pin.trim()) {
      setError('Saisis le code PIN enseignant configuré dans Supabase.');
      return;
    }
    void loadData(pin.trim(), classFilter, seqFilter);
  };

  const handleFilterChange = (nextClass: string, nextSeq: string) => {
    setClassFilter(nextClass);
    setSeqFilter(nextSeq);
    if (unlocked) {
      void loadData(pin.trim(), nextClass, nextSeq);
    }
  };

  const handleSaveFeedback = async (sub: TextSubmission) => {
    const fb = (draftFeedback[sub.id] ?? sub.teacher_feedback ?? '').trim();
    const rawScore = Number(draftScore[sub.id] ?? sub.teacher_score ?? sub.local_score);
    const score = Number.isFinite(rawScore) ? Math.max(0, Math.min(20, rawScore)) : sub.local_score;

    const res = await teacherAddFeedback({
      teacherPin: pin.trim(),
      submissionId: sub.id,
      feedback: fb,
      score,
    });
    if (res.ok) {
      setSaveNote(`Correction enregistrée pour ${sub.student_name || 'l’élève'} (${score}/20).`);
      void loadData(pin.trim(), classFilter, seqFilter);
    } else {
      setError(res.error || 'Impossible d’enregistrer la correction.');
    }
  };

  const exportCsv = () => {
    if (!dashboard) return;
    const headers = [
      'Élève',
      'Classe',
      'Séquence',
      'Sujet',
      'Score auto (/20)',
      'Score prof (/20)',
      'Erreurs détectées',
      'Commentaire prof',
      'Date',
    ];
    const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = dashboard.submissions.map((s) => [
      escape(s.student_name || s.student_id),
      escape(s.class_name || ''),
      escape(s.sequence_id),
      escape(s.topic_title),
      escape(s.local_score),
      escape(s.teacher_score ?? ''),
      escape((s.detected_issues || []).join('; ')),
      escape(s.teacher_feedback ?? ''),
      escape(new Date(s.created_at).toLocaleDateString('fr-FR')),
    ]);
    // UTF-8 with BOM for Excel French & Arabic compatibility
    const csv = '\uFEFF' + [headers.map(escape).join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bf4am-rapport-${classFilter}-${seqFilter}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const stats = useMemo(() => {
    const subs = dashboard?.submissions || [];
    const avg =
      subs.length > 0
        ? Math.round((subs.reduce((acc, s) => acc + Number(s.local_score || 0), 0) / subs.length) * 10) /
          10
        : 0;
    const mastered = subs.filter((s) => Number(s.local_score || 0) >= 12).length;
    const rate = subs.length > 0 ? Math.round((mastered / subs.length) * 100) : 0;
    return {
      students: dashboard?.students.length || 0,
      submissions: subs.length,
      avg,
      rate,
    };
  }, [dashboard]);

  const maxIssueCount = Math.max(1, ...(dashboard?.top_issues || []).map((i) => i.count));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#1F2A38]/65 p-3 backdrop-blur-xs sm:p-6">
      <div className="my-auto w-full max-w-4xl rounded-3xl bg-[#F6F2E9] p-4 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#1F2A38]/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1F2A38] text-[#F5B82E]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#1F2A38]">
                Tableau de bord Enseignant
              </h2>
              <p className="text-xs text-[#1F2A38]/60">
                CEM Toumi Saci · L’enseignant : Fadhel Bachar
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#1F2A38]/70 shadow-xs hover:text-[#1F2A38]"
            aria-label="Fermer le tableau de bord"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="mx-auto max-w-sm rounded-2xl bg-white p-6 text-center shadow-sm">
            <Lock className="mx-auto h-9 w-9 text-[#2E9CA6]" />
            <h3 className="mt-3 font-display text-lg font-bold text-[#1F2A38]">
              Accès réservé à l’enseignant
            </h3>
            {isSupabaseConfigured ? (
              <>
                <p className="mt-1 text-xs text-[#1F2A38]/65">
                  Vérifié exclusivement côté serveur via la fonction RPC Supabase.
                </p>
                <label htmlFor="teacher-pin" className="sr-only">
                  Code PIN enseignant
                </label>
                <input
                  id="teacher-pin"
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Code PIN enseignant"
                  className="mt-4 w-full rounded-xl border border-[#1F2A38]/15 bg-[#F6F2E9]/60 px-4 py-2.5 text-center text-sm font-bold tracking-widest outline-none focus:border-[#2E9CA6]"
                />
              </>
            ) : (
              <p className="mt-2 rounded-xl bg-[#F5B82E]/15 p-3 text-xs leading-relaxed text-[#1F2A38]/85">
                <strong>Mode Hors Ligne local</strong> : Supabase n’est pas encore configuré (
                <code>VITE_SUPABASE_URL</code>). Tu peux consulter ici les productions enregistrées sur cet appareil.
              </p>
            )}

            {error && (
              <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-4 min-h-[44px] w-full rounded-xl bg-[#1F2A38] px-4 py-2.5 text-sm font-bold text-white hover:opacity-95 disabled:opacity-60"
            >
              {loading
                ? 'Vérification...'
                : isSupabaseConfigured
                ? 'Déverrouiller'
                : 'Ouvrir l’aperçu local'}
            </button>
          </form>
        ) : (
          <div className="space-y-5">
            {/* Filters & Export */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-3.5 shadow-sm">
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="text-xs font-bold text-[#1F2A38]/70">
                  Classe :
                  <select
                    value={classFilter}
                    onChange={(e) => handleFilterChange(e.target.value, seqFilter)}
                    className="ml-2 rounded-lg border border-[#1F2A38]/15 bg-[#F6F2E9]/60 px-2.5 py-1.5 text-xs font-bold text-[#1F2A38]"
                  >
                    {CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-xs font-bold text-[#1F2A38]/70">
                  Séquence :
                  <select
                    value={seqFilter}
                    onChange={(e) => handleFilterChange(classFilter, e.target.value)}
                    className="ml-2 rounded-lg border border-[#1F2A38]/15 bg-[#F6F2E9]/60 px-2.5 py-1.5 text-xs font-bold text-[#1F2A38]"
                  >
                    {SEQ_FILTERS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onToggleTeacherPreview && (
                  <button
                    type="button"
                    onClick={() => onToggleTeacherPreview(!teacherPreview)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      teacherPreview
                        ? 'border-[#F5B82E] bg-[#F5B82E]/25 text-[#1F2A38]'
                        : 'border-[#1F2A38]/12 bg-[#F6F2E9] text-[#1F2A38]/80 hover:bg-[#BFE6E8]/35'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>
                      {teacherPreview ? 'Aperçu prof : ON' : 'Mode aperçu professeur'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={exportCsv}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#2E9CA6] px-3.5 py-2 text-xs font-bold text-white hover:brightness-105"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Exporter CSV (Excel)</span>
                </button>
              </div>
            </div>

            {saveNote && (
              <p className="rounded-xl bg-[#2F9E66]/15 px-4 py-2 text-xs font-bold text-[#1F2A38]">
                {saveNote}
              </p>
            )}

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Élèves actifs', val: stats.students },
                { label: 'Productions', val: stats.submissions },
                { label: 'Moyenne auto', val: `${stats.avg}/20` },
                { label: 'Taux maîtrise', val: `${stats.rate}%` },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-2xl bg-white p-3.5 shadow-sm">
                  <p className="text-[11px] font-semibold text-[#1F2A38]/60">{kpi.label}</p>
                  <p className="mt-0.5 font-display text-2xl font-extrabold text-[#1F2A38] tabular-nums">
                    {kpi.val}
                  </p>
                </div>
              ))}
            </div>

            {/* Most Common Errors Bars */}
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <h3 className="font-display text-sm font-bold text-[#1F2A38]">
                Erreurs les plus fréquentes (remédiation en classe)
              </h3>
              {(dashboard?.top_issues || []).length === 0 ? (
                <p className="mt-2 text-xs text-[#1F2A38]/55">
                  Aucune erreur enregistrée pour ce filtre.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {dashboard?.top_issues.map((item) => {
                    const meta = ISSUE_LABELS[item.issue];
                    const widthPct = Math.round((item.count / maxIssueCount) * 100);
                    return (
                      <div key={item.issue}>
                        <div className="mb-1 flex justify-between text-xs font-semibold text-[#1F2A38]">
                          <span>{meta?.fr || item.issue}</span>
                          <span className="tabular-nums text-[#E07A35]">{item.count}</span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F6F2E9]">
                          <div
                            className="h-full rounded-full bg-[#E07A35]"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Submissions List */}
            <div className="space-y-3">
              <h3 className="font-display text-sm font-bold text-[#1F2A38]">
                Copies soumises ({dashboard?.submissions.length || 0})
              </h3>
              {(dashboard?.submissions || []).length === 0 ? (
                <div className="rounded-2xl bg-white p-6 text-center text-xs text-[#1F2A38]/60 shadow-sm">
                  Aucune production soumise pour le moment.
                </div>
              ) : (
                dashboard?.submissions.map((sub) => {
                  const isOpen = expandedId === sub.id;
                  return (
                    <div key={sub.id} className="overflow-hidden rounded-2xl bg-white shadow-sm">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : sub.id)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#F6F2E9]/45"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-bold text-[#1F2A38]">
                            {sub.student_name || 'Élève'} · {sub.class_name || '4AM'} · {sub.sequence_id}
                          </p>
                          <p className="truncate text-xs text-[#1F2A38]/60">{sub.topic_title}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className="font-display text-sm font-extrabold text-[#2E9CA6] tabular-nums">
                            {sub.teacher_score ?? sub.local_score}/20
                          </span>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 text-[#1F2A38]/50" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-[#1F2A38]/50" />
                          )}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="space-y-3 border-t border-[#1F2A38]/8 p-4">
                          <div
                            dir="ltr"
                            className="space-y-2 rounded-xl bg-[#F6F2E9]/55 p-3.5 text-sm leading-relaxed text-[#1F2A38]"
                          >
                            <p>{sub.intro_text}</p>
                            <p className="whitespace-pre-line">{sub.body_text}</p>
                            <p>{sub.conclusion_text}</p>
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                            <div className="sm:col-span-3">
                              <label className="text-[11px] font-bold text-[#1F2A38]/70">
                                Note prof (/20)
                                <input
                                  type="number"
                                  min={0}
                                  max={20}
                                  step={0.5}
                                  value={draftScore[sub.id] ?? sub.teacher_score ?? sub.local_score}
                                  onChange={(e) =>
                                    setDraftScore((p) => ({ ...p, [sub.id]: e.target.value }))
                                  }
                                  className="mt-1 w-full rounded-xl border border-[#1F2A38]/15 px-3 py-2 text-sm font-bold text-[#1F2A38]"
                                />
                              </label>
                            </div>
                            <div className="sm:col-span-9">
                              <label className="text-[11px] font-bold text-[#1F2A38]/70">
                                Commentaire de l’enseignant
                                <textarea
                                  rows={2}
                                  value={draftFeedback[sub.id] ?? sub.teacher_feedback ?? ''}
                                  onChange={(e) =>
                                    setDraftFeedback((p) => ({ ...p, [sub.id]: e.target.value }))
                                  }
                                  placeholder="Bravo pour tes arguments ! Pense à vérifier l’accord..."
                                  className="mt-1 w-full rounded-xl border border-[#1F2A38]/15 px-3 py-2 text-sm text-[#1F2A38]"
                                />
                              </label>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => void handleSaveFeedback(sub)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2F9E66] px-4 py-2 text-xs font-bold text-white hover:brightness-105"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            <span>Enregistrer la correction</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
