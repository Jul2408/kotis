"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { useKotisStore } from "@/lib/store/kotis-store";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";

const FOLDERS = [
  { value: "Projet Maison", label: "Projet Maison (3 tirelires en cours • 6 450 000 FCFA)" },
  { value: "Commerce & Stock", label: "Commerce & Stock (1 tirelire • 1 200 000 FCFA)" },
  { value: "Fonds de Sécurité", label: "Fonds de Sécurité (1 tirelire • 500 000 FCFA)" },
  { value: "Études Supérieures", label: "Études Supérieures (2 tirelires • 2 800 000 FCFA)" },
];

const CATEGORIES = [
  { id: "immobilier", icon: "real_estate_agent", label: "Immobilier & Foncier" },
  { id: "famille", icon: "diversity_1", label: "Famille & Éducation" },
  { id: "commerce", icon: "storefront", label: "Commerce & Stock" },
  { id: "urgence", icon: "shield", label: "Fonds d'urgence" },
  { id: "vehicule", icon: "directions_car", label: "Véhicule" },
  { id: "voyage", icon: "flight_takeoff", label: "Voyage" },
];

const COLORS = [
  { id: "emerald", label: "Emerald", className: "bg-primary-container" },
  { id: "deep-blue", label: "Deep Blue", className: "bg-surface-dim" },
  { id: "amber", label: "Amber", className: "bg-tertiary-fixed" },
  { id: "teal", label: "Teal", className: "bg-secondary" },
  { id: "mint", label: "Mint", className: "bg-secondary-fixed" },
];

function formatNumber(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function parseAmount(val: string): number {
  const clean = (val || "").replace(/\D/g, "");
  return parseInt(clean, 10) || 0;
}

export default function NouveauDossierPage() {
  const router = useRouter();
  const addCustomDossier = useKotisStore((s) => s.addCustomDossier);
  const [folderTab, setFolderTab] = useState<"existing" | "new">("new");
  const [selectedFolder, setSelectedFolder] = useState("Projet Maison");
  const [newFolderName, setNewFolderName] = useState("Projet Terrain & Habitat");
  const [selectedCategory, setSelectedCategory] = useState("immobilier");
  const [selectedColor, setSelectedColor] = useState("emerald");
  const [tirelireName, setTirelireName] = useState("Achat Parcelles & Bornage GPS");
  const [targetAmount, setTargetAmount] = useState(250000);
  const [savingMode, setSavingMode] = useState<"flexible" | "objectif" | "bloquee">("bloquee");
  const [lockDate, setLockDate] = useState("2027-06-30");
  const [frequency, setFrequency] = useState<"mensuel" | "hebdo" | "libre">("mensuel");
  const [recurrentAmount, setRecurrentAmount] = useState(50000);
  const [momoChannel, setMomoChannel] = useState<"mtn" | "orange">("mtn");
  const [submitting, setSubmitting] = useState(false);
  const [existingFolders, setExistingFolders] = useState<Array<{ value: string; label: string; id?: string }>>(FOLDERS);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; message: string } | null>(null);

  useEffect(() => {
    if (!isSupabaseClientConfigured()) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase
        .from("dossiers")
        .select("id, title, target_amount")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .then(({ data }) => {
          if (data && data.length > 0) {
            setExistingFolders(
              data.map((d) => ({
                id: d.id,
                value: d.id,
                label: `${d.title} (Cible : ${formatNumber(d.target_amount)} FCFA)`,
              }))
            );
            setSelectedFolder(data[0].id);
          }
        });
    });
  }, []);

  const rateMap = {
    flexible: { label: "+2.5% l'an", rate: 0.025, badge: "Épargne Flexible", icon: "all_inclusive" },
    objectif: { label: "+4.0% l'an", rate: 0.04, badge: "Épargne Objectif", icon: "flag" },
    bloquee: { label: "+5.5% l'an", rate: 0.055, badge: "Épargne Bloquée", icon: "lock" },
  };

  const currentRate = rateMap[savingMode];
  const estimatedGain = Math.round(targetAmount * currentRate.rate * (90 / 365));
  const displayFolder = folderTab === "new" && newFolderName.trim() ? newFolderName.trim() : selectedFolder;

  const handleTargetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTargetAmount(parseAmount(e.target.value));
  };

  const handleQuickAdd = (add: number) => {
    setTargetAmount((prev) => prev + add);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const title = folderTab === "new" ? newFolderName.trim() : selectedFolder;
    if (!title) {
      setFeedback({ type: "error", message: "Veuillez saisir un nom pour votre nouveau dossier." });
      return;
    }
    if (!tirelireName.trim()) {
      setFeedback({ type: "error", message: "Veuillez donner un nom à votre tirelire." });
      return;
    }
    if (targetAmount < 1000) {
      setFeedback({ type: "error", message: "Le montant cible doit être d'au moins 1 000 FCFA." });
      return;
    }

    setSubmitting(true);
    const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;
    const catObj = CATEGORIES.find((c) => c.id === selectedCategory);

    try {
      if (isSupabaseClientConfigured()) {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          let targetDossierId: string | null = null;

          if (folderTab === "existing") {
            const matched = existingFolders.find((f) => f.value === selectedFolder && f.id);
            targetDossierId = matched?.id ?? null;
          }

          if (!targetDossierId) {
            const { data: createdDossier, error: dErr } = await supabase
              .from("dossiers")
              .insert({
                user_id: user.id,
                slug,
                title,
                category: catObj?.label || "Épargne",
                color: selectedColor,
                target_amount: targetAmount,
                due_date: lockDate || null,
                badge: "Nouveau",
              })
              .select()
              .single();

            if (dErr || !createdDossier) {
              throw new Error(dErr?.message || "Impossible de créer le dossier sur Supabase.");
            }
            targetDossierId = createdDossier.id;
          }

          const { error: tErr } = await supabase.from("tirelires").insert({
            user_id: user.id,
            dossier_id: targetDossierId,
            slug: `tirelire-${Date.now().toString().slice(-4)}`,
            name: tirelireName.trim(),
            target_amount: targetAmount,
            monthly_auto: recurrentAmount,
            savings_mode: savingMode,
            due_date: lockDate || null,
            interest_rate: currentRate.rate * 100,
          });
          if (tErr) {
            throw new Error(tErr.message);
          }
        }
      }
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Erreur lors de l'enregistrement.",
      });
      setSubmitting(false);
      return;
    }

    addCustomDossier({
      id: `dos-${Date.now()}`,
      slug,
      title,
      category: catObj?.label || "Épargne",
      color: selectedColor,
      description: `Tirelire principale : ${tirelireName.trim()}`,
      currentAmount: 0,
      targetAmount,
      dueDate: lockDate,
      tirelireName: tirelireName.trim(),
      savingMode,
      recurrentAmount,
      frequency,
      momoChannel,
      createdAt: new Date().toISOString(),
    });

    setFeedback({
      type: "success",
      message: `Dossier « ${title} » créé avec succès ! Redirection...`,
    });
    setSubmitting(false);
    setTimeout(() => router.push("/dossiers"), 900);
  };

  return (
    <AppShell>
      <div className="flex flex-col w-full bg-surface min-h-screen">
        <div className="w-full max-w-7xl mx-auto px-space-md lg:px-space-xl py-space-lg flex flex-col gap-space-xl">
          {/* CONTEXTUAL TOP BAR */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md"
          >
            <div className="flex flex-col gap-space-xs">
              <div className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md">
                <Link href="/tableau-de-bord" className="hover:text-primary cursor-pointer transition-colors">
                  Accueil
                </Link>
                <span className="material-symbols-outlined text-sm leading-none">chevron_right</span>
                <Link href="/dossiers" className="hover:text-primary cursor-pointer transition-colors">
                  Mes Dossiers
                </Link>
                <span className="material-symbols-outlined text-sm leading-none">chevron_right</span>
                <span className="text-primary font-semibold">Nouveau Projet &amp; Tirelire</span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                Créer un nouveau projet d&apos;épargne
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">
                Donnez une identité claire à vos ambitions et configurez des règles d&apos;épargne adaptées à votre rythme de vie.
              </p>
            </div>
            <div className="flex items-center gap-space-sm self-start lg:self-center">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-space-md py-space-xs rounded-xl bg-surface-container text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-colors flex items-center gap-space-xs"
                type="button"
              >
                <span className="material-symbols-outlined text-base">bookmark_border</span>
                <span>Brouillon</span>
              </motion.button>
              <Link
                href="/dossiers"
                className="px-space-md py-space-xs rounded-xl bg-surface-container-low text-on-surface-variant hover:text-error hover:bg-error-container transition-colors font-label-md text-label-md"
              >
                Annuler
              </Link>
            </div>
          </motion.div>

          {/* WIZARD STEPPER */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-space-sm">
              {/* Step 1: Completed */}
              <div className="flex items-center gap-space-sm p-space-xs rounded-xl">
                <div className="w-9 h-9 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0 font-bold">
                  <span className="material-symbols-outlined text-lg">check</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-label-sm text-label-sm text-secondary font-bold uppercase tracking-wider">Étape 1</span>
                  <span className="font-label-md text-label-md text-on-surface font-semibold truncate">Projet &amp; Identité</span>
                </div>
              </div>
              {/* Step 2: Active */}
              <div className="flex items-center gap-space-sm p-space-xs rounded-xl bg-surface-container-low">
                <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 font-bold shadow-md">
                  <span className="font-label-lg text-label-lg">2</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-label-sm text-label-sm text-primary font-bold uppercase tracking-wider flex items-center gap-1">
                    En cours <span className="w-1.5 h-1.5 rounded-full bg-primary-container animate-pulse"></span>
                  </span>
                  <span className="font-label-md text-label-md text-on-surface font-semibold truncate">Config. Tirelire</span>
                </div>
              </div>
              {/* Step 3: Upcoming */}
              <div className="flex items-center gap-space-sm p-space-xs rounded-xl opacity-60">
                <div className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center shrink-0 font-semibold">
                  <span className="font-label-md text-label-md">3</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-label-sm text-label-sm text-on-surface-variant font-medium uppercase tracking-wider">Étape 3</span>
                  <span className="font-label-md text-label-md text-on-surface-variant truncate">Règles &amp; Fréquence</span>
                </div>
              </div>
              {/* Step 4: Upcoming */}
              <div className="flex items-center gap-space-sm p-space-xs rounded-xl opacity-60">
                <div className="w-9 h-9 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center shrink-0 font-semibold">
                  <span className="font-label-md text-label-md">4</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-label-sm text-label-sm text-on-surface-variant font-medium uppercase tracking-wider">Étape 4</span>
                  <span className="font-label-md text-label-md text-on-surface-variant truncate">Activation</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* MAIN TWO-COLUMN WORKSPACE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            {/* FORM COLUMN (65% on Desktop) */}
            <form className="lg:col-span-8 flex flex-col gap-space-lg" id="wizard-form" onSubmit={handleSubmit}>
              {/* SECTION A: ATTACHMENT & DOSSIER CONTEXT */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.1 }}
                className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md"
              >
                <div className="flex items-center justify-between pb-space-xs">
                  <div className="flex items-center gap-space-sm">
                    <span className="w-8 h-8 rounded-xl bg-surface-container text-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-lg">folder_open</span>
                    </span>
                    <div>
                      <h2 className="font-title-lg text-title-lg text-on-surface font-bold leading-tight">Dossier de Rattachement</h2>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">Regroupez vos tirelires sous un grand objectif patrimonial</p>
                    </div>
                  </div>
                  <span className="font-label-sm text-label-sm px-space-sm py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-bold uppercase tracking-wider">
                    Niveau 1
                  </span>
                </div>

                {/* Selector Switch */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm p-1 bg-surface-container-low rounded-xl">
                  <button
                    className={`flex items-center justify-center gap-space-xs py-space-xs px-space-md rounded-lg font-label-md text-label-md transition-all ${
                      folderTab === "existing"
                        ? "bg-surface-container-lowest shadow-sm text-on-surface font-semibold"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                    id="tab-existing"
                    type="button"
                    onClick={() => setFolderTab("existing")}
                  >
                    <span className="material-symbols-outlined text-base text-primary">drive_file_move</span>
                    <span>Ajouter à un dossier existant</span>
                  </button>
                  <button
                    className={`flex items-center justify-center gap-space-xs py-space-xs px-space-md rounded-lg font-label-md text-label-md transition-all ${
                      folderTab === "new"
                        ? "bg-surface-container-lowest shadow-sm text-on-surface font-semibold"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                    id="tab-new"
                    type="button"
                    onClick={() => setFolderTab("new")}
                  >
                    <span className="material-symbols-outlined text-base">create_new_folder</span>
                    <span>Créer un nouveau dossier</span>
                  </button>
                </div>

                {/* Existing or New Folder Details */}
                {folderTab === "existing" ? (
                  <div className="flex flex-col gap-space-sm pt-space-xs">
                    <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="folder-selector">
                      Sélectionnez le dossier parent
                    </label>
                    <div className="relative">
                      <select
                        className="w-full appearance-none px-space-md py-3 rounded-xl bg-surface-container-low text-on-surface font-title-md text-title-md font-semibold focus:outline-none focus:ring-2 focus:ring-primary shadow-sm cursor-pointer pr-10"
                        id="folder-selector"
                        value={selectedFolder}
                        onChange={(e) => setSelectedFolder(e.target.value)}
                      >
                        {existingFolders.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                      <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">
                        expand_more
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-space-sm pt-space-xs">
                    <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="new-folder-name">
                      Nom du nouveau dossier
                    </label>
                    <input
                      className="w-full px-space-md py-3 rounded-xl bg-surface-container-low text-on-surface font-title-md text-title-md font-semibold focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                      id="new-folder-name"
                      placeholder="Ex: Projet Construction Villa..."
                      type="text"
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                    />
                  </div>
                )}

                {/* Category Pill Chips */}
                <div className="flex flex-col gap-space-xs pt-space-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                    Catégorie thématique du projet
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => {
                      const active = selectedCategory === cat.id;
                      return (
                        <motion.button
                          key={cat.id}
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          className={`category-chip px-3 py-2 rounded-xl font-label-md text-label-md flex items-center gap-1.5 transition-colors ${
                            active
                              ? "bg-primary-container text-on-primary-container shadow-sm"
                              : "bg-surface-container text-on-surface hover:bg-surface-container-high"
                          }`}
                          type="button"
                          onClick={() => setSelectedCategory(cat.id)}
                        >
                          <span className={`material-symbols-outlined text-base ${active ? "" : "text-primary"}`}>
                            {cat.icon}
                          </span>
                          <span>{cat.label}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Color palette picker */}
                <div className="flex items-center justify-between pt-space-xs">
                  <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                    Couleur du repère visuel
                  </span>
                  <div className="flex items-center gap-2">
                    {COLORS.map((color) => {
                      const active = selectedColor === color.id;
                      return (
                        <button
                          key={color.id}
                          aria-label={color.label}
                          className={`w-6 h-6 rounded-full ${color.className} transition-transform flex items-center justify-center ${
                            active ? "ring-2 ring-primary text-on-primary" : "hover:scale-110"
                          }`}
                          type="button"
                          onClick={() => setSelectedColor(color.id)}
                        >
                          {active && <span className="material-symbols-outlined text-xs font-bold leading-none">check</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>

              {/* SECTION B: TIRELIRE IDENTITY & TARGET AMOUNT */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.15 }}
                className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md"
              >
                <div className="flex items-center gap-space-sm pb-space-xs">
                  <span className="w-8 h-8 rounded-xl bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center">
                    <span className="material-symbols-outlined text-lg">savings</span>
                  </span>
                  <div>
                    <h2 className="font-title-lg text-title-lg text-on-surface font-bold leading-tight">Paramétrage de la Tirelire</h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Donnez un titre percutant et fixez un montant réaliste</p>
                  </div>
                </div>

                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="tirelire-name">
                    Nom de la tirelire d&apos;épargne
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">edit</span>
                    <input
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-surface-container-low text-on-surface font-title-md text-title-md font-semibold focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                      id="tirelire-name"
                      type="text"
                      value={tirelireName}
                      onChange={(e) => setTirelireName(e.target.value)}
                    />
                  </div>
                </div>

                {/* Target Amount Numeric Field */}
                <div className="flex flex-col gap-space-xs pt-space-xs">
                  <div className="flex items-center justify-between">
                    <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="target-amount">
                      Montant cible visé
                    </label>
                    <span className="font-label-sm text-label-sm text-primary font-semibold">
                      Plafond garanti jusqu&apos;à 50 000 000 FCFA
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      className="w-full pl-4 pr-32 py-3.5 rounded-xl bg-surface-container-low text-on-surface font-currency-display text-currency-display tracking-tight font-extrabold focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                      id="target-amount"
                      type="text"
                      value={formatNumber(targetAmount)}
                      onChange={handleTargetChange}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 px-space-sm py-1.5 rounded-lg bg-surface-container text-on-surface font-label-md text-label-md font-bold">
                      <span className="w-2 h-2 rounded-full bg-primary"></span>
                      <span>FCFA (XAF)</span>
                    </div>
                  </div>
                  {/* Quick Suggestions */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="font-label-sm text-label-sm text-on-surface-variant">Ajouter rapidement :</span>
                    {[50000, 100000, 250000, 500000].map((addVal) => (
                      <motion.button
                        key={addVal}
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        className="quick-add px-2.5 py-1 rounded-lg bg-surface-container text-primary font-label-sm text-label-sm font-semibold hover:bg-surface-container-high transition-colors"
                        type="button"
                        onClick={() => handleQuickAdd(addVal)}
                      >
                        +{formatNumber(addVal)} FCFA
                      </motion.button>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* SECTION C: SAVING MODE SELECTION (3 RICH CARDS) */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.2 }}
                className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md"
              >
                <div className="flex items-center justify-between pb-space-xs">
                  <div className="flex items-center gap-space-sm">
                    <span className="w-8 h-8 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center">
                      <span className="material-symbols-outlined text-lg">lock</span>
                    </span>
                    <div>
                      <h2 className="font-title-lg text-title-lg text-on-surface font-bold leading-tight">
                        Modalité de Verrouillage &amp; Rendement
                      </h2>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Choisissez le niveau de discipline financière adapté à votre objectif
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-space-md">
                  {/* OPTION 1: Épargne Flexible */}
                  <label
                    className={`mode-card cursor-pointer p-space-md rounded-2xl transition-all flex flex-col md:flex-row items-start justify-between gap-space-md ${
                      savingMode === "flexible"
                        ? "bg-surface-container-lowest shadow-md ring-2 ring-primary/30"
                        : "bg-surface-container-low hover:bg-surface-container"
                    }`}
                  >
                    <div className="flex items-start gap-space-md">
                      <input
                        checked={savingMode === "flexible"}
                        className="mt-1 w-4 h-4 text-primary focus:ring-primary accent-primary"
                        name="saving-mode"
                        type="radio"
                        value="flexible"
                        onChange={() => setSavingMode("flexible")}
                      />
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="font-title-md text-title-md text-on-surface font-bold">Épargne Flexible</span>
                          <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-semibold">
                            Taux 2.5%
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          Disponible 24h/24 sans aucune pénalité. Retraits libres instantanés vers Mobile Money. Recommandé pour imprévus médicaux et pépins du quotidien.
                        </p>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-secondary text-2xl self-end md:self-center shrink-0">all_inclusive</span>
                  </label>

                  {/* OPTION 2: Épargne Objectif */}
                  <label
                    className={`mode-card cursor-pointer p-space-md rounded-2xl transition-all flex flex-col md:flex-row items-start justify-between gap-space-md ${
                      savingMode === "objectif"
                        ? "bg-surface-container-lowest shadow-md ring-2 ring-primary/30"
                        : "bg-surface-container-low hover:bg-surface-container"
                    }`}
                  >
                    <div className="flex items-start gap-space-md">
                      <input
                        checked={savingMode === "objectif"}
                        className="mt-1 w-4 h-4 text-primary focus:ring-primary accent-primary"
                        name="saving-mode"
                        type="radio"
                        value="objectif"
                        onChange={() => setSavingMode("objectif")}
                      />
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="font-title-md text-title-md text-on-surface font-bold">Épargne Objectif</span>
                          <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                            Taux 4.0%
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          Verrouillée jusqu&apos;à l&apos;atteinte complète des 100% de la cible financière. Déblocage automatique dès que les {formatNumber(targetAmount)} FCFA sont réunis.
                        </p>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-primary text-2xl self-end md:self-center shrink-0">flag</span>
                  </label>

                  {/* OPTION 3: Épargne Bloquée */}
                  <label
                    className={`mode-card cursor-pointer p-space-md rounded-2xl transition-all flex flex-col gap-space-md ${
                      savingMode === "bloquee"
                        ? "bg-surface-container-lowest shadow-md ring-2 ring-primary/30"
                        : "bg-surface-container-low hover:bg-surface-container"
                    }`}
                  >
                    <div className="flex flex-col md:flex-row items-start justify-between gap-space-md">
                      <div className="flex items-start gap-space-md">
                        <input
                          checked={savingMode === "bloquee"}
                          className="mt-1 w-4 h-4 text-primary focus:ring-primary accent-primary"
                          name="saving-mode"
                          type="radio"
                          value="bloquee"
                          onChange={() => setSavingMode("bloquee")}
                        />
                        <div className="flex flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-title-md text-title-md text-primary font-extrabold">Épargne Bloquée à Terme</span>
                            <span className="px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-extrabold uppercase tracking-wide">
                              +5.5% Bonifiés
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                              Recommandé pour la discipline
                            </span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant pt-1">
                            Fonds immobilisés jusqu&apos;à une date définie d&apos;un commun accord. Dissuasion maximale face aux sollicitations extérieures imprévues.
                          </p>
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-primary-container text-2xl self-end md:self-center shrink-0">
                        lock_clock
                      </span>
                    </div>

                    {/* Sub-panel for Locked Dates & Terms */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md p-space-md rounded-xl bg-surface-container-low">
                      <div className="flex flex-col gap-space-xs">
                        <label
                          className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold"
                          htmlFor="lock-date"
                        >
                          Date d&apos;échéance du déblocage
                        </label>
                        <div className="relative">
                          <input
                            className="w-full px-space-md py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-title-md text-title-md font-semibold focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                            id="lock-date"
                            type="date"
                            value={lockDate}
                            onChange={(e) => setLockDate(e.target.value)}
                          />
                        </div>
                        <span className="font-label-sm text-label-sm text-primary font-bold">
                          Durée de verrouillage : 90 jours fermes
                        </span>
                      </div>
                      <div className="flex flex-col justify-center gap-1 p-space-sm rounded-xl bg-surface-container-lowest">
                        <div className="flex items-center gap-1.5 text-error font-label-sm text-label-sm font-bold">
                          <span className="material-symbols-outlined text-base">warning</span>
                          <span>Clause de rupture anticipée</span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant text-[11px] leading-relaxed">
                          Tout déblocage d&apos;urgence avant le 28/02/2025 entraîne l&apos;annulation des intérêts bonifiés et 3% de frais de gestion administrative.
                        </p>
                      </div>
                    </div>
                  </label>
                </div>
              </motion.div>

              {/* SECTION D: RECURRING CONTRIBUTION & MOBILE MONEY CHANNEL */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.25 }}
                className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col gap-space-md"
              >
                <div className="flex items-center justify-between pb-space-xs">
                  <div className="flex items-center gap-space-sm">
                    <span className="w-8 h-8 rounded-xl bg-primary-container text-on-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-lg">autorenew</span>
                    </span>
                    <div>
                      <h2 className="font-title-lg text-title-lg text-on-surface font-bold leading-tight">
                        Programmation du Versement (Optionnel)
                      </h2>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Automatisez vos dépôts pour atteindre votre objectif sans effort mental
                      </p>
                    </div>
                  </div>
                  <span className="font-label-sm text-label-sm text-primary font-bold bg-secondary-fixed px-space-sm py-1 rounded-full uppercase tracking-wider">
                    Zéro oubli
                  </span>
                </div>

                {/* Frequency Selector */}
                <div className="grid grid-cols-3 gap-space-sm p-1 bg-surface-container-low rounded-xl">
                  {[
                    { id: "mensuel" as const, label: "Mensuel (Le 5)" },
                    { id: "hebdo" as const, label: "Hebdomadaire" },
                    { id: "libre" as const, label: "Dépôt libre" },
                  ].map((f) => {
                    const active = frequency === f.id;
                    return (
                      <button
                        key={f.id}
                        className={`freq-btn py-2 px-space-sm rounded-lg font-label-md text-label-md transition-all text-center ${
                          active
                            ? "bg-surface-container-lowest shadow-sm text-on-surface font-bold"
                            : "text-on-surface-variant hover:text-on-surface"
                        }`}
                        type="button"
                        onClick={() => setFrequency(f.id)}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>

                {/* Recurrent Amount & Payment Method Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md pt-space-xs">
                  <div className="flex flex-col gap-space-xs">
                    <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="recurrent-val">
                      Montant prélevé à chaque cycle
                    </label>
                    <div className="relative">
                      <input
                        className="w-full pl-4 pr-24 py-3 rounded-xl bg-surface-container-low text-on-surface font-currency-md text-currency-md font-bold focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                        id="recurrent-val"
                        type="text"
                        value={formatNumber(recurrentAmount)}
                        onChange={(e) => setRecurrentAmount(parseAmount(e.target.value))}
                      />
                      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant font-label-md text-label-md font-semibold">
                        FCFA / mois
                      </span>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Soit {recurrentAmount > 0 ? Math.max(1, Math.ceil(targetAmount / recurrentAmount)) : 5} prélèvements réguliers pour atteindre la cible.
                    </span>
                  </div>

                  {/* Mobile Money Channel Radio Options */}
                  <div className="flex flex-col gap-space-xs">
                    <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
                      Canal Mobile Money par défaut
                    </label>
                    <div className="grid grid-cols-2 gap-space-sm">
                      {/* MTN Mobile Money */}
                      <label className="cursor-pointer p-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-between transition-all">
                        <div className="flex items-center gap-space-xs">
                          <input
                            checked={momoChannel === "mtn"}
                            className="text-primary focus:ring-primary accent-primary"
                            name="momo-channel"
                            type="radio"
                            value="mtn"
                            onChange={() => setMomoChannel("mtn")}
                          />
                          <div className="flex flex-col">
                            <span className="font-label-md text-label-md text-on-surface font-bold">MTN MoMo</span>
                            <span className="font-label-sm text-label-sm text-on-surface-variant">67•••91</span>
                          </div>
                        </div>
                        <span
                          className={`w-3 h-3 rounded-full ${
                            momoChannel === "mtn" ? "bg-secondary-fixed" : "bg-surface-container-high"
                          }`}
                        ></span>
                      </label>

                      {/* Orange Money */}
                      <label className="cursor-pointer p-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container flex items-center justify-between transition-all">
                        <div className="flex items-center gap-space-xs">
                          <input
                            checked={momoChannel === "orange"}
                            className="text-primary focus:ring-primary accent-primary"
                            name="momo-channel"
                            type="radio"
                            value="orange"
                            onChange={() => setMomoChannel("orange")}
                          />
                          <div className="flex flex-col">
                            <span className="font-label-md text-label-md text-on-surface font-bold">Orange MoMo</span>
                            <span className="font-label-sm text-label-sm text-on-surface-variant">69•••42</span>
                          </div>
                        </div>
                        <span
                          className={`w-3 h-3 rounded-full ${
                            momoChannel === "orange" ? "bg-secondary-fixed" : "bg-surface-container-high"
                          }`}
                        ></span>
                      </label>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* FEEDBACK MESSAGE */}
              <AnimatePresence>
                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`p-space-md rounded-xl font-label-md text-label-md flex items-center gap-space-xs ${
                      feedback.type === "error"
                        ? "bg-error-container text-on-error-container"
                        : "bg-secondary-fixed text-on-secondary-fixed font-bold"
                    }`}
                  >
                    <span className="material-symbols-outlined text-lg">
                      {feedback.type === "error" ? "error" : "check_circle"}
                    </span>
                    <span>{feedback.message}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* BOTTOM WIZARD NAVIGATION BAR */}
              <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-xs pb-space-xl">
                <Link
                  href="/dossiers"
                  className="px-space-lg py-space-sm rounded-xl bg-surface-container-low text-on-surface font-label-lg text-label-lg hover:bg-surface-container transition-all flex items-center gap-space-xs"
                >
                  <span className="material-symbols-outlined text-lg leading-none">arrow_back</span>
                  <span>Retour aux dossiers</span>
                </Link>
                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={submitting}
                  className="px-space-xl py-space-sm rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-bold hover:bg-primary-container shadow-md hover:shadow-lg transition-all flex items-center gap-space-sm cursor-pointer disabled:opacity-60"
                  id="btn-submit-wizard"
                  type="submit"
                >
                  <span>{submitting ? "Création en cours..." : "Créer le dossier & la tirelire"}</span>
                  <span className="material-symbols-outlined text-lg leading-none">check_circle</span>
                </motion.button>
              </div>
            </form>

            {/* LIVE PREVIEW COLUMN (35% on Desktop - Sticky) */}
            <aside className="lg:col-span-4 lg:sticky lg:top-20 flex flex-col gap-space-md">
              <div className="flex items-center justify-between px-space-xs">
                <span className="font-label-md text-label-md text-on-surface font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>
                  Aperçu en direct
                </span>
                <span className="font-label-sm text-label-sm text-primary font-bold px-2 py-0.5 rounded-full bg-secondary-fixed">
                  Mise à jour instantanée
                </span>
              </div>

              {/* SIMULATED DASHBOARD TIRELIRE CARD */}
              <motion.div
                layout
                className="rounded-2xl bg-surface-container-lowest shadow-md overflow-hidden transition-all duration-300"
              >
                {/* Top Accent Header Banner */}
                <div className="p-space-md bg-gradient-to-r from-primary via-primary-container to-secondary text-on-primary relative">
                  <div className="flex items-center justify-between mb-space-xs">
                    <span
                      className="px-space-xs py-0.5 rounded-full bg-surface-container-lowest text-primary font-label-sm text-label-sm font-extrabold uppercase tracking-wide shadow-sm flex items-center gap-1"
                      id="preview-badge"
                    >
                      <span className="material-symbols-outlined text-xs">{currentRate.icon}</span>
                      {currentRate.badge}
                    </span>
                    <span className="font-label-sm text-label-sm text-on-primary-container font-semibold">Tirelire #04</span>
                  </div>
                  <h3 className="font-title-lg text-title-lg font-bold text-on-primary truncate" id="preview-title">
                    {tirelireName.trim() || "Sans titre"}
                  </h3>
                  <span className="font-body-sm text-body-sm text-on-primary-container flex items-center gap-1 mt-0.5" id="preview-folder">
                    <span className="material-symbols-outlined text-sm">folder</span>
                    Dossier : {displayFolder}
                  </span>
                </div>

                {/* Card Content Body */}
                <div className="p-space-lg flex flex-col gap-space-md">
                  <div className="flex flex-col gap-1">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Capital Accumulé</span>
                    <div className="flex items-baseline gap-space-xs">
                      <span className="font-currency-display text-currency-display text-on-surface font-extrabold">0</span>
                      <span className="font-currency-md text-currency-md text-on-surface-variant font-bold">
                        / <span id="preview-target">{formatNumber(targetAmount)}</span> FCFA
                      </span>
                    </div>
                  </div>

                  {/* Progress Track */}
                  <div className="flex flex-col gap-1.5">
                    <div className="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden">
                      <div className="w-0 h-full rounded-full bg-gradient-to-r from-primary to-tertiary-fixed transition-all duration-500"></div>
                    </div>
                    <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
                      <span>0% atteint</span>
                      <span className="text-primary font-semibold" id="preview-remaining">
                        Reste {formatNumber(targetAmount)} FCFA
                      </span>
                    </div>
                  </div>

                  {/* Projection & Yield Breakdown Box */}
                  <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col gap-space-xs">
                    <div className="flex items-center justify-between text-on-surface font-body-sm text-body-sm">
                      <span className="text-on-surface-variant">Taux bonifié annuel :</span>
                      <span className="font-bold text-primary" id="preview-rate">
                        {currentRate.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-on-surface font-body-sm text-body-sm">
                      <span className="text-on-surface-variant">Intérêts estimés à terme :</span>
                      <span className="font-bold text-secondary font-currency-md text-[15px]" id="preview-gain">
                        +{formatNumber(estimatedGain)} FCFA
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-on-surface font-body-sm text-body-sm">
                      <span className="text-on-surface-variant">Versements programmés :</span>
                      <span className="font-semibold text-on-surface" id="preview-installments">
                        {recurrentAmount > 0 ? Math.max(1, Math.ceil(targetAmount / recurrentAmount)) : 5} x {formatNumber(recurrentAmount)} FCFA
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-on-surface font-body-sm text-body-sm">
                      <span className="text-on-surface-variant">Échéance programmée :</span>
                      <span className="font-semibold text-on-surface" id="preview-date">
                        28 Février 2025
                      </span>
                    </div>
                  </div>

                  {/* Contextual Regulatory Badge */}
                  <div className="flex items-start gap-space-xs p-space-xs rounded-lg bg-surface-container text-on-surface">
                    <span className="material-symbols-outlined text-base text-primary shrink-0 mt-0.5">verified_user</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant text-[11px] leading-tight">
                      Fonds protégés sous séquestre réglementaire COBAC CEMAC avec traçabilité blockchain bancaire.
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* COACHING MOTIVATIONAL CARD */}
              <div className="rounded-2xl p-space-md bg-surface-container-low shadow-sm flex flex-col gap-space-xs relative overflow-hidden">
                <div className="flex items-center gap-space-xs text-primary font-label-md text-label-md font-bold">
                  <span className="material-symbols-outlined text-lg">psychology</span>
                  <span>Conseil Coach Kotis</span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  « Saviez-vous que les tirelires verrouillées à terme ont un taux d&apos;achèvement de <strong>94%</strong> contre seulement 41% pour l&apos;épargne non cloisonnée ? Cloisonner protège vos rêves d&apos;avenir. »
                </p>
              </div>

              {/* VISUAL WEALTH PROGRESSION ILLUSTRATION / PLACEHOLDER */}
              <div
                className="w-full h-32 rounded-2xl bg-cover bg-center overflow-hidden shadow-sm relative flex items-end p-space-md"
                style={{
                  backgroundImage:
                    "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAhXHGXc4FZvhbSi53NAbNae35l36iEqansnm3nhn_pYRA7iq2v8tbzTWBtX-4Cfx8mm5sxrgvFbFLOf9FE0bGUeOwcx-hJjT0XChhirTVNeECPWNHfFUJ81a6JQKHBpSKCyygnqKa3oVp6IgDxhlCY3TyE6KBPF4CF9ZWnLQvC4QHjWLH40ps2m5DrmxsBSz6xf38qYz3Nu61KszLlPy_E3o7JFm_1q5QsmVPlPA')",
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-on-surface/90 via-on-surface/30 to-transparent"></div>
                <div className="relative z-10 flex items-center justify-between w-full text-on-primary">
                  <span className="font-label-md text-label-md font-bold truncate">Objectif : Terrain Propriétaire</span>
                  <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-extrabold uppercase">
                    Cameroun
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
