"use client";
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useKotisStore } from "@/lib/store/kotis-store";

function playKotisNotificationSound() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = "sine";
    osc2.type = "sine";
    osc1.frequency.setValueAtTime(587.33, now); // D5
    osc2.frequency.setValueAtTime(880, now + 0.08); // A5

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc1.stop(now + 0.14);
    osc2.start(now + 0.08);
    osc2.stop(now + 0.45);
  } catch {
    // Ignore autoplay restriction before user interaction
  }
}

export default function NotificationToastManager() {
  const activePopup = useKotisStore((s) => s.activePopup);
  const unreadCount = useKotisStore((s) => s.unreadNotificationsCount);
  const soundEnabled = useKotisStore((s) => s.soundEnabled);
  const dismissPopup = useKotisStore((s) => s.dismissPopup);

  // Met à jour la bulle / badge de l'application PWA installée
  useEffect(() => {
    if (typeof navigator === "undefined") return;
    const nav = navigator as Navigator & {
      setAppBadge?: (count?: number) => Promise<void>;
      clearAppBadge?: () => Promise<void>;
    };
    if (unreadCount > 0 && nav.setAppBadge) {
      nav.setAppBadge(unreadCount).catch(() => {});
    } else if (unreadCount === 0 && nav.clearAppBadge) {
      nav.clearAppBadge().catch(() => {});
    }
  }, [unreadCount]);

  // Son (si non muté) + masquage automatique après 4.5 secondes
  useEffect(() => {
    if (!activePopup) return;
    if (soundEnabled) {
      playKotisNotificationSound();
    }

    const timer = setTimeout(() => {
      dismissPopup();
    }, 4500);
    return () => clearTimeout(timer);
  }, [activePopup, soundEnabled, dismissPopup]);

  return (
    <AnimatePresence>
      {activePopup && (
        <motion.div
          key={activePopup.id}
          initial={{ opacity: 0, y: -32, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -24, scale: 0.96 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-[70] rounded-2xl bg-inverse-surface text-inverse-on-surface shadow-2xl border border-primary/40 overflow-hidden"
        >
          <div className="p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined">notifications_active</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-title-md text-title-md font-bold text-white leading-tight">
                {activePopup.title}
              </p>
              <p className="font-body-sm text-body-sm text-inverse-on-surface/85 mt-0.5">
                {activePopup.message}
              </p>
              {activePopup.url && (
                <Link
                  href={activePopup.url}
                  onClick={dismissPopup}
                  className="inline-flex items-center gap-1 text-xs font-bold text-tertiary-fixed hover:underline mt-1.5"
                >
                  <span>Voir les détails</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              )}
            </div>
            <button
              type="button"
              onClick={dismissPopup}
              aria-label="Fermer la notification"
              className="text-inverse-on-surface/70 hover:text-white p-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>
          <motion.div
            initial={{ width: "100%" }}
            animate={{ width: "0%" }}
            transition={{ duration: 4.5, ease: "linear" }}
            className="h-1 bg-tertiary-fixed"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
