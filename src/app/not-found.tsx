"use client";
import Link from "next/link";
import { motion } from "framer-motion";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-surface flex items-center justify-center p-6 relative overflow-hidden">
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 6, repeat: Infinity }}
        className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary/10 blur-3xl pointer-events-none"
      />
      <motion.div
        animate={{ scale: [1, 1.1, 1], opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-secondary-fixed/20 blur-3xl pointer-events-none"
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-md w-full bg-surface-container-lowest rounded-3xl p-8 text-center shadow-lg border border-outline-variant/50 space-y-6"
      >
        <div className="flex items-center justify-center">
          <img
            src="/image/logo.png"
            alt="Kotis Épargne"
            className="h-11 w-auto object-contain"
          />
        </div>

        <motion.div
          initial={{ scale: 0.85 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="font-display-lg text-6xl font-extrabold text-primary"
        >
          404
        </motion.div>

        <div className="space-y-2">
          <h1 className="font-headline-sm text-headline-sm text-on-surface">
            Page introuvable
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Cette page n&apos;existe pas ou a été déplacée.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Link
            href="/tableau-de-bord"
            className="w-full py-3 px-5 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-bold transition"
          >
            Retourner au tableau de bord
          </Link>
          <Link
            href="/"
            className="w-full py-3 px-5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-label-lg text-label-lg font-semibold transition"
          >
            Page d&apos;accueil
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
