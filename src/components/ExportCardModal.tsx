import React, { useRef, useState } from 'react';
import { Award, Download, Printer, Share2, X } from 'lucide-react';
import html2canvas from 'html2canvas';
import { getProjectForSequence, getSequence } from '../data/curriculum';
import type { ProjectData, StudentProfile, TextSubmission } from '../types';
import { BrandAsset } from './BrandAsset';

interface ExportCardModalProps {
  mode: 'production' | 'certificate';
  student: StudentProfile;
  submission?: TextSubmission;
  project?: ProjectData;
  showArabic: boolean;
  onClose: () => void;
}

export const ExportCardModal: React.FC<ExportCardModalProps> = ({
  mode,
  student,
  submission,
  project,
  showArabic,
  onClose,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const resolvedProject =
    project || (submission ? getProjectForSequence(submission.sequence_id) : undefined);
  const seq = submission ? getSequence(submission.sequence_id) : undefined;
  const formattedDate = new Date(submission?.created_at || Date.now()).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const renderCanvasBlob = async (): Promise<Blob | null> => {
    if (!cardRef.current) return null;
    const canvas = await html2canvas(cardRef.current, {
      scale: 2,
      backgroundColor: '#FFFFFF',
      useCORS: true,
      logging: false,
    });
    return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
  };

  const handleDownloadPng = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const blob = await renderCanvasBlob();
      if (!blob) throw new Error('Impossible de générer l’image.');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download =
        mode === 'certificate'
          ? `certificat-${resolvedProject?.id || 'projet'}-${student.class_name}.png`
          : `production-${submission?.sequence_id || '4am'}-${student.class_name}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatusMsg('Image PNG téléchargée avec succès !');
    } catch {
      setStatusMsg('Erreur lors de la création de l’image. Utilise Imprimer / PDF.');
    } finally {
      setBusy(false);
    }
  };

  const handleShare = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const blob = await renderCanvasBlob();
      if (blob && typeof navigator !== 'undefined' && 'share' in navigator) {
        const file = new File([blob], 'bf-education-4am.png', { type: 'image/png' });
        const shareData: ShareData = {
          title: 'BF Education — Atelier Argumentatif 4AM',
          text:
            mode === 'certificate'
              ? `Certificat ${resolvedProject?.titleFr} — ${student.full_name} (${student.class_name})`
              : `Ma production ${submission?.sequence_id} (${submission?.local_score}/20) — ${student.full_name}`,
          files: [file],
        };
        if ('canShare' in navigator && navigator.canShare({ files: [file] })) {
          await navigator.share(shareData);
          setStatusMsg('Partagé avec succès !');
          return;
        }
      }
      await handleDownloadPng();
    } catch {
      setStatusMsg('Partage annulé ou indisponible. L’image PNG peut être téléchargée.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#1F2A38]/65 p-3 backdrop-blur-xs sm:p-6">
      <div className="my-auto w-full max-w-2xl rounded-3xl bg-[#F6F2E9] p-4 shadow-2xl sm:p-6">
        {/* Top bar */}
        <div className="no-print mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#1F2A38]">
              {mode === 'certificate' ? 'Certificat de Projet' : 'Carte de production écrite'}
            </h3>
            {showArabic && (
              <p dir="rtl" className="font-arabic text-xs text-[#1F2A38]/70">
                {mode === 'certificate'
                  ? 'شهادة إنجاز قابلة للتحميل بصيغة PNG'
                  : 'بطاقة النص الحجاجي جاهزة للحفظ والمشاركة'}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#1F2A38]/70 shadow-xs hover:text-[#1F2A38]"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Printable / Exportable Card */}
        {mode === 'certificate' && resolvedProject ? (
          <div
            ref={cardRef}
            className="certificate-shimmer print-only-card rounded-3xl border-[3px] border-[#F5B82E] bg-white p-6 text-center shadow-lg sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-[#1F2A38]/10 pb-4">
              <div className="flex items-center gap-2.5 text-left">
                <BrandAsset
                  file="bf-logo.png"
                  alt="BF Education"
                  className="h-10 w-auto object-contain"
                  fallbackType="logo"
                />
                <div>
                  <p className="font-display text-sm font-extrabold text-[#1F2A38]">
                    BF Education
                  </p>
                  <p className="text-[11px] font-semibold text-[#1F2A38]/60">
                    CEM Toumi Saci · 2026/2027
                  </p>
                </div>
              </div>
              <Award className="h-10 w-10 text-[#F5B82E]" />
            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-widest text-[#2E9CA6]">
              Certificat de Réussite · Projet {resolvedProject.number}
            </p>
            <h2
              className="mt-2 font-display text-2xl font-extrabold sm:text-3xl"
              style={{ color: resolvedProject.color }}
            >
              {resolvedProject.certificateTitleFr}
            </h2>
            {showArabic && (
              <p dir="rtl" className="mt-1 font-arabic text-sm font-bold text-[#1F2A38]/75">
                {resolvedProject.certificateTitleAr}
              </p>
            )}

            <p className="mt-5 text-xs font-medium text-[#1F2A38]/65">
              Décerné avec félicitations à l’élève :
            </p>
            <p dir="ltr" className="mt-1 font-display text-2xl font-extrabold text-[#1F2A38] sm:text-3xl">
              {student.full_name}
            </p>
            <p className="mt-1 text-sm font-bold text-[#2E9CA6]">
              Classe : {student.class_name} · {student.xp} XP
            </p>

            <p dir="ltr" className="mx-auto mt-4 max-w-md text-xs leading-relaxed text-[#1F2A38]/75">
              Pour avoir complété avec succès toutes les séquences du projet «{' '}
              <strong>{resolvedProject.titleFr}</strong> » dans l’Atelier Argumentatif 4AM.
            </p>

            <div className="mt-8 flex items-end justify-between border-t border-[#1F2A38]/10 pt-4 text-left text-xs">
              <div>
                <p className="font-semibold text-[#1F2A38]/55">Oued Souf, le</p>
                <p className="font-bold text-[#1F2A38]">{formattedDate}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-[#1F2A38]/55">Signature</p>
                <p className="font-display text-sm font-extrabold text-[#1F2A38]">
                  L’enseignant : Fadhel Bachar
                </p>
              </div>
            </div>
          </div>
        ) : submission && seq ? (
          <div
            ref={cardRef}
            className="print-only-card overflow-hidden rounded-3xl border border-[#1F2A38]/12 bg-white shadow-lg"
          >
            {/* Card Header */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-white"
              style={{ backgroundColor: seq.color }}
            >
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white p-1.5">
                  <BrandAsset
                    file="bf-logo.png"
                    alt="BF Education"
                    className="h-7 w-auto object-contain"
                    fallbackType="logo"
                  />
                </div>
                <div>
                  <p className="font-display text-base font-extrabold leading-tight">
                    BF Education · 4AM
                  </p>
                  <p className="text-[11px] font-medium text-white/90">
                    CEM Toumi Saci · Oued Souf
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-white/18 px-3.5 py-1.5 text-right tabular-nums">
                <p className="text-[10px] font-semibold uppercase text-white/85">
                  Score auto
                </p>
                <p className="font-display text-xl font-extrabold leading-none">
                  {submission.local_score}/20
                </p>
              </div>
            </div>

            {/* Meta info */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1F2A38]/8 bg-[#F6F2E9]/60 px-6 py-3 text-xs">
              <div>
                <span className="font-bold text-[#1F2A38]">{student.full_name}</span>
                <span aria-hidden="true" className="mx-1.5 text-[#1F2A38]/30">·</span>
                <span className="font-semibold text-[#2E9CA6]">{student.class_name}</span>
              </div>
              <div className="font-semibold text-[#1F2A38]/60">
                Séquence {seq.number} · {formattedDate}
              </div>
            </div>

            {/* Formatted Essay */}
            <div dir="ltr" className="space-y-4 px-6 py-5 text-[#1F2A38]">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: seq.color }}>
                  Production écrite — Texte argumentatif
                </p>
                <h3 className="mt-0.5 font-display text-lg font-extrabold text-[#1F2A38]">
                  {submission.topic_title}
                </h3>
              </div>

              <div className="space-y-3 rounded-2xl bg-[#F6F2E9]/45 p-4 text-sm leading-relaxed">
                <p>{submission.intro_text}</p>
                <p className="whitespace-pre-line">{submission.body_text}</p>
                <p>{submission.conclusion_text}</p>
              </div>

              {/* Sync status line */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1F2A38]/10 pt-4 text-xs">
                <span
                  className={`font-semibold ${
                    submission.synced ? 'text-[#2F9E66]' : 'text-[#D97706]'
                  }`}
                >
                  {submission.synced
                    ? 'Synchronisé avec le tableau de l’enseignant'
                    : 'Enregistré hors ligne (en attente de synchronisation)'}
                </span>
                <span className="font-display text-sm font-extrabold text-[#1F2A38]">
                  L’enseignant : Fadhel Bachar
                </span>
              </div>
            </div>
          </div>
        ) : null}

        {/* Action Buttons */}
        <div className="no-print mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleDownloadPng()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2E9CA6] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            <span>{busy ? 'Génération...' : 'Télécharger PNG'}</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleShare()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2F9E66] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
          >
            <Share2 className="h-4 w-4" />
            <span>Partager</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#1F2A38]/15 bg-white px-4 py-2.5 text-sm font-bold text-[#1F2A38] hover:bg-[#F6F2E9]"
          >
            <Printer className="h-4 w-4" />
            <span>Imprimer / PDF</span>
          </button>
        </div>

        {statusMsg && (
          <p className="no-print mt-2.5 text-center text-xs font-semibold text-[#2E9CA6]">
            {statusMsg}
          </p>
        )}
      </div>
    </div>
  );
};
