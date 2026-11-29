"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { fadeUp, stagger } from "@/components/motion/MotionPrimitives";
import { useKotisStore } from "@/lib/store/kotis-store";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { useDashboard } from "@/lib/hooks/useDashboard";
import { isSupabaseClientConfigured } from "@/lib/supabase/client";

type TxFilter = "all" | "depots" | "retraits" | "virements";

const transactions = [
  {
    id: 1,
    type: "depots" as const,
    title: "Dépôt MTN Mobile Money",
    status: "Succès",
    statusClass: "bg-secondary-fixed/40 text-on-secondary-fixed-variant",
    dossier: "Projet Maison",
    tirelire: "Tirelire Matériaux",
    time: "Aujourd'hui 14:20",
    amount: "+15 000 FCFA",
    amountClass: "text-primary",
    channel: "MTN MoMo",
    icon: "arrow_downward",
    iconBoxClass: "bg-amber-100 text-amber-700",
  },
  {
    id: 2,
    type: "depots" as const,
    title: "Dépôt Orange Money Cameroun",
    status: "Succès",
    statusClass: "bg-secondary-fixed/40 text-on-secondary-fixed-variant",
    dossier: "Famille",
    tirelire: "Scolarité",
    time: "Hier 09:15",
    amount: "+10 000 FCFA",
    amountClass: "text-primary",
    channel: "OM (XAF)",
    icon: "arrow_downward",
    iconBoxClass: "bg-orange-100 text-orange-700",
  },
  {
    id: 3,
    type: "virements" as const,
    title: "Virement automatique mensuel",
    status: "Succès",
    statusClass: "bg-secondary-fixed/40 text-on-secondary-fixed-variant",
    dossier: "Business",
    tirelire: "Trésorerie",
    time: "01 Nov. 2026",
    amount: "+25 000 FCFA",
    amountClass: "text-primary",
    channel: "Récurrent",
    icon: "autorenew",
    iconBoxClass: "bg-surface-container text-primary",
  },
  {
    id: 4,
    type: "retraits" as const,
    title: "Retrait programmé vers Mobile Money",
    status: "Validé",
    statusClass: "bg-surface-container text-on-surface",
    dossier: "Tirelire Flexible Santé",
    tirelire: "Vers (+237) 670•••89",
    time: "28 Oct.",
    amount: "-12 500 FCFA",
    amountClass: "text-on-surface",
    channel: "MTN MoMo",
    icon: "arrow_upward",
    iconBoxClass: "bg-surface-container-high text-on-surface-variant",
  },
];

export default function TableauDeBordPage() {
  const { user } = useSupabaseUser();
  const dashboardData = useDashboard(user?.id ?? null);
  const storeBalance = useKotisStore((s) => s.totalBalance);
  const storeUser = useKotisStore((s) => s.user);
  const triggerPopup = useKotisStore((s) => s.triggerPopup);
  const customDossiers = useKotisStore((s) => s.customDossiers);
  const storeTransactions = useKotisStore((s) => s.storeTransactions);
  const [isBalanceHidden, setIsBalanceHidden] = useState(false);
  const [txFilter, setTxFilter] = useState<TxFilter>("all");

  const isLiveMode = Boolean(user && isSupabaseClientConfigured());
  const displayBalance = isLiveMode ? dashboardData.totalBalance : storeBalance;
  const totalDossiersCount = isLiveMode
    ? dashboardData.dossiers.length
    : 4 + customDossiers.length;

  const liveTxMapped = dashboardData.recentTransactions.map((tx) => ({
    id: tx.id,
    type: (tx.type === "deposit" || tx.type === "yield" ? "depots" : tx.type === "withdrawal" ? "retraits" : "virements") as
      | "depots"
      | "retraits"
      | "virements",
    title: tx.title,
    status: tx.status === "confirmed" ? "Succès" : tx.status === "pending" ? "En cours" : "Refusé",
    statusClass:
      tx.status === "confirmed"
        ? "bg-secondary-fixed/40 text-on-secondary-fixed-variant"
        : tx.status === "pending"
        ? "bg-amber-100 text-amber-800"
        : "bg-error-container text-on-error-container",
    dossier: tx.reference,
    tirelire: tx.channel.toUpperCase(),
    time: new Date(tx.created_at).toLocaleDateString("fr-FR"),
    amount: `${tx.amount < 0 ? "" : "+"}${new Intl.NumberFormat("fr-FR").format(tx.amount)} FCFA`,
    amountClass: tx.amount < 0 ? "text-on-surface" : "text-primary",
    channel: tx.channel.toUpperCase(),
    icon: tx.amount < 0 ? "arrow_upward" : "arrow_downward",
    iconBoxClass:
      tx.amount < 0 ? "bg-surface-container-high text-on-surface-variant" : "bg-amber-100 text-amber-700",
  }));

  const mergedTransactions = isLiveMode
    ? liveTxMapped
    : [
        ...storeTransactions.map((tx) => ({
          id: tx.id,
          type: (tx.type === "deposit" ? "depots" : tx.type === "withdrawal" ? "retraits" : "virements") as
            | "depots"
            | "retraits"
            | "virements",
          title: tx.title,
          status: tx.status === "confirmed" ? "Succès" : tx.status === "pending" ? "En cours" : "Refusé",
          statusClass: "bg-secondary-fixed/40 text-on-secondary-fixed-variant",
          dossier: tx.target,
          tirelire: tx.reference,
          time: tx.date,
          amount: `${tx.type === "withdrawal" ? "-" : "+"}${new Intl.NumberFormat("fr-FR").format(tx.amount)} FCFA`,
          amountClass: tx.type === "withdrawal" ? "text-on-surface" : "text-primary",
          channel: tx.channel,
          icon: tx.type === "withdrawal" ? "arrow_upward" : tx.type === "transfer" ? "autorenew" : "arrow_downward",
          iconBoxClass:
            tx.type === "withdrawal"
              ? "bg-surface-container-high text-on-surface-variant"
              : "bg-amber-100 text-amber-700",
        })),
        ...transactions,
      ];

  const filteredTx = (
    txFilter === "all"
      ? mergedTransactions
      : mergedTransactions.filter((t) => t.type === txFilter)
  ).slice(0, 5);

  return (
    <AppShell>
      <div className="flex flex-col w-full">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="w-full max-w-7xl mx-auto px-space-md sm:px-space-lg lg:px-space-xl py-space-lg space-y-space-xl"
        >
          {/* Top Welcome & Quick Actions Bar */}
          <motion.header
            variants={fadeUp}
            className="flex flex-col md:flex-row md:items-end justify-between gap-space-md"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-space-xs">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
                  Aperçu Stratégique
                </span>
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-secondary-fixed" />
                <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                  Novembre 2026
                </span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                Bonjour, {storeUser?.fullName?.replace(/^M\.\s+/, "") || "Talla Christian"} 👋
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Votre argent a un objectif clair. Vous avez atteint{" "}
                <span className="font-semibold text-primary">68%</span> de votre
                cible globale d&apos;épargne ce mois-ci.
              </p>
            </div>
            <div className="flex items-center gap-space-sm flex-wrap">
              <Link
                href="/dossiers/nouveau"
                className="group inline-flex items-center gap-space-xs px-space-md py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-label-lg text-label-lg shadow-sm hover:shadow-md hover:bg-surface-container-high transition-all"
              >
                <span className="material-symbols-outlined text-lg text-primary transition-transform group-hover:scale-110">
                  create_new_folder
                </span>
                <span>Nouveau Dossier</span>
              </Link>
              <Link
                href="/depots-retraits"
                className="group inline-flex items-center gap-space-xs px-space-md py-2.5 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-md hover:bg-primary-container transition-all"
              >
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-bold text-xs leading-none">
                  +
                </span>
                <span>Ajouter de l&apos;argent</span>
              </Link>
            </div>
          </motion.header>

          {/* Actions Rapides */}
          <motion.section variants={fadeUp} className="space-y-3">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <Link
                href="/depots-retraits"
                className="group p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/50 shadow-sm hover:shadow-md hover:border-primary/40 transition-all flex items-center gap-3"
              >
                <div className="w-11 h-11 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <span className="material-symbols-outlined">add_card</span>
                </div>
                <div className="min-w-0">
                  <p className="font-title-md text-title-md font-bold text-on-surface truncate">Déposer</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant truncate">MTN / Orange *848#</p>
                </div>
              </Link>

              <Link
                href="/dossiers/nouveau"
                className="group p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/50 shadow-sm hover:shadow-md hover:border-primary/40 transition-all flex items-center gap-3"
              >
                <div className="w-11 h-11 rounded-xl bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <span className="material-symbols-outlined">create_new_folder</span>
                </div>
                <div className="min-w-0">
                  <p className="font-title-md text-title-md font-bold text-on-surface truncate">Créer un projet</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant truncate">Libre ou bloqué</p>
                </div>
              </Link>

              <Link
                href="/epargne-groupe"
                className="group p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/50 shadow-sm hover:shadow-md hover:border-primary/40 transition-all flex items-center gap-3"
              >
                <div className="w-11 h-11 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <span className="material-symbols-outlined">diversity_3</span>
                </div>
                <div className="min-w-0">
                  <p className="font-title-md text-title-md font-bold text-on-surface truncate">Épargne Groupe</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant truncate">Tontine sécurisée</p>
                </div>
              </Link>

              <Link
                href="/transactions"
                className="group p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/50 shadow-sm hover:shadow-md hover:border-primary/40 transition-all flex items-center gap-3"
              >
                <div className="w-11 h-11 rounded-xl bg-surface-container text-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <span className="material-symbols-outlined">receipt_long</span>
                </div>
                <div className="min-w-0">
                  <p className="font-title-md text-title-md font-bold text-on-surface truncate">Historique</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant truncate">Reçus &amp; mouvements</p>
                </div>
              </Link>
            </div>
          </motion.section>

          {/* Row 1: Main Telemetry & Balance Bento */}
          <motion.section
            variants={fadeUp}
            className="grid grid-cols-1 xl:grid-cols-12 gap-space-lg"
          >
            {/* Primary Balance Hero Surface (7 Cols) */}
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ duration: 0.25 }}
              className="xl:col-span-7 relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#06543b] via-primary to-[#0e9f74] text-on-primary p-space-lg sm:p-space-xl shadow-xl flex flex-col justify-between"
            >
              {/* Abstract Geometric Backlight Layers */}
              <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-secondary-fixed/15 blur-3xl pointer-events-none" />
              <div className="absolute right-0 bottom-0 translate-y-12 translate-x-12 w-96 h-96 rounded-full bg-tertiary-fixed/10 blur-3xl pointer-events-none" />
              {/* Subtle Wave Mesh SVG (Decorative) */}
              <svg
                className="absolute inset-0 w-full h-full opacity-10 pointer-events-none mix-blend-overlay"
                fill="none"
                preserveAspectRatio="none"
                viewBox="0 0 600 300"
              >
                <path
                  d="M0 120C150 80 300 240 450 160C525 120 570 140 600 130V300H0V120Z"
                  fill="white"
                />
                <path
                  d="M0 180C120 130 280 260 420 210C500 180 560 220 600 210V300H0V180Z"
                  fill="white"
                />
              </svg>
              <div className="relative z-10 space-y-space-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary-fixed font-bold">
                      Portefeuille Actif
                    </span>
                    <span className="w-1 h-1 rounded-full bg-surface-container-lowest/60" />
                    <span className="font-label-sm text-label-sm text-on-primary-container">
                      Agrégé CEMAC
                    </span>
                  </div>
                  <button
                    onClick={() => setIsBalanceHidden((v) => !v)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-on-primary/10 hover:bg-on-primary/20 backdrop-blur-md text-on-primary font-label-sm text-label-sm transition-all"
                    title="Masquer / Afficher le solde"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-base leading-none">
                      {isBalanceHidden ? "visibility_off" : "visibility"}
                    </span>
                    <span className="hidden sm:inline">
                      {isBalanceHidden ? "Afficher" : "Masquer"}
                    </span>
                  </button>
                </div>
                <div className="space-y-1">
                  <p className="font-body-sm text-body-sm text-on-primary-container font-medium">
                    Épargne Totale Sécurisée
                  </p>
                  <div className="flex items-baseline gap-space-xs flex-wrap">
                    <span className="font-display-lg text-display-lg font-bold tracking-tight text-on-primary transition-opacity">
                      {isBalanceHidden ? "••••••••" : new Intl.NumberFormat("fr-FR").format(displayBalance)}
                    </span>
                    <span className="font-headline-sm text-headline-sm font-semibold text-secondary-fixed">
                      FCFA
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-on-primary/15 font-label-sm text-label-sm text-on-primary font-bold ml-space-xs">
                      XAF
                    </span>
                  </div>
                </div>
                <div className="inline-flex items-center gap-space-xs px-3 py-1 rounded-full bg-secondary-fixed/20 backdrop-blur-md text-secondary-fixed font-label-md text-label-md font-semibold">
                  <span className="material-symbols-outlined text-base leading-none">
                    trending_up
                  </span>
                  <span>
                    {isLiveMode
                      ? `${dashboardData.monthDelta >= 0 ? "+" : ""}${dashboardData.monthDelta.toLocaleString("fr-FR")} FCFA ce mois (${dashboardData.monthlyGrowthPct >= 0 ? "+" : ""}${dashboardData.monthlyGrowthPct}%)`
                      : "+25 000 FCFA ce mois (+11.4%)"}
                  </span>
                </div>
              </div>
              {/* Motivational Insight Strip */}
              <div className="relative z-10 mt-space-lg pt-space-md border-t border-on-primary/15 space-y-space-md">
                <div className="flex items-start gap-space-sm p-3 rounded-xl bg-on-primary/10 backdrop-blur-md">
                  <span className="material-symbols-outlined text-tertiary-fixed text-lg mt-0.5 leading-none">
                    lightbulb
                  </span>
                  <p className="font-body-sm text-body-sm text-on-primary leading-snug">
                    Vous avez épargné{" "}
                    <strong className="text-tertiary-fixed">
                      25 000 FCFA de plus
                    </strong>{" "}
                    que le mois dernier. Continuez ainsi pour financer votre
                    projet{" "}
                    <strong className="text-secondary-fixed">Maison</strong>{" "}
                    avant décembre !
                  </p>
                </div>
                {/* Quick Action Buttons */}
                <div className="flex items-center gap-space-xs sm:gap-space-sm flex-wrap">
                  <Link
                    href="/depots-retraits"
                    className="flex items-center gap-1.5 px-space-sm py-2 rounded-xl bg-secondary-fixed text-on-secondary-fixed font-label-md text-label-md font-bold shadow-sm hover:brightness-105 transition-all"
                  >
                    <span className="material-symbols-outlined text-base leading-none">
                      phone_android
                    </span>
                    <span>Dépôt Mobile Money</span>
                  </Link>
                  <Link
                    href="/depots-retraits"
                    className="flex items-center gap-1.5 px-space-sm py-2 rounded-xl bg-on-primary/15 hover:bg-on-primary/25 text-on-primary font-label-md text-label-md font-semibold backdrop-blur-sm transition-all"
                  >
                    <span className="material-symbols-outlined text-base leading-none">
                      sync_alt
                    </span>
                    <span>Virement interne</span>
                  </Link>
                  <button
                    onClick={() => {
                      const text = [
                        "KOTIS ÉPARGNE — ATTESTATION DE SOLDE",
                        `Titulaire : ${storeUser?.fullName || "M. Talla Christian"}`,
                        `N° COBAC : ${storeUser?.cobacNumber || "N°BK-YAO-019"}`,
                        `Date : ${new Date().toLocaleString("fr-FR")}`,
                        `Solde Total Sécurisé : ${new Intl.NumberFormat("fr-FR").format(displayBalance)} FCFA (XAF)`,
                      ].join("\n");
                      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "kotis-attestation-solde.txt";
                      a.click();
                      URL.revokeObjectURL(url);
                      triggerPopup({
                        title: "Attestation de solde téléchargée",
                        message: `Solde certifié : ${new Intl.NumberFormat("fr-FR").format(displayBalance)} FCFA.`,
                        type: "yield",
                      });
                    }}
                    className="flex items-center gap-1.5 px-space-sm py-2 rounded-xl bg-on-primary/15 hover:bg-on-primary/25 text-on-primary font-label-md text-label-md font-semibold backdrop-blur-sm transition-all cursor-pointer"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-base leading-none">
                      download
                    </span>
                    <span>Attestation</span>
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Metrics Trio Stack (5 Cols) */}
            <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 gap-space-sm justify-between">
              {/* Card 1: Dossiers Actifs */}
              <motion.div
                whileHover={{ y: -2 }}
                className="group relative rounded-2xl bg-surface-container-lowest p-space-md sm:p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-xl leading-none">
                      folder_special
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm font-bold">
                    Actifs
                  </span>
                </div>
                <div className="mt-space-md">
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-currency-md text-currency-md font-bold text-on-surface">
                      {totalDossiersCount}
                    </span>
                    <span className="font-title-md text-title-md text-on-surface-variant font-medium">
                      dossiers
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    Maison, Famille, Business, Études
                  </p>
                </div>
              </motion.div>

              {/* Card 2: Tirelires en cours */}
              <motion.div
                whileHover={{ y: -2 }}
                className="group relative rounded-2xl bg-surface-container-lowest p-space-md sm:p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-secondary-fixed/30 flex items-center justify-center text-on-secondary-fixed-variant group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-xl leading-none">
                      savings
                    </span>
                  </div>
                  <div className="flex items-center gap-1 font-label-sm text-label-sm text-primary font-bold">
                    <span className="w-2 h-2 rounded-full bg-secondary-fixed" />
                    <span>8 en cours</span>
                  </div>
                </div>
                <div className="mt-space-md">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-surface-container text-on-surface font-label-sm text-label-sm">
                      3 Flexibles
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-secondary-fixed/40 text-on-secondary-fixed-variant font-label-sm text-label-sm">
                      3 Objectifs
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-surface-variant text-on-surface-variant font-label-sm text-label-sm">
                      2 Bloquées
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1.5">
                    Prochain déblocage le 30 nov. 2026
                  </p>
                </div>
              </motion.div>

              {/* Card 3: Objectifs Atteints */}
              <motion.div
                whileHover={{ y: -2 }}
                className="group relative rounded-2xl bg-surface-container-lowest p-space-md sm:p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-tertiary-fixed/30 flex items-center justify-center text-on-tertiary-fixed-variant group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-xl leading-none">
                      verified
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-tertiary-fixed/40 text-on-tertiary-fixed-variant font-label-sm text-label-sm font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs leading-none">
                      celebration
                    </span>
                    100% complété
                  </span>
                </div>
                <div className="mt-space-md">
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-currency-md text-currency-md font-bold text-on-surface">
                      3
                    </span>
                    <span className="font-title-md text-title-md text-on-surface-variant font-medium">
                      projets finalisés
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    98 000 FCFA débloqués avec succès
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.section>

          {/* Row 2: Évolution mensuelle de l'épargne */}
          <motion.section
            variants={fadeUp}
            className="rounded-2xl bg-surface-container-lowest p-space-md sm:p-space-lg shadow-sm border border-outline-variant/40 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Évolution de votre épargne
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Progression cumulée sur les 6 derniers mois
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-secondary-fixed/50 text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                {isLiveMode
                  ? `${dashboardData.monthlyGrowthPct >= 0 ? "+" : ""}${dashboardData.monthlyGrowthPct}% ce mois`
                  : "+11.4% ce mois"}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-36 pt-4">
              {(isLiveMode && dashboardData.monthlyEvolution.length > 0
                ? dashboardData.monthlyEvolution
                : [
                    { label: "Juin", pct: 42, display: "105k" },
                    { label: "Juil", pct: 54, display: "135k" },
                    { label: "Août", pct: 65, display: "160k" },
                    { label: "Sept", pct: 76, display: "188k" },
                    { label: "Oct", pct: 88, display: "220k" },
                    { label: "Nov", pct: 100, display: `${Math.round(displayBalance / 1000)}k` },
                  ]
              ).map((bar, idx) => (
                <div key={bar.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10px] font-bold text-primary">{bar.display}</span>
                  <div className="w-full max-w-[44px] flex-1 flex items-end bg-surface-container-low rounded-t-xl overflow-hidden">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${bar.pct}%` }}
                      transition={{ duration: 0.6, delay: idx * 0.06 }}
                      className={`w-full rounded-t-xl ${
                        idx === 5
                          ? "bg-gradient-to-t from-primary to-secondary-fixed"
                          : "bg-primary/65"
                      }`}
                    />
                  </div>
                  <span className="font-label-sm text-[11px] text-on-surface-variant font-medium">
                    {bar.label}
                  </span>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Row 2: Dossiers de Projets (4 Bento Columns) */}
          <motion.section variants={fadeUp} className="space-y-space-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-xs">
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Mes Dossiers de Projets
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm font-bold">
                  {totalDossiersCount}
                </span>
              </div>
              <div className="flex items-center gap-space-sm">
                <Link
                  className="font-label-md text-label-md text-primary font-semibold hover:underline flex items-center gap-0.5"
                  href="/dossiers"
                >
                  <span>Voir tout ({totalDossiersCount})</span>
                  <span className="material-symbols-outlined text-sm leading-none">
                    chevron_right
                  </span>
                </Link>
                <Link
                  href="/dossiers/nouveau"
                  className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container-lowest text-primary font-label-sm text-label-sm font-bold shadow-sm hover:bg-surface-container-high transition-colors"
                >
                  <span className="material-symbols-outlined text-sm leading-none">
                    add
                  </span>
                  <span>Créer un dossier</span>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md">
              {customDossiers.map((dossier) => {
                const pct = Math.min(100, Math.round((dossier.currentAmount / Math.max(1, dossier.targetAmount)) * 100));
                return (
                  <motion.div
                    key={dossier.id}
                    whileHover={{ y: -4 }}
                    className="group relative rounded-2xl bg-surface-container-lowest p-space-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between border border-primary/20"
                  >
                    <div className="space-y-space-sm">
                      <div className="flex items-start justify-between">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                          <span className="material-symbols-outlined text-2xl leading-none">
                            folder_special
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-secondary-fixed/50 text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                          {dossier.savingMode === "bloquee" ? "Bloqué" : dossier.savingMode === "objectif" ? "Objectif" : "Libre"}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-title-lg text-title-lg text-on-surface font-bold truncate">
                          {dossier.title}
                        </h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                          {dossier.description || dossier.category}
                        </p>
                      </div>
                      <div className="pt-2">
                        <div className="flex items-baseline justify-between">
                          <span className="font-currency-md text-currency-md font-bold text-on-surface">
                            {new Intl.NumberFormat("fr-FR").format(dossier.currentAmount)}{" "}
                            <span className="font-label-sm text-label-sm font-normal text-on-surface-variant">FCFA</span>
                          </span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">
                            sur {new Intl.NumberFormat("fr-FR").format(dossier.targetAmount)}
                          </span>
                        </div>
                        <div className="w-full bg-surface-container-high h-2.5 rounded-full overflow-hidden mt-1.5">
                          <div
                            style={{ width: `${pct}%` }}
                            className="bg-gradient-to-r from-primary to-secondary-fixed h-full rounded-full"
                          />
                        </div>
                        <div className="flex justify-between items-center mt-1">
                          <span className="font-label-sm text-label-sm text-primary font-bold">{pct}% complété</span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">{dossier.dueDate}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-space-md pt-space-xs">
                      <Link
                        href={`/dossiers/${dossier.slug}`}
                        className="block text-center w-full py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md font-bold transition-colors"
                      >
                        Gérer le dossier
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
              {/* Dossier 1: Projet Maison */}
              <motion.div
                whileHover={{ y: -4 }}
                className="group relative rounded-2xl bg-surface-container-lowest p-space-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-space-sm">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                      <span className="material-symbols-outlined text-2xl leading-none">
                        roofing
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-surface-variant text-on-surface-variant font-label-sm text-label-sm font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px] leading-none text-primary">
                        lock
                      </span>
                      Mixte (1 Bloquée)
                    </span>
                  </div>
                  <div>
                    <h3 className="font-title-lg text-title-lg text-on-surface font-bold">
                      Projet Maison
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Achat terrain &amp; maçonnerie
                    </p>
                  </div>
                  {/* Balances */}
                  <div className="pt-2">
                    <div className="flex items-baseline justify-between">
                      <span className="font-currency-md text-currency-md font-bold text-on-surface">
                        145 000{" "}
                        <span className="font-label-sm text-label-sm font-normal text-on-surface-variant">
                          FCFA
                        </span>
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        sur 300 000
                      </span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-surface-container-high h-2.5 rounded-full overflow-hidden mt-1.5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "48%" }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="bg-gradient-to-r from-primary to-secondary-fixed h-full rounded-full"
                      />
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="font-label-sm text-label-sm text-primary font-bold">
                        48% complété
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        Plus que 155 000 FCFA
                      </span>
                    </div>
                  </div>
                  {/* Tirelires inside */}
                  <div className="pt-2 space-y-1.5">
                    <Link
                      href="/dossiers/projet-maison/fondations"
                      className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low text-xs hover:bg-surface-container transition-colors"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm text-primary leading-none">
                          lock_clock
                        </span>
                        <span className="font-medium text-on-surface">
                          Fondations
                        </span>
                      </div>
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">
                        15 Déc.
                      </span>
                    </Link>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm text-primary leading-none">
                          flag
                        </span>
                        <span className="font-medium text-on-surface">
                          Matériaux
                        </span>
                      </div>
                      <span className="font-label-sm text-label-sm text-primary font-semibold">
                        Objectif
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm text-primary leading-none">
                          task_alt
                        </span>
                        <span className="font-medium text-on-surface">
                          Plans architecte
                        </span>
                      </div>
                      <span className="font-label-sm text-label-sm text-primary font-semibold">
                        Terminé
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-space-md pt-space-xs">
                  <Link
                    href="/dossiers/projet-maison"
                    className="block text-center w-full py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md font-bold transition-colors"
                  >
                    Gérer le dossier
                  </Link>
                </div>
              </motion.div>

              {/* Dossier 2: Famille & Enfants */}
              <motion.div
                whileHover={{ y: -4 }}
                className="group relative rounded-2xl bg-surface-container-lowest p-space-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-space-sm">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                      <span className="material-symbols-outlined text-2xl leading-none">
                        family_restroom
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-secondary-fixed/40 text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                      Éducation &amp; Soins
                    </span>
                  </div>
                  <div>
                    <h3 className="font-title-lg text-title-lg text-on-surface font-bold">
                      Famille &amp; Enfants
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Scolarité et imprévus médicaux
                    </p>
                  </div>
                  {/* Balances */}
                  <div className="pt-2">
                    <div className="flex items-baseline justify-between">
                      <span className="font-currency-md text-currency-md font-bold text-on-surface">
                        45 000{" "}
                        <span className="font-label-sm text-label-sm font-normal text-on-surface-variant">
                          FCFA
                        </span>
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        sur 60 000
                      </span>
                    </div>
                    <div className="w-full bg-surface-container-high h-2.5 rounded-full overflow-hidden mt-1.5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "75%" }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="bg-gradient-to-r from-primary to-secondary-fixed h-full rounded-full"
                      />
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="font-label-sm text-label-sm text-primary font-bold">
                        75% complété
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        Plus que 15 000 FCFA
                      </span>
                    </div>
                  </div>
                  {/* Tirelires inside */}
                  <div className="pt-2 space-y-1.5">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm text-primary leading-none">
                          school
                        </span>
                        <span className="font-medium text-on-surface">
                          Scolarité Septembre
                        </span>
                      </div>
                      <span className="font-label-sm text-label-sm text-primary font-semibold">
                        Objectif
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm text-primary leading-none">
                          emergency
                        </span>
                        <span className="font-medium text-on-surface">
                          Santé &amp; Imprévus
                        </span>
                      </div>
                      <span className="font-label-sm text-label-sm text-secondary font-semibold">
                        Flexible
                      </span>
                    </div>
                    <Link
                      href="/dossiers/nouveau"
                      className="p-2 rounded-lg bg-surface-container-lowest border border-dashed border-outline-variant flex items-center justify-center text-xs text-on-surface-variant hover:text-primary cursor-pointer transition-colors"
                    >
                      <span className="material-symbols-outlined text-sm leading-none mr-1">
                        add
                      </span>
                      Ajouter une sous-tirelire
                    </Link>
                  </div>
                </div>
                <div className="mt-space-md pt-space-xs">
                  <Link
                    href="/dossiers"
                    className="block text-center w-full py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md font-bold transition-colors"
                  >
                    Gérer le dossier
                  </Link>
                </div>
              </motion.div>

              {/* Dossier 3: Business & Commerce */}
              <motion.div
                whileHover={{ y: -4 }}
                className="group relative rounded-2xl bg-surface-container-lowest p-space-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-space-sm">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                      <span className="material-symbols-outlined text-2xl leading-none">
                        storefront
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm font-bold">
                      Commercial
                    </span>
                  </div>
                  <div>
                    <h3 className="font-title-lg text-title-lg text-on-surface font-bold">
                      Business &amp; Commerce
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Stock d&apos;articles &amp; trésorerie
                    </p>
                  </div>
                  {/* Balances */}
                  <div className="pt-2">
                    <div className="flex items-baseline justify-between">
                      <span className="font-currency-md text-currency-md font-bold text-on-surface">
                        35 000{" "}
                        <span className="font-label-sm text-label-sm font-normal text-on-surface-variant">
                          FCFA
                        </span>
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        sur 50 000
                      </span>
                    </div>
                    <div className="w-full bg-surface-container-high h-2.5 rounded-full overflow-hidden mt-1.5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "70%" }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="bg-gradient-to-r from-primary to-secondary-fixed h-full rounded-full"
                      />
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="font-label-sm text-label-sm text-primary font-bold">
                        70% complété
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        Plus que 15 000 FCFA
                      </span>
                    </div>
                  </div>
                  {/* Tirelires inside */}
                  <div className="pt-2 space-y-1.5">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm text-primary leading-none">
                          inventory_2
                        </span>
                        <span className="font-medium text-on-surface">
                          Stock initial
                        </span>
                      </div>
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">
                        30 Nov.
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm text-primary leading-none">
                          account_balance_wallet
                        </span>
                        <span className="font-medium text-on-surface">
                          Fond de roulement
                        </span>
                      </div>
                      <span className="font-label-sm text-label-sm text-secondary font-semibold">
                        Flexible
                      </span>
                    </div>
                    <Link
                      href="/dossiers/nouveau"
                      className="p-2 rounded-lg bg-surface-container-lowest border border-dashed border-outline-variant flex items-center justify-center text-xs text-on-surface-variant hover:text-primary cursor-pointer transition-colors"
                    >
                      <span className="material-symbols-outlined text-sm leading-none mr-1">
                        add
                      </span>
                      Ajouter une sous-tirelire
                    </Link>
                  </div>
                </div>
                <div className="mt-space-md pt-space-xs">
                  <Link
                    href="/dossiers"
                    className="block text-center w-full py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md font-bold transition-colors"
                  >
                    Gérer le dossier
                  </Link>
                </div>
              </motion.div>

              {/* Dossier 4: Fonds d'Urgence */}
              <motion.div
                whileHover={{ y: -4 }}
                className="group relative rounded-2xl bg-surface-container-lowest p-space-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-space-sm">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary group-hover:scale-105 transition-transform">
                      <span className="material-symbols-outlined text-2xl leading-none">
                        shield
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed/30 text-on-tertiary-fixed-variant font-label-sm text-label-sm font-bold">
                      100% Flexible
                    </span>
                  </div>
                  <div>
                    <h3 className="font-title-lg text-title-lg text-on-surface font-bold">
                      Fonds d&apos;Urgence
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Coussin de sécurité disponible
                    </p>
                  </div>
                  {/* Balances */}
                  <div className="pt-2">
                    <div className="flex items-baseline justify-between">
                      <span className="font-currency-md text-currency-md font-bold text-on-surface">
                        20 000{" "}
                        <span className="font-label-sm text-label-sm font-normal text-on-surface-variant">
                          FCFA
                        </span>
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        sur 25 000
                      </span>
                    </div>
                    <div className="w-full bg-surface-container-high h-2.5 rounded-full overflow-hidden mt-1.5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "80%" }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="bg-gradient-to-r from-primary to-secondary-fixed h-full rounded-full"
                      />
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="font-label-sm text-label-sm text-primary font-bold">
                        80% complété
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        Plus que 5 000 FCFA
                      </span>
                    </div>
                  </div>
                  {/* Tirelires inside */}
                  <div className="pt-2 space-y-1.5">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-sm text-primary leading-none">
                          lock_open
                        </span>
                        <span className="font-medium text-on-surface">
                          Coussin de sécurité
                        </span>
                      </div>
                      <span className="font-label-sm text-label-sm text-secondary font-semibold">
                        24h/24 7j/7
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-surface-container-low flex items-center justify-between text-xs text-on-surface-variant">
                      <span>Rendement estimé :</span>
                      <span className="font-bold text-primary">+3.5% / an</span>
                    </div>
                    <Link
                      href="/dossiers/nouveau"
                      className="p-2 rounded-lg bg-surface-container-lowest border border-dashed border-outline-variant flex items-center justify-center text-xs text-on-surface-variant hover:text-primary cursor-pointer transition-colors"
                    >
                      <span className="material-symbols-outlined text-sm leading-none mr-1">
                        add
                      </span>
                      Ajouter une sous-tirelire
                    </Link>
                  </div>
                </div>
                <div className="mt-space-md pt-space-xs">
                  <Link
                    href="/dossiers"
                    className="block text-center w-full py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-label-md text-label-md font-bold transition-colors"
                  >
                    Gérer le dossier
                  </Link>
                </div>
              </motion.div>
            </div>
          </motion.section>

          {/* Row 3: Split 7/5 Layout (Transactions & Smart Rules) */}
          <motion.section
            variants={fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg"
          >
            {/* Left Column: Activity & Transactions (7 Cols) */}
            <div className="lg:col-span-7 space-y-space-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
                <div className="space-y-0.5">
                  <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                    Activité &amp; Transactions Récentes
                  </h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Flux récents sur vos tirelires actives
                  </p>
                </div>
                {/* Transaction Filter Tabs */}
                <div className="inline-flex p-1 rounded-xl bg-surface-container-high text-on-surface-variant text-label-sm font-label-sm">
                  {(
                    [
                      { id: "all", label: "Tous" },
                      { id: "depots", label: "Dépôts" },
                      { id: "retraits", label: "Retraits" },
                      { id: "virements", label: "Virements" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setTxFilter(tab.id)}
                      className={
                        txFilter === tab.id
                          ? "px-2.5 py-1 rounded-lg bg-surface-container-lowest text-primary font-bold shadow-sm transition-colors"
                          : "px-2.5 py-1 rounded-lg hover:text-on-surface transition-colors"
                      }
                      type="button"
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm space-y-space-xs">
                {filteredTx.map((tx) => (
                  <motion.div
                    key={tx.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between p-space-sm rounded-xl hover:bg-surface-container-low transition-colors"
                  >
                    <div className="flex items-center gap-space-md min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tx.iconBoxClass}`}
                      >
                        <span className="material-symbols-outlined text-xl leading-none">
                          {tx.icon}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-title-md text-title-md text-on-surface truncate">
                            {tx.title}
                          </p>
                          <span
                            className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm font-bold ${tx.statusClass}`}
                          >
                            {tx.status}
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                          Dossier{" "}
                          <strong className="font-medium text-on-surface">
                            {tx.dossier}
                          </strong>{" "}
                          • {tx.tirelire} • {tx.time}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 pl-space-sm">
                      <p
                        className={`font-title-lg text-title-lg font-bold ${tx.amountClass}`}
                      >
                        {tx.amount}
                      </p>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        {tx.channel}
                      </span>
                    </div>
                  </motion.div>
                ))}
                <div className="pt-space-xs text-center">
                  <Link
                    className="font-label-md text-label-md text-primary font-semibold hover:underline inline-flex items-center gap-1"
                    href="/transactions"
                  >
                    <span>Voir tout l&apos;historique des transactions</span>
                    <span className="material-symbols-outlined text-sm leading-none">
                      chevron_right
                    </span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Column: Smart Rules & Security Badges (5 Cols) */}
            <div className="lg:col-span-5 space-y-space-md">
              <div className="space-y-0.5">
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Règles &amp; Sécurité des Tirelires
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Trois modes d&apos;épargne conçus pour votre discipline
                </p>
              </div>
              <div className="rounded-2xl bg-surface-container-lowest p-space-md sm:p-space-lg shadow-sm space-y-space-md">
                <div className="space-y-space-sm">
                  {/* Mode 1: Flexible */}
                  <div className="p-space-sm rounded-xl bg-surface-container-low flex items-start gap-space-sm">
                    <div className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-primary shrink-0">
                      <span className="material-symbols-outlined text-lg leading-none">
                        lock_open
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <h4 className="font-title-md text-title-md text-on-surface font-bold">
                          Épargne Flexible
                        </h4>
                        <span className="px-2 py-0.5 rounded-full bg-secondary-fixed/40 text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                          0 FCFA Frais
                        </span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Retrait libre 24h/24 sans pénalité. Idéal pour vos fonds
                        d&apos;urgence et la gestion quotidienne.
                      </p>
                    </div>
                  </div>
                  {/* Mode 2: Objectif */}
                  <div className="p-space-sm rounded-xl bg-surface-container-low flex items-start gap-space-sm">
                    <div className="w-9 h-9 rounded-lg bg-secondary-fixed/40 flex items-center justify-center text-on-secondary-fixed-variant shrink-0">
                      <span className="material-symbols-outlined text-lg leading-none">
                        flag
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <h4 className="font-title-md text-title-md text-on-surface font-bold">
                          Épargne Objectif
                        </h4>
                        <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm font-bold">
                          Discipline
                        </span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Fonds débloqués dès que la cible de 100% est validée.
                        Vous garde concentré sur le résultat final.
                      </p>
                    </div>
                  </div>
                  {/* Mode 3: Bloqué */}
                  <div className="p-space-sm rounded-xl bg-surface-container-low flex items-start gap-space-sm">
                    <div className="w-9 h-9 rounded-lg bg-tertiary-fixed/40 flex items-center justify-center text-on-tertiary-fixed-variant shrink-0">
                      <span className="material-symbols-outlined text-lg leading-none">
                        lock
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <h4 className="font-title-md text-title-md text-on-surface font-bold">
                          Épargne Bloquée
                        </h4>
                        <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed/30 text-on-tertiary-fixed-variant font-label-sm text-label-sm font-bold">
                          +5.5% Rendement
                        </span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Taux bonifié attractif. Vos fonds sont sanctuarisés et
                        déverrouillés uniquement à la date que vous avez fixée.
                      </p>
                    </div>
                  </div>
                </div>
                {/* Institutional Trust & Security Banner */}
                <div className="p-space-md rounded-xl bg-surface-container flex items-center gap-space-md">
                  <span className="material-symbols-outlined text-2xl text-primary shrink-0">
                    verified_user
                  </span>
                  <div className="space-y-0.5">
                    <p className="font-title-md text-title-md text-on-surface font-bold">
                      Garantie Réglementaire CEMAC
                    </p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Dépôts sécurisés auprès de banques partenaires agréées
                      COBAC &amp; opérateurs télécoms certifiés.
                    </p>
                  </div>
                </div>
                {/* Fast Calculator Card Mini-Widget */}
                <div className="p-space-md rounded-xl bg-gradient-to-r from-surface-container-low to-surface-container-high flex items-center justify-between gap-space-sm">
                  <div className="space-y-1">
                    <span className="font-label-sm text-label-sm text-primary font-bold uppercase tracking-wider">
                      Simulateur d&apos;intérêts
                    </span>
                    <p className="font-body-sm text-body-sm text-on-surface font-medium">
                      Calculez vos gains sur 6 ou 12 mois
                    </p>
                  </div>
                  <Link
                    href="/dossiers/projet-maison/fondations"
                    className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-bold shadow-sm hover:bg-primary-container transition-colors shrink-0"
                  >
                    Simuler
                  </Link>
                </div>
              </div>
            </div>
          </motion.section>
        </motion.div>
      </div>
    </AppShell>
  );
}
