"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";

export default function RefusPage() {
  const pathname = usePathname();
  const [mediationModalOpen, setMediationModalOpen] = useState(false);
  const [mediationDate, setMediationDate] = useState("2026-11-20T10:00");
  const [mediationReason, setMediationReason] = useState(
    "Nomination conjointe d'un géomètre expert CEMAC indépendant pour vérifier le bornage Sud de 1,2 ha avant réexamen du compromis notarié."
  );
  const [isSending, setIsSending] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text);
    triggerToast("Empreinte SHA-256 du Procès-Verbal copiée.");
  };

  const handleConfirmMediation = () => {
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setMediationModalOpen(false);
      triggerToast(
        "Convocation de médiation transmise avec succès par SMS Flash et USSD aux 6 membres indivisaires ainsi qu'à l'Étude de Me Ndong."
      );
    }, 700);
  };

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
<div className="px-space-md sm:px-space-xl py-space-lg max-w-[1440px] mx-auto w-full flex flex-col gap-space-xl">
{/* SECTION 1: HEADER & GOUVERNANCE SCELLÉE (STATUT REJETÉ / BLOQUÉ) */}
<header className="flex flex-col gap-space-md">
{/* Fil d'ariane & Badge de Scellé */}
<div className="flex flex-wrap items-center justify-between gap-space-sm text-on-surface-variant font-label-sm text-label-sm">
<nav className="flex items-center gap-2 flex-wrap">
<a className="hover:text-primary transition-colors" href="/epargne-groupe">Accueil</a>
<span className="text-outline">/</span>
<a className="hover:text-primary transition-colors" href="/epargne-groupe">Épargne de Groupe</a>
<span className="text-outline">/</span>
<a className="hover:text-primary transition-colors font-medium" href="/epargne-groupe">Projet Foncier Obala (#TONT-CMR-8824)</a>
<span className="text-outline">/</span>
<span className="text-error font-bold">Motion #MOT-2026-03 [REJETÉE]</span>
</nav>
<div className="flex items-center gap-2">
<span className="inline-flex items-center gap-1.5 px-space-sm py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold">
<span className="w-1.5 h-1.5 rounded-full bg-error"></span>
            Agrément COBAC / CEMAC n°BK-YAO-019
          </span>
<span className="inline-flex items-center gap-1 px-space-sm py-0.5 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm">
<span className="material-symbols-outlined text-[13px] text-error" style={{ fontVariationSettings: "'FILL' 1" }}>lock</span>
            Coffre Séquestre #CF-OBA-237 (GELÉ)
          </span>
</div>
</div>
{/* Titre principal, badges légaux et CTAs */}
<div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg">
<div className="flex flex-col gap-space-xs max-w-3xl">
<div className="flex items-center gap-2 flex-wrap">
<span className="px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm uppercase tracking-wider font-extrabold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">block</span>
              Scrutin Clos — Refus Enregistré
            </span>
<span className="px-2.5 py-1 rounded-full bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm font-semibold">
              Motion Déclarée Juridiquement Caduque
            </span>
</div>
<h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-extrabold flex items-center gap-3">
<span className="text-error">MOTION REJETÉE</span> — Quorum Non Atteint &amp; Veto Suspensif
          </h1>
<p className="font-body-md text-body-md text-on-surface-variant">
            Le quorum statutaire de 66.7% (4/6 voix requises) n&apos;a pas été atteint, ou un veto suspensif d&apos;expertise foncière a été opposé par les membres co-indivisaires. En vertu du protocole de séquestre notarié COBAC #CF-OBA-237, le décaissement de 1 000 000 FCFA vers le compte CARPA est <strong>IMMÉDIATEMENT GELÉ</strong>.
          </p>
</div>
<div className="flex items-center gap-space-sm shrink-0 flex-wrap">
<button className="flex items-center gap-2 px-space-md py-2.5 rounded-xl bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container-low transition-all font-label-lg text-label-lg font-semibold border border-error/20" id="viewPvBtn" type="button" onClick={() => triggerToast("Ouverture du Procès-Verbal officiel d'Opposition Notarié (#PV-8824-OP).")}>
<span className="material-symbols-outlined text-error text-xl">gavel</span>
<span>PV d&apos;Opposition Notarié (PDF)</span>
</button>
<button className="flex items-center gap-2 px-space-md py-2.5 rounded-xl bg-surface-container-high text-on-surface hover:bg-surface-container-highest transition-all font-label-lg text-label-lg font-bold" id="mediationModalBtn" type="button" onClick={() => setMediationModalOpen(true)}>
<span className="material-symbols-outlined text-xl text-primary">groups</span>
<span>Convoquer une Médiation</span>
</button>
</div>
</div>
</header>
{/* SECTION 2: BANNIÈRE DE STATUT D'APPROBATION COLLÉGIALE & QUORUM MANQUÉ */}
<section className="rounded-2xl bg-surface-container-lowest shadow-md p-space-lg flex flex-col gap-space-lg relative overflow-hidden border-l-4 border-error">
<div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-md">
<div className="flex items-center gap-space-md">
<div className="w-14 h-14 rounded-2xl bg-error-container text-on-error-container flex items-center justify-center shrink-0 shadow-inner">
<span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>person_cancel</span>
</div>
<div className="flex flex-col">
<div className="flex items-center gap-2">
<span className="font-title-lg text-title-lg text-on-surface font-bold">Quorum Statutaire Non Atteint (2/6 Voix)</span>
<span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">cancel</span> 33.3% Favorable (Seuil 66.7%)
              </span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant">
              Seuil statutaire obligatoire : <strong>4/6 voix (66.7%)</strong>. Motion invalidée avec <strong>3 votes CONTRE formels</strong> et <strong>1 mise en suspens</strong>.
            </p>
</div>
</div>
{/* Timer / État Ordre Interbancaire Annulé */}
<div className="flex items-center gap-space-md bg-error-container/40 border border-error/20 px-space-md py-space-sm rounded-xl">
<div className="flex flex-col text-left">
<span className="font-label-sm text-label-sm text-error uppercase tracking-wider font-semibold">Transfert Notarié CARPA</span>
<span className="font-currency-md text-currency-md text-error font-bold">VIREMENT RÉVOQUÉ</span>
</div>
<div className="w-px h-8 bg-error/20"></div>
<div className="flex flex-col text-left">
<span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Statut Switch GIMAC</span>
<span className="font-title-md text-title-md text-on-surface font-extrabold flex items-center gap-1">
<span className="material-symbols-outlined text-base text-error">lock</span> Flux Suspendu (0 FCFA)
            </span>
</div>
</div>
</div>
{/* Barre de progression du Quorum Bloquée */}
<div className="flex flex-col gap-space-xs">
<div className="flex justify-between items-center font-label-sm text-label-sm font-bold text-on-surface-variant">
<span className="text-error flex items-center gap-1">
<span className="material-symbols-outlined text-sm">warning</span> Quorum déficitaire : Échec de validation collégiale
              </span>
<span className="text-on-surface">2 Pour (33.3%) · 3 Contre (50.0%) · 1 Abstention (16.7%)</span>
</div>
<div className="w-full h-3.5 bg-surface-container rounded-full overflow-hidden flex relative">
{/* Seuil 66.7% Marker */}
<div className="absolute left-[66.7%] top-0 bottom-0 w-1 bg-error z-20" title="Seuil obligatoire non franchi (4/6 voix requis)"></div>
<div className="h-full bg-primary/70 transition-all duration-700" style={{ width: "33.33%" }}></div>
<div className="h-full bg-error transition-all duration-700" style={{ width: "50.0%" }}></div>
<div className="h-full bg-surface-variant transition-all duration-700" style={{ width: "16.67%" }}></div>
</div>
<div className="flex justify-between items-center font-body-sm text-[11px] text-on-surface-variant">
<span className="text-primary font-semibold">2 Voix favorables (33.3%)</span>
<span className="font-bold text-error -ml-8 flex items-center gap-0.5">
<span className="material-symbols-outlined text-xs">arrow_upward</span> Seuil minimal requis 66.7% (4 voix)
              </span>
<span className="text-error font-semibold">Opposition majoritaire (3 Contre + 1 Abst.)</span>
</div>
</div>
{/* Résumé légal de la décision de rejet */}
<div className="p-space-md rounded-xl bg-error-container/30 border border-error/20 flex flex-col sm:flex-row items-center justify-between gap-space-md">
<div className="flex items-center gap-3">
<span className="material-symbols-outlined text-error text-2xl">gavel</span>
<span className="font-body-md text-body-md text-on-surface font-medium">
<strong>Constat Notarial d&apos;Opposition :</strong> Décaissement des <strong>1 000 000 FCFA</strong> formellement refusé et invalidé. Aucune somme n&apos;a quitté le coffre d&apos;indivision. Le PV d&apos;opposition #PV-8824-OP a été notifié au greffe de l&apos;Étude notariale Me Raymond Ndong.
          </span>
</div>
<div className="flex items-center gap-2 shrink-0 font-label-sm text-label-sm text-error font-bold">
<span className="w-2 h-2 rounded-full bg-error"></span>
<span>Scellé Clos 14:22 GMT+1</span>
</div>
</div>
</section>
{/* SECTION 3: CARTES MÉTRIQUES FINANCIÈRES EN GRILLE */}
<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-md">
{/* Carte 1 : Montant Gelé / Décaissement Annulé */}
<div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-space-md relative overflow-hidden border-t-2 border-error">
<div className="flex items-center justify-between">
<span className="font-label-sm text-label-sm uppercase font-bold tracking-wider text-error">Montant Gelé &amp; Protégé</span>
<span className="w-9 h-9 rounded-xl bg-error-container text-on-error-container flex items-center justify-center">
<span className="material-symbols-outlined text-lg">money_off</span>
</span>
</div>
<div className="flex flex-col">
<div className="flex items-baseline gap-1">
<span className="font-currency-display text-currency-display text-on-surface font-extrabold tracking-tight">1 000 000</span>
<span className="font-title-md text-title-md text-error font-bold">FCFA</span>
</div>
<span className="font-body-sm text-body-sm text-error mt-1 font-semibold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">cancel</span> Décaissement Annulé / Suspendu
            </span>
</div>
<div className="flex items-center gap-1.5 text-on-surface-variant font-label-sm text-label-sm">
<span className="w-1.5 h-1.5 rounded-full bg-error"></span>
<span>Bénéficiaire CARPA : Ordre Annulé</span>
</div>
</div>
{/* Carte 2 : Solde Résiduel Scellé & Intégralement Préservé */}
<div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-space-md border-t-2 border-primary">
<div className="flex items-center justify-between">
<span className="font-label-sm text-label-sm uppercase font-bold tracking-wider text-primary">Solde Intégral Préservé</span>
<span className="w-9 h-9 rounded-xl bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center">
<span className="material-symbols-outlined text-lg">lock</span>
</span>
</div>
<div className="flex flex-col">
<div className="flex items-baseline gap-1">
<span className="font-currency-display text-currency-display text-on-surface font-extrabold tracking-tight">4 850 000</span>
<span className="font-title-md text-title-md text-primary font-bold">FCFA</span>
</div>
<span className="font-body-sm text-body-sm text-on-surface-variant mt-1 font-semibold text-primary">100% SÉQUESTRÉ &amp; PROTÉGÉ</span>
</div>
<div className="flex items-center gap-1.5 text-on-surface-variant font-label-sm text-label-sm">
<span className="material-symbols-outlined text-sm text-primary">security</span>
<span>Fonds sous séquestre BICEC / FOGADAC</span>
</div>
</div>
{/* Carte 3 : Rendement Servi Kotis Yield */}
<div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-space-md">
<div className="flex items-center justify-between">
<span className="font-label-sm text-label-sm uppercase font-bold tracking-wider text-on-surface-variant">Rendement Kotis Yield</span>
<span className="w-9 h-9 rounded-xl bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center">
<span className="material-symbols-outlined text-lg">trending_up</span>
</span>
</div>
<div className="flex flex-col">
<div className="flex items-baseline gap-2">
<span className="font-currency-display text-currency-display text-secondary font-extrabold tracking-tight">+7.2%</span>
<span className="font-label-md text-label-md text-on-surface-variant font-bold">/ an</span>
</div>
<span className="font-body-sm text-body-sm text-on-surface-variant mt-1">Capitalisation non interrompue</span>
</div>
<div className="flex items-center gap-1.5 text-secondary font-label-sm text-label-sm font-semibold">
<span className="material-symbols-outlined text-sm">auto_graph</span>
<span>Intérêts préservés en continu sur la totalité</span>
</div>
</div>
{/* Carte 4 : Frais Interbancaires GIMAC Débités */}
<div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-space-md">
<div className="flex items-center justify-between">
<span className="font-label-sm text-label-sm uppercase font-bold tracking-wider text-on-surface-variant">Frais GIMAC Débités</span>
<span className="w-9 h-9 rounded-xl bg-surface-container-high text-on-surface flex items-center justify-center">
<span className="material-symbols-outlined text-lg">verified_user</span>
</span>
</div>
<div className="flex flex-col">
<div className="flex items-baseline gap-1">
<span className="font-currency-display text-currency-display text-on-surface font-extrabold tracking-tight">0</span>
<span className="font-title-md text-title-md text-primary font-bold">FCFA</span>
</div>
<span className="font-body-sm text-body-sm text-on-surface-variant mt-1">Aucune retenue financière appliquée</span>
</div>
<div className="flex items-center gap-1.5 text-on-surface-variant font-label-sm text-label-sm">
<span className="material-symbols-outlined text-sm text-primary">price_check</span>
<span>Transaction annulée sans pénalité</span>
</div>
</div>
</div>
{/* SECTION 4 & 5 : BENTO GRID (REGISTRE DES VOTES DE REJET + CIRCUIT GIMAC RÉVOQUÉ) */}
<div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
{/* GAUCHE : REGISTRE DES SIGNATURES ET DÉTAIL DES REFUS (COL 7) */}
<div className="lg:col-span-7 flex flex-col gap-space-md">
<div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-md">
<div className="flex items-center justify-between pb-space-sm border-b border-surface-container-high">
<div className="flex flex-col">
<h2 className="font-title-lg text-title-lg text-on-surface font-bold">Collège Notarié — Registre des Votes &amp; Motifs d&apos;Opposition</h2>
<span className="font-body-sm text-body-sm text-on-surface-variant">6 Membres indivisaires · Répartition : 2 Pour / 3 Contre / 1 Abstention</span>
</div>
<span className="px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">close</span> Motion Rejetée
            </span>
</div>
{/* Liste des 6 votants avec détail formel */}
<div className="flex flex-col gap-space-sm">
{/* 1. Laurent Nguema (POUR) */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-sm">
<div className="flex items-center gap-space-md min-w-0">
<div className="relative shrink-0">
<img alt="" className="w-11 h-11 rounded-full object-cover" data-alt="Portrait professionnel de Laurent Nguema" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBWucodzjmMlw4THH9NY3nBNZR_ri-O9-uHuAIghs7Bxpm-TtD8WwCb-NSA6qEyqx3mKanCHJkk9Vn4kKbm-sqNec9XaRHKra81_g7mdoVTRIZYJi1Mpm98r8_v_GGu8rojEThy_00f3D1bYOIovrOSfA335oScUWH4AB59o1fCY5Cn9Nsech3eQJ7-tcB0rdKKkwx_n3fzhuQLptqYwmHiwB3qRz-uaTBzYc19tA"/>
<span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-primary flex items-center justify-center text-on-primary">
<span className="material-symbols-outlined text-[10px]">shield</span>
</span>
</div>
<div className="flex flex-col min-w-0">
<div className="flex items-center gap-1.5">
<span className="font-label-lg text-label-lg text-on-surface font-bold truncate">Laurent Nguema</span>
<span className="px-1.5 py-0.2 rounded bg-surface-container-high text-on-surface-variant text-[10px] font-bold">Admin</span>
</div>
<span className="font-body-sm text-body-sm text-on-surface-variant truncate">Signature OTP SMS Certifiée (+237 670***102)</span>
</div>
</div>
<div className="flex flex-col items-end shrink-0">
<span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">check</span> OUI
                </span>
<span className="font-label-sm text-[11px] text-on-surface-variant mt-0.5">09:12 GMT+1</span>
</div>
</div>
{/* 2. Marcelle Biloo (POUR) */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-sm">
<div className="flex items-center gap-space-md min-w-0">
<div className="relative shrink-0">
<img alt="" className="w-11 h-11 rounded-full object-cover" data-alt="Portrait corporate de Marcelle Biloo" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAppfv0wqnFi8i01dPvLpKd4FY45MJENMXfj8AuONPMdlviXw0Chd-E2p6h7KqS2-YxITksSrS-_j6KJvJUp7qagHcdnGRhd1-mbpcZIOWxQbhb2KBr1S1gA6NA_PPQ1QJSRnW1OjruODOollv6jaX9QE-_d0Xq-IWlB6u1D1JhLZIROnjRvngxzkwm135_WmFIQeG9VG6rM013FnC4plS5fZdiVv2_kFrzHxtoZQ"/>
</div>
<div className="flex flex-col min-w-0">
<span className="font-label-lg text-label-lg text-on-surface font-bold truncate">Marcelle Biloo</span>
<span className="font-body-sm text-body-sm text-on-surface-variant truncate">Biométrie FaceID e-Sign Validée</span>
</div>
</div>
<div className="flex flex-col items-end shrink-0">
<span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">check</span> OUI
                </span>
<span className="font-label-sm text-[11px] text-on-surface-variant mt-0.5">10:45 GMT+1</span>
</div>
</div>
{/* 3. Suzanne Kamga (NON / VETO SUSPENSIF FONCIER) */}
<div className="p-space-md rounded-xl bg-error-container/20 border-2 border-error/30 flex flex-col gap-2">
<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-sm">
<div className="flex items-center gap-space-md min-w-0">
<div className="relative shrink-0">
<img alt="" className="w-11 h-11 rounded-full object-cover" data-alt="Portrait sérieux de Suzanne Kamga" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDw9-I6gZTrkd-9oBibiG2s2K-_yEctlETHHIqrxzQM7l43u5uA4EbjNEtXmWDOAaJjUGDq0UmW87uOdxgqW2EH9eCfDzac6WJFhn9Fg_4FQEStNMHv9gpXxRskUUOH3p5DbtKNvp_yTTsvcpNgIfBFKHhE1ASHxVV-mnlRNjsTzbsx2h387vcR2y-bkEKr-aANOLUvNpG_rHNx82_S29X3O8hty59mKAfPEFXt9w"/>
<span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-error flex items-center justify-center text-on-error">
<span className="material-symbols-outlined text-[10px]">gavel</span>
</span>
</div>
<div className="flex flex-col min-w-0">
<div className="flex items-center gap-1.5">
<span className="font-label-lg text-label-lg text-on-surface font-bold truncate">Suzanne Kamga</span>
<span className="px-1.5 py-0.2 rounded bg-error text-on-error text-[10px] font-extrabold uppercase">Veto Suspensif</span>
</div>
<span className="font-body-sm text-body-sm text-error font-medium truncate">Opposition Notariée Formelle Enregistrée</span>
</div>
</div>
<div className="flex flex-col items-end shrink-0">
<span className="px-3 py-1 rounded-full bg-error text-on-error font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">close</span> NON (VETO)
                </span>
<span className="font-label-sm text-[11px] text-error font-medium mt-0.5">11:15 GMT+1</span>
</div>
</div>
<div className="p-2.5 rounded-lg bg-surface-container-lowest text-xs text-on-surface border border-error/20 flex items-start gap-2">
<span className="material-symbols-outlined text-error text-sm shrink-0 mt-0.5">report_problem</span>
<span><strong>Motif de Veto consigné au PV :</strong> « Bornage contradictoire incomplet &amp; litige mitoyenneté détecté sur la parcelle Sud de 1,2 ha. Refus catégorique de déblocage sans bornage contradictoire validé par géomètre assermenté. »</span>
</div>
</div>
{/* 4. Dr André Ewane (NON / REFUS EXPERTISE) */}
<div className="p-space-md rounded-xl bg-error-container/20 border border-error/20 flex flex-col gap-2">
<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-sm">
<div className="flex items-center gap-space-md min-w-0">
<div className="relative shrink-0">
<img alt="" className="w-11 h-11 rounded-full object-cover" data-alt="Portrait du Dr André Ewane" src="https://lh3.googleusercontent.com/aida-public/AB6AXuApRmBTq6VuWkcL71wz9D9_mMYEmL3HXZbqfLbJPk3cZIG1bfkQWwCrI07u7uvULGuSjeoANmi1PQ5iJdZBwLSExRvB_9jFCa9_V2xiP_I7xcSsK9STBlKQg6-xJYRCXP5oBasYSHOTxYJYnEC4roKDtdDbPIIRViWGkP3R2V6W7529phkaY3sNaFB1wC1W3lcn01GqJ32qBT5CbxCPqPhA0T0LjeEQXJgAzh_CCQ"/>
</div>
<div className="flex flex-col min-w-0">
<div className="flex items-center gap-1.5">
<span className="font-label-lg text-label-lg text-on-surface font-bold truncate">Dr André Ewane</span>
<span className="px-1.5 py-0.2 rounded bg-surface-container-high text-on-surface-variant text-[10px] font-bold">Co-indivisaire</span>
</div>
<span className="font-body-sm text-body-sm text-on-surface-variant truncate">Clé PKI Matérielle FIDO2 / e-ID CEMAC</span>
</div>
</div>
<div className="flex flex-col items-end shrink-0">
<span className="px-3 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">close</span> NON
                </span>
<span className="font-label-sm text-[11px] text-on-surface-variant mt-0.5">12:10 GMT+1</span>
</div>
</div>
<div className="p-2.5 rounded-lg bg-surface-container-lowest text-xs text-on-surface border border-error/15 flex items-start gap-2">
<span className="material-symbols-outlined text-error text-sm shrink-0 mt-0.5">warning</span>
<span><strong>Motif de refus :</strong> « Absence de rapport d&apos;expertise géomètre certifié préalable au décaissement des fonds séquestrés. »</span>
</div>
</div>
{/* 5. Fabrice Mballa (NON / USSD SESSION *848#) */}
<div className="p-space-md rounded-xl bg-error-container/20 border border-error/20 flex flex-col gap-2">
<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-sm">
<div className="flex items-center gap-space-md min-w-0">
<div className="relative shrink-0">
<img alt="" className="w-11 h-11 rounded-full object-cover" data-alt="Portrait de Fabrice Mballa" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAUNAYK3VacSGFv3K_auKjv49sHo_J8IAGokIX932XsicxttZ3TgZBM5nIETcQK-wpk1Id-wME8DqLQ8N2JOyr_6CLv4GwXGfeNPolH9DeBnZe9KaURrDSFg58k7DeNlwc2Voj4x5ZEU81hBTXUOazoiPAasVg-mABE0V-9eJw4OJmZiX5J1qpq3NJDeGZJe6qV8-z0So4Y3mHyRvoG-wkUemIfivjCEy_u2nxLbw"/>
<span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-error text-on-error flex items-center justify-center">
<span className="material-symbols-outlined text-[10px]">dialpad</span>
</span>
</div>
<div className="flex flex-col min-w-0">
<div className="flex items-center gap-1.5">
<span className="font-label-lg text-label-lg text-on-surface font-bold truncate">Fabrice Mballa</span>
<span className="px-1.5 py-0.2 rounded bg-surface-container-high text-on-surface-variant text-[10px] font-bold">Passerelle GSM</span>
</div>
<span className="font-body-sm text-body-sm text-error font-medium truncate">Session USSD Directe *848# Clôturée</span>
</div>
</div>
<div className="flex flex-col items-end shrink-0">
<span className="px-3 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">close</span> NON
                </span>
<span className="font-label-sm text-[11px] text-on-surface-variant mt-0.5">13:42 GMT+1</span>
</div>
</div>
<div className="p-2.5 rounded-lg bg-surface-container-lowest text-xs text-on-surface border border-error/15 flex items-start gap-2">
<span className="material-symbols-outlined text-on-surface-variant text-sm shrink-0 mt-0.5">phone_iphone</span>
<span><strong>Motif consigné via USSD :</strong> « Session USSD clôturée avec refus explicite touche [2]. Aligné sur les réserves de mitoyenneté. »</span>
</div>
</div>
{/* 6. Jeanne Wandji (ABSTENTION / MISE EN SUSPENS) */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-sm hover:bg-surface-container transition-colors">
<div className="flex items-center gap-space-md min-w-0">
<div className="relative shrink-0">
<img alt="" className="w-11 h-11 rounded-full object-cover" data-alt="Portrait de Jeanne Wandji" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD5fwTgiOf6cypc4v-1pjo0y-ySf-CcnvV6xyQTZw1rfCaCawjylftgy36zhNJ7n47cD_rrsgshWM-wppyviDEzDqka_q8BbuiYbmTcrWXv_03p1itXNMHhM0FoVX90NtVBB78c8808Z5B99tWayOSj-vPaU9rg01zA4d-GuAK7KmYZhyxrdNBVxdhqaiC35tOvoIjy1HFW-dzfRRyImqIiBUzuGphQWACY-c01mA"/>
<span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center">
<span className="material-symbols-outlined text-[10px]">hourglass_empty</span>
</span>
</div>
<div className="flex flex-col min-w-0">
<div className="flex items-center gap-1.5">
<span className="font-label-lg text-label-lg text-on-surface font-bold truncate">Jeanne Wandji</span>
<span className="px-1.5 py-0.2 rounded bg-surface-container-high text-on-surface-variant text-[10px] font-bold">Salon QR</span>
</div>
<span className="font-body-sm text-body-sm text-on-surface-variant truncate">Mise en suspens · Attente de levée des réserves foncières</span>
</div>
</div>
<div className="flex flex-col items-end shrink-0">
<span className="px-3 py-1 rounded-full bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">pause</span> ABSTENTION
                </span>
<span className="font-label-sm text-[11px] text-on-surface-variant mt-0.5">14:02 GMT+1</span>
</div>
</div>
</div>
{/* Empreinte Cryptographique SHA-256 du Rejet Notarié */}
<div className="p-space-md rounded-xl bg-surface-container flex flex-col gap-1.5 mt-space-xs">
<div className="flex items-center justify-between">
<span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs text-error">lock_reset</span>
                Empreinte Cryptographique du Procès-Verbal de Blocage (SHA-256)
              </span>
<button className="font-label-sm text-label-sm text-primary hover:underline font-semibold flex items-center gap-1" onClick={() => handleCopy("f92a1883bc20d77145e902188ab1078ce019bca4029315d18104ba1109a93072")} type="button">
<span className="material-symbols-outlined text-xs">content_copy</span> Copier
              </button>
</div>
<code className="font-mono text-xs text-on-surface bg-surface-container-lowest px-3 py-2 rounded-lg break-all select-all border border-error/20">
              SHA256: f92a1883bc20d77145e902188ab1078ce019bca4029315d18104ba1109a93072
            </code>
<div className="flex items-center justify-between text-[11px] text-on-surface-variant font-body-sm">
<span>Scellé de blocage horodaté par Serveur d&apos;Horodatage CEMAC (TSA-CMR-01)</span>
<span className="text-error font-semibold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">verified</span> Acte d&apos;Opposition Certifié
              </span>
</div>
</div>
</div>
</div>
{/* DROITE : SUIVI DU CIRCUIT INTERBANCAIRE GIMAC RÉVOQUÉ & PROCÉDURE LÉGALE (COL 5) */}
<div className="lg:col-span-5 flex flex-col gap-space-md">
<div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-md border-t-2 border-error">
<div className="flex items-center justify-between pb-space-sm border-b border-surface-container-high">
<div className="flex flex-col">
<h2 className="font-title-lg text-title-lg text-on-surface font-bold">Circuit Interbancaire GIMAC &amp; Statut</h2>
<span className="font-body-sm text-body-sm text-error font-medium">Ordre de virement révoqué — Aucun transfert vers CARPA</span>
</div>
<span className="w-8 h-8 rounded-full bg-error-container text-on-error-container flex items-center justify-center">
<span className="material-symbols-outlined text-base">cancel</span>
</span>
</div>
{/* Timeline Verticale de Révocation */}
<div className="relative flex flex-col gap-space-md pl-4">
{/* Trait vertical conducteur */}
<div className="absolute left-7 top-4 bottom-8 w-0.5 bg-surface-container-high"></div>
{/* Étape 1 : Banque Émettrice (Débit annulé) */}
<div className="flex items-start gap-space-md relative z-10">
<div className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 ring-4 ring-surface-container-lowest shadow-sm">
<span className="material-symbols-outlined text-sm font-bold">shield</span>
</div>
<div className="flex flex-col flex-1 p-space-sm rounded-xl bg-surface-container-low">
<div className="flex items-center justify-between">
<span className="font-label-md text-label-md text-on-surface font-bold">Banque Émettrice Partenaire</span>
<span className="font-label-sm text-[11px] text-primary font-bold">Débit Annulé</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  Restitution intégrale du séquestre d&apos;origine. Les fonds restent verrouillés dans le coffre #CF-OBA-237.
                </p>
</div>
</div>
{/* Étape 2 : GIMAC Switch (Révocation émise) */}
<div className="flex items-start gap-space-md relative z-10">
<div className="w-7 h-7 rounded-full bg-error text-on-error flex items-center justify-center shrink-0 ring-4 ring-surface-container-lowest shadow-sm">
<span className="material-symbols-outlined text-sm font-bold">block</span>
</div>
<div className="flex flex-col flex-1 p-space-sm rounded-xl bg-error-container/20 border border-error/20">
<div className="flex items-center justify-between">
<span className="font-label-md text-label-md text-error font-bold">Switch Interbancaire GIMAC</span>
<span className="font-label-sm text-[11px] text-error font-bold">Ordre Révoqué · 14:20</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  Ordre de télécompensation n°GIMAC-2026-998 annulé sans exécution. Zéro franc transféré.
                </p>
</div>
</div>
{/* Étape 3 : Compte CARPA Me Ndong (Inactif / Non crédité) */}
<div className="flex items-start gap-space-md relative z-10 opacity-70">
<div className="w-7 h-7 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center shrink-0 ring-4 ring-surface-container-lowest">
<span className="material-symbols-outlined text-sm">remove_circle_outline</span>
</div>
<div className="flex flex-col flex-1 p-space-sm rounded-xl bg-surface-container-low">
<div className="flex items-center justify-between">
<span className="font-label-md text-label-md text-on-surface font-semibold">BICEC CARPA (Compte Notarial)</span>
<span className="font-label-sm text-[11px] text-on-surface-variant font-medium">Non Crédité</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  Aucun mouvement de compte. L&apos;acompte notarié reste sous séquestre d&apos;indivision.
                </p>
</div>
</div>
{/* Étape 4 : Constat de Huissier / Greffe Notarial (ACTIF) */}
<div className="flex items-start gap-space-md relative z-10">
<div className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 ring-4 ring-surface-container-lowest shadow-sm">
<span className="material-symbols-outlined text-sm font-bold">gavel</span>
</div>
<div className="flex flex-col flex-1 p-space-sm rounded-xl bg-surface-container border border-primary/20">
<div className="flex items-center justify-between">
<span className="font-label-md text-label-md text-primary font-bold">Greffe Notarial Me Raymond Ndong</span>
<span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant text-[10px] font-bold">PV Transmis COBAC</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface mt-0.5">
                  Procès-Verbal de Carence &amp; Notification formelle de blocage transmise aux 6 membres co-indivisaires et aux autorités bancaires.
                </p>
</div>
</div>
</div>
{/* Fiche Notaire Référent & Assistance Rapide */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col gap-space-sm">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-sm">
<span className="material-symbols-outlined text-2xl text-primary">account_balance</span>
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface font-bold">Me Raymond Ndong, Notaire Référent</span>
<span className="font-body-sm text-body-sm text-on-surface-variant">Étude Notariée agréée CEMAC · Yaoundé Bastos</span>
</div>
</div>
</div>
<div className="flex items-center gap-space-xs pt-1">
<a className="flex-1 text-center py-2 px-3 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container font-label-sm text-label-sm font-bold flex items-center justify-center gap-1.5 shadow-sm border border-surface-container-high" href="tel:8484">
<span className="material-symbols-outlined text-sm text-primary">support_agent</span>
<span>Numéro Vert : 8484 (Gratuit)</span>
</a>
</div>
</div>
</div>
{/* MODALITÉS DE RECOURS & ACTIONS DISPONIBLES */}
<div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-md">
<div className="flex items-center gap-2">
<span className="w-8 h-8 rounded-xl bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center">
<span className="material-symbols-outlined text-lg">explore</span>
</span>
<h3 className="font-title-lg text-title-lg text-on-surface font-bold">Modalités de Recours &amp; Actions</h3>
</div>
<div className="flex flex-col gap-2">
<button className="w-full text-left p-space-sm rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors flex items-center justify-between" id="expertGeometreBtn" type="button" onClick={() => triggerToast("Demande d'assignation d'un géomètre-expert assermenté CEMAC enregistrée auprès du greffe notarial.")}>
<div className="flex items-center gap-2.5">
<span className="material-symbols-outlined text-primary text-xl">architecture</span>
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface font-bold">Mandater un Géomètre Expert Agréé CEMAC</span>
<span className="font-body-sm text-xs text-on-surface-variant">Expertise contradictoire préalable sur les 1,2 ha contestés</span>
</div>
</div>
<span className="material-symbols-outlined text-on-surface-variant text-base">chevron_right</span>
</button>
<button className="w-full text-left p-space-sm rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors flex items-center justify-between" id="conveneMediationBtn" type="button" onClick={() => setMediationModalOpen(true)}>
<div className="flex items-center gap-2.5">
<span className="material-symbols-outlined text-primary text-xl">event_repeat</span>
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface font-bold">Convoquer Session de Médiation &amp; Nouvel Ordre</span>
<span className="font-body-sm text-xs text-on-surface-variant">Concertation des indivisaires sous l&apos;égide de l&apos;Étude notariale</span>
</div>
</div>
<span className="material-symbols-outlined text-on-surface-variant text-base">chevron_right</span>
</button>
<button className="w-full text-left p-space-sm rounded-xl bg-surface-container hover:bg-surface-container-high transition-colors flex items-center justify-between" onClick={() => triggerToast("Téléchargement du Procès-Verbal d\'Opposition Notarié scellé (#PV-8824-OP.pdf)...")} type="button">
<div className="flex items-center gap-2.5">
<span className="material-symbols-outlined text-error text-xl">description</span>
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface font-bold">Consulter le PV d&apos;Opposition Notarié (PDF Certifié)</span>
<span className="font-body-sm text-xs text-on-surface-variant">Document officiel portant mention du défaut de quorum et motifs</span>
</div>
</div>
<span className="material-symbols-outlined text-on-surface-variant text-base">download</span>
</button>
</div>
</div>
{/* Boîte de Garantie FOGADAC & Protection Séquestre */}
<div className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm flex items-start gap-space-md">
<div className="w-10 h-10 rounded-xl bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center shrink-0">
<span className="material-symbols-outlined text-xl">verified</span>
</div>
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface font-bold">Sécurité Intégrale Garantie FOGADAC</span>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
              En cas de désaccord ou de veto suspensif non levé, les <strong>4 850 000 FCFA</strong> demeurent sous la protection stricte de la garantie bancaire CEMAC. Aucun fond ne peut être aliéné sans consentement conforme.
            </p>
</div>
</div>
</div>
</div>
{/* SECTION 6: JOURNAL DES ALERTES SMS FLASH & NOTIFICATIONS DE BLOCAGE */}
<section className="rounded-2xl bg-surface-container-lowest shadow-sm p-space-lg flex flex-col gap-space-md border-t-2 border-error">
<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-sm pb-space-xs border-b border-surface-container-high">
<div className="flex items-center gap-space-sm">
<div className="w-10 h-10 rounded-xl bg-error-container text-on-error-container flex items-center justify-center shrink-0">
<span className="material-symbols-outlined text-xl">notifications_active</span>
</div>
<div className="flex flex-col">
<h3 className="font-title-lg text-title-lg text-on-surface font-bold">Journal des Transmissions SMS Flash d&apos;Alerte (Multi-Canaux)</h3>
<span className="font-body-sm text-body-sm text-on-surface-variant">Notifications officielles de rejet et de préservation intégrale des fonds expédiées aux 6 membres</span>
</div>
</div>
<div className="flex items-center gap-2">
<span className="px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="w-1.5 h-1.5 rounded-full bg-error"></span>
            6/6 Alertes SMS Flash Distribuées
          </span>
</div>
</div>
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
{/* SMS 1 - Admin Laurent Nguema */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between gap-space-sm border border-error/15">
<div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
<span className="font-bold text-on-surface">Laurent Nguema</span>
<span>+237 670***102</span>
</div>
<p className="font-mono text-xs text-on-surface bg-surface-container-lowest p-2.5 rounded-lg leading-relaxed border border-surface-container-high">
            [KOTIS-ALERTE] Motion #MOT-2026-03 REJETEE (2/6 voix). Decaissement de 1 000 000 FCFA suspendu. Vos fonds restent scelles a 100%. PV disponible sur kotis.cm/r/TONT8824
          </p>
<div className="flex items-center justify-between text-[11px] text-on-surface-variant">
<span>Orange Cameroun (SMS Flash)</span>
<span className="text-error font-semibold">Délivré 14:22:01</span>
</div>
</div>
{/* SMS 2 - Suzanne Kamga (Auteur Veto) */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between gap-space-sm border border-error/15">
<div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
<span className="font-bold text-on-surface">Suzanne Kamga</span>
<span>+237 675***881</span>
</div>
<p className="font-mono text-xs text-on-surface bg-surface-container-lowest p-2.5 rounded-lg leading-relaxed border border-surface-container-high">
            [KOTIS-ALERTE] Votre veto suspensif a ete actee par Me Ndong. Virement 1M CARPA bloque. Aucune ponction sur le compte. Consultation greffe: 8484.
          </p>
<div className="flex items-center justify-between text-[11px] text-on-surface-variant">
<span>Orange Cameroun (SMS Flash)</span>
<span className="text-error font-semibold">Délivré 14:22:03</span>
</div>
</div>
{/* SMS 3 - Fabrice Mballa (USSD Refus) */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between gap-space-sm border border-error/15">
<div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
<span className="font-bold text-on-surface">Fabrice Mballa</span>
<span>+237 699***485</span>
</div>
<p className="font-mono text-xs text-on-surface bg-surface-container-lowest p-2.5 rounded-lg leading-relaxed border border-surface-container-high">
            [KOTIS-ALERTE] Session USSD *848# enregistree: Vote CONTRE comptabilise. Motion de decaissement rejetee. Solde coffre intact (4 850 000 FCFA).
          </p>
<div className="flex items-center justify-between text-[11px] text-on-surface-variant">
<span>MTN Cameroon (Passerelle USSD)</span>
<span className="text-error font-semibold">Délivré 14:22:05</span>
</div>
</div>
</div>
</section>

</div>
</div>
        </motion.div>

        {/* MODAL INTERACTIF DE CONVOCATION DE MÉDIATION */}
        <AnimatePresence>
          {mediationModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-sm flex items-center justify-center p-4"
              id="mediationModal"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                transition={{ duration: 0.2 }}
                className="bg-surface-container-lowest rounded-2xl shadow-xl max-w-lg w-full p-space-lg flex flex-col gap-space-md"
              >
                <div className="flex items-center justify-between border-b border-surface-container-high pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-base">groups</span>
                    </span>
                    <h3 className="font-title-lg text-title-lg text-on-surface font-bold">Convoquer une Session de Médiation</h3>
                  </div>
                  <button
                    className="text-on-surface-variant hover:text-on-surface"
                    id="closeMediationModal"
                    type="button"
                    onClick={() => setMediationModalOpen(false)}
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Suite au rejet de la Motion #MOT-2026-03, vous pouvez solliciter une audience de médiation contradictoire en présence de Me Raymond Ndong pour lever le veto sur le bornage des 1,2 ha.
                </p>
                <div className="flex flex-col gap-3">
                  <div>
                    <label className="font-label-sm text-label-sm uppercase tracking-wider font-bold text-on-surface-variant block mb-1">
                      Date et heure souhaitées
                    </label>
                    <input
                      className="w-full px-3 py-2 rounded-xl bg-surface-container text-on-surface font-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      type="datetime-local"
                      value={mediationDate}
                      onChange={(e) => setMediationDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="font-label-sm text-label-sm uppercase tracking-wider font-bold text-on-surface-variant block mb-1">
                      Objet de la concertation
                    </label>
                    <textarea
                      className="w-full px-3 py-2 rounded-xl bg-surface-container text-on-surface font-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      rows={3}
                      value={mediationReason}
                      onChange={(e) => setMediationReason(e.target.value)}
                    />
                  </div>
                </div>
                <div className="p-space-sm rounded-xl bg-surface-container-low text-[12px] text-on-surface-variant flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-sm">balance</span>
                  <span>Notification automatique transmise par SMS Flash &amp; USSD aux 6 membres indivisaires</span>
                </div>
                <div className="flex items-center gap-space-sm pt-space-xs">
                  <button
                    className="flex-1 py-2.5 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-semibold hover:bg-surface-container-high transition-colors"
                    id="cancelMediationBtn"
                    type="button"
                    onClick={() => setMediationModalOpen(false)}
                  >
                    Annuler
                  </button>
                  <button
                    className="flex-1 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold hover:bg-primary-container hover:text-on-primary-container transition-all shadow-md flex items-center justify-center gap-1.5"
                    id="confirmMediationBtn"
                    type="button"
                    disabled={isSending}
                    onClick={handleConfirmMediation}
                  >
                    {isSending ? (
                      <>
                        <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                        <span>Envoi en cours...</span>
                      </>
                    ) : (
                      <span>Diffuser la Convocation</span>
                    )}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              className="fixed bottom-6 right-6 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 max-w-md"
            >
              <span className="material-symbols-outlined text-secondary-fixed shrink-0">check_circle</span>
              <span className="font-label-md text-label-md font-semibold">{toastMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
