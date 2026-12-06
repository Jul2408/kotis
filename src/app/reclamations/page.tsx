"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";
import { useKotisStore } from "@/lib/store/kotis-store";

interface TicketItem {
  id: string;
  reference: string;
  category: string;
  subject: string;
  transactionRef?: string;
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
}

export default function ReclamationsPage() {
  const { user } = useSupabaseUser();
  const triggerPopup = useKotisStore((s) => s.triggerPopup);
  const [category, setCategory] = useState<"depot" | "retrait" | "tontine" | "kyc" | "securite" | "autre">("depot");
  const [transactionRef, setTransactionRef] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const isLiveMode = Boolean(user?.id && isSupabaseClientConfigured());
  const [tickets, setTickets] = useState<TicketItem[]>(
    isLiveMode
      ? []
      : [
        {
          id: "t-init-1",
          reference: "KTS-SAV-2026-014",
          category: "depot",
          subject: "Vérification délai crédit MTN MoMo",
          transactionRef: "KTS-TX-882310-CMR",
          status: "resolved",
          createdAt: "24 Nov. 2026",
        },
      ]
  );

  useEffect(() => {
    if (!user?.id || !isSupabaseClientConfigured()) return;
    let cancelled = false;
    (async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("support_tickets")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (!cancelled && !error && data) {
          setTickets(
            data.map((row) => ({
              id: row.id,
              reference: row.reference,
              category: row.category,
              subject: row.subject,
              transactionRef: row.transaction_ref || undefined,
              status: (row.status as TicketItem["status"]) || "open",
              createdAt: new Date(row.created_at).toLocaleDateString("fr-FR"),
            }))
          );
        }
      } catch {
        // Ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!subject.trim() || !message.trim()) return;
    setSubmitting(true);

    try {
      const res = await fetch("/api/reclamations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          subject: subject.trim(),
          message: message.trim(),
          transactionRef: transactionRef.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string; reference?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Impossible d'envoyer la réclamation.");
        return;
      }

      const ref = data.reference || `KTS-SAV-${Date.now().toString().slice(-6)}`;
      setTickets((prev) => [
        {
          id: `t-${Date.now()}`,
          reference: ref,
          category,
          subject: subject.trim(),
          transactionRef: transactionRef.trim() || undefined,
          status: "open",
          createdAt: "À l'instant",
        },
        ...prev,
      ]);
      setSubject("");
      setMessage("");
      setTransactionRef("");
      triggerPopup({
        title: "Réclamation enregistrée",
        message: `Ticket #${ref} transmis au support Kotis.`,
        type: "security",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="p-space-lg lg:p-space-xl max-w-6xl mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-on-surface-variant mb-1">
              <Link href="/tableau-de-bord" className="hover:text-primary">Accueil</Link>
              <span>/</span>
              <span className="text-primary font-semibold">Réclamations &amp; Support</span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              Centre de Réclamations &amp; Litiges
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Signalez un incident sur un dépôt, un retrait Mobile Money ou une tontine avec suivi horodaté.
            </p>
          </div>
          <Link
            href="/parametres"
            className="px-4 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface text-xs font-bold shadow-sm hover:bg-surface-container-high transition"
          >
            Retour aux paramètres
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <motion.form
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-2xl bg-surface-container-lowest p-6 shadow-sm border border-outline-variant/40 space-y-4"
          >
            <h2 className="font-title-lg text-title-lg font-bold text-on-surface">
              Ouvrir un ticket de réclamation
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                  Catégorie
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as typeof category)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-on-surface text-sm border border-outline-variant/60"
                >
                  <option value="depot">Dépôt Mobile Money</option>
                  <option value="retrait">Retrait non reçu</option>
                  <option value="tontine">Litige Tontine / Groupe</option>
                  <option value="kyc">Vérification KYC</option>
                  <option value="securite">Sécurité / Accès</option>
                  <option value="autre">Autre demande</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                  Référence transaction (optionnel)
                </label>
                <input
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  placeholder="Ex: KTS-CMP-..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-on-surface text-sm border border-outline-variant/60"
                  type="text"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                Objet de la demande
              </label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Ex: Retrait Orange Money en attente depuis 15 min"
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-on-surface text-sm border border-outline-variant/60"
                type="text"
              />
            </div>

            <div className="space-y-1">
              <label className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                Description détaillée
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Précisez l'heure, le montant et le numéro Mobile Money concerné..."
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-on-surface text-sm border border-outline-variant/60"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-bold shadow-md transition cursor-pointer disabled:opacity-60"
            >
              {submitting ? "Envoi en cours..." : "Transmettre la réclamation"}
            </button>
          </motion.form>

          <div className="lg:col-span-5 rounded-2xl bg-surface-container-lowest p-6 shadow-sm border border-outline-variant/40 space-y-4">
            <h2 className="font-title-lg text-title-lg font-bold text-on-surface">
              Vos tickets récents ({tickets.length})
            </h2>
            <div className="space-y-3">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/40 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-primary">#{t.reference}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${t.status === "resolved"
                        ? "bg-secondary-fixed text-on-secondary-fixed"
                        : "bg-amber-100 text-amber-800"
                        }`}
                    >
                      {t.status === "resolved" ? "Résolu" : "Ouvert"}
                    </span>
                  </div>
                  <p className="font-title-md text-title-md font-bold text-on-surface">{t.subject}</p>
                  <p className="text-xs text-on-surface-variant">
                    Catégorie : {t.category} · {t.createdAt}
                    {t.transactionRef ? ` · Réf : ${t.transactionRef}` : ""}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
