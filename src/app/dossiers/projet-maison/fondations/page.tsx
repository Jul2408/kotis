"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { fadeUp, stagger } from "@/components/motion/MotionPrimitives";

type TxFilter = "tous" | "momo" | "orange" | "interets";

const fondationsTransactions = [
  {
    id: 1,
    category: "momo" as const,
    title: "Versement mensuel automatique",
    badge: "MTN MoMo",
    badgeClass: "bg-surface-container text-primary",
    subtitle: "12 Nov 2026, 06:14 • Réf : KTS-TX-882310-CEMAC",
    amount: "+20 000 FCFA",
    amountClass: "text-primary",
    status: "Validé",
    icon: "phone_android",
    iconBoxClass: "bg-yellow-100 text-yellow-800",
  },
  {
    id: 2,
    category: "interets" as const,
    title: "Bonus de discipline Kotis Épargne",
    badge: "Intérêts",
    badgeClass: "bg-tertiary-fixed text-on-tertiary-fixed",
    subtitle: "31 Oct 2026, 23:59 • Clôture mensuelle bonifiée (+5.5%)",
    amount: "+1 250 FCFA",
    amountClass: "text-tertiary-container",
    status: "Capitalisé",
    icon: "trending_up",
    iconBoxClass: "bg-tertiary-fixed text-on-tertiary-fixed",
  },
  {
    id: 3,
    category: "orange" as const,
    title: "Dépôt exceptionnel ponctuel",
    badge: "Orange Money",
    badgeClass: "bg-orange-50 text-orange-700",
    subtitle: "20 Oct 2026, 18:40 • Prime de chantier reçue",
    amount: "+15 000 FCFA",
    amountClass: "text-primary",
    status: "Validé",
    icon: "account_balance_wallet",
    iconBoxClass: "bg-orange-100 text-orange-800",
  },
  {
    id: 4,
    category: "momo" as const,
    title: "Versement mensuel automatique",
    badge: "MTN MoMo",
    badgeClass: "bg-surface-container text-primary",
    subtitle: "12 Oct 2026, 06:12 • Réf : KTS-TX-773129-CEMAC",
    amount: "+20 000 FCFA",
    amountClass: "text-primary",
    status: "Validé",
    icon: "phone_android",
    iconBoxClass: "bg-yellow-100 text-yellow-800",
  },
  {
    id: 5,
    category: "momo" as const,
    title: "Dépôt initial d'ouverture de tirelire",
    badge: "Solde Principal",
    badgeClass: "bg-surface-container text-primary",
    subtitle: "12 Août 2026, 11:20 • Allocation projet habitat",
    amount: "+28 750 FCFA",
    amountClass: "text-primary",
    status: "Validé",
    icon: "input",
    iconBoxClass: "bg-surface-container text-primary",
  },
];

export default function FondationsPage() {
  const [sliderValue, setSliderValue] = useState(10000);
  const [txFilter, setTxFilter] = useState<TxFilter>("tous");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [paymentOp, setPaymentOp] = useState<"mtn" | "orange">("mtn");
  const [depositAmount, setDepositAmount] = useState("10000");
  const [phone, setPhone] = useState("+241 77 00 00 00");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const gainDays = Math.round((sliderValue / 10000) * 45);
  const gainBonus = Math.round(sliderValue * 0.48);

  const filteredTransactions =
    txFilter === "tous"
      ? fondationsTransactions
      : fondationsTransactions.filter((t) => t.category === txFilter);

  const handleConfirmDeposit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsModalOpen(false);
      setSuccessMsg(
        "Dépôt initié avec succès ! Une invite USSD a été envoyée sur votre téléphone."
      );
      setTimeout(() => setSuccessMsg(null), 3500);
    }, 1000);
  };

  return (
    <AppShell>
      <div className="flex flex-col w-full">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="p-space-lg lg:p-space-xl space-y-space-lg max-w-[1360px] mx-auto w-full"
        >
          {/* Fil d'Ariane & Barre d'actions contextuelle */}
          <motion.div
            variants={fadeUp}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md"
          >
            <div className="flex flex-col gap-space-xs">
              {/* Breadcrumb */}
              <nav
                aria-label="Fil d'Ariane"
                className="flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant flex-wrap"
              >
                <Link
                  className="hover:text-primary transition-colors flex items-center gap-1"
                  href="/tableau-de-bord"
                >
                  <span className="material-symbols-outlined text-sm">
                    home
                  </span>
                  <span>Accueil</span>
                </Link>
                <span className="material-symbols-outlined text-xs text-outline">
                  chevron_right
                </span>
                <Link
                  className="hover:text-primary transition-colors"
                  href="/dossiers"
                >
                  Mes Dossiers
                </Link>
                <span className="material-symbols-outlined text-xs text-outline">
                  chevron_right
                </span>
                <Link
                  className="hover:text-primary transition-colors font-medium text-on-surface"
                  href="/dossiers/projet-maison"
                >
                  Projet Maison
                </Link>
                <span className="material-symbols-outlined text-xs text-outline">
                  chevron_right
                </span>
                <span className="text-primary font-semibold">
                  Fondations &amp; Gros-œuvre
                </span>
              </nav>

              {/* Titre & Badges */}
              <div className="flex flex-wrap items-center gap-space-sm pt-1">
                <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary shadow-sm">
                  <span className="material-symbols-outlined text-2xl">
                    foundation
                  </span>
                </div>
                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                  Fondations &amp; Gros-œuvre
                </h1>
                <span className="px-3 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold flex items-center gap-1 shadow-sm">
                  <span className="material-symbols-outlined text-sm font-bold">
                    lock
                  </span>
                  Épargne Bloquée
                </span>
                <span className="px-3 py-1 rounded-full bg-surface-container text-primary font-label-sm text-label-sm font-semibold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-xs">
                    folder_open
                  </span>
                  Dossier : Projet Maison (Immobilier)
                </span>
                <span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs font-bold">
                    verified
                  </span>
                  Régularité : 98% (Exemplaire)
                </span>
              </div>
            </div>

            {/* Actions CTA Droite */}
            <div className="flex items-center gap-space-xs sm:gap-space-sm flex-wrap self-start lg:self-center">
              <Link
                href="/parametres"
                className="px-space-md py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-all flex items-center gap-2 shadow-sm"
              >
                <span className="material-symbols-outlined text-base">
                  settings
                </span>
                <span className="hidden sm:inline">Paramètres</span>
              </Link>
              <button
                className="px-space-md py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-all flex items-center gap-2 shadow-sm"
                type="button"
              >
                <span className="material-symbols-outlined text-base">
                  download
                </span>
                <span className="hidden sm:inline">Relevé PDF</span>
              </button>
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-space-lg py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-all flex items-center gap-2 shadow-md"
                type="button"
              >
                <span className="material-symbols-outlined text-base font-bold">
                  add_circle
                </span>
                <span>Déposer de l&apos;argent</span>
              </button>
            </div>
          </motion.div>

          {/* CARTE D'IMPACT PRINCIPALE (HERO TIRELIRE) */}
          <motion.div
            variants={fadeUp}
            className="relative overflow-hidden rounded-2xl bg-inverse-surface text-on-primary shadow-xl"
          >
            <div className="absolute -right-24 -bottom-24 w-96 h-96 rounded-full bg-primary-container/20 blur-3xl pointer-events-none" />
            <div className="absolute left-1/3 -top-24 w-72 h-72 rounded-full bg-tertiary-fixed/10 blur-2xl pointer-events-none" />
            <div className="relative z-10 p-space-lg lg:p-space-xl flex flex-col xl:flex-row items-stretch justify-between gap-space-xl">
              {/* Côté Gauche : Métriques Financières */}
              <div className="flex-1 flex flex-col justify-between space-y-space-lg">
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center gap-space-xs text-on-primary-container font-label-sm text-label-sm uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-secondary-fixed" />
                    <span>Capital Mobilisé &amp; Bloqué</span>
                    <span className="text-surface-dim font-normal">
                      • Clôture chantier Phase 1
                    </span>
                  </div>
                  <div className="flex items-baseline gap-space-md flex-wrap">
                    <span className="font-currency-display text-currency-display text-surface-container-lowest font-extrabold tracking-tight">
                      85 000
                    </span>
                    <span className="font-headline-sm text-headline-sm text-secondary-fixed font-bold">
                      FCFA
                    </span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-surface-container-lowest/15 text-surface-container-lowest font-label-md text-label-md">
                      Objectif : 150 000 FCFA
                    </span>
                  </div>
                  <p className="font-body-md text-body-md text-surface-dim">
                    Reste à épargner :{" "}
                    <strong className="text-surface-container-lowest font-semibold">
                      65 000 FCFA
                    </strong>{" "}
                    pour financer l&apos;achat de 120 sacs de ciment et
                    armatures.
                  </p>
                </div>

                {/* Bannière de Statut & Verrouillage Temporel */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                  <div className="p-space-md rounded-xl bg-surface-container-lowest/10 backdrop-blur-md flex items-start gap-space-sm">
                    <span className="material-symbols-outlined text-secondary-fixed text-2xl">
                      verified_user
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-surface-dim uppercase">
                        Rémunération Bonifiée
                      </span>
                      <span className="font-title-md text-title-md text-tertiary-fixed font-bold">
                        +5.5% annuel
                      </span>
                      <span className="font-body-sm text-body-sm text-surface-dim">
                        Intérêts garantis capitalisés à l&apos;échéance
                      </span>
                    </div>
                  </div>
                  <div className="p-space-md rounded-xl bg-surface-container-lowest/10 backdrop-blur-md flex items-start gap-space-sm">
                    <span className="material-symbols-outlined text-error-container text-2xl">
                      lock_clock
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-surface-dim uppercase">
                        Échéance de Verrouillage
                      </span>
                      <span className="font-title-md text-title-md text-surface-container-lowest font-bold">
                        15 Décembre 2026
                      </span>
                      <span className="font-body-sm text-body-sm text-secondary-fixed font-medium">
                        J-24 avant déblocage sans frais
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action de Déblocage sous conditions */}
                <div className="flex items-center justify-between pt-space-xs flex-wrap gap-space-sm">
                  <div className="flex items-center gap-space-xs text-surface-dim font-body-sm text-body-sm">
                    <span className="material-symbols-outlined text-base text-surface-dim">
                      info
                    </span>
                    <span>
                      Fonds sécurisés par fiducie bancaire partenaire BEAC.
                    </span>
                  </div>
                  <button
                    className="group relative px-space-md py-1.5 rounded-lg bg-surface-container-lowest/10 hover:bg-error/30 text-surface-dim hover:text-on-primary font-label-sm text-label-sm transition-all flex items-center gap-1.5 cursor-not-allowed"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-sm">
                      lock_open_right
                    </span>
                    <span>Déblocage d&apos;urgence sous conditions</span>
                    <span className="absolute bottom-full right-0 mb-2 w-64 p-space-xs bg-inverse-surface text-surface-container-lowest font-body-sm text-[11px] leading-tight rounded shadow-xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                      Le déblocage anticipé nécessite un motif impérieux validé
                      et engendre l&apos;annulation des intérêts accumulés.
                    </span>
                  </button>
                </div>
              </div>

              {/* Côté Droit : Jauge SVG d'avancement */}
              <div className="xl:w-80 flex flex-col items-center justify-center p-space-md rounded-xl bg-surface-container-lowest/5 backdrop-blur-sm self-center w-full">
                <div className="relative w-48 h-48 flex items-center justify-center">
                  <svg
                    className="w-full h-full -rotate-90"
                    viewBox="0 0 160 160"
                  >
                    <circle
                      className="text-surface-container-lowest/15"
                      cx="80"
                      cy="80"
                      fill="transparent"
                      r="66"
                      stroke="currentColor"
                      strokeWidth="12"
                    />
                    <circle
                      className="text-secondary-fixed transition-all duration-1000 ease-out"
                      cx="80"
                      cy="80"
                      fill="transparent"
                      r="66"
                      stroke="currentColor"
                      strokeDasharray="414.7"
                      strokeDashoffset="178.3"
                      strokeLinecap="round"
                      strokeWidth="12"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="font-display-lg text-display-lg font-black text-surface-container-lowest leading-none">
                      57
                      <span className="text-secondary-fixed font-title-lg text-title-lg">
                        %
                      </span>
                    </span>
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-surface-dim mt-1">
                      Accompli
                    </span>
                    <span className="font-label-sm text-label-sm text-tertiary-fixed font-semibold">
                      Jalon 2 / 3 validé
                    </span>
                  </div>
                </div>
                <div className="mt-space-md text-center">
                  <span className="font-label-md text-label-md text-surface-container-lowest font-semibold">
                    Prochaine étape clé :
                  </span>
                  <p className="font-body-sm text-body-sm text-surface-dim">
                    100 000 FCFA pour livraison du gravier concassé.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* RANGÉE DE CARTES DE MÉTRIQUES & RÈGLES FINANCIÈRES (3 COLONNES) */}
          <motion.div
            variants={fadeUp}
            className="grid grid-cols-1 md:grid-cols-3 gap-space-lg"
          >
            {/* Carte 1 : Règle de retrait & Conditions */}
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between space-y-space-md">
              <div>
                <div className="flex items-center justify-between mb-space-sm">
                  <span className="w-8 h-8 rounded-lg bg-error-container text-on-error-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-lg">
                      shield_lock
                    </span>
                  </span>
                  <span className="font-label-sm text-label-sm uppercase px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-bold">
                    Règle Stricte
                  </span>
                </div>
                <h3 className="font-title-md text-title-md text-on-surface font-bold">
                  Règle de Retrait &amp; Verrouillage
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Fonds bloqués jusqu&apos;au{" "}
                  <strong className="text-on-surface">
                    15 Décembre 2026 à 08:00 (GMT+1)
                  </strong>
                  .
                </p>
                <div className="mt-space-md space-y-2">
                  <div className="flex items-center justify-between text-body-sm font-body-sm">
                    <span className="text-on-surface-variant">
                      Pénalité rupture :
                    </span>
                    <span className="text-error font-semibold">
                      -100% intérêts + 3% frais
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm font-body-sm">
                    <span className="text-on-surface-variant">
                      Début de verrouillage :
                    </span>
                    <span className="text-on-surface font-medium">
                      12 Août 2026
                    </span>
                  </div>
                </div>
              </div>
              <div className="pt-space-sm bg-surface-container-low p-space-sm rounded-xl flex items-center gap-space-xs text-primary font-label-sm text-label-sm font-semibold">
                <span className="material-symbols-outlined text-base">
                  check_circle
                </span>
                <span>Respect sans incident : 105 jours consécutifs</span>
              </div>
            </div>

            {/* Carte 2 : Régularité & Versements automatiques */}
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between space-y-space-md">
              <div>
                <div className="flex items-center justify-between mb-space-sm">
                  <span className="w-8 h-8 rounded-lg bg-surface-container text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-lg">
                      autorenew
                    </span>
                  </span>
                  <span className="font-label-sm text-label-sm uppercase px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed-variant font-bold">
                    Actif
                  </span>
                </div>
                <h3 className="font-title-md text-title-md text-on-surface font-bold">
                  Versement Automatique
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Prélèvement automatique mensuel programmé pour soutenir le
                  chantier.
                </p>
                <div className="mt-space-md space-y-2">
                  <div className="flex items-center justify-between text-body-sm font-body-sm">
                    <span className="text-on-surface-variant">
                      Montant mensuel :
                    </span>
                    <span className="font-currency-md text-currency-md text-on-surface font-bold">
                      20 000 FCFA
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm font-body-sm">
                    <span className="text-on-surface-variant">
                      Canal de débit :
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-on-surface">
                      <span className="w-2 h-2 rounded-full bg-yellow-500" />{" "}
                      MTN MoMo (67 ••• •• 91)
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm font-body-sm">
                    <span className="text-on-surface-variant">
                      Prochain débit :
                    </span>
                    <span className="text-primary font-semibold">
                      12 Décembre 2026
                    </span>
                  </div>
                </div>
              </div>
              <Link
                className="text-primary hover:text-primary-container font-label-md text-label-md font-semibold inline-flex items-center gap-1 transition-colors"
                href="/parametres"
              >
                <span>Modifier le versement automatique</span>
                <span className="material-symbols-outlined text-sm">
                  arrow_forward
                </span>
              </Link>
            </div>

            {/* Carte 3 : Indicateurs de discipline & Récompenses */}
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between space-y-space-md">
              <div>
                <div className="flex items-center justify-between mb-space-sm">
                  <span className="w-8 h-8 rounded-lg bg-surface-container-high text-tertiary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-lg">
                      military_tech
                    </span>
                  </span>
                  <span className="font-label-sm text-label-sm uppercase px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-bold">
                    Niveau 3
                  </span>
                </div>
                <h3 className="font-title-md text-title-md text-on-surface font-bold">
                  Discipline &amp; Récompenses
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Votre statut actuel d&apos;épargnant :{" "}
                  <strong className="text-on-surface font-semibold">
                    Bâtisseur Confirmé
                  </strong>
                  .
                </p>
                <div className="mt-space-md space-y-2">
                  <div className="flex items-center justify-between text-body-sm font-body-sm">
                    <span className="text-on-surface-variant">
                      Dépôts sans retard :
                    </span>
                    <span className="text-primary font-bold">
                      4 sur 4 (100%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm font-body-sm">
                    <span className="text-on-surface-variant">
                      Bonus Kotis Boost :
                    </span>
                    <span className="text-tertiary-container font-bold">
                      +3 850 FCFA
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm font-body-sm">
                    <span className="text-on-surface-variant">
                      Impact crédit immobilier :
                    </span>
                    <span className="text-secondary font-semibold">
                      +45 pts éligibilité
                    </span>
                  </div>
                </div>
              </div>
              <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                <div
                  className="bg-primary-container h-full rounded-full"
                  style={{ width: "85%" }}
                />
              </div>
            </div>
          </motion.div>

          {/* SECTIONS GRILLE PRINCIPALE (2/3 & 1/3) */}
          <motion.div
            variants={fadeUp}
            className="grid grid-cols-1 lg:grid-cols-3 gap-space-lg"
          >
            {/* SECTION GAUCHE (2/3) : Historique des transactions */}
            <div className="lg:col-span-2 space-y-space-md">
              <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-md">
                  <div>
                    <h2 className="font-title-lg text-title-lg text-on-surface font-bold">
                      Historique des versements
                    </h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Toutes les opérations liées exclusivement à cette
                      tirelire.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl">
                    {(
                      [
                        { id: "tous", label: "Tous" },
                        { id: "momo", label: "MoMo" },
                        { id: "orange", label: "Orange" },
                        { id: "interets", label: "Intérêts" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setTxFilter(tab.id)}
                        className={
                          txFilter === tab.id
                            ? "px-space-sm py-1 rounded-lg bg-surface-container-lowest text-primary font-label-sm text-label-sm font-bold shadow-sm transition-colors"
                            : "px-space-sm py-1 rounded-lg text-on-surface-variant hover:text-on-surface font-label-sm text-label-sm transition-colors"
                        }
                        type="button"
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Liste des Transactions */}
                <div className="divide-y divide-surface-container-low">
                  {filteredTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="py-space-md flex items-center justify-between gap-space-md"
                    >
                      <div className="flex items-center gap-space-md min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${tx.iconBoxClass}`}
                        >
                          <span className="material-symbols-outlined text-xl">
                            {tx.icon}
                          </span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-space-xs">
                            <span className="font-title-md text-title-md text-on-surface font-semibold truncate">
                              {tx.title}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${tx.badgeClass}`}
                            >
                              {tx.badge}
                            </span>
                          </div>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            {tx.subtitle}
                          </span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span
                          className={`font-currency-md text-currency-md font-bold block ${tx.amountClass}`}
                        >
                          {tx.amount}
                        </span>
                        <span className="font-label-sm text-label-sm text-secondary font-medium">
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pied de table : Pagination / Export */}
                <div className="mt-space-md pt-space-md border-t border-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-space-sm font-label-md text-label-md">
                  <span className="text-on-surface-variant">
                    Affichage de {filteredTransactions.length} transactions sur
                    7
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      className="px-3 py-1.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors"
                      type="button"
                    >
                      Précédent
                    </button>
                    <button
                      className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-semibold"
                      type="button"
                    >
                      1
                    </button>
                    <button
                      className="px-3 py-1.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors"
                      type="button"
                    >
                      2
                    </button>
                    <button
                      className="px-3 py-1.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors"
                      type="button"
                    >
                      Suivant
                    </button>
                  </div>
                </div>
              </div>

              {/* Visuel illustré d'avancement du chantier */}
              <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col sm:flex-row items-center gap-space-lg">
                <img
                  alt="Avancement Matériel Chantier Terrain Akanda"
                  className="w-full sm:w-44 h-32 rounded-xl object-cover shadow-sm flex-shrink-0"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBRorONhn6svt8f_bhpiSbXEjkAAq108_1xWA2yVjCVV9KJXxDY3K5RMscnrwnWeLHdI7G3NMULY0QeFt3GbUxX-W-ZAHABaMPTnzXrKYwBgbLUd8rLCrBTNO8oMDtQEmNQZLZgGEZPJbRi5gq1yzn3KkMQ-qsGaD4d3yPSxvrX3x6bqVNo0_PZW5VIbGHu0cNKGTUtDatFPzN6k1EVLbH8jpwipDY0mqVW9JbX0w"
                />
                <div className="flex flex-col gap-1">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
                    Avancement Matériel Chantier
                  </span>
                  <h4 className="font-title-md text-title-md text-on-surface font-bold">
                    Terrain Akanda, Lot 14
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Les fouilles en rigole sont terminées. Le déblocage du 15
                    Décembre permettra l&apos;achat direct auprès des
                    cimenteries locales (CIMAF / Cimgabon).
                  </p>
                </div>
              </div>
            </div>

            {/* SECTION DROITE (1/3) : Simulateur & Conseils Coach Kotis */}
            <div className="space-y-space-md">
              {/* Simulateur de projection & Accélération */}
              <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col space-y-space-md">
                <div className="flex items-center gap-space-xs text-primary">
                  <span className="material-symbols-outlined text-2xl font-bold">
                    bolt
                  </span>
                  <h3 className="font-title-lg text-title-lg text-on-surface font-bold">
                    Accélérer l&apos;objectif
                  </h3>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Ajustez votre apport pour finaliser la phase maçonnerie plus
                  rapidement que prévu.
                </p>
                <div className="space-y-space-sm p-space-md rounded-xl bg-surface-container-low">
                  <div className="flex justify-between items-center text-body-sm font-body-sm">
                    <span className="text-on-surface-variant font-medium">
                      Versement additionnel :
                    </span>
                    <span className="text-primary font-bold font-title-md text-title-md">
                      +{sliderValue.toLocaleString("fr-FR")} FCFA
                    </span>
                  </div>
                  <input
                    className="w-full h-2 bg-surface-container-high rounded-lg appearance-none cursor-pointer accent-primary"
                    max={40000}
                    min={5000}
                    step={5000}
                    type="range"
                    value={sliderValue}
                    onChange={(e) => setSliderValue(Number(e.target.value))}
                  />
                  <div className="flex justify-between text-[11px] text-on-surface-variant font-label-sm">
                    <span>+5 000</span>
                    <span>+20 000</span>
                    <span>+40 000 FCFA</span>
                  </div>
                </div>
                {/* Résultat dynamique de simulation */}
                <div className="p-space-md rounded-xl bg-secondary-fixed/30 text-on-secondary-fixed-variant flex items-start gap-space-sm">
                  <span className="material-symbols-outlined text-xl text-primary flex-shrink-0">
                    rocket_launch
                  </span>
                  <div className="flex flex-col text-body-sm font-body-sm">
                    <span className="font-bold text-on-surface">
                      Gain estimé : {gainDays} jours d&apos;avance
                    </span>
                    <span className="text-on-surface-variant">
                      Gagnez jusqu&apos;à +{gainBonus.toLocaleString("fr-FR")}{" "}
                      FCFA de prime de fidélité supplémentaire.
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setDepositAmount(String(sliderValue));
                    setIsModalOpen(true);
                  }}
                  className="w-full py-2.5 px-space-md rounded-xl bg-tertiary-fixed text-on-tertiary-fixed font-label-md text-label-md font-bold hover:bg-tertiary-fixed-dim transition-all shadow-sm flex items-center justify-center gap-2"
                  type="button"
                >
                  <span className="material-symbols-outlined text-lg">
                    add_circle
                  </span>
                  <span>Faire un versement exceptionnel</span>
                </button>
              </div>

              {/* Carte Coach Épargne Kotis */}
              <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col space-y-space-sm relative overflow-hidden">
                <div className="flex items-center gap-space-sm">
                  <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold font-headline-sm">
                    K
                  </div>
                  <div>
                    <span className="font-title-md text-title-md text-on-surface font-bold block leading-snug">
                      Conseil du Coach Kotis
                    </span>
                    <span className="font-label-sm text-label-sm text-primary font-medium">
                      Assistant Épargne Patrimoine
                    </span>
                  </div>
                </div>
                <div className="p-space-md rounded-xl bg-surface-container text-on-surface text-body-sm font-body-sm leading-relaxed">
                  « Laurent, la saison sèche de décembre à février est la
                  fenêtre idéale pour couler le béton sans aléa météo. En
                  maintenant votre discipline à 98%, vous éviterez les hausses
                  saisonnières du cours des granulats. »
                </div>
                <div className="pt-space-xs flex items-center justify-between text-body-sm font-body-sm text-on-surface-variant">
                  <span>Besoin d&apos;un artisan vérifié ?</span>
                  <Link
                    className="text-primary hover:underline font-label-md text-label-md font-semibold"
                    href="/epargne-groupe"
                  >
                    Réseau Partenaires
                  </Link>
                </div>
              </div>

              {/* Téléchargement du Certificat de Verrouillage Fiduciaire */}
              <div className="p-space-md rounded-xl bg-surface-container-high/60 flex items-center justify-between gap-space-sm">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-primary text-xl">
                    description
                  </span>
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md text-on-surface font-semibold">
                      Attestation de séquestre
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Conforme norme COBAC
                    </span>
                  </div>
                </div>
                <button
                  aria-label="Télécharger attestation"
                  className="p-2 text-primary hover:bg-surface-container-lowest rounded-lg transition-colors"
                  type="button"
                >
                  <span className="material-symbols-outlined text-lg">
                    file_download
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* POPUP / MODAL DE DÉPÔT EXPRESS */}
        <AnimatePresence>
          {isModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-sm p-4"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="w-full max-w-md bg-surface-container-lowest rounded-2xl shadow-2xl p-space-lg flex flex-col space-y-space-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-surface-container text-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-lg">
                        add_card
                      </span>
                    </span>
                    <h3 className="font-title-lg text-title-lg text-on-surface font-bold">
                      Alimenter la tirelire
                    </h3>
                  </div>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="p-1 text-on-surface-variant hover:text-on-surface rounded-lg"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-xl">
                      close
                    </span>
                  </button>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Sélectionnez votre moyen de paiement Mobile Money pour créditer
                  « Fondations &amp; Gros-œuvre ».
                </p>
                {/* Choix de l'opérateur */}
                <div className="grid grid-cols-2 gap-space-sm">
                  <button
                    type="button"
                    onClick={() => setPaymentOp("mtn")}
                    className={`cursor-pointer border-2 rounded-xl p-space-sm flex flex-col items-center text-center transition-colors ${
                      paymentOp === "mtn"
                        ? "border-primary bg-surface-container-low"
                        : "border-transparent bg-surface-container-low hover:bg-surface-container"
                    }`}
                  >
                    <span className="font-label-md text-label-md text-on-surface font-bold">
                      MTN Mobile Money
                    </span>
                    <span className="text-[11px] text-on-surface-variant">
                      Frais Kotis : 0 FCFA
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentOp("orange")}
                    className={`cursor-pointer border-2 rounded-xl p-space-sm flex flex-col items-center text-center transition-colors ${
                      paymentOp === "orange"
                        ? "border-primary bg-surface-container-low"
                        : "border-transparent bg-surface-container-low hover:bg-surface-container"
                    }`}
                  >
                    <span className="font-label-md text-label-md text-on-surface font-bold">
                      Orange Money
                    </span>
                    <span className="text-[11px] text-on-surface-variant">
                      Frais Kotis : 0 FCFA
                    </span>
                  </button>
                </div>
                {/* Champ Montant */}
                <div className="space-y-1">
                  <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-bold">
                    Montant du versement
                  </label>
                  <div className="relative">
                    <input
                      className="w-full pl-4 pr-16 py-3 rounded-xl bg-surface-container-low font-title-lg text-title-lg font-bold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      type="number"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-title-md text-title-md text-on-surface-variant font-bold">
                      FCFA
                    </span>
                  </div>
                </div>
                {/* Numéro de téléphone */}
                <div className="space-y-1">
                  <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-bold">
                    Numéro de débit
                  </label>
                  <input
                    className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <button
                  onClick={handleConfirmDeposit}
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold hover:bg-primary-container transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                  type="button"
                >
                  {isSubmitting ? (
                    <>
                      <span className="material-symbols-outlined animate-spin text-sm">
                        sync
                      </span>
                      <span>Traitement en cours...</span>
                    </>
                  ) : (
                    <>
                      <span>Confirmer le dépôt (Sans frais)</span>
                      <span className="material-symbols-outlined text-sm">
                        arrow_forward
                      </span>
                    </>
                  )}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toast confirmation */}
        <AnimatePresence>
          {successMsg && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="fixed bottom-6 right-6 z-50 flex items-center gap-space-sm px-space-lg py-space-sm rounded-xl bg-inverse-surface text-inverse-on-surface shadow-xl font-label-md text-label-md"
            >
              <span className="material-symbols-outlined text-tertiary-fixed text-lg leading-none">
                check_circle
              </span>
              <span>{successMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
