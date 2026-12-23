import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { TeacherPose } from '../types';
import { BrandAsset } from './BrandAsset';

interface TeacherCoachProps {
  pose: TeacherPose;
  messageFr: string;
  messageAr?: string;
  showArabic: boolean;
  accentColor?: string;
  compact?: boolean;
}

const POSE_FILES: Record<TeacherPose, string> = {
  wave: 'teacher-wave.png',
  book: 'teacher-book.png',
  think: 'teacher-think.png',
  thumb: 'teacher-thumb.png',
  cheer: 'teacher-cheer.png',
};

export const TeacherCoach: React.FC<TeacherCoachProps> = ({
  pose,
  messageFr,
  messageAr,
  showArabic,
  accentColor = '#2E9CA6',
  compact = false,
}) => {
  return (
    <div
      className={`flex items-center gap-3 rounded-2xl border border-[#1F2A38]/8 bg-white/95 shadow-sm backdrop-blur-sm ${
        compact ? 'px-3 py-2.5' : 'px-4 py-3.5 sm:gap-4 sm:px-5'
      }`}
    >
      <div
        className={`relative shrink-0 overflow-hidden rounded-full border-2 bg-[#BFE6E8]/45 ${
          compact ? 'h-14 w-14' : 'h-16 w-16 sm:h-20 sm:w-20'
        }`}
        style={{ borderColor: accentColor }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={pose}
            initial={{ scale: 0.78, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0, y: -6 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className="flex h-full w-full items-center justify-center p-0.5"
          >
            <BrandAsset
              file={POSE_FILES[pose]}
              alt="L'enseignant Fadhel Bachar"
              className="h-full w-full object-contain"
              fallbackType="teacher"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-[#2E9CA6]">
          <span>L’enseignant : Fadhel Bachar</span>
          <span aria-hidden="true" className="text-[#1F2A38]/25">
            ·
          </span>
          <span className="text-[#1F2A38]/55">Guide 4AM</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${pose}-${messageFr}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="space-y-0.5"
          >
            <p
              dir="ltr"
              className={`font-medium leading-snug text-[#1F2A38] ${
                compact ? 'text-xs sm:text-sm' : 'text-sm'
              }`}
            >
              {messageFr}
            </p>
            {showArabic && messageAr && (
              <p
                dir="rtl"
                className="text-left font-arabic text-xs font-medium leading-relaxed text-[#1F2A38]/75 sm:text-[13px]"
              >
                {messageAr}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
