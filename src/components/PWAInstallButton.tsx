import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  if (isInstalled) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
    }
  };

  if (deferredPrompt) {
    return (
      <button
        type="button"
        onClick={() => void handleInstall()}
        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1F2A38] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-transform hover:opacity-95 active:scale-95 whitespace-nowrap ${
          compact ? 'px-2.5' : ''
        }`}
        aria-label="Installer l'application hors ligne"
      >
        <Download className="h-3.5 w-3.5" />
        <span>{compact ? 'Installer' : 'Installer l’app'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#1F2A38]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#1F2A38] whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5 text-[#2E9CA6]" />
          <span>Installer</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2A38]/55 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-[#1F2A38]">
                  Installer sur iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="rounded-lg p-1 text-[#1F2A38]/60 hover:bg-[#F6F2E9]"
                  aria-label="Fermer le guide"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p dir="ltr" className="mt-3 text-sm leading-relaxed text-[#1F2A38]/80">
                1. Appuie sur le bouton <strong>Partager</strong> de Safari.
                <br />
                2. Choisis <strong>Sur l’écran d’accueil</strong>.
              </p>
              <p dir="rtl" className="mt-2 font-arabic text-xs leading-relaxed text-[#1F2A38]/70">
                1. اضغط على زر المشاركة في Safari ثم اختر « إضافة إلى الشاشة الرئيسية ».
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#2E9CA6] py-2.5 text-sm font-bold text-white"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
