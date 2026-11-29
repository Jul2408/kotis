"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { fadeUp, stagger } from "@/components/motion/MotionPrimitives";
import { useKotisStore } from "@/lib/store/kotis-store";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { useDossiers } from "@/lib/hooks/useDossiers";
import { isSupabaseClientConfigured } from "@/lib/supabase/client";

type CategoryFilter =
  | "all"
  | "habitat"
  | "famille"
  | "business"
  | "securite";

export default function DossiersPage() {
  const { user } = useSupabaseUser();
  const { dossiers: liveDossiers, tirelires: liveTirelires, loading: dossiersLoading } = useDossiers(user?.id ?? null);
  const customDossiers = useKotisStore((s) => s.customDossiers);
  const storeBalance = useKotisStore((s) => s.totalBalance);
  const isLiveMode = Boolean(user && isSupabaseClientConfigured());
  const totalBalance = isLiveMode
    ? liveDossiers.reduce((sum, d) => sum + d.currentAmount, 0)
    : storeBalance;
  const totalTarget = isLiveMode
    ? liveDossiers.reduce((sum, d) => sum + d.targetAmount, 0)
    : 435000 + customDossiers.reduce((s, d) => s + d.targetAmount, 0);
  const globalPct = totalTarget > 0 ? Math.min(100, Math.round((totalBalance / totalTarget) * 100)) : 0;
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showArchivedModal, setShowArchivedModal] = useState(false);

  const matchesSearch = (text: string) =>
    !searchQuery.trim() ||
    text.toLowerCase().includes(searchQuery.toLowerCase().trim());

  const showMaison =
    (selectedCategory === "all" || selectedCategory === "habitat") &&
    matchesSearch(
      "Projet Maison Immobilier Habitat Achat terrain titré maçonnerie Fondations Matériaux Plans architecte"
    );
  const showFamille =
    (selectedCategory === "all" || selectedCategory === "famille") &&
    matchesSearch(
      "Famille Enfants Éducation Prévoyance Scolarité Santé Pédiatrie"
    );
  const showBusiness =
    (selectedCategory === "all" || selectedCategory === "business") &&
    matchesSearch(
      "Business Commerce Entrepreneuriat Stock import conteneur Fond de roulement"
    );
  const showUrgence =
    (selectedCategory === "all" || selectedCategory === "securite") &&
    matchesSearch(
      "Fonds d'Urgence 100% Flexible Coussin de secours liquide Kotis Yield"
    );

  return (
    <AppShell>
      <div className="flex flex-col w-full">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="p-space-lg lg:p-space-xl flex flex-col gap-space-lg max-w-[1400px] mx-auto w-full"
        >
          {/* Section 1: Header Context & High-level actions */}
          <motion.div
            variants={fadeUp}
            className="flex flex-col md:flex-row md:items-end justify-between gap-space-md"
          >
            <div className="flex flex-col gap-space-xs max-w-2xl">
              <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
                <Link
                  href="/tableau-de-bord"
                  className="hover:text-primary transition-colors"
                >
                  Accueil
                </Link>
                <span className="material-symbols-outlined text-sm leading-none text-outline">
                  chevron_right
                </span>
                <span className="text-primary font-bold">Mes Dossiers</span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                Mes Dossiers de Projets
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                Tous vos projets réunis au même endroit. Organisez, cloisonnez
                et pilotez votre capital vers chacun de vos objectifs de vie en
                toute sérénité.
              </p>
            </div>
            <div className="flex items-center gap-space-sm flex-wrap shrink-0">
              <button
                onClick={() => setShowArchivedModal(true)}
                className="flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-surface-container-lowest text-on-surface font-label-lg text-label-lg shadow-sm hover:bg-surface-container-low transition-colors cursor-pointer"
                type="button"
              >
                <span className="material-symbols-outlined text-base leading-none text-on-surface-variant">
                  archive
                </span>
                <span>Archivés &amp; Clôturés</span>
                <span className="px-1.5 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm font-bold">
                  2
                </span>
              </button>
              <Link
                href="/dossiers/nouveau"
                className="flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-md hover:bg-primary-container hover:text-on-primary-container transition-all group"
              >
                <span className="material-symbols-outlined text-lg leading-none transition-transform group-hover:rotate-90">
                  add
                </span>
                <span>Créer un nouveau dossier</span>
              </Link>
            </div>
          </motion.div>

          {/* Section 2: Summary KPI Strip (Telemetry Bar) */}
          <motion.div
            variants={fadeUp}
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md"
          >
            {/* KPI 1 */}
            <div className="p-space-lg rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between relative overflow-hidden">
              <div className="flex items-start justify-between">
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                    Capital Global Alloué
                  </span>
                  <div className="flex items-baseline gap-space-xs mt-1">
                    <span className="font-currency-display text-headline-md font-extrabold text-on-surface">
                      {new Intl.NumberFormat("fr-FR").format(totalBalance)}
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant font-bold">
                      FCFA
                    </span>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-xl">
                    account_balance
                  </span>
                </div>
              </div>
              <div className="mt-space-md flex flex-col gap-1.5">
                <div className="flex items-center justify-between font-label-sm text-label-sm">
                  <span className="text-on-surface-variant">
                    Cible cumulée : {new Intl.NumberFormat("fr-FR").format(totalTarget)} FCFA
                  </span>
                  <span className="font-bold text-primary">{globalPct}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-secondary-fixed-dim"
                    style={{ width: `${globalPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* KPI 2 */}
            <div className="p-space-lg rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                    Dossiers Actifs
                  </span>
                  <div className="flex items-baseline gap-space-xs mt-1">
                    <span className="font-headline-md text-headline-md font-bold text-on-surface">
                      {isLiveMode ? liveDossiers.length : 4 + customDossiers.length}
                    </span>
                    <span className="font-label-md text-label-md text-on-surface-variant font-medium">
                      dossiers en cours
                    </span>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-on-surface">
                  <span className="material-symbols-outlined text-xl">
                    folder_shared
                  </span>
                </div>
              </div>
              <div className="mt-space-md flex items-center gap-1.5 flex-wrap">
                <span className="px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm font-semibold">
                  1 Habitat
                </span>
                <span className="px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm font-semibold">
                  1 Famille
                </span>
                <span className="px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm font-semibold">
                  1 Business
                </span>
                <span className="px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm font-semibold">
                  1 Sécurité
                </span>
              </div>
            </div>

            {/* KPI 3 */}
            <div className="p-space-lg rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                    Tirelires Segmentées
                  </span>
                  <div className="flex items-baseline gap-space-xs mt-1">
                    <span className="font-headline-md text-headline-md font-bold text-on-surface">
                      8
                    </span>
                    <span className="font-label-md text-label-md text-on-surface-variant font-medium">
                      compartiments
                    </span>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-secondary-fixed/30 flex items-center justify-center text-on-secondary-fixed-variant">
                  <span className="material-symbols-outlined text-xl">
                    savings
                  </span>
                </div>
              </div>
              <div className="mt-space-md flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm pt-2">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-secondary" />
                  <span>3 Flexibles</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-tertiary" />
                  <span>3 Objectifs</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-error" />
                  <span>2 Bloquées</span>
                </div>
              </div>
            </div>

            {/* KPI 4 */}
            <div className="p-space-lg rounded-xl bg-gradient-to-br from-inverse-surface to-on-surface text-inverse-on-surface shadow-md flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -right-4 -bottom-4 w-28 h-28 rounded-full bg-primary/20 blur-2xl pointer-events-none" />
              <div className="flex items-start justify-between relative z-10">
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-inverse-on-surface/70">
                    Prochain Déblocage
                  </span>
                  <div className="flex items-baseline gap-space-xs mt-1">
                    <span className="font-title-lg text-title-lg font-bold text-inverse-on-surface">
                      30 nov. 2024
                    </span>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-surface-container-lowest/10 backdrop-blur-md flex items-center justify-center text-tertiary-fixed">
                  <span className="material-symbols-outlined text-xl">
                    lock_clock
                  </span>
                </div>
              </div>
              <div className="mt-space-md relative z-10 flex items-center justify-between text-inverse-on-surface/80 font-label-sm text-label-sm">
                <span className="truncate">
                  Tirelire Stock initial — Business
                </span>
                <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed/20 text-tertiary-fixed font-bold leading-none shrink-0">
                  J-18
                </span>
              </div>
            </div>
          </motion.div>

          {/* Section 3: Filter & Control Toolbar */}
          <motion.div
            variants={fadeUp}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md bg-surface-container-lowest p-space-md rounded-xl shadow-sm"
          >
            {/* Search Input */}
            <div className="relative w-full lg:w-96">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg pointer-events-none">
                search
              </span>
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-surface-container-low text-on-surface placeholder:text-on-surface-variant font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                placeholder="Rechercher par nom de dossier, tag ou tirelire..."
                type="text"
              />
            </div>

            {/* Categories horizontal scroll */}
            <div className="flex items-center gap-space-xs overflow-x-auto pb-1 lg:pb-0">
              {(
                [
                  { id: "all", label: "Tous les dossiers (4)" },
                  { id: "habitat", label: "Immobilier & Habitat (1)" },
                  { id: "famille", label: "Famille & Éducation (1)" },
                  { id: "business", label: "Business & Activités (1)" },
                  { id: "securite", label: "Sécurité & Prévoyance (1)" },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={
                    selectedCategory === cat.id
                      ? "px-space-md py-1.5 rounded-full bg-primary text-on-primary font-label-md text-label-md whitespace-nowrap shadow-sm hover:opacity-95 transition-all"
                      : "px-space-md py-1.5 rounded-full bg-surface-container-high text-on-surface-variant hover:bg-surface-container font-label-md text-label-md whitespace-nowrap transition-colors"
                  }
                  type="button"
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Sort & Display options */}
            <div className="flex items-center gap-space-sm justify-end shrink-0">
              <div className="flex items-center gap-1.5 px-space-sm py-1.5 rounded-xl bg-surface-container-low text-on-surface font-label-sm text-label-sm">
                <span className="material-symbols-outlined text-base text-on-surface-variant leading-none">
                  sort
                </span>
                <select
                  aria-label="Trier les dossiers"
                  className="bg-transparent text-on-surface font-semibold focus:outline-none cursor-pointer"
                >
                  <option>Priorité &amp; Progression</option>
                  <option>Montant le plus élevé</option>
                  <option>Récemment alimenté</option>
                  <option>Date d&apos;échéance proche</option>
                </select>
              </div>
              <div className="flex items-center bg-surface-container-low p-1 rounded-xl">
                <button
                  onClick={() => setViewMode("grid")}
                  aria-label="Affichage en grille"
                  className={`p-1 rounded-lg transition-colors ${
                    viewMode === "grid"
                      ? "bg-surface-container-lowest text-primary shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                  type="button"
                >
                  <span className="material-symbols-outlined text-lg leading-none">
                    grid_view
                  </span>
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  aria-label="Affichage en liste"
                  className={`p-1 rounded-lg transition-colors ${
                    viewMode === "list"
                      ? "bg-surface-container-lowest text-primary shadow-sm"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                  type="button"
                >
                  <span className="material-symbols-outlined text-lg leading-none">
                    view_list
                  </span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Section 4: Rich Grid of Folder Cards */}
          <motion.div
            variants={fadeUp}
            className={`grid gap-space-lg ${
              viewMode === "grid" ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
            }`}
          >
            {/* Dossiers Supabase (mode connecté) */}
            {isLiveMode ? (
              dossiersLoading ? (
                <div className="col-span-full p-8 rounded-2xl bg-surface-container-lowest text-center text-on-surface-variant">
                  Chargement de vos dossiers...
                </div>
              ) : liveDossiers.length === 0 ? (
                <div className="col-span-full p-10 rounded-2xl bg-surface-container-lowest border border-outline-variant/50 text-center space-y-3">
                  <span className="material-symbols-outlined text-4xl text-primary">folder_open</span>
                  <h2 className="font-title-lg text-title-lg font-bold text-on-surface">Aucun dossier d&apos;épargne</h2>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-md mx-auto">
                    Créez votre premier projet (maison, commerce, famille, urgence) pour organiser votre épargne.
                  </p>
                  <Link
                    href="/dossiers/nouveau"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-lg font-bold"
                  >
                    + Créer mon premier dossier
                  </Link>
                </div>
              ) : (
                liveDossiers
                  .filter((d) => matchesSearch(`${d.title} ${d.category} ${d.description}`))
                  .map((d) => {
                    const pct = d.targetAmount > 0 ? Math.min(100, Math.round((d.currentAmount / d.targetAmount) * 100)) : 0;
                    const format = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
                    const subTirelires = liveTirelires.filter((t) => t.dossierSlug === d.id);
                    return (
                      <motion.div
                        key={d.id}
                        whileHover={{ y: -2 }}
                        className="p-space-lg rounded-xl bg-surface-container-lowest shadow-md border border-outline-variant/40 flex flex-col justify-between transition-all hover:shadow-xl"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-space-sm mb-space-md">
                            <div className="flex items-center gap-space-sm">
                              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                <span className="material-symbols-outlined text-2xl">folder_special</span>
                              </div>
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h2 className="font-title-lg text-title-lg text-on-surface font-bold">{d.title}</h2>
                                  <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold">
                                    {d.category}
                                  </span>
                                </div>
                                <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                                  {subTirelires.length} tirelire(s) · Échéance : {d.dueDate}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="p-space-md rounded-xl bg-surface-container-low mb-space-md flex flex-col gap-space-xs">
                            <div className="flex items-end justify-between">
                              <div>
                                <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Solde</span>
                                <p className="font-headline-md text-headline-md font-bold text-on-surface">
                                  {format(d.currentAmount)} FCFA
                                </p>
                              </div>
                              <div className="text-right">
                                <span className="font-label-sm text-label-sm text-on-surface-variant">Objectif : {format(d.targetAmount)} FCFA</span>
                                <p className="font-label-md text-label-md font-bold text-primary">{pct}% atteint</p>
                              </div>
                            </div>
                            <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                              <div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary-fixed-dim" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-space-sm pt-space-sm border-t border-outline-variant/40">
                          <Link
                            href={`/depots-retraits?dossier=${encodeURIComponent(d.slug)}`}
                            className="px-space-md py-2 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-on-primary font-label-md text-label-md font-bold transition-colors"
                          >
                            + Déposer
                          </Link>
                          <Link
                            href={`/dossiers/${d.slug}`}
                            className="px-space-md py-2 rounded-xl bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md font-bold transition-colors flex items-center gap-1"
                          >
                            <span>Ouvrir le dossier</span>
                            <span className="material-symbols-outlined text-base">arrow_forward</span>
                          </Link>
                        </div>
                      </motion.div>
                    );
                  })
              )
            ) : (
            <>
            {/* Dossiers créés par l'utilisateur (mode démo) */}
            {customDossiers
              .filter((d) => matchesSearch(`${d.title} ${d.category} ${d.tirelireName}`))
              .map((d) => {
                const pct =
                  d.targetAmount > 0
                    ? Math.min(100, Math.round((d.currentAmount / d.targetAmount) * 100))
                    : 0;
                const format = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
                return (
                  <motion.div
                    key={d.id}
                    whileHover={{ y: -2 }}
                    className="p-space-lg rounded-xl bg-surface-container-lowest shadow-md border-2 border-primary/25 flex flex-col justify-between transition-all hover:shadow-xl"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-space-sm mb-space-md">
                        <div className="flex items-center gap-space-sm">
                          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-2xl">folder_special</span>
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h2 className="font-title-lg text-title-lg text-on-surface font-bold">
                                {d.title}
                              </h2>
                              <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold">
                                {d.category}
                              </span>
                            </div>
                            <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 line-clamp-1">
                              Tirelire : {d.tirelireName}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="p-space-md rounded-xl bg-surface-container-low mb-space-md flex flex-col gap-space-xs">
                        <div className="flex items-end justify-between">
                          <div>
                            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                              Solde disponible
                            </span>
                            <div className="flex items-baseline gap-1">
                              <span className="font-headline-md text-headline-md font-bold text-on-surface">
                                {format(d.currentAmount)}
                              </span>
                              <span className="font-label-sm text-label-sm text-on-surface-variant font-bold">
                                FCFA
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-label-sm text-label-sm text-on-surface-variant">
                              Objectif : {format(d.targetAmount)} FCFA
                            </span>
                            <p className="font-label-md text-label-md font-bold text-primary">
                              {pct}% atteint
                            </p>
                          </div>
                        </div>
                        <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-primary to-secondary-fixed-dim"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-space-sm pt-space-sm border-t border-outline-variant/40">
                      <Link
                        href={`/depots-retraits?dossier=${encodeURIComponent(d.slug)}`}
                        className="px-space-md py-2 rounded-xl bg-primary/10 text-primary hover:bg-primary hover:text-on-primary font-label-md text-label-md font-bold transition-colors"
                      >
                        + Déposer
                      </Link>
                      <Link
                        href={`/dossiers/${d.slug}`}
                        className="px-space-md py-2 rounded-xl bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md font-bold transition-colors flex items-center gap-1"
                      >
                        <span>Ouvrir le dossier</span>
                        <span className="material-symbols-outlined text-base">arrow_forward</span>
                      </Link>
                    </div>
                  </motion.div>
                );
              })}

            {/* FOLDER CARD 1: Projet Maison */}
            {showMaison && (
              <motion.div
                whileHover={{ y: -2 }}
                className="p-space-lg rounded-xl bg-surface-container-lowest shadow-md flex flex-col justify-between transition-all hover:shadow-xl"
              >
                <div>
                  <div className="flex items-start justify-between gap-space-sm mb-space-md">
                    <div className="flex items-center gap-space-sm">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-2xl">
                          cottage
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="font-title-lg text-title-lg text-on-surface font-bold">
                            Projet Maison
                          </h2>
                          <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
                            Immobilier &amp; Habitat
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 line-clamp-1">
                          Achat terrain titré &amp; travaux de maçonnerie phase 1
                        </p>
                      </div>
                    </div>
                    <button
                      aria-label="Actions du projet Maison"
                      className="p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-lg leading-none">
                        more_vert
                      </span>
                    </button>
                  </div>

                  {/* Financial status overview */}
                  <div className="p-space-md rounded-xl bg-surface-container-low mb-space-md flex flex-col gap-space-xs">
                    <div className="flex items-end justify-between">
                      <div>
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                          Solde disponible
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="font-headline-md text-headline-md font-bold text-on-surface">
                            145 000
                          </span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant font-bold">
                            FCFA
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          Objectif cible
                        </span>
                        <p className="font-title-md text-title-md font-semibold text-on-surface">
                          300 000 FCFA
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-col gap-1">
                      <div className="flex items-center justify-between font-label-sm text-label-sm">
                        <span className="font-bold text-primary">
                          48% complété
                        </span>
                        <span className="text-on-surface-variant">
                          Reste 155 000 FCFA
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary to-secondary-fixed"
                          style={{ width: "48%" }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Sub-tirelires breakdown list */}
                  <div className="flex flex-col gap-2 mb-space-lg">
                    <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant px-1 font-semibold uppercase tracking-wider">
                      <span>Compartiments du dossier (3 tirelires)</span>
                      <span>Progression</span>
                    </div>
                    {/* Sub tirelire 1 */}
                    <Link
                      href="/dossiers/projet-maison/fondations"
                      className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-lowest shadow-sm hover:bg-surface-container-low transition-colors"
                    >
                      <div className="flex items-center gap-space-sm">
                        <span
                          className="material-symbols-outlined text-base text-error leading-none"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          lock
                        </span>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-semibold text-on-surface">
                            Fondations &amp; Gros-œuvre
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            Bloquée jusqu&apos;au 15 Déc. 2024
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-md text-right">
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-bold text-on-surface">
                            85 000 FCFA
                          </span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">
                            sur 150 000 FCFA
                          </span>
                        </div>
                        <div className="w-12 h-1.5 rounded-full bg-surface-container overflow-hidden">
                          <div
                            className="h-full bg-error rounded-full"
                            style={{ width: "57%" }}
                          />
                        </div>
                      </div>
                    </Link>
                    {/* Sub tirelire 2 */}
                    <div className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-lowest shadow-sm hover:bg-surface-container-low transition-colors">
                      <div className="flex items-center gap-space-sm">
                        <span
                          className="material-symbols-outlined text-base text-tertiary leading-none"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          track_changes
                        </span>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-semibold text-on-surface">
                            Matériaux &amp; Ciment
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            Épargne Objectif
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-md text-right">
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-bold text-on-surface">
                            40 000 FCFA
                          </span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">
                            sur 100 000 FCFA
                          </span>
                        </div>
                        <div className="w-12 h-1.5 rounded-full bg-surface-container overflow-hidden">
                          <div
                            className="h-full bg-tertiary rounded-full"
                            style={{ width: "40%" }}
                          />
                        </div>
                      </div>
                    </div>
                    {/* Sub tirelire 3 */}
                    <div className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-lowest shadow-sm hover:bg-surface-container-low transition-colors">
                      <div className="flex items-center gap-space-sm">
                        <span
                          className="material-symbols-outlined text-base text-primary leading-none"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          check_circle
                        </span>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-semibold text-on-surface">
                            Plans architecte &amp; Géomètre
                          </span>
                          <span className="font-body-sm text-body-sm text-secondary font-medium">
                            Objectif atteint à 100%
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-md text-right">
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-bold text-primary">
                            20 000 FCFA
                          </span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">
                            sur 20 000 FCFA
                          </span>
                        </div>
                        <div className="w-12 h-1.5 rounded-full bg-secondary-fixed overflow-hidden">
                          <div className="h-full bg-primary rounded-full w-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Card Footer */}
                <div className="flex items-center justify-between pt-space-sm bg-surface-container-low/50 -mx-space-lg -mb-space-lg p-space-lg rounded-b-xl">
                  <div className="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-base leading-none text-primary">
                      payments
                    </span>
                    <span>
                      Dernier dépôt :{" "}
                      <strong className="text-on-surface font-medium">
                        Hier (MTN MoMo)
                      </strong>
                    </span>
                  </div>
                  <Link
                    href="/dossiers/projet-maison"
                    className="flex items-center gap-1.5 px-space-md py-1.5 rounded-lg bg-surface-container-highest text-on-surface hover:bg-primary hover:text-on-primary font-label-md text-label-md font-semibold transition-all"
                  >
                    <span>Ouvrir le dossier</span>
                    <span className="material-symbols-outlined text-base leading-none">
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </motion.div>
            )}

            {/* FOLDER CARD 2: Famille & Enfants */}
            {showFamille && (
              <motion.div
                whileHover={{ y: -2 }}
                className="p-space-lg rounded-xl bg-surface-container-lowest shadow-md flex flex-col justify-between transition-all hover:shadow-xl"
              >
                <div>
                  <div className="flex items-start justify-between gap-space-sm mb-space-md">
                    <div className="flex items-center gap-space-sm">
                      <div className="w-12 h-12 rounded-xl bg-surface-container-highest text-on-surface flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-2xl">
                          family_restroom
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="font-title-lg text-title-lg text-on-surface font-bold">
                            Famille &amp; Enfants
                          </h2>
                          <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm font-semibold">
                            Éducation &amp; Prévoyance
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 line-clamp-1">
                          Frais de scolarité, rentrée académique et budget
                          médical
                        </p>
                      </div>
                    </div>
                    <button
                      aria-label="Actions du projet Famille et Enfants"
                      className="p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-lg leading-none">
                        more_vert
                      </span>
                    </button>
                  </div>

                  {/* Financial overview */}
                  <div className="p-space-md rounded-xl bg-surface-container-low mb-space-md flex flex-col gap-space-xs">
                    <div className="flex items-end justify-between">
                      <div>
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                          Solde disponible
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="font-headline-md text-headline-md font-bold text-on-surface">
                            45 000
                          </span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant font-bold">
                            FCFA
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          Objectif cible
                        </span>
                        <p className="font-title-md text-title-md font-semibold text-on-surface">
                          60 000 FCFA
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-col gap-1">
                      <div className="flex items-center justify-between font-label-sm text-label-sm">
                        <span className="font-bold text-secondary">
                          75% complété
                        </span>
                        <span className="text-on-surface-variant">
                          Reste 15 000 FCFA
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-secondary to-tertiary-fixed"
                          style={{ width: "75%" }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Sub-tirelires breakdown list */}
                  <div className="flex flex-col gap-2 mb-space-lg">
                    <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant px-1 font-semibold uppercase tracking-wider">
                      <span>Compartiments (2 tirelires)</span>
                      <Link
                        href="/dossiers/nouveau"
                        className="text-primary hover:underline font-bold normal-case flex items-center gap-0.5"
                      >
                        <span className="material-symbols-outlined text-xs">
                          add
                        </span>{" "}
                        Nouvelle tirelire
                      </Link>
                    </div>
                    <div className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-lowest shadow-sm hover:bg-surface-container-low transition-colors">
                      <div className="flex items-center gap-space-sm">
                        <span
                          className="material-symbols-outlined text-base text-tertiary leading-none"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          school
                        </span>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-semibold text-on-surface">
                            Scolarité Tranche 2
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            Objectif Échéance Jan. 2025
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-md text-right">
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-bold text-on-surface">
                            30 000 FCFA
                          </span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">
                            sur 40 000 FCFA
                          </span>
                        </div>
                        <div className="w-12 h-1.5 rounded-full bg-surface-container overflow-hidden">
                          <div
                            className="h-full bg-tertiary rounded-full"
                            style={{ width: "75%" }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-lowest shadow-sm hover:bg-surface-container-low transition-colors">
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-base text-secondary leading-none">
                          water_drop
                        </span>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-semibold text-on-surface">
                            Santé &amp; Pédiatrie
                          </span>
                          <span className="font-body-sm text-body-sm text-secondary font-medium">
                            Flexible 24/7 sans pénalité
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-md text-right">
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-bold text-on-surface">
                            15 000 FCFA
                          </span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">
                            sur 20 000 FCFA
                          </span>
                        </div>
                        <div className="w-12 h-1.5 rounded-full bg-surface-container overflow-hidden">
                          <div
                            className="h-full bg-secondary rounded-full"
                            style={{ width: "75%" }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-space-sm bg-surface-container-low/50 -mx-space-lg -mb-space-lg p-space-lg rounded-b-xl">
                  <div className="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-base leading-none text-secondary">
                      update
                    </span>
                    <span>Versement auto programmé le 28</span>
                  </div>
                  <Link
                    href="/dossiers/projet-maison"
                    className="flex items-center gap-1.5 px-space-md py-1.5 rounded-lg bg-surface-container-highest text-on-surface hover:bg-primary hover:text-on-primary font-label-md text-label-md font-semibold transition-all"
                  >
                    <span>Ouvrir le dossier</span>
                    <span className="material-symbols-outlined text-base leading-none">
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </motion.div>
            )}

            {/* FOLDER CARD 3: Business & Commerce */}
            {showBusiness && (
              <motion.div
                whileHover={{ y: -2 }}
                className="p-space-lg rounded-xl bg-surface-container-lowest shadow-md flex flex-col justify-between transition-all hover:shadow-xl"
              >
                <div>
                  <div className="flex items-start justify-between gap-space-sm mb-space-md">
                    <div className="flex items-center gap-space-sm">
                      <div className="w-12 h-12 rounded-xl bg-tertiary/10 text-tertiary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-2xl">
                          storefront
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="font-title-lg text-title-lg text-on-surface font-bold">
                            Business &amp; Commerce
                          </h2>
                          <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed/30 text-on-tertiary-fixed-variant font-label-sm text-label-sm font-semibold">
                            Entrepreneuriat
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 line-clamp-1">
                          Renouvellement stock de fin d&apos;année et trésorerie
                          tampon
                        </p>
                      </div>
                    </div>
                    <button
                      aria-label="Actions du projet Business et Commerce"
                      className="p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-lg leading-none">
                        more_vert
                      </span>
                    </button>
                  </div>

                  {/* Financial overview */}
                  <div className="p-space-md rounded-xl bg-surface-container-low mb-space-md flex flex-col gap-space-xs">
                    <div className="flex items-end justify-between">
                      <div>
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                          Solde disponible
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="font-headline-md text-headline-md font-bold text-on-surface">
                            35 000
                          </span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant font-bold">
                            FCFA
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          Objectif cible
                        </span>
                        <p className="font-title-md text-title-md font-semibold text-on-surface">
                          50 000 FCFA
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-col gap-1">
                      <div className="flex items-center justify-between font-label-sm text-label-sm">
                        <span className="font-bold text-tertiary">
                          70% complété
                        </span>
                        <span className="text-on-surface-variant">
                          Reste 15 000 FCFA
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-tertiary to-tertiary-fixed"
                          style={{ width: "70%" }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Sub-tirelires breakdown list */}
                  <div className="flex flex-col gap-2 mb-space-lg">
                    <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant px-1 font-semibold uppercase tracking-wider">
                      <span>Compartiments (2 tirelires)</span>
                      <span>Statut</span>
                    </div>
                    <div className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-lowest shadow-sm hover:bg-surface-container-low transition-colors">
                      <div className="flex items-center gap-space-sm">
                        <span
                          className="material-symbols-outlined text-base text-error leading-none"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          lock
                        </span>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-semibold text-on-surface">
                            Stock import conteneur
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            Bloquée jusqu&apos;au 30 Nov. 2024
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-sm text-right">
                        <span className="font-label-md text-label-md font-bold text-on-surface">
                          25 000 FCFA
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold">
                          Bloqué
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-lowest shadow-sm hover:bg-surface-container-low transition-colors">
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-base text-secondary leading-none">
                          account_balance_wallet
                        </span>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-semibold text-on-surface">
                            Fond de roulement express
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            Épargne Flexible
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-sm text-right">
                        <span className="font-label-md text-label-md font-bold text-on-surface">
                          10 000 FCFA
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                          Actif
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-space-sm bg-surface-container-low/50 -mx-space-lg -mb-space-lg p-space-lg rounded-b-xl">
                  <div className="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-base leading-none text-tertiary">
                      inventory_2
                    </span>
                    <span>Fournisseurs : Douala Port &amp; Cotonou</span>
                  </div>
                  <Link
                    href="/dossiers/projet-maison"
                    className="flex items-center gap-1.5 px-space-md py-1.5 rounded-lg bg-surface-container-highest text-on-surface hover:bg-primary hover:text-on-primary font-label-md text-label-md font-semibold transition-all"
                  >
                    <span>Ouvrir le dossier</span>
                    <span className="material-symbols-outlined text-base leading-none">
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </motion.div>
            )}

            {/* FOLDER CARD 4: Fonds d'Urgence */}
            {showUrgence && (
              <motion.div
                whileHover={{ y: -2 }}
                className="p-space-lg rounded-xl bg-surface-container-lowest shadow-md flex flex-col justify-between transition-all hover:shadow-xl"
              >
                <div>
                  <div className="flex items-start justify-between gap-space-sm mb-space-md">
                    <div className="flex items-center gap-space-sm">
                      <div className="w-12 h-12 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-2xl">
                          verified_user
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="font-title-lg text-title-lg text-on-surface font-bold">
                            Fonds d&apos;Urgence
                          </h2>
                          <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
                            100% Flexible
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 line-clamp-1">
                          Matelas de sécurité disponible 24h/24 sans pénalité en
                          cas d&apos;imprévu
                        </p>
                      </div>
                    </div>
                    <button
                      aria-label="Actions du fonds d'urgence"
                      className="p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-lg leading-none">
                        more_vert
                      </span>
                    </button>
                  </div>

                  {/* Financial overview */}
                  <div className="p-space-md rounded-xl bg-surface-container-low mb-space-md flex flex-col gap-space-xs">
                    <div className="flex items-end justify-between">
                      <div>
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                          Solde disponible
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="font-headline-md text-headline-md font-bold text-on-surface">
                            20 000
                          </span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant font-bold">
                            FCFA
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          Objectif cible
                        </span>
                        <p className="font-title-md text-title-md font-semibold text-on-surface">
                          25 000 FCFA
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-col gap-1">
                      <div className="flex items-center justify-between font-label-sm text-label-sm">
                        <span className="font-bold text-primary">
                          80% atteint
                        </span>
                        <span className="text-on-surface-variant">
                          Reste 5 000 FCFA
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary to-secondary"
                          style={{ width: "80%" }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Sub-tirelires breakdown list */}
                  <div className="flex flex-col gap-2 mb-space-lg">
                    <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant px-1 font-semibold uppercase tracking-wider">
                      <span>Compartiments (1 tirelire)</span>
                      <span>Intérêts</span>
                    </div>
                    <div className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-lowest shadow-sm hover:bg-surface-container-low transition-colors">
                      <div className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-base text-primary leading-none">
                          shield
                        </span>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-semibold text-on-surface">
                            Coussin de secours liquide
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            Retraits instantanés MoMo/OM
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-md text-right">
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-bold text-on-surface">
                            20 000 FCFA
                          </span>
                          <span className="font-label-sm text-label-sm text-secondary font-semibold">
                            +3.5% / an
                          </span>
                        </div>
                        <div className="w-12 h-1.5 rounded-full bg-surface-container overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full"
                            style={{ width: "80%" }}
                          />
                        </div>
                      </div>
                    </div>
                    {/* Rendement Card Micro Banner */}
                    <div className="p-space-sm rounded-lg bg-tertiary-fixed/20 flex items-center justify-between text-on-tertiary-fixed-variant">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-base text-tertiary">
                          trending_up
                        </span>
                        <span className="font-label-sm text-label-sm font-semibold">
                          Rémunération automatique des fonds non touchés
                        </span>
                      </div>
                      <span className="font-label-sm text-label-sm font-bold bg-surface-container-lowest px-2 py-0.5 rounded text-tertiary">
                        Kotis Yield
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-space-sm bg-surface-container-low/50 -mx-space-lg -mb-space-lg p-space-lg rounded-b-xl">
                  <div className="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-base leading-none text-primary">
                      bolt
                    </span>
                    <span>
                      Disponibilité :{" "}
                      <strong className="text-on-surface font-medium">
                        Immédiate sans préavis
                      </strong>
                    </span>
                  </div>
                  <Link
                    href="/dossiers/projet-maison"
                    className="flex items-center gap-1.5 px-space-md py-1.5 rounded-lg bg-surface-container-highest text-on-surface hover:bg-primary hover:text-on-primary font-label-md text-label-md font-semibold transition-all"
                  >
                    <span>Ouvrir le dossier</span>
                    <span className="material-symbols-outlined text-base leading-none">
                      arrow_forward
                    </span>
                  </Link>
                </div>
              </motion.div>
            )}
            </>
            )}
          </motion.div>

          {/* Section 5: Create a New Life Folder (Action Box / Bento Card) */}
          <motion.div
            variants={fadeUp}
            className="w-full p-space-xl rounded-xl bg-surface-container-lowest shadow-sm flex flex-col md:flex-row items-center justify-between gap-space-lg transition-all hover:shadow-md"
          >
            <div className="flex items-center gap-space-lg">
              <div className="w-16 h-16 rounded-xl bg-primary-fixed/30 text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-3xl">
                  add_box
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold w-max uppercase tracking-wider">
                  Nouveau projet de vie
                </span>
                <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                  Un nouveau cap à franchir ?
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-xl">
                  Voyage, achat de véhicule, tontine familiale, dot &amp;
                  mariage, ou investissement agricole. Cloisonnez votre capital
                  pour sécuriser sa concrétisation.
                </p>
              </div>
            </div>
            <Link
              href="/dossiers/nouveau"
              className="w-full md:w-auto px-space-xl py-space-md rounded-xl bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container font-label-lg text-label-lg font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-xl">
                folder_zip
              </span>
              <span>Créer un dossier personnalisé</span>
            </Link>
          </motion.div>

          {/* Section 6: Education & Quick Tips on Architecture */}
          <motion.div
            variants={fadeUp}
            className="p-space-lg rounded-xl bg-surface-container-low shadow-sm flex flex-col md:flex-row items-start gap-space-lg"
          >
            <div className="w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-sm">
              <span className="material-symbols-outlined text-2xl">
                lightbulb
              </span>
            </div>
            <div className="flex flex-col gap-space-xs flex-1">
              <h3 className="font-title-md text-title-md font-bold text-on-surface">
                Comment fonctionnent les dossiers d&apos;épargne chez Kotis ?
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Un <strong>Dossier</strong> représente un grand objectif de vie
                (ex: <em>Projet Maison</em>). À l&apos;intérieur, vous pouvez
                créer plusieurs <strong>Tirelires</strong> avec des règles
                financières distinctes : les tirelires{" "}
                <strong>Flexibles</strong> pour les dépenses imprévues ou
                courantes, les tirelires <strong>Objectifs</strong> pour
                épargner à votre rythme avec rappels intelligents, et les
                tirelires <strong>Bloquées</strong> avec un taux bonifié pour
                vous empêcher de céder aux tentations avant l&apos;échéance.
              </p>
            </div>
            <div className="flex items-center gap-space-md shrink-0 self-end md:self-center">
              <Link
                className="font-label-md text-label-md text-primary font-bold hover:underline flex items-center gap-1"
                href="/dossiers/projet-maison"
              >
                <span>Consulter le guide de gestion</span>
                <span className="material-symbols-outlined text-sm">
                  open_in_new
                </span>
              </Link>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Modale Archivés & Clôturés */}
      <AnimatePresence>
        {showArchivedModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowArchivedModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl bg-surface-container-lowest p-6 shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-outline-variant/40 pb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">archive</span>
                  <h3 className="font-title-lg text-title-lg font-bold text-on-surface">
                    Dossiers Archivés &amp; Clôturés (2)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowArchivedModal(false)}
                  className="p-1 rounded-lg hover:bg-surface-container text-on-surface-variant cursor-pointer"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-surface-container-low flex items-center justify-between">
                  <div>
                    <p className="font-title-md text-title-md font-bold text-on-surface">Achat Véhicule Familial</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Objectif atteint : 3 200 000 FCFA · Clôturé en Août 2026</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold">
                    100%
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-surface-container-low flex items-center justify-between">
                  <div>
                    <p className="font-title-md text-title-md font-bold text-on-surface">Rentrée Scolaire 2025</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Objectif atteint : 450 000 FCFA · Clôturé en Sept 2025</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold">
                    100%
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowArchivedModal(false)}
                className="w-full py-2.5 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-bold cursor-pointer"
              >
                Fermer
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
