"use client";
import { motion } from "framer-motion";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-surface flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-md w-full bg-surface-container-lowest rounded-3xl p-8 text-center shadow-lg border border-error/20 space-y-5"
      >
        <div className="w-14 h-14 mx-auto rounded-2xl bg-error-container text-on-error-container flex items-center justify-center">
          <span className="material-symbols-outlined text-3xl">error</span>
        </div>
        <div className="space-y-2">
          <h1 className="font-headline-sm text-headline-sm text-on-surface">
            Une erreur inattendue est survenue
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            {error?.message || "Nos services sécurisés ont intercepté un incident temporaire."}
          </p>
        </div>
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full py-3 px-5 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-bold transition cursor-pointer"
          >
            Réessayer
          </button>
          <Link
            href="/tableau-de-bord"
            className="w-full py-3 px-5 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-semibold transition"
          >
            Tableau de bord
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
