"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { fadeUp, stagger } from "@/components/motion/MotionPrimitives";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { useDossiers } from "@/lib/hooks/useDossiers";
import { isSupabaseClientConfigured } from "@/lib/supabase/client";

function formatFCFA(val: number): string {
  return Math.round(val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export default function DossiersPage() {
  const { user } = useSupabaseUser();
  const { dossiers: liveDossiers, tirelires: liveTirelires, loading } = useDossiers(user?.id ?? null);
  const isLiveMode = Boolean(user && isSupabaseClientConfigured());

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const totalBalance = liveDossiers.reduce((sum, d) => sum + d.currentAmount, 0);
  const totalTarget = liveDossiers.reduce((sum, d) => sum + d.targetAmount, 0);
  const globalPct = totalTarget > 0 ? Math.min(100, Math.round((totalBalance / totalTarget) * 100)) : 0;

  const categories = ["all", ...Array.from(new Set(liveDossiers.map((d) => d.category).filter(Boolean)))];

  const filteredDossiers = liveDossiers.filter((d) => {
    const matchCat = selectedCategory === "all" || d.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q) ||
      (d.description || "").toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <AppShell>
      <div className="flex flex-col w-full min-h-screen bg-surface">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="p-space-lg lg:p-space-xl flex flex-col gap-space-lg max-w-[1400px] mx-auto w-full"
        >
          {/* Header */}
          <motion.div
            variants={fadeUp}
            className="flex flex-col md:flex-row md:items-end justify-between gap-space-md"
          >
            <div className="flex flex-col gap-space-xs max-w-2xl">
              <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
                <Link href="/tableau-de-bord" className="hover:text-primary transition-colors">
                  Accueil
                </Link>
                <span className="material-symbols-outlined text-sm leading-none text-outline">chevron_right</span>
                <span className="text-primary font-bold">Mes Dossiers</span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight">
                Mes Dossiers de Projets
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Organisez et suivez tous vos projets d&apos;épargne et tirelires en temps réel.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/depots-retraits"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-container text-on-surface font-label-md font-bold hover:bg-surface-container-high transition"
              >
                <span className="material-symbols-outlined text-lg">add_card</span>
                Alimenter
              </Link>
              <Link
                href="/dossiers/nouveau"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-on-primary font-label-md font-bold shadow-md hover:bg-primary-container transition"
              >
                <span className="material-symbols-outlined text-lg">create_new_folder</span>
                Nouveau dossier
              </Link>
            </div>
          </motion.div>

          {/* Summary Hero */}
          <motion.div
            variants={fadeUp}
            className="p-6 rounded-3xl bg-gradient-to-br from-[#061e28] via-[#005139] to-[#087f5b] text-white shadow-lg grid grid-cols-1 md:grid-cols-3 gap-6 items-center"
          >
            <div>
              <span className="text-xs uppercase tracking-wider text-[#94f6ca] font-bold">
                Total épargné ({liveDossiers.length} dossier{liveDossiers.length > 1 ? "s" : ""})
              </span>
              <p className="text-3xl font-extrabold mt-1">
                {formatFCFA(totalBalance)} <span className="text-sm text-[#c3f53c]">FCFA</span>
              </p>
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-white/75 font-bold">
                Objectif global cumulé
              </span>
              <p className="text-xl font-bold mt-1">{formatFCFA(totalTarget)} FCFA</p>
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5">
                <span>Progression globale</span>
                <span className="text-[#c3f53c]">{globalPct}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
                <div className="h-full bg-[#c3f53c] rounded-full transition-all" style={{ width: `${globalPct}%` }} />
              </div>
            </div>
          </motion.div>

          {/* Toolbar: Search, Categories, View Switcher */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition ${
                    selectedCategory === cat
                      ? "bg-primary text-on-primary shadow-sm"
                      : "bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container"
                  }`}
                >
                  {cat === "all" ? "Tous les dossiers" : cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 md:w-64">
                <span className="material-symbols-outlined text-on-surface-variant text-lg absolute left-3 top-1/2 -translate-y-1/2">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un dossier..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/60 text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <div className="flex rounded-xl bg-surface-container-lowest border border-outline-variant/60 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded-lg cursor-pointer ${viewMode === "grid" ? "bg-primary text-on-primary" : "text-on-surface-variant"}`}
                >
                  <span className="material-symbols-outlined text-base">grid_view</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`p-1.5 rounded-lg cursor-pointer ${viewMode === "list" ? "bg-primary text-on-primary" : "text-on-surface-variant"}`}
                >
                  <span className="material-symbols-outlined text-base">view_list</span>
                </button>
              </div>
            </div>
          </div>

          {/* Dossiers Grid / List */}
          {loading && isLiveMode ? (
            <div className="p-12 rounded-2xl bg-surface-container-lowest text-center text-sm text-on-surface-variant">
              Chargement de vos dossiers depuis Supabase...
            </div>
          ) : filteredDossiers.length === 0 ? (
            <div className="p-12 rounded-3xl bg-surface-container-lowest border border-outline-variant/40 text-center space-y-4">
              <span className="material-symbols-outlined text-5xl text-primary">folder_open</span>
              <h2 className="font-headline-sm font-bold text-on-surface">
                {liveDossiers.length === 0
                  ? "Vous n'avez encore aucun dossier d'épargne"
                  : "Aucun dossier ne correspond à votre recherche"}
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant max-w-md mx-auto">
                Créez un dossier nommé pour chacun de vos projets (Maison, Scolarité, Business, Urgence...) et suivez votre progression.
              </p>
              <Link
                href="/dossiers/nouveau"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary text-xs font-bold shadow-md"
              >
                <span className="material-symbols-outlined text-base">add</span>
                Créer mon premier dossier
              </Link>
            </div>
          ) : (
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-space-md"
                  : "flex flex-col gap-3"
              }
            >
              {filteredDossiers.map((d) => {
                const pct = d.targetAmount > 0 ? Math.min(100, Math.round((d.currentAmount / d.targetAmount) * 100)) : 0;
                const dTirelires = liveTirelires.filter((t) => t.dossierSlug === d.slug);
                return (
                  <Link
                    key={d.id}
                    href={`/dossiers/${d.slug}`}
                    className="group p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm hover:shadow-md hover:border-primary/40 transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-primary text-[11px] font-bold">
                          {d.category}
                        </span>
                        <span className="text-[11px] text-on-surface-variant font-medium">
                          {dTirelires.length} tirelire{dTirelires.length > 1 ? "s" : ""}
                        </span>
                      </div>
                      <h3 className="font-title-lg font-extrabold text-on-surface group-hover:text-primary transition-colors">
                        {d.title}
                      </h3>
                      {d.description && (
                        <p className="text-xs text-on-surface-variant line-clamp-2">{d.description}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-baseline text-xs">
                        <span className="font-extrabold text-primary text-base">
                          {formatFCFA(d.currentAmount)} FCFA
                        </span>
                        <span className="text-on-surface-variant">
                          / {formatFCFA(d.targetAmount)} FCFA ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-secondary-fixed rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-on-surface-variant pt-1">
                        <span>Échéance : {d.dueDate}</span>
                        <span className="text-primary font-bold flex items-center gap-0.5">
                          Ouvrir <span className="material-symbols-outlined text-sm">arrow_forward</span>
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </AppShell>
  );
}
