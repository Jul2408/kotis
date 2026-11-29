"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";

export default function DeblocagePage() {
  const pathname = usePathname();
  const [toastMsg] = useState<string | null>(null);

  return (
    <AppShell>
      <div className="w-full bg-surface min-h-screen">
        {/* Navigation contextuelle entre les écrans Séquestre & Vote */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="px-space-md sm:px-space-xl pt-space-md max-w-[1440px] mx-auto w-full"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30">
            <Link
              href="/epargne-groupe"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-label-md text-label-md font-semibold transition-colors"
            >
              <span className="material-symbols-outlined text-base text-primary">arrow_back</span>
              <span>Épargne de Groupe</span>
            </Link>
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href="/epargne-groupe/vote"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-label-sm text-label-sm font-bold transition-all ${
                  pathname.includes("/vote")
                    ? "bg-primary text-on-primary shadow-sm"
                    : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-sm">how_to_vote</span>
                <span>Vote Collégial</span>
              </Link>
              <Link
                href="/epargne-groupe/deblocage"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-label-sm text-label-sm font-bold transition-all ${
                  pathname.includes("/deblocage")
                    ? "bg-primary text-on-primary shadow-sm"
                    : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-sm">lock_open</span>
                <span>Déblocage Séquestre</span>
              </Link>
              <Link
                href="/epargne-groupe/refus"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-label-sm text-label-sm font-bold transition-all ${
                  pathname.includes("/refus")
                    ? "bg-error text-on-error shadow-sm"
                    : "bg-surface-container-low text-on-surface-variant hover:bg-error-container hover:text-on-error-container"
                }`}
              >
                <span className="material-symbols-outlined text-sm">block</span>
                <span>Refus &amp; Veto</span>
              </Link>
              <Link
                href="/epargne-groupe/recu-sms"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-label-sm text-label-sm font-bold transition-all ${
                  pathname.includes("/recu-sms")
                    ? "bg-primary text-on-primary shadow-sm"
                    : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-sm">sms</span>
                <span>Reçu SMS &amp; Salon</span>
              </Link>
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
<div className="flex flex-col w-full">
<div className="px-space-lg lg:px-margin py-space-xl max-w-7xl mx-auto w-full space-y-space-xl">
{/* Top Action Bar & Legal Motion Context */}
<div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md">
<div className="space-y-space-xs">
<div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
<span className="inline-flex items-center gap-1.5 px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-bold">
<span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
            Protocole Multi-Signataires CEMAC
          </span>
<span className="text-outline-variant">•</span>
<span>Acte Réf : MOT-2026-03</span>
<span className="text-outline-variant">•</span>
<span>Coffre ID : #CF-OBA-237</span>
</div>
<h1 className="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight">
          Exécution du Déblocage Séquestre &amp; Virement Notarié
        </h1>
<p className="font-body-md text-body-md text-on-surface-variant">
          Motion #MOT-2026-03 : Acompte Notarié Compromis de Vente Terrain Obala • Décaissement Sécurisé CARPA
        </p>
</div>
<div className="flex items-center gap-space-sm shrink-0">
<Link href="/epargne-groupe" className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-surface-container-high hover:bg-surface-container text-on-surface font-label-md text-label-md transition-all shadow-sm">
<span className="material-symbols-outlined text-base">arrow_back</span>
<span>Épargne de Groupe Obala</span>
</Link>
<button className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md transition-all shadow-md" type="button">
<span className="material-symbols-outlined text-base">download</span>
<span>Télécharger l&apos;Ordre (PDF)</span>
</button>
</div>
</div>
{/* Status Banner: Quorum Triomphal & Legal Validity */}
<div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-container via-secondary to-primary p-space-lg md:p-space-xl text-on-primary shadow-xl">
<div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-secondary-fixed/10 blur-3xl pointer-events-none"></div>
<div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg">
<div className="space-y-space-sm max-w-3xl">
<div className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-bold tracking-wider uppercase shadow-sm">
<span className="material-symbols-outlined text-sm leading-none" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
<span>Motion Approuvée à la Majorité Qualifiée : 4/6 Voix Favorables (66.7%)</span>
</div>
<h2 className="font-headline-md text-headline-md font-bold tracking-tight text-surface-container-lowest">
            Quorum légal consolidé &amp; Ordre de virement transmis au réseau GIMAC
          </h2>
<p className="font-body-md text-body-md text-on-primary-container leading-relaxed">
            Le quorum statutaire requis de 66% a été officiellement réuni le 24 Octobre 2026 à 10:28 (GMT+1). Conformément à la convention de séquestre multi-signataires agréée COBAC, l&apos;ordre irrévocable de déblocage de <strong className="text-surface-container-lowest font-semibold">1 000 000 FCFA</strong> a été exécuté avec succès vers le sous-compte CARPA de l&apos;Étude notariale Me Raymond Ndong.
          </p>
</div>
<div className="flex flex-col sm:flex-row lg:flex-col gap-space-sm shrink-0 bg-surface-container-lowest/10 backdrop-blur-md p-space-md rounded-xl">
<div className="flex items-center gap-space-sm">
<div className="w-10 h-10 rounded-lg bg-secondary-fixed/20 flex items-center justify-center text-secondary-fixed">
<span className="material-symbols-outlined text-2xl">account_balance</span>
</div>
<div>
<p className="font-label-sm text-label-sm text-on-primary-container uppercase">Code Séquestre</p>
<p className="font-label-md text-label-md font-bold text-surface-container-lowest tracking-wider">CARPA-CAM-OBALA-09</p>
</div>
</div>
<div className="flex items-center gap-space-sm">
<div className="w-10 h-10 rounded-lg bg-tertiary-fixed/20 flex items-center justify-center text-tertiary-fixed">
<span className="material-symbols-outlined text-2xl">lock_open</span>
</div>
<div>
<p className="font-label-sm text-label-sm text-on-primary-container uppercase">Statut d&apos;exécution</p>
<p className="font-label-md text-label-md font-bold text-tertiary-fixed">Exécuté • Compensation active</p>
</div>
</div>
</div>
</div>
</div>
{/* KPI Row: Monetary Telemetry & Vault Balances */}
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
{/* KPI 1: Decaissement */}
<div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col justify-between">
<div className="flex items-center justify-between text-on-surface-variant">
<span className="font-label-sm text-label-sm uppercase tracking-wider">Montant Débloqué</span>
<span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
<span className="material-symbols-outlined text-base">payments</span>
</span>
</div>
<div className="mt-space-md">
<p className="font-currency-display text-currency-display font-extrabold text-primary leading-tight">
            1 000 000 <span className="font-title-md text-title-md font-semibold text-on-surface-variant">FCFA</span>
</p>
<div className="mt-space-xs flex items-center gap-1 text-on-surface-variant font-label-sm text-label-sm">
<span className="inline-block w-2 h-2 rounded-full bg-primary"></span>
<span>Acompte notarié compromis de vente</span>
</div>
</div>
</div>
{/* KPI 2: Beneficiaire Garanti */}
<div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col justify-between">
<div className="flex items-center justify-between text-on-surface-variant">
<span className="font-label-sm text-label-sm uppercase tracking-wider">Bénéficiaire Notarié</span>
<span className="w-8 h-8 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center">
<span className="material-symbols-outlined text-base">gavel</span>
</span>
</div>
<div className="mt-space-md">
<p className="font-title-md text-title-md font-bold text-on-surface leading-snug line-clamp-1">
            CARPA — Étude Me R. Ndong
          </p>
<p className="font-body-sm text-body-sm text-on-surface-variant">
            Barreau du Cameroun • Yaoundé
          </p>
<div className="mt-space-xs inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-surface-container-low text-primary font-label-sm text-label-sm font-semibold">
<span className="material-symbols-outlined text-xs">verified_user</span>
<span>RIB CEMAC Vérifié</span>
</div>
</div>
</div>
{/* KPI 3: Residual Collective Vault Balance */}
<div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col justify-between">
<div className="flex items-center justify-between text-on-surface-variant">
<span className="font-label-sm text-label-sm uppercase tracking-wider">Solde Résiduel Coffre</span>
<span className="w-8 h-8 rounded-lg bg-surface-container-high text-on-surface flex items-center justify-center">
<span className="material-symbols-outlined text-base">savings</span>
</span>
</div>
<div className="mt-space-md">
<p className="font-currency-md text-currency-md font-bold text-on-surface leading-tight">
            4 850 000 <span className="font-label-md text-label-md font-medium text-on-surface-variant">FCFA</span>
</p>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
            Phase 2 : Bornage cadastral &amp; Titre
          </p>
<div className="mt-space-xs flex items-center gap-1.5 text-on-secondary-fixed-variant font-label-sm text-label-sm">
<span className="material-symbols-outlined text-xs">lock</span>
<span>Séquestre scellé (82.9% réservé)</span>
</div>
</div>
</div>
{/* KPI 4: Capitalisation & Yield Protection */}
<div className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col justify-between">
<div className="flex items-center justify-between text-on-surface-variant">
<span className="font-label-sm text-label-sm uppercase tracking-wider">Kotis Yield Préservé</span>
<span className="w-8 h-8 rounded-lg bg-tertiary/10 text-tertiary flex items-center justify-center">
<span className="material-symbols-outlined text-base">trending_up</span>
</span>
</div>
<div className="mt-space-md">
<p className="font-currency-md text-currency-md font-bold text-tertiary leading-tight">
            +94 500 <span className="font-label-md text-label-md font-medium text-on-surface-variant">FCFA</span>
</p>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
            Taux servi 4.25% p.a. capitalisé
          </p>
<div className="mt-space-xs inline-flex items-center gap-1 text-on-surface-variant font-label-sm text-label-sm">
<span className="material-symbols-outlined text-xs text-primary">check_circle</span>
<span>Aucune pénalité de sortie</span>
</div>
</div>
</div>
</div>
{/* Main Content Grid (Split Ledger & Transaction Telemetry) */}
<div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
{/* Left Column: Certified Voting Registry & Signatures (7 cols) */}
<div className="lg:col-span-7 space-y-space-md">
<div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm space-y-space-md">
<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
<div>
<div className="flex items-center gap-space-xs">
<span className="material-symbols-outlined text-primary text-xl">how_to_reg</span>
<h3 className="font-title-lg text-title-lg text-on-surface font-bold">
                  Registre des Votes Certifiés &amp; Signatures OTP
                </h3>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                Authentification biométrique et horodatage décentralisé COBAC
              </p>
</div>
<div className="flex items-center gap-2 px-space-sm py-1 rounded-full bg-secondary-fixed/40 text-on-secondary-fixed-variant font-label-sm text-label-sm font-semibold self-start sm:self-auto">
<span>Seuil de 66.7% atteint</span>
</div>
</div>
{/* Progress / Quorum Bar Visual */}
<div className="p-space-md rounded-xl bg-surface-container-low space-y-space-xs">
<div className="flex items-center justify-between text-on-surface font-label-sm text-label-sm font-semibold">
<span className="flex items-center gap-1 text-primary">
<span className="material-symbols-outlined text-sm">task_alt</span>
                4 Votes Favorables (Quorum Validé)
              </span>
<span className="text-on-surface-variant">1 Opposition • 1 Neutralisé</span>
</div>
<div className="w-full h-3 rounded-full bg-surface-container overflow-hidden flex">
<div className="h-full bg-gradient-to-r from-primary to-secondary-fixed transition-all" style={{ width: "66.66%" }}></div>
<div className="h-full bg-error-container" style={{ width: "16.66%" }}></div>
<div className="h-full bg-surface-container-high" style={{ width: "16.68%" }}></div>
</div>
<div className="flex justify-between items-center font-body-sm text-body-sm text-on-surface-variant">
<span>Clôture automatique après atteinte du quorum</span>
<span className="font-medium text-on-surface">Majorité statutaire 4/6</span>
</div>
</div>
{/* Voters Roll */}
<div className="space-y-space-xs">
{/* Member 1: Laurent (Admin) */}
<div className="p-space-sm rounded-xl bg-surface hover:bg-surface-container-low transition-colors flex items-center justify-between gap-space-sm">
<div className="flex items-center gap-space-sm">
<div className="relative">
<div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-title-md font-bold">
                    LN
                  </div>
<span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-primary text-on-primary flex items-center justify-center text-[10px] font-bold">
                    ✓
                  </span>
</div>
<div>
<div className="flex items-center gap-space-xs">
<span className="font-label-lg text-label-lg font-bold text-on-surface">Laurent Nguema</span>
<span className="px-1.5 py-0.5 rounded text-[10px] bg-primary-container text-on-primary-container font-semibold">Admin Groupe</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant">
                    OTP SMS certifié • 24 Oct 2026 à 08:14:22 (GMT+1)
                  </p>
</div>
</div>
<div className="text-right shrink-0">
<span className="inline-flex items-center gap-1 px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                  VOTE OUI
                </span>
<p className="font-label-sm text-label-sm text-on-surface-variant font-mono mt-0.5">#KOT-SIG-4401</p>
</div>
</div>
{/* Member 2: Marcelle */}
<div className="p-space-sm rounded-xl bg-surface hover:bg-surface-container-low transition-colors flex items-center justify-between gap-space-sm">
<div className="flex items-center gap-space-sm">
<div className="relative">
<div className="w-10 h-10 rounded-full bg-secondary/20 text-secondary flex items-center justify-center font-title-md font-bold">
                    MB
                  </div>
<span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-primary text-on-primary flex items-center justify-center text-[10px] font-bold">
                    ✓
                  </span>
</div>
<div>
<span className="font-label-lg text-label-lg font-bold text-on-surface">Marcelle Biloo</span>
<p className="font-body-sm text-body-sm text-on-surface-variant">
                    App biométrique FaceID • 24 Oct 2026 à 08:35:10
                  </p>
</div>
</div>
<div className="text-right shrink-0">
<span className="inline-flex items-center gap-1 px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                  VOTE OUI
                </span>
<p className="font-label-sm text-label-sm text-on-surface-variant font-mono mt-0.5">#KOT-SIG-4409</p>
</div>
</div>
{/* Member 3: Dr Andre */}
<div className="p-space-sm rounded-xl bg-surface hover:bg-surface-container-low transition-colors flex items-center justify-between gap-space-sm">
<div className="flex items-center gap-space-sm">
<div className="relative">
<div className="w-10 h-10 rounded-full bg-tertiary/20 text-tertiary flex items-center justify-center font-title-md font-bold">
                    AE
                  </div>
<span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-primary text-on-primary flex items-center justify-center text-[10px] font-bold">
                    ✓
                  </span>
</div>
<div>
<span className="font-label-lg text-label-lg font-bold text-on-surface">Dr. André Ewane</span>
<p className="font-body-sm text-body-sm text-on-surface-variant">
                    Clé PKI matérielle • 24 Oct 2026 à 09:18:44
                  </p>
</div>
</div>
<div className="text-right shrink-0">
<span className="inline-flex items-center gap-1 px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                  VOTE OUI
                </span>
<p className="font-label-sm text-label-sm text-on-surface-variant font-mono mt-0.5">#KOT-SIG-4412</p>
</div>
</div>
{/* Member 4: Fabrice (The winning vote) */}
<div className="p-space-sm rounded-xl bg-surface-container-low transition-colors flex items-center justify-between gap-space-sm">
<div className="flex items-center gap-space-sm">
<div className="relative">
<div className="w-10 h-10 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center font-title-md font-bold">
                    FM
                  </div>
<span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-primary text-on-primary flex items-center justify-center text-[10px] font-bold">
                    ✓
                  </span>
</div>
<div>
<div className="flex items-center gap-space-xs">
<span className="font-label-lg text-label-lg font-bold text-on-surface">Fabrice Mballa</span>
<span className="px-1.5 py-0.5 rounded text-[10px] bg-tertiary-fixed text-on-tertiary-fixed font-bold">Scellement Quorum</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant">
                    Validation USSD Mobile • 24 Oct 2026 à 10:28:01
                  </p>
</div>
</div>
<div className="text-right shrink-0">
<span className="inline-flex items-center gap-1 px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                  VOTE OUI
                </span>
<p className="font-label-sm text-label-sm text-on-surface-variant font-mono mt-0.5">#KOT-SIG-4418</p>
</div>
</div>
{/* Member 5: Suzanne (Vote Non / Motive consigne) */}
<div className="p-space-sm rounded-xl bg-surface hover:bg-surface-container-low transition-colors flex items-center justify-between gap-space-sm opacity-85">
<div className="flex items-center gap-space-sm">
<div className="w-10 h-10 rounded-full bg-error-container text-error flex items-center justify-center font-title-md font-bold">
                  SK
                </div>
<div>
<div className="flex items-center gap-space-xs">
<span className="font-label-lg text-label-lg font-bold text-on-surface">Suzanne Kamga</span>
<span className="px-1.5 py-0.5 rounded text-[10px] bg-surface-container-high text-on-surface-variant">Réserves émises</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant">
                    Demande rapport géomètre complémentaire • 24 Oct à 07:50
                  </p>
</div>
</div>
<div className="text-right shrink-0">
<span className="inline-flex items-center gap-1 px-space-xs py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold">
                  VOTE NON
                </span>
<p className="font-label-sm text-label-sm text-on-surface-variant font-mono mt-0.5">Consigné au PV</p>
</div>
</div>
{/* Member 6: Jeanne (Abstention d'office) */}
<div className="p-space-sm rounded-xl bg-surface hover:bg-surface-container-low transition-colors flex items-center justify-between gap-space-sm opacity-70">
<div className="flex items-center gap-space-sm">
<div className="w-10 h-10 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center font-title-md font-bold">
                  JW
                </div>
<div>
<span className="font-label-lg text-label-lg font-medium text-on-surface">Jeanne Wandji</span>
<p className="font-body-sm text-body-sm text-on-surface-variant">
                    Nouvelle adhérente • Statut neutre sur motion préexistante
                  </p>
</div>
</div>
<div className="text-right shrink-0">
<span className="inline-flex items-center gap-1 px-space-xs py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm font-semibold">
                  ABSTENTION
                </span>
<p className="font-label-sm text-label-sm text-on-surface-variant font-mono mt-0.5">Règle Statuts Art. 12</p>
</div>
</div>
</div>
{/* Cryptographic Hash Anchor */}
<div className="p-space-md rounded-xl bg-surface-container-low space-y-space-xs">
<div className="flex items-center justify-between">
<span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant flex items-center gap-1">
<span className="material-symbols-outlined text-sm text-primary">fingerprint</span>
                Empreinte Cryptographique de l&apos;Ordre (SHA-256)
              </span>
<span className="font-label-sm text-label-sm text-primary font-semibold">Inaltérable</span>
</div>
<p className="font-mono text-body-sm text-on-surface-variant break-all select-all bg-surface-container-lowest p-space-xs rounded">
              e7b8c29019d554a78cb1032bf28fa03189e4c19adfa302069bfa780d6f43e129
            </p>
<p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1">
<span className="material-symbols-outlined text-sm text-secondary">shield_lock</span>
              Horodaté sur serveur d&apos;horodatage qualifié CEMAC Trust Network.
            </p>
</div>
</div>
{/* Multi-Channel Instant Broadcast Ledger ("Chaque geste est alerté") */}
<div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm space-y-space-md">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="material-symbols-outlined text-primary text-xl">cell_tower</span>
<h3 className="font-title-lg text-title-lg text-on-surface font-bold">
                Alerte Multi-Canaux &amp; Traçabilité Immédiate
              </h3>
</div>
<span className="px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold">
              6/6 Membres Notifiés
            </span>
</div>
<div className="p-space-md rounded-xl bg-surface-container-low space-y-space-xs">
<div className="flex items-center justify-between">
<div className="flex items-center gap-2">
<span className="material-symbols-outlined text-secondary text-base">sms</span>
<span className="font-label-md text-label-md font-bold text-on-surface">SMS Flash Prioritaire &amp; Notification Push Push</span>
</div>
<span className="font-label-sm text-label-sm text-on-surface-variant">24 Oct 2026 à 10:32</span>
</div>
<blockquote className="bg-surface-container-lowest p-space-md rounded-lg font-mono text-body-sm text-on-surface space-y-1">
<p className="text-primary font-semibold">« ALERTE SÉQUESTRE KOTIS :</p>
<p>Motion #MOT-2026-03 validée (4/6 voix). Virement de 1 000 000 FCFA transmis à l&apos;Étude notariale Me Raymond Ndong pour le compromis de vente Terrain Obala. Solde réservé disponible : 4 850 000 FCFA. »</p>
</blockquote>
<div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 font-label-sm text-label-sm text-on-surface-variant">
<span className="flex items-center gap-1">
<span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Laurent N. : Reçu
              </span>
<span className="flex items-center gap-1">
<span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Marcelle B. : Reçu
              </span>
<span className="flex items-center gap-1">
<span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Dr. André E. : Reçu
              </span>
<span className="flex items-center gap-1">
<span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Fabrice M. : Reçu
              </span>
<span className="flex items-center gap-1">
<span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Suzanne K. : Reçu
              </span>
<span className="flex items-center gap-1">
<span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Jeanne W. : Reçu
              </span>
</div>
</div>
</div>
</div>
{/* Right Column: Interbank GIMAC / CARPA Routing Telemetry (5 cols) */}
<div className="lg:col-span-5 space-y-space-md">
{/* Wire Telemetry Card */}
<div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm space-y-space-md">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="material-symbols-outlined text-primary text-xl">account_balance_wallet</span>
<h3 className="font-title-lg text-title-lg text-on-surface font-bold">
                Circuit Interbancaire GIMAC / CARPA
              </h3>
</div>
<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label-sm text-label-sm font-semibold">
              Compensation En Cours
            </span>
</div>
{/* Step By Step Route Tracker */}
<div className="relative pl-6 space-y-space-lg before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-secondary-fixed">
{/* Step 1 */}
<div className="relative">
<span className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-primary text-on-primary flex items-center justify-center text-[10px]">✓</span>
<div>
<p className="font-label-md text-label-md font-bold text-on-surface">Banque Émettrice Partenaire Kotis</p>
<p className="font-body-sm text-body-sm text-on-surface-variant">Agrément COBAC / CEMAC #BK-YAO-019</p>
<span className="font-label-sm text-label-sm text-primary">Débit séquestre validé (10:28:05)</span>
</div>
</div>
{/* Step 2 */}
<div className="relative">
<span className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-primary text-on-primary flex items-center justify-center text-[10px]">✓</span>
<div>
<p className="font-label-md text-label-md font-bold text-on-surface">Chambre de Compensation GIMAC</p>
<p className="font-body-sm text-body-sm text-on-surface-variant">Réf Interbancaire : VIR-CARPA-OBALA-8824</p>
<span className="font-label-sm text-label-sm text-secondary font-semibold">Paquet sécurisé injecté (10:30:12)</span>
</div>
</div>
{/* Step 3 (Active) */}
<div className="relative">
<span className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center text-[10px] animate-pulse">●</span>
<div>
<p className="font-label-md text-label-md font-bold text-on-surface">Acheminement vers BICEC Cameroun</p>
<p className="font-body-sm text-body-sm text-on-surface-variant">Compte CARPA Barreau du Cameroun (Me Ndong)</p>
<span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-primary font-bold">
<span className="material-symbols-outlined text-xs">schedule</span>
                  Exécution garantie sous 45 minutes
                </span>
</div>
</div>
{/* Step 4 */}
<div className="relative opacity-60">
<span className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center text-[10px]">○</span>
<div>
<p className="font-label-md text-label-md font-bold text-on-surface">Notification Huissier &amp; Récépissé CARPA</p>
<p className="font-body-sm text-body-sm text-on-surface-variant">Génération de l&apos;attestation de dépôt d&apos;acompte</p>
</div>
</div>
</div>
{/* Transaction Specs Table */}
<div className="rounded-xl bg-surface-container-low p-space-md space-y-space-xs text-body-sm">
<div className="flex justify-between py-1">
<span className="text-on-surface-variant">Référence Unique :</span>
<span className="font-mono font-bold text-on-surface">#VIR-CARPA-OBALA-8824</span>
</div>
<div className="flex justify-between py-1">
<span className="text-on-surface-variant">RIB CARPA Bénéficiaire :</span>
<span className="font-mono text-on-surface">CM21 10001 06840 98765432101 44</span>
</div>
<div className="flex justify-between py-1">
<span className="text-on-surface-variant">Étude Notariale :</span>
<span className="font-medium text-on-surface">Me Raymond Ndong, Notaire titulaire</span>
</div>
<div className="flex justify-between py-1">
<span className="text-on-surface-variant">Frais de virement CEMAC :</span>
<span className="font-medium text-primary">0 FCFA (Inclus Kotis Business)</span>
</div>
</div>
{/* Notarial Reversibility Guarantee Clause */}
<div className="p-space-md rounded-xl bg-surface-container-high space-y-space-xs">
<div className="flex items-center gap-space-xs text-primary font-title-md text-title-md">
<span className="material-symbols-outlined">security_update_good</span>
<span className="font-bold">Clé de Réversibilité Notariale (30 Jours)</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface leading-relaxed">
              En cas de défaillance suspensive (titre foncier non conforme, caducité du compromis ou absence de purge du droit de préemption sous 30 jours), l&apos;officier notarié est conventionnellement tenu de reverser les fonds <strong className="text-on-surface font-semibold">intégralement sur le coffre collectif Kotis</strong> avec valeur au jour du débit.
            </p>
<div className="pt-1 flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
<span>Garantie de restitution : Acte Notarié #774/2026</span>
<span className="text-primary font-bold">100% Couvert</span>
</div>
</div>
</div>
{/* Compliance Electronic Officer Seal */}
<div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm space-y-space-md">
<div className="flex items-center gap-space-sm">
<div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary">
<span className="material-symbols-outlined text-2xl">verified</span>
</div>
<div>
<p className="font-label-md text-label-md font-bold text-on-surface">Visa de Conformité Bancaire</p>
<p className="font-body-sm text-body-sm text-on-surface-variant">Délivré par le Département des Opérations Séquestres</p>
</div>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant">
            L&apos;opération a passé avec succès les contrôles automatisés anti-blanchiment (AML/CFT) et la vérification d&apos;habilitation des 4 signataires favorables.
          </p>
<div className="flex flex-col gap-space-sm pt-space-xs">
<button className="w-full flex items-center justify-center gap-space-xs py-space-sm px-space-md bg-tertiary-fixed text-on-tertiary-fixed rounded-xl font-label-lg text-label-lg font-bold hover:bg-tertiary-fixed-dim transition-all shadow-sm" type="button">
<span className="material-symbols-outlined text-lg">description</span>
<span>Télécharger le Récépissé CARPA Scellé</span>
</button>
<button className="w-full flex items-center justify-center gap-space-xs py-space-sm px-space-md bg-surface-container-low text-on-surface rounded-xl font-label-md text-label-md hover:bg-surface-container-high transition-colors" type="button">
<span className="material-symbols-outlined text-lg">travel_explore</span>
<span>Suivre le dossier notarial foncier</span>
</button>
</div>
</div>
</div>
</div>
{/* Bottom Contextual Guidance Note */}
<div className="rounded-xl bg-surface-container-low p-space-md flex flex-col md:flex-row items-center justify-between gap-space-md text-on-surface-variant font-body-sm text-body-sm">
<div className="flex items-center gap-space-sm">
<span className="material-symbols-outlined text-primary text-xl">policy</span>
<span>
          Règlement CEMAC R-2020/04 sur les instruments de monnaie électronique et la garde collective des avoirs sous mandat d&apos;intérêt commun.
        </span>
</div>
<a className="inline-flex items-center gap-1 text-primary font-label-md text-label-md font-bold hover:underline shrink-0" href="/epargne-groupe">
<span>Consulter la convention de séquestre</span>
<span className="material-symbols-outlined text-sm">open_in_new</span>
</a>
</div>
</div>
</div>
        </motion.div>
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              className="fixed bottom-6 right-6 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3"
            >
              <span className="material-symbols-outlined text-secondary-fixed">check_circle</span>
              <span className="font-label-md text-label-md font-semibold">{toastMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
