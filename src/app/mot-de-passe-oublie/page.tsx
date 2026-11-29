"use client";
import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";

export default function MotDePasseOubliePage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!email.trim() || !email.includes("@")) {
      setFeedback({ type: "error", message: "Veuillez saisir une adresse email valide." });
      return;
    }

    setLoading(true);
    try {
      if (!isSupabaseClientConfigured()) {
        setFeedback({
          type: "success",
          message: `Mode démo : un lien de réinitialisation serait envoyé à ${email.trim()} une fois Supabase connecté.`,
        });
        return;
      }

      const supabase = createClient();
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${origin}/auth/callback?next=/reinitialiser-mot-de-passe`,
      });
      if (error) {
        throw error;
      }

      setFeedback({
        type: "success",
        message: `Un lien de réinitialisation vient d'être envoyé à ${email.trim()}. Vérifiez votre boîte de réception (et vos spams).`,
      });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Impossible d'envoyer l'email pour le moment.",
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
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-primary font-extrabold">
            <span className="material-symbols-outlined">shield_locked</span>
            <span className="font-title-lg text-title-lg">Kotis Épargne</span>
          </Link>
          <Link href="/connexion" className="text-xs font-semibold text-primary hover:underline">
            Retour connexion
          </Link>
        </div>

        <div className="space-y-2">
          <h1 className="font-headline-md text-headline-md text-on-surface">
            Mot de passe / PIN oublié ?
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Saisissez votre adresse email associée à votre compte Kotis. Vous recevrez un lien sécurisé pour définir un nouveau mot de passe.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="reset-email" className="block font-label-md text-label-md text-on-surface font-semibold">
              Adresse email
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@kotis.cm"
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
                  {feedback.type === "error" ? "error" : "mark_email_read"}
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
            {loading ? "Envoi en cours..." : "Envoyer le lien par email"}
          </button>
        </form>
      </motion.div>
    </main>
  );
}
