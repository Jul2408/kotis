"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { AnimatedModal } from "@/components/motion/MotionPrimitives";
import { useKotisStore, type CustomDossier } from "@/lib/store/kotis-store";
import { createClient } from "@/lib/supabase/client";

export default function DossierDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const customDossiers = useKotisStore((s) => s.customDossiers);
  const updateCustomDossier = useKotisStore((s) => s.updateCustomDossier);
  const removeCustomDossier = useKotisStore((s) => s.removeCustomDossier);
  const triggerPopup = useKotisStore((s) => s.triggerPopup);
  const localDossier = customDossiers.find((d) => d.slug === slug);
  const [remoteDossier, setRemoteDossier] = useState<CustomDossier | null>(null);
  const [loading, setLoading] = useState(!localDossier);
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editTarget, setEditTarget] = useState("");
  const [editDueDate, setEditDueDate] = useState("");

  useEffect(() => {
    if (localDossier) {
      return;
    }

    const loadRemote = async () => {
      try {
        const supabase = createClient();
        const { data: d } = await supabase.from("dossiers").select("*").eq("slug", slug).single();
        if (d) {
          const { data: tir } = await supabase
            .from("tirelires")
            .select("*")
            .eq("dossier_id", d.id)
            .limit(1)
            .single();
          setRemoteDossier({
            id: d.id,
            slug: d.slug,
            title: d.title,
            category: d.category,
            color: d.color,
            description: d.description || `Tirelire : ${tir?.name || d.title}`,
            currentAmount: d.current_amount,
            targetAmount: d.target_amount,
            dueDate: d.due_date || "Flexible",
            tirelireName: tir?.name || d.title,
            savingMode: tir?.savings_mode || "objectif",
            recurrentAmount: tir?.monthly_auto || 0,
            frequency: "mensuel",
            momoChannel: "mtn",
            createdAt: d.created_at,
          });
        }
      } finally {
        setLoading(false);
      }
    };

    loadRemote();
  }, [slug, localDossier]);

  const dossier = localDossier || remoteDossier;

  if (loading) {
    return (
      <AppShell>
        <div className="p-space-lg lg:p-space-xl max-w-[1400px] mx-auto w-full space-y-6">
          <div className="h-44 rounded-3xl bg-surface-container animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 rounded-2xl bg-surface-container animate-pulse" />
            ))}
          </div>
        </div>
      </AppShell>
    );
  }

  if (!dossier) {
    return (
      <AppShell>
        <div className="p-space-lg lg:p-space-xl max-w-4xl mx-auto space-y-6">
          <div className="rounded-3xl bg-surface-container-lowest p-8 text-center shadow-sm border border-outline-variant/50 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl">folder_off</span>
            </div>
            <h1 className="font-headline-md text-headline-md text-on-surface">
              Dossier introuvable
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Ce dossier n&apos;existe pas ou a été archivé.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/dossiers"
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-bold"
              >
                Retour à Mes Dossiers
              </Link>
              <Link
                href="/dossiers/nouveau"
                className="px-5 py-2.5 rounded-xl bg-surface-container text-on-surface font-label-lg text-label-lg font-semibold"
              >
                Créer un dossier
              </Link>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  const pct = dossier.targetAmount > 0 ? Math.min(100, Math.round((dossier.currentAmount / dossier.targetAmount) * 100)) : 0;
  const format = (n: number) => new Intl.NumberFormat("fr-FR").format(n);

  const openEditModal = () => {
    setEditTitle(dossier.title);
    setEditTarget(String(dossier.targetAmount));
    setEditDueDate(dossier.dueDate && dossier.dueDate !== "Flexible" ? dossier.dueDate : "");
    setEditOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = Math.max(5000, Number(editTarget) || dossier.targetAmount);
    const nextTitle = editTitle.trim() || dossier.title;
    const nextDue = editDueDate || "Flexible";

    updateCustomDossier(dossier.slug, {
      title: nextTitle,
      targetAmount: targetNum,
      dueDate: nextDue,
    });
    if (remoteDossier) {
      setRemoteDossier({ ...remoteDossier, title: nextTitle, targetAmount: targetNum, dueDate: nextDue });
    }
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("dossiers")
        .update({ title: nextTitle, target_amount: targetNum, due_date: editDueDate || null })
        .eq("slug", dossier.slug);
      if (error) throw error;
    } catch (err) {
      if (remoteDossier) {
        triggerPopup({
          title: "Erreur de mise à jour",
          message: err instanceof Error ? err.message : "Impossible d'enregistrer sur Supabase.",
          type: "security",
        });
        return;
      }
    }
    setEditOpen(false);
    triggerPopup({
      title: "Objectif mis à jour",
      message: `« ${nextTitle} » — Cible : ${format(targetNum)} FCFA.`,
      type: "reminder",
    });
  };

  return (
    <AppShell>
      <div className="p-space-lg lg:p-space-xl max-w-[1400px] mx-auto w-full space-y-6">
        <nav className="flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant">
          <Link href="/tableau-de-bord" className="hover:text-primary">Accueil</Link>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <Link href="/dossiers" className="hover:text-primary">Mes Dossiers</Link>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="text-on-surface font-semibold">{dossier.title}</span>
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-inverse-surface text-inverse-on-surface p-6 lg:p-8 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold uppercase">
              {dossier.category}
            </span>
            <h1 className="font-headline-lg text-headline-lg text-white">{dossier.title}</h1>
            <p className="font-body-md text-body-md text-inverse-on-surface/80">{dossier.description}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/depots-retraits?dossier=${encodeURIComponent(dossier.slug)}`}
              className="px-5 py-3 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed font-label-lg text-label-lg font-bold flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-lg">add_circle</span>
              <span>Alimenter ce dossier</span>
            </Link>
            <Link
              href="/dossiers/nouveau"
              className="px-5 py-3 rounded-xl bg-white/10 text-white hover:bg-white/20 font-label-lg text-label-lg font-semibold flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-lg">savings</span>
              <span>Nouvelle tirelire</span>
            </Link>
            <button
              type="button"
              onClick={openEditModal}
              className="px-5 py-3 rounded-xl bg-white/10 text-white hover:bg-white/20 font-label-lg text-label-lg font-semibold flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">edit</span>
              <span>Modifier l&apos;objectif</span>
            </button>
            {(dossier.savingMode !== "bloquee" || dossier.currentAmount === 0) && (
              <button
                type="button"
                onClick={async () => {
                  if (dossier.currentAmount > 0) {
                    triggerPopup({
                      title: "Clôture impossible",
                      message: "Veuillez d'abord retirer ou transférer le solde restant (0 FCFA requis).",
                      type: "security",
                    });
                    return;
                  }
                  if (typeof window !== "undefined" && !window.confirm(`Confirmer la clôture définitive du dossier « ${dossier.title} » ?`)) {
                    return;
                  }
                  try {
                    const supabase = createClient();
                    const { error } = await supabase.from("dossiers").delete().eq("slug", dossier.slug);
                    if (error && remoteDossier) throw error;
                  } catch (err) {
                    triggerPopup({
                      title: "Erreur lors de la clôture",
                      message: err instanceof Error ? err.message : "Impossible de clôturer ce dossier.",
                      type: "security",
                    });
                    return;
                  }
                  removeCustomDossier(dossier.slug);
                  triggerPopup({
                    title: "Dossier clôturé",
                    message: `« ${dossier.title} » a été clôturé.`,
                    type: "security",
                  });
                  router.push("/dossiers");
                }}
                className="px-5 py-3 rounded-xl bg-error/85 text-white hover:bg-error font-label-lg text-label-lg font-semibold flex items-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">delete_outline</span>
                <span>Clôturer</span>
              </button>
            )}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm space-y-2">
            <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">Capital accumulé</span>
            <p className="font-currency-display text-headline-md font-extrabold text-on-surface">
              {format(dossier.currentAmount)} FCFA
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Sur {format(dossier.targetAmount)} FCFA ({pct}%)
            </p>
          </div>
          <div className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm space-y-2">
            <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">Tirelire principale</span>
            <p className="font-title-lg text-title-lg font-bold text-primary">{dossier.tirelireName}</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Mode : {dossier.savingMode === "bloquee" ? "Épargne Bloquée (+5.5%)" : dossier.savingMode === "objectif" ? "Épargne Objectif (+4.0%)" : "Épargne Flexible (+2.5%)"}
            </p>
          </div>
          <div className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm space-y-2">
            <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">Échéance &amp; Canal</span>
            <p className="font-title-lg text-title-lg font-bold text-on-surface">{dossier.dueDate || "Flexible"}</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {format(dossier.recurrentAmount)} FCFA / {dossier.frequency} · {dossier.momoChannel === "mtn" ? "MTN MoMo" : "Orange Money"}
            </p>
          </div>
        </div>
      </div>

      <AnimatedModal open={editOpen} onClose={() => setEditOpen(false)} maxWidth="max-w-md">
        <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-title-lg text-title-lg font-bold text-on-surface">
              Modifier l&apos;objectif
            </h3>
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
          <div className="space-y-1">
            <label className="font-label-sm text-label-sm uppercase text-on-surface-variant">Nom du dossier</label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low text-on-surface border border-outline-variant/60"
            />
          </div>
          <div className="space-y-1">
            <label className="font-label-sm text-label-sm uppercase text-on-surface-variant">Objectif (FCFA)</label>
            <input
              type="number"
              min={5000}
              value={editTarget}
              onChange={(e) => setEditTarget(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low text-on-surface border border-outline-variant/60"
            />
          </div>
          <div className="space-y-1">
            <label className="font-label-sm text-label-sm uppercase text-on-surface-variant">Nouvelle échéance</label>
            <input
              type="date"
              value={editDueDate}
              onChange={(e) => setEditDueDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low text-on-surface border border-outline-variant/60"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-bold cursor-pointer"
          >
            Enregistrer les modifications
          </button>
        </form>
      </AnimatedModal>
    </AppShell>
  );
}
