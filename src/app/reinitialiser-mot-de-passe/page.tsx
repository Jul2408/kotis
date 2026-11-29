"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";

export default function ReinitialiserMotDePassePage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionValid, setSessionValid] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    if (!isSupabaseClientConfigured()) return;
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        setSessionValid(false);
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (password.length < 4) {
      setFeedback({ type: "error", message: "Le nouveau mot de passe / PIN doit contenir au moins 4 caractères." });
      return;
    }
    if (password !== confirmPassword) {
      setFeedback({ type: "error", message: "Les deux saisies ne correspondent pas." });
      return;
    }

    setLoading(true);
    try {
      if (!isSupabaseClientConfigured()) {
        setFeedback({
          type: "success",
          message: "Mot de passe mis à jour (mode démo). Redirection...",
        });
        setTimeout(() => router.push("/tableau-de-bord"), 1000);
        return;
      }

      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        throw error;
      }

      setFeedback({
        type: "success",
        message: "Mot de passe mis à jour avec succès ! Redirection vers votre espace...",
      });
      setTimeout(() => router.push("/tableau-de-bord"), 1200);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Erreur lors de la mise à jour.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-surface flex items-center justify-center p-4 sm:p-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-3xl bg-surface-container-lowest p-6 sm:p-8 shadow-xl border border-outline-variant/40 space-y-6"
      >
        <Link href="/" className="flex items-center gap-2 text-primary font-extrabold">
          <span className="material-symbols-outlined">shield_locked</span>
          <span className="font-title-lg text-title-lg">Kotis Épargne</span>
        </Link>

        <div className="space-y-2">
          <h1 className="font-headline-md text-headline-md text-on-surface">
            Nouveau mot de passe / PIN
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Choisissez votre nouveau mot de passe ou code PIN sécurisé pour accéder à vos tirelires.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!sessionValid && (
            <div className="p-3.5 rounded-xl bg-error-container text-on-error-container text-xs font-semibold space-y-1">
              <p>Ce lien de réinitialisation est invalide ou a expiré.</p>
              <Link href="/mot-de-passe-oublie" className="underline font-bold">
                Demander un nouveau lien →
              </Link>
            </div>
          )}
          <div className="space-y-1.5">
            <label htmlFor="new-pwd" className="block font-label-md text-label-md text-on-surface font-semibold">
              Nouveau mot de passe / PIN
            </label>
            <input
              id="new-pwd"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-surface-container-low text-on-surface border border-outline-variant/60 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="confirm-pwd" className="block font-label-md text-label-md text-on-surface font-semibold">
              Confirmer le mot de passe / PIN
            </label>
            <input
              id="confirm-pwd"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-surface-container-low text-on-surface border border-outline-variant/60 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`p-3.5 rounded-xl font-body-sm text-body-sm flex items-start gap-2 ${
                  feedback.type === "error"
                    ? "bg-error-container text-on-error-container"
                    : "bg-secondary-fixed text-on-secondary-fixed font-semibold"
                }`}
              >
                <span className="material-symbols-outlined text-base shrink-0 mt-0.5">
                  {feedback.type === "error" ? "error" : "check_circle"}
                </span>
                <span>{feedback.message}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-bold transition shadow-md cursor-pointer disabled:opacity-60"
          >
            {loading ? "Enregistrement..." : "Valider le nouveau mot de passe"}
          </button>
        </form>
      </motion.div>
    </main>
  );
}
