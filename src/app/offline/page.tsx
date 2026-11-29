"use client";
import { motion } from "framer-motion";

export default function OfflinePage() {
  return (
    <main className="min-h-screen bg-surface flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-md w-full rounded-3xl bg-surface-container-lowest p-8 text-center shadow-lg border border-outline-variant/50 space-y-5"
      >
        <div className="w-16 h-16 mx-auto rounded-2xl bg-primary-container text-on-primary flex items-center justify-center shadow-md">
          <span className="material-symbols-outlined text-3xl">wifi_off</span>
        </div>
        <div className="space-y-2">
          <h1 className="font-headline-md text-headline-md text-on-surface">
            Vous êtes hors connexion
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Votre connexion Internet semble interrompue. Vérifiez votre réseau pour synchroniser vos tirelires Kotis Épargne.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-bold transition cursor-pointer"
        >
          Réessayer
        </button>
      </motion.div>
    </main>
  );
}
