"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { fadeUp, stagger } from "@/components/motion/MotionPrimitives";

export default function ProjetMaisonPage() {
  const [isBalanceHidden, setIsBalanceHidden] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showKotisToast = (message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg(null);
    }, 2800);
  };

  return (
    <AppShell>
      <div className="flex flex-col w-full">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="w-full max-w-[1440px] mx-auto px-space-xl py-space-lg flex flex-col gap-space-xl"
        >
          {/* En-tête du dossier */}
          <motion.section variants={fadeUp} className="flex flex-col gap-space-md">
            {/* Fil d'Ariane */}
            <nav
              aria-label="Fil d'Ariane"
              className="flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant"
            >
              <Link
                className="hover:text-primary transition-colors"
                href="/tableau-de-bord"
              >
                Accueil
              </Link>
              <span className="material-symbols-outlined text-sm leading-none">
                chevron_right
              </span>
              <Link
                className="hover:text-primary transition-colors"
                href="/dossiers"
              >
                Mes Dossiers
              </Link>
              <span className="material-symbols-outlined text-sm leading-none">
                chevron_right
              </span>
              <span className="text-on-surface font-semibold">
                Projet Maison
              </span>
            </nav>

            {/* Identité & Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg">
              <div className="flex items-start sm:items-center gap-space-md">
                <div className="w-14 h-14 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center shadow-md shrink-0">
                  <span
                    className="material-symbols-outlined text-3xl leading-none"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    home_work
                  </span>
                </div>
                <div className="flex flex-col gap-space-xs min-w-0">
                  <div className="flex flex-wrap items-center gap-space-sm">
                    <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                      Projet Maison
                    </h1>
                    <span className="px-space-sm py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm uppercase tracking-wider">
                      Immobilier &amp; Habitat
                    </span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    Achat terrain titré &amp; travaux de maçonnerie phase 1
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-space-sm shrink-0">
                <button
                  className="flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-surface-container-lowest text-on-surface font-label-lg text-label-lg shadow-sm hover:bg-surface-container-high transition-all"
                  onClick={() =>
                    showKotisToast("Ouverture de l’éditeur du dossier...")
                  }
                  type="button"
                >
                  <span className="material-symbols-outlined text-lg leading-none">
                    edit
                  </span>
                  <span>Modifier le dossier</span>
                </button>
                <Link
                  href="/dossiers/nouveau"
                  className="flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-surface-container-lowest text-on-surface font-label-lg text-label-lg shadow-sm hover:bg-surface-container-high transition-all"
                >
                  <span className="material-symbols-outlined text-lg leading-none">
                    add
                  </span>
                  <span>Nouvelle tirelire</span>
                </Link>
                <Link
                  href="/depots-retraits"
                  className="flex items-center gap-space-xs px-space-lg py-space-sm rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-md hover:bg-primary-container transition-all"
                >
                  <span className="material-symbols-outlined text-lg leading-none">
                    add_circle
                  </span>
                  <span>Ajouter de l&apos;argent</span>
                </Link>
              </div>
            </div>
          </motion.section>

          {/* Carte de synthèse globale du dossier */}
          <motion.section
            variants={fadeUp}
            className="relative rounded-xl bg-inverse-surface text-inverse-on-surface p-space-xl shadow-xl overflow-hidden"
          >
            {/* Effet de profondeur subtil */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-transparent to-secondary/20 pointer-events-none" />
            <div className="absolute -right-16 -bottom-16 w-72 h-72 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
              {/* Solde & Progression */}
              <div className="lg:col-span-7 flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary-fixed">
                    Synthèse globale du dossier
                  </span>
                  <button
                    className="flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-surface-container-lowest/10 hover:bg-surface-container-lowest/20 text-inverse-on-surface font-label-sm text-label-sm transition-colors"
                    onClick={() => setIsBalanceHidden((v) => !v)}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-base leading-none">
                      {isBalanceHidden ? "visibility_off" : "visibility"}
                    </span>
                    <span>
                      {isBalanceHidden
                        ? "Afficher le solde"
                        : "Masquer le solde"}
                    </span>
                  </button>
                </div>
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-baseline gap-space-sm flex-wrap">
                    <span className="font-currency-display text-currency-display text-on-primary">
                      {isBalanceHidden ? "••• •••" : "145 000"}{" "}
                      <span className="font-title-lg text-title-lg text-primary-fixed">
                        FCFA
                      </span>
                    </span>
                    <span className="font-body-md text-body-md text-inverse-on-surface/80">
                      sur un objectif cible de{" "}
                      <strong className="text-on-primary font-semibold">
                        300 000 FCFA
                      </strong>
                    </span>
                  </div>
                </div>
                {/* Barre de progression globale */}
                <div className="flex flex-col gap-space-xs mt-space-xs">
                  <div className="flex items-center justify-between font-label-md text-label-md">
                    <span className="text-tertiary-fixed font-bold">
                      48% complété
                    </span>
                    <span className="text-inverse-on-surface/90">
                      Reste 155 000 FCFA
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-surface-container-lowest/15 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "48%" }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-secondary-fixed-dim to-tertiary-fixed"
                    />
                  </div>
                </div>
              </div>

              {/* Indicateurs clés & Anneau SVG */}
              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-space-md">
                <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle
                      className="text-surface-container-lowest/15"
                      cx="50"
                      cy="50"
                      fill="none"
                      r="42"
                      stroke="currentColor"
                      strokeWidth="10"
                    />
                    <circle
                      className="text-tertiary-fixed transition-all duration-700"
                      cx="50"
                      cy="50"
                      fill="none"
                      r="42"
                      stroke="currentColor"
                      strokeDasharray="263.89"
                      strokeDashoffset="137.22"
                      strokeLinecap="round"
                      strokeWidth="10"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-title-lg text-title-lg text-on-primary font-bold">
                      48%
                    </span>
                    <span className="font-label-sm text-label-sm text-primary-fixed">
                      Atteint
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-space-sm w-full">
                  <div className="flex items-center gap-space-sm p-space-sm rounded-xl bg-surface-container-lowest/10 backdrop-blur-md">
                    <span className="material-symbols-outlined text-tertiary-fixed text-xl leading-none">
                      savings
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-inverse-on-surface/70">
                        Tirelires actives
                      </span>
                      <span className="font-label-lg text-label-lg text-on-primary">
                        3 tirelires actives
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-space-sm p-space-sm rounded-xl bg-surface-container-lowest/10 backdrop-blur-md">
                    <span className="material-symbols-outlined text-secondary-fixed text-xl leading-none">
                      lock_clock
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-inverse-on-surface/70">
                        Prochain déblocage
                      </span>
                      <span className="font-label-lg text-label-lg text-on-primary">
                        15 Déc. 2024
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-space-sm p-space-sm rounded-xl bg-surface-container-lowest/10 backdrop-blur-md">
                    <span className="material-symbols-outlined text-primary-fixed text-xl leading-none">
                      payments
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-inverse-on-surface/70">
                        Dernier dépôt
                      </span>
                      <span className="font-label-lg text-label-lg text-on-primary">
                        Hier via MTN MoMo
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Section Tirelires du dossier (3) */}
          <motion.section variants={fadeUp} className="flex flex-col gap-space-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
              <div className="flex items-center gap-space-sm">
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary bg-primary-fixed px-space-sm py-1 rounded-full">
                  01
                </span>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Tirelires du dossier (3)
                </h2>
              </div>
              <Link
                href="/dossiers/nouveau"
                className="flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-surface-container-lowest text-primary font-label-lg text-label-lg shadow-sm hover:bg-surface-container-high transition-all self-start sm:self-auto"
              >
                <span className="material-symbols-outlined text-lg leading-none">
                  add
                </span>
                <span>Créer une tirelire</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
              {/* Carte 1 : Fondations & Gros-œuvre */}
              <motion.article
                whileHover={{ y: -3 }}
                className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-space-lg"
              >
                <div className="flex flex-col gap-space-md">
                  <div className="flex items-start justify-between gap-space-sm">
                    <span className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm uppercase tracking-wider">
                      <span className="material-symbols-outlined text-sm leading-none text-error">
                        lock
                      </span>
                      <span>Épargne Bloquée</span>
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      57%
                    </span>
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <h3 className="font-title-lg text-title-lg text-on-surface">
                      Fondations &amp; Gros-œuvre
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-space-xs">
                      <span className="material-symbols-outlined text-sm leading-none">
                        event
                      </span>
                      <span>Bloquée jusqu&apos;au 15 Déc. 2024</span>
                    </p>
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <div className="flex items-baseline justify-between">
                      <span className="font-currency-md text-currency-md text-on-surface">
                        85 000{" "}
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          FCFA
                        </span>
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        / 150 000 FCFA
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-secondary-fixed-dim"
                        style={{ width: "57%" }}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-space-sm pt-space-xs">
                  <button
                    className="flex-1 py-space-sm px-space-md rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-colors text-center"
                    onClick={() =>
                      showKotisToast("Dépôt vers Fondations & Gros-œuvre")
                    }
                    type="button"
                  >
                    Déposer
                  </button>
                  <Link
                    href="/dossiers/projet-maison/fondations"
                    className="py-space-sm px-space-md rounded-xl bg-surface-container-low text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-colors"
                  >
                    Détails
                  </Link>
                </div>
              </motion.article>

              {/* Carte 2 : Matériaux & Ciment */}
              <motion.article
                whileHover={{ y: -3 }}
                className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-space-lg"
              >
                <div className="flex flex-col gap-space-md">
                  <div className="flex items-start justify-between gap-space-sm">
                    <span className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm uppercase tracking-wider">
                      <span className="material-symbols-outlined text-sm leading-none">
                        flag
                      </span>
                      <span>Épargne Objectif</span>
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      40%
                    </span>
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <h3 className="font-title-lg text-title-lg text-on-surface">
                      Matériaux &amp; Ciment
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-space-xs">
                      <span className="material-symbols-outlined text-sm leading-none">
                        trending_up
                      </span>
                      <span>Reste 60 000 FCFA à épargner</span>
                    </p>
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <div className="flex items-baseline justify-between">
                      <span className="font-currency-md text-currency-md text-on-surface">
                        40 000{" "}
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          FCFA
                        </span>
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        / 100 000 FCFA
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-secondary-fixed-dim"
                        style={{ width: "40%" }}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-space-sm pt-space-xs">
                  <button
                    className="flex-1 py-space-sm px-space-md rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-colors text-center"
                    onClick={() =>
                      showKotisToast("Dépôt vers Matériaux & Ciment")
                    }
                    type="button"
                  >
                    Déposer
                  </button>
                  <button
                    className="py-space-sm px-space-md rounded-xl bg-surface-container-low text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-colors"
                    onClick={() =>
                      showKotisToast("Détails : Matériaux & Ciment")
                    }
                    type="button"
                  >
                    Détails
                  </button>
                </div>
              </motion.article>

              {/* Carte 3 : Plans architecte & Géomètre */}
              <motion.article
                whileHover={{ y: -3 }}
                className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-space-lg"
              >
                <div className="flex flex-col gap-space-md">
                  <div className="flex items-start justify-between gap-space-sm">
                    <span className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm uppercase tracking-wider">
                      <span
                        className="material-symbols-outlined text-sm leading-none"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        verified
                      </span>
                      <span>Objectif atteint à 100%</span>
                    </span>
                    <span className="font-label-sm text-label-sm text-primary font-bold">
                      100%
                    </span>
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <h3 className="font-title-lg text-title-lg text-on-surface">
                      Plans architecte &amp; Géomètre
                    </h3>
                    <p className="font-body-sm text-body-sm text-primary flex items-center gap-space-xs font-medium">
                      <span className="material-symbols-outlined text-sm leading-none">
                        check_circle
                      </span>
                      <span>Fonds prêts pour déblocage</span>
                    </p>
                  </div>
                  <div className="flex flex-col gap-space-xs">
                    <div className="flex items-baseline justify-between">
                      <span className="font-currency-md text-currency-md text-on-surface">
                        20 000{" "}
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          FCFA
                        </span>
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        / 20 000 FCFA
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-secondary-fixed-dim to-tertiary-fixed"
                        style={{ width: "100%" }}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-space-sm pt-space-xs">
                  <button
                    className="flex-1 py-space-sm px-space-md rounded-xl bg-tertiary-fixed text-on-tertiary-fixed font-label-md text-label-md hover:bg-tertiary-fixed-dim transition-colors text-center font-bold"
                    onClick={() =>
                      showKotisToast("Déblocage des fonds : Plans architecte")
                    }
                    type="button"
                  >
                    Débloquer / Retirer
                  </button>
                  <button
                    className="py-space-sm px-space-md rounded-xl bg-surface-container-low text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-colors"
                    onClick={() =>
                      showKotisToast("Détails : Plans architecte & Géomètre")
                    }
                    type="button"
                  >
                    Détails
                  </button>
                </div>
              </motion.article>
            </div>
          </motion.section>

          {/* Activité récente & Aperçu visuel du projet */}
          <motion.section
            variants={fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start"
          >
            {/* Activité récente du dossier */}
            <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-sm">
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary bg-primary-fixed px-space-sm py-1 rounded-full">
                    02
                  </span>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface">
                    Activité récente du dossier
                  </h2>
                </div>
                <Link
                  className="font-label-md text-label-md text-primary hover:underline"
                  href="/transactions"
                >
                  Tout voir
                </Link>
              </div>
              <div className="flex flex-col gap-space-sm">
                {/* Transaction 1 */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm p-space-md rounded-xl bg-surface-container-low/60 hover:bg-surface-container-low transition-colors">
                  <div className="flex items-center gap-space-md min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-xl leading-none">
                        smartphone
                      </span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label-lg text-label-lg text-on-surface truncate">
                        Dépôt MTN Mobile Money
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                        vers Matériaux &amp; Ciment • Hier, 14:32
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center sm:flex-col sm:items-end justify-between gap-space-xs shrink-0">
                    <span className="font-title-md text-title-md text-primary font-bold">
                      +15 000 FCFA
                    </span>
                    <span className="px-space-sm py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm">
                      Succès
                    </span>
                  </div>
                </div>
                {/* Transaction 2 */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm p-space-md rounded-xl bg-surface-container-low/60 hover:bg-surface-container-low transition-colors">
                  <div className="flex items-center gap-space-md min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-xl leading-none">
                        autorenew
                      </span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label-lg text-label-lg text-on-surface truncate">
                        Virement automatique
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                        vers Fondations &amp; Gros-œuvre • 12 Nov. 2024
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center sm:flex-col sm:items-end justify-between gap-space-xs shrink-0">
                    <span className="font-title-md text-title-md text-primary font-bold">
                      +20 000 FCFA
                    </span>
                    <span className="px-space-sm py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm">
                      Succès
                    </span>
                  </div>
                </div>
                {/* Transaction 3 */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm p-space-md rounded-xl bg-surface-container-low/60 hover:bg-surface-container-low transition-colors">
                  <div className="flex items-center gap-space-md min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-xl leading-none">
                        account_balance_wallet
                      </span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label-lg text-label-lg text-on-surface truncate">
                        Dépôt Orange Money
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                        vers Plans architecte &amp; Géomètre • 05 Nov. 2024
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center sm:flex-col sm:items-end justify-between gap-space-xs shrink-0">
                    <span className="font-title-md text-title-md text-primary font-bold">
                      +20 000 FCFA
                    </span>
                    <span className="px-space-sm py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm">
                      Succès
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Aperçu visuel du projet */}
            <div className="lg:col-span-4 bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-md">
              <div className="relative w-full h-52 rounded-xl overflow-hidden">
                <img
                  alt="Aperçu visuel du Projet Maison"
                  className="w-full h-full object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDi5tXkoEmw5QbwtpQcVN570NA1sVCgo870mhM5M8y6iFFNj_wqo2nPHLK9gdab9ZeSgerKV_DfFp20yKmZfqIB4BFFUwZNQzjg6FxYMQbpiM-GjEBukkFWJHsqQ_U_L9ZsP_YHFMkzvJJGX03UhToqYSX70Ba4LZY7LRSEpHozBdOLc5rU0fcNir30wKmSaJVJ3wCYTYAhceNtW5lFfA626wiHo4IX5n1tEhV6eg"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                  <span className="px-space-sm py-1 rounded-full bg-surface-container-lowest/90 text-on-surface font-label-sm text-label-sm backdrop-blur-sm">
                    Phase 1 • Terrain titré
                  </span>
                  <span className="material-symbols-outlined text-on-primary text-lg leading-none">
                    photo_camera
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-space-xs px-space-xs">
                <span className="font-label-md text-label-md text-on-surface">
                  Objectif : Maçonnerie &amp; Dalle
                </span>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Votre épargne est sécurisée et rémunérée à 4,5% l&apos;an
                  jusqu&apos;au déblocage prévu.
                </p>
              </div>
            </div>
          </motion.section>
        </motion.div>

        {/* Toast de notification interactif */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="fixed bottom-6 right-6 z-50 flex items-center gap-space-sm px-space-lg py-space-sm rounded-xl bg-inverse-surface text-inverse-on-surface shadow-xl font-label-md text-label-md"
            >
              <span className="material-symbols-outlined text-tertiary-fixed text-lg leading-none">
                check_circle
              </span>
              <span>{toastMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
