"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { castVote } from "@/lib/actions/salon";
import { useKotisStore } from "@/lib/store/kotis-store";

export default function VotePage() {
  const pathname = usePathname();
  const { user } = useSupabaseUser();
  const triggerPopup = useKotisStore((s) => s.triggerPopup);
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text);
    triggerToast("Empreinte SHA-256 copiée dans le presse-papiers.");
  };

  const handleConfirmOtp = async () => {
    setIsSubmitting(true);
    try {
      if (user?.id) {
        await castVote("MOT-2026-03", user.id, "approve").catch(() => {});
      }
    } finally {
      setIsSubmitting(false);
      setOtpModalOpen(false);
      setOtpCode("");
      triggerToast("Votre signature notariée OTP a été scellée avec succès sur le registre CEMAC.");
      triggerPopup({
        title: "Vote collégial scellé",
        message: "Votre signature OTP pour la motion #MOT-2026-03 a été enregistrée.",
        type: "quorum",
      });
    }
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
{/* SECTION 1: HEADER & GOUVERNANCE SCELLÉE */}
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
<span className="text-primary font-bold">Motion #MOT-2026-03</span>
</nav>
<div className="flex items-center gap-2">
<span className="inline-flex items-center gap-1.5 px-space-sm py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
<span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping"></span>
            Agrément COBAC / CEMAC n°BK-YAO-019
          </span>
<span className="inline-flex items-center gap-1 px-space-sm py-0.5 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm">
<span className="material-symbols-outlined text-[13px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>lock</span>
            Coffre Séquestre #CF-OBA-237
          </span>
</div>
</div>
{/* Titre principal, badges légaux et CTAs */}
<div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg">
<div className="flex flex-col gap-space-xs max-w-3xl">
<div className="flex items-center gap-2 flex-wrap">
<span className="px-2.5 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-sm text-label-sm uppercase tracking-wider font-extrabold">
              Protocole Multi-Signataires Scellé
            </span>
<span className="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm font-semibold">
              Vote Notarié Collégial Actif
            </span>
</div>
<h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-extrabold">
            Motion de Déblocage Anticipé — Acompte Notarié Compromis de Vente
          </h1>
<p className="font-body-md text-body-md text-on-surface-variant">
            Décaissement conditionnel sous séquestre irrévocable au profit de la caisse CARPA de l&apos;Étude notariale Me Raymond Ndong pour la sécurisation de 5,4 hectares titrés à Obala.
          </p>
</div>
<div className="flex items-center gap-space-sm shrink-0 flex-wrap">
<button className="flex items-center gap-2 px-space-md py-2.5 rounded-xl bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container-low transition-all font-label-lg text-label-lg font-semibold" type="button">
<span className="material-symbols-outlined text-primary text-xl">description</span>
<span>Compromis Scellé (PDF 4.2 Mo)</span>
</button>
<button className="flex items-center gap-2 px-space-lg py-2.5 rounded-xl bg-primary text-on-primary shadow-md hover:bg-primary-container hover:text-on-primary-container transition-all font-label-lg text-label-lg font-bold" id="voteOtpBtn" type="button" onClick={() => setOtpModalOpen(true)}>
<span className="material-symbols-outlined text-xl">fingerprint</span>
<span>Émettre mon Vote / Signature OTP</span>
</button>
</div>
</div>
</header>
{/* SECTION 2: BANNIÈRE DE STATUT D'APPROBATION COLLÉGIALE & QUORUM */}
<section className="rounded-2xl bg-surface-container-lowest shadow-md p-space-lg flex flex-col gap-space-lg relative overflow-hidden">
<div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-md">
<div className="flex items-center gap-space-md">
<div className="w-14 h-14 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0 shadow-inner">
<span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>how_to_reg</span>
</div>
<div className="flex flex-col">
<div className="flex items-center gap-2">
<span className="font-title-lg text-title-lg text-on-surface font-bold">Quorum Légal CEMAC Dépassé (5/6 Voix)</span>
<span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">verified</span> 83.3% Favorable
              </span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant">
              Seuil statutaire requis : <strong>4/6 voix (66.7%)</strong>. Décision scellée sous mandat notarié n°CMR-YAO-2026-N82.
            </p>
</div>
</div>
{/* Timer / Exécution automatisée */}
<div className="flex items-center gap-space-md bg-surface-container-low px-space-md py-space-sm rounded-xl">
<div className="flex flex-col text-left">
<span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Exécution Irrévocable</span>
<span className="font-currency-md text-currency-md text-primary font-bold">CARPA Me Ndong</span>
</div>
<div className="w-px h-8 bg-surface-container-highest"></div>
<div className="flex flex-col text-left">
<span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">Délai Règlement GIMAC</span>
<span className="font-title-md text-title-md text-on-surface font-extrabold flex items-center gap-1">
<span className="material-symbols-outlined text-base text-primary animate-spin">sync</span> &lt; 42 min
            </span>
</div>
</div>
</div>
{/* Barre de progression du Quorum */}
<div className="flex flex-col gap-space-xs">
<div className="flex justify-between items-center font-label-sm text-label-sm font-bold text-on-surface-variant">
<span>Progression du Collège Notarié</span>
<span className="text-primary">5 Votants favorables / 1 Réserve consignée</span>
</div>
<div className="w-full h-3.5 bg-surface-container rounded-full overflow-hidden flex relative">
{/* Seuil 66.7% Marker */}
<div className="absolute left-[66.7%] top-0 bottom-0 w-1 bg-on-surface/40 z-20 pointer-events-none" title="Seuil minimal de quorum (4 voix)"></div>
<div className="h-full bg-gradient-to-r from-primary to-secondary-container transition-all duration-700" style={{ width: "83.33%" }}></div>
<div className="h-full bg-error/30" style={{ width: "16.67%" }}></div>
</div>
<div className="flex justify-between items-center font-body-sm text-[11px] text-on-surface-variant">
<span>0 vote</span>
<span className="font-bold text-on-surface -ml-8">Seuil obligatoire 66.7% (4 voix)</span>
<span>6 votes scellés</span>
</div>
</div>
{/* Résumé légal de la décision */}
<div className="p-space-md rounded-xl bg-surface-container flex flex-col sm:flex-row items-center justify-between gap-space-md">
<div className="flex items-center gap-3">
<span className="material-symbols-outlined text-primary text-2xl">gavel</span>
<span className="font-body-md text-body-md text-on-surface font-medium">
<strong>Mandat de Transfert Immédiat :</strong> La somme scellée de <strong>1 000 000 FCFA</strong> est ordonnancée pour virement GIMAC direct vers le compte CARPA n°10005-0012-984712019-32 (BICEC Siège).
          </span>
</div>
<div className="flex items-center gap-2 shrink-0 font-label-sm text-label-sm text-on-surface-variant">
<span className="w-2 h-2 rounded-full bg-primary"></span>
<span>Horodaté CEMAC 14:18 GMT+1</span>
</div>
</div>
</section>
{/* SECTION 3: CARTES MÉTRIQUES FINANCIÈRES EN GRILLE */}
<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-md">
{/* Carte 1 : Montant Débloqué */}
<div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-space-md relative overflow-hidden">
<div className="flex items-center justify-between">
<span className="font-label-sm text-label-sm uppercase font-bold tracking-wider text-on-surface-variant">Montant à Débloquer</span>
<span className="w-9 h-9 rounded-xl bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center">
<span className="material-symbols-outlined text-lg">payments</span>
</span>
</div>
<div className="flex flex-col">
<div className="flex items-baseline gap-1">
<span className="font-currency-display text-currency-display text-on-surface font-extrabold tracking-tight">1 000 000</span>
<span className="font-title-md text-title-md text-primary font-bold">FCFA</span>
</div>
<span className="font-body-sm text-body-sm text-on-surface-variant mt-1">Acompte notarié compromis de vente</span>
</div>
<div className="flex items-center gap-1.5 text-on-surface-variant font-label-sm text-label-sm">
<span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
<span>Bénéficiaire : CARPA Me R. Ndong</span>
</div>
</div>
{/* Carte 2 : Solde Résiduel du Coffre */}
<div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-space-md">
<div className="flex items-center justify-between">
<span className="font-label-sm text-label-sm uppercase font-bold tracking-wider text-on-surface-variant">Solde Résiduel Scellé</span>
<span className="w-9 h-9 rounded-xl bg-surface-container-high text-on-surface flex items-center justify-center">
<span className="material-symbols-outlined text-lg">shield</span>
</span>
</div>
<div className="flex flex-col">
<div className="flex items-baseline gap-1">
<span className="font-currency-display text-currency-display text-on-surface font-extrabold tracking-tight">4 850 000</span>
<span className="font-title-md text-title-md text-primary font-bold">FCFA</span>
</div>
<span className="font-body-sm text-body-sm text-on-surface-variant mt-1">Séquestré pour Phase 2 (Bornage &amp; Titre)</span>
</div>
<div className="flex items-center gap-1.5 text-on-surface-variant font-label-sm text-label-sm">
<span className="material-symbols-outlined text-sm text-primary">lock_clock</span>
<span>Déblocage subordonné au PV géomètre</span>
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
<span className="font-body-sm text-body-sm text-on-surface-variant mt-1">+94 500 FCFA d&apos;intérêts préservés</span>
</div>
<div className="flex items-center gap-1.5 text-secondary font-label-sm text-label-sm font-semibold">
<span className="material-symbols-outlined text-sm">auto_graph</span>
<span>Capitalisation continue sur le reliquat</span>
</div>
</div>
{/* Carte 4 : Frais Interbancaires GIMAC */}
<div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-space-md">
<div className="flex items-center justify-between">
<span className="font-label-sm text-label-sm uppercase font-bold tracking-wider text-on-surface-variant">Frais GIMAC &amp; Émission</span>
<span className="w-9 h-9 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed-variant flex items-center justify-center">
<span className="material-symbols-outlined text-lg">verified_user</span>
</span>
</div>
<div className="flex flex-col">
<div className="flex items-baseline gap-1">
<span className="font-currency-display text-currency-display text-on-surface font-extrabold tracking-tight">0</span>
<span className="font-title-md text-title-md text-primary font-bold">FCFA</span>
</div>
<span className="font-body-sm text-body-sm text-on-surface-variant mt-1">Protocole Zéro-Frais Kotis Notaires</span>
</div>
<div className="flex items-center gap-1.5 text-on-surface-variant font-label-sm text-label-sm">
<span className="material-symbols-outlined text-sm text-primary">price_check</span>
<span>Télécompensation instantanée prise en charge</span>
</div>
</div>
</div>
{/* SECTION 4 & 5 : BENTO GRID (REGISTRE DES VOTES + TIMELINE GIMAC/CARPA) */}
<div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
{/* GAUCHE : REGISTRE DES SIGNATURES ET VOTES ÉLECTRONIQUES (COL 7) */}
<div className="lg:col-span-7 flex flex-col gap-space-md">
<div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-md">
<div className="flex items-center justify-between pb-space-sm">
<div className="flex flex-col">
<h2 className="font-title-lg text-title-lg text-on-surface font-bold">Collège Notarié — Registre des Votes &amp; Signatures</h2>
<span className="font-body-sm text-body-sm text-on-surface-variant">6 Membres ayant un droit de veto ou d&apos;approbation sur le déblocage séquestre</span>
</div>
<span className="px-2.5 py-1 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm font-semibold">
              Vote Clôturé
            </span>
</div>
{/* Liste des 6 votants */}
<div className="flex flex-col gap-space-sm">
{/* 1. Laurent Nguema */}
<div className="p-space-md rounded-xl bg-surface-container-low flex items-center justify-between gap-space-sm hover:bg-surface-container transition-colors">
<div className="flex items-center gap-space-md min-w-0">
<div className="relative shrink-0">
<img alt="" className="w-11 h-11 rounded-full object-cover" data-alt="Portrait professionnel de Laurent Nguema, ingénieur et gestionnaire de patrimoine camerounais, souriant avec assurance en costume d'affaires contemporain sur fond de bureau lumineux d'Afrique centrale aux tons émeraude et ivoire." src="https://lh3.googleusercontent.com/aida-public/AB6AXuBWucodzjmMlw4THH9NY3nBNZR_ri-O9-uHuAIghs7Bxpm-TtD8WwCb-NSA6qEyqx3mKanCHJkk9Vn4kKbm-sqNec9XaRHKra81_g7mdoVTRIZYJi1Mpm98r8_v_GGu8rojEThy_00f3D1bYOIovrOSfA335oScUWH4AB59o1fCY5Cn9Nsech3eQJ7-tcB0rdKKkwx_n3fzhuQLptqYwmHiwB3qRz-uaTBzYc19tA"/>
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
{/* 2. Marcelle Biloo */}
<div className="p-space-md rounded-xl bg-surface-container-low flex items-center justify-between gap-space-sm hover:bg-surface-container transition-colors">
<div className="flex items-center gap-space-md min-w-0">
<div className="relative shrink-0">
<img alt="" className="w-11 h-11 rounded-full object-cover" data-alt="Portrait corporate de Marcelle Biloo, femme d'affaires camerounaise élégante avec coiffure soignée, portant un blazer vert sombre dans un environnement d'institution financière moderne aux lumières chaudes." src="https://lh3.googleusercontent.com/aida-public/AB6AXuAppfv0wqnFi8i01dPvLpKd4FY45MJENMXfj8AuONPMdlviXw0Chd-E2p6h7KqS2-YxITksSrS-_j6KJvJUp7qagHcdnGRhd1-mbpcZIOWxQbhb2KBr1S1gA6NA_PPQ1QJSRnW1OjruODOollv6jaX9QE-_d0Xq-IWlB6u1D1JhLZIROnjRvngxzkwm135_WmFIQeG9VG6rM013FnC4plS5fZdiVv2_kFrzHxtoZQ"/>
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
{/* 3. Dr André Ewane */}
<div className="p-space-md rounded-xl bg-surface-container-low flex items-center justify-between gap-space-sm hover:bg-surface-container transition-colors">
<div className="flex items-center gap-space-md min-w-0">
<div className="relative shrink-0">
<img alt="" className="w-11 h-11 rounded-full object-cover" data-alt="Portrait en studio du Dr André Ewane, médecin chercheur camerounais d'une cinquantaine d'années portant des lunettes modernes et une chemise en lin sobre, expression bienveillante et intellectuelle." src="https://lh3.googleusercontent.com/aida-public/AB6AXuApRmBTq6VuWkcL71wz9D9_mMYEmL3HXZbqfLbJPk3cZIG1bfkQWwCrI07u7uvULGuSjeoANmi1PQ5iJdZBwLSExRvB_9jFCa9_V2xiP_I7xcSsK9STBlKQg6-xJYRCXP5oBasYSHOTxYJYnEC4roKDtdDbPIIRViWGkP3R2V6W7529phkaY3sNaFB1wC1W3lcn01GqJ32qBT5CbxCPqPhA0T0LjeEQXJgAzh_CCQ"/>
</div>
<div className="flex flex-col min-w-0">
<span className="font-label-lg text-label-lg text-on-surface font-bold truncate">Dr André Ewane</span>
<span className="font-body-sm text-body-sm text-on-surface-variant truncate">Clé PKI Matérielle FIDO2 / e-ID CEMAC</span>
</div>
</div>
<div className="flex flex-col items-end shrink-0">
<span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">check</span> OUI
                </span>
<span className="font-label-sm text-[11px] text-on-surface-variant mt-0.5">11:30 GMT+1</span>
</div>
</div>
{/* 4. Fabrice Mballa (Quorum Atteint) */}
<div className="p-space-md rounded-xl bg-surface-container flex items-center justify-between gap-space-sm">
<div className="flex items-center gap-space-md min-w-0">
<div className="relative shrink-0">
<img alt="" className="w-11 h-11 rounded-full object-cover" data-alt="Portrait franc et dynamique de Fabrice Mballa, jeune entrepreneur agricole à Yaoundé, regard déterminé et tenue décontractée professionnelle, lumière naturelle africaine valorisante." src="https://lh3.googleusercontent.com/aida-public/AB6AXuAUNAYK3VacSGFv3K_auKjv49sHo_J8IAGokIX932XsicxttZ3TgZBM5nIETcQK-wpk1Id-wME8DqLQ8N2JOyr_6CLv4GwXGfeNPolH9DeBnZe9KaURrDSFg58k7DeNlwc2Voj4x5ZEU81hBTXUOazoiPAasVg-mABE0V-9eJw4OJmZiX5J1qpq3NJDeGZJe6qV8-z0So4Y3mHyRvoG-wkUemIfivjCEy_u2nxLbw"/>
<span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-secondary text-on-secondary flex items-center justify-center">
<span className="material-symbols-outlined text-[10px]">offline_bolt</span>
</span>
</div>
<div className="flex flex-col min-w-0">
<div className="flex items-center gap-1.5">
<span className="font-label-lg text-label-lg text-on-surface font-bold truncate">Fabrice Mballa</span>
<span className="px-1.5 py-0.2 rounded bg-tertiary-fixed text-on-tertiary-fixed-variant text-[10px] font-extrabold uppercase">Voix Décisive</span>
</div>
<span className="font-body-sm text-body-sm text-primary font-medium truncate">Session USSD Directe *848# MTN MoMo</span>
</div>
</div>
<div className="flex flex-col items-end shrink-0">
<span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">check</span> OUI
                </span>
<span className="font-label-sm text-[11px] text-on-surface-variant mt-0.5">13:14 GMT+1 (Quorum validé)</span>
</div>
</div>
{/* 5. Jeanne Wandji (Nouvelle Adhérente) */}
<div className="p-space-md rounded-xl bg-surface-container-low flex items-center justify-between gap-space-sm hover:bg-surface-container transition-colors">
<div className="flex items-center gap-space-md min-w-0">
<div className="relative shrink-0">
<img alt="" className="w-11 h-11 rounded-full object-cover" data-alt="Portrait souriant et lumineux de Jeanne Wandji, jeune cadre bancaire camerounaise, habillée avec raffinement dans les tons vert sauge et or, fond architectural moderne à Douala." src="https://lh3.googleusercontent.com/aida-public/AB6AXuD5fwTgiOf6cypc4v-1pjo0y-ySf-CcnvV6xyQTZw1rfCaCawjylftgy36zhNJ7n47cD_rrsgshWM-wppyviDEzDqka_q8BbuiYbmTcrWXv_03p1itXNMHhM0FoVX90NtVBB78c8808Z5B99tWayOSj-vPaU9rg01zA4d-GuAK7KmYZhyxrdNBVxdhqaiC35tOvoIjy1HFW-dzfRRyImqIiBUzuGphQWACY-c01mA"/>
<span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center">
<span className="material-symbols-outlined text-[10px]">qr_code_2</span>
</span>
</div>
<div className="flex flex-col min-w-0">
<div className="flex items-center gap-1.5">
<span className="font-label-lg text-label-lg text-on-surface font-bold truncate">Jeanne Wandji</span>
<span className="px-1.5 py-0.2 rounded bg-primary-fixed text-on-primary-fixed-variant text-[10px] font-bold">Salon QR</span>
</div>
<span className="font-body-sm text-body-sm text-on-surface-variant truncate">Caution versée (1 000 000 FCFA) · Signature Web</span>
</div>
</div>
<div className="flex flex-col items-end shrink-0">
<span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">check</span> OUI
                </span>
<span className="font-label-sm text-[11px] text-on-surface-variant mt-0.5">14:02 GMT+1</span>
</div>
</div>
{/* 6. Suzanne Kamga (Vote NON avec réserves) */}
<div className="p-space-md rounded-xl bg-surface-container-low flex items-center justify-between gap-space-sm hover:bg-surface-container transition-colors">
<div className="flex items-center gap-space-md min-w-0">
<div className="relative shrink-0">
<img alt="" className="w-11 h-11 rounded-full object-cover" data-alt="Portrait sérieux d'une femme d'affaires d'expérience, Suzanne Kamga, regard critique et réfléchi, tenue traditionnelle formelle revisitée haut de gamme." src="https://lh3.googleusercontent.com/aida-public/AB6AXuDw9-I6gZTrkd-9oBibiG2s2K-_yEctlETHHIqrxzQM7l43u5uA4EbjNEtXmWDOAaJjUGDq0UmW87uOdxgqW2EH9eCfDzac6WJFhn9Fg_4FQEStNMHv9gpXxRskUUOH3p5DbtKNvp_yTTsvcpNgIfBFKHhE1ASHxVV-mnlRNjsTzbsx2h387vcR2y-bkEKr-aANOLUvNpG_rHNx82_S29X3O8hty59mKAfPEFXt9w"/>
</div>
<div className="flex flex-col min-w-0">
<span className="font-label-lg text-label-lg text-on-surface font-bold truncate">Suzanne Kamga</span>
<span className="font-body-sm text-body-sm text-error truncate font-medium">Réserves géomètre déposées au PV</span>
</div>
</div>
<div className="flex flex-col items-end shrink-0">
<span className="px-3 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">close</span> NON
                </span>
<span className="font-label-sm text-[11px] text-on-surface-variant mt-0.5">12:50 GMT+1</span>
</div>
</div>
</div>
{/* Empreinte Cryptographique SHA-256 */}
<div className="p-space-md rounded-xl bg-surface-container flex flex-col gap-1.5 mt-space-xs">
<div className="flex items-center justify-between">
<span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs text-primary">terminal</span>
                Empreinte Cryptographique du Scellé (SHA-256)
              </span>
<button className="font-label-sm text-label-sm text-primary hover:underline font-semibold flex items-center gap-1" onClick={() => handleCopy("e7b8c29019d554a78cb1032ba8291f0c2a831e506d88ff084b1d7d23a9d18c92")} type="button">
<span className="material-symbols-outlined text-xs">content_copy</span> Copier
              </button>
</div>
<code className="font-mono text-xs text-on-surface bg-surface-container-lowest px-3 py-2 rounded-lg break-all select-all">
              SHA256: e7b8c29019d554a78cb1032ba8291f0c2a831e506d88ff084b1d7d23a9d18c92
            </code>
<div className="flex items-center justify-between text-[11px] text-on-surface-variant font-body-sm">
<span>Horodaté par Serveur d&apos;Horodatage Qualifié CEMAC (TSA-CMR-01)</span>
<span className="text-primary font-semibold">Certificat X.509 Valide</span>
</div>
</div>
</div>
</div>
{/* DROITE : SUIVI DU CIRCUIT INTERBANCAIRE GIMAC / CARPA (COL 5) */}
<div className="lg:col-span-5 flex flex-col gap-space-md">
<div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-md">
<div className="flex items-center justify-between pb-space-sm">
<div className="flex flex-col">
<h2 className="font-title-lg text-title-lg text-on-surface font-bold">Télécompensation Interbancaire</h2>
<span className="font-body-sm text-body-sm text-on-surface-variant">Circuit GIMAC direct vers compte séquestre notarié</span>
</div>
<span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center">
<span className="material-symbols-outlined text-base">hub</span>
</span>
</div>
{/* Timeline Verticale */}
<div className="relative flex flex-col gap-space-md pl-4">
{/* Trait vertical conducteur */}
<div className="absolute left-7 top-4 bottom-8 w-0.5 bg-surface-container-high"></div>
{/* Étape 1 : Banque Émettrice */}
<div className="flex items-start gap-space-md relative z-10">
<div className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 ring-4 ring-surface-container-lowest shadow-sm">
<span className="material-symbols-outlined text-sm font-bold">check</span>
</div>
<div className="flex flex-col flex-1 p-space-sm rounded-xl bg-surface-container-low">
<div className="flex items-center justify-between">
<span className="font-label-md text-label-md text-on-surface font-bold">Banque Émettrice Partenaire</span>
<span className="font-label-sm text-[11px] text-primary font-bold">Validé · 14:10</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  Débit du coffre séquestre #CF-OBA-237 validé par contre-signature multi-tokens.
                </p>
</div>
</div>
{/* Étape 2 : GIMAC */}
<div className="flex items-start gap-space-md relative z-10">
<div className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 ring-4 ring-surface-container-lowest shadow-sm">
<span className="material-symbols-outlined text-sm font-bold">check</span>
</div>
<div className="flex flex-col flex-1 p-space-sm rounded-xl bg-surface-container-low">
<div className="flex items-center justify-between">
<span className="font-label-md text-label-md text-on-surface font-bold">Chambre de Compensation GIMAC</span>
<span className="font-label-sm text-[11px] text-primary font-bold">Validé · 14:15</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  Lot de télécompensation interbancaire certifié injecté dans le switch régional CEMAC.
                </p>
</div>
</div>
{/* Étape 3 : BICEC CARPA Me Ndong (EN COURS) */}
<div className="flex items-start gap-space-md relative z-10">
<div className="w-7 h-7 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant flex items-center justify-center shrink-0 ring-4 ring-surface-container-lowest shadow-md animate-pulse">
<span className="material-symbols-outlined text-sm font-bold animate-spin">sync</span>
</div>
<div className="flex flex-col flex-1 p-space-sm rounded-xl bg-surface-container border-2 border-primary/20">
<div className="flex items-center justify-between">
<span className="font-label-md text-label-md text-primary font-extrabold">BICEC Cameroun (Compte CARPA)</span>
<span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant text-[10px] font-bold">En cours (&lt; 42 min)</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface mt-0.5">
                  Crédit en instance sur le compte séquestre de Me Raymond Ndong (Étude notariale Yaoundé Bastos).
                </p>
<div className="mt-2 flex items-center gap-2 text-[11px] text-on-surface-variant font-label-sm">
<span className="material-symbols-outlined text-sm text-secondary">verified</span>
<span>Garantie de bonne fin bancaire COBAC active</span>
</div>
</div>
</div>
{/* Étape 4 : Attestation Notariée (À Venir) */}
<div className="flex items-start gap-space-md relative z-10 opacity-70">
<div className="w-7 h-7 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center shrink-0 ring-4 ring-surface-container-lowest">
<span className="material-symbols-outlined text-sm">schedule</span>
</div>
<div className="flex flex-col flex-1 p-space-sm rounded-xl bg-surface-container-lowest">
<div className="flex items-center justify-between">
<span className="font-label-md text-label-md text-on-surface font-semibold">Attestation Notariée &amp; Quittance</span>
<span className="font-label-sm text-[11px] text-on-surface-variant">En attente</span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  Délivrance de la quittance d&apos;acompte scellée avec signature numérique de Me Ndong.
                </p>
</div>
</div>
</div>
{/* Fiche Huissier / Notaire Référent */}
<div className="p-space-md rounded-xl bg-surface-container-low flex items-center justify-between gap-space-sm">
<div className="flex items-center gap-space-sm">
<span className="material-symbols-outlined text-2xl text-primary">account_balance</span>
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface font-bold">Me Raymond Ndong, Notaire</span>
<span className="font-body-sm text-body-sm text-on-surface-variant">Étude Notariée agréée · Barreau du Cameroun</span>
</div>
</div>
<button className="px-2.5 py-1 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors font-label-sm text-label-sm font-semibold flex items-center gap-1" type="button">
<span className="material-symbols-outlined text-sm">call</span> Contacter
            </button>
</div>
</div>
{/* Boîte de Garantie FOGADAC */}
<div className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm flex items-start gap-space-md">
<div className="w-10 h-10 rounded-xl bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center shrink-0">
<span className="material-symbols-outlined text-xl">verified</span>
</div>
<div className="flex flex-col">
<span className="font-label-md text-label-md text-on-surface font-bold">Garantie Fonds de Réserve FOGADAC</span>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
              Les dépôts et séquestres de ce projet sont assurés jusqu&apos;à hauteur de <strong>50 000 000 FCFA</strong> par le mécanisme de garantie bancaire CEMAC. Clause de réversibilité notariée active pendant 30 jours.
            </p>
</div>
</div>
</div>
</div>
{/* SECTION 6: JOURNAL DES ALERTES SMS FLASH & CLÔTURE */}
<section className="rounded-2xl bg-surface-container-lowest shadow-sm p-space-lg flex flex-col gap-space-md">
<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-sm pb-space-xs">
<div className="flex items-center gap-space-sm">
<div className="w-10 h-10 rounded-xl bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center shrink-0">
<span className="material-symbols-outlined text-xl">sms</span>
</div>
<div className="flex flex-col">
<h3 className="font-title-lg text-title-lg text-on-surface font-bold">Journal des Transmissions SMS Flash (Multi-Canaux)</h3>
<span className="font-body-sm text-body-sm text-on-surface-variant">Reçus officiels et accusés d&apos;exécution distribués sur le réseau GSM / USSD</span>
</div>
</div>
<div className="flex items-center gap-2">
<span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
            6/6 SMS Délivrés
          </span>
</div>
</div>
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
{/* SMS 1 */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between gap-space-sm">
<div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
<span className="font-bold text-on-surface">Laurent Nguema</span>
<span>+237 670***102</span>
</div>
<p className="font-mono text-xs text-on-surface bg-surface-container-lowest p-2.5 rounded-lg leading-relaxed">
            [KOTIS-NOTAIRE] Motion #MOT-2026-03 approuvee (5/6). Decaissement de 1 000 000 FCFA autorise vers CARPA Me Ndong. Suivi: kotis.cm/r/TONT8824
          </p>
<div className="flex items-center justify-between text-[11px] text-on-surface-variant">
<span>Orange Cameroun (SMS Flash)</span>
<span className="text-primary font-semibold">Reçu 14:18:02</span>
</div>
</div>
{/* SMS 2 */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between gap-space-sm">
<div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
<span className="font-bold text-on-surface">Fabrice Mballa</span>
<span>+237 699***485</span>
</div>
<p className="font-mono text-xs text-on-surface bg-surface-container-lowest p-2.5 rounded-lg leading-relaxed">
            [KOTIS-NOTAIRE] Votre vote USSD *848# a valide le quorum. Acompte foncier Obala scelle. Recu bancaire GIMAC disponible sur votre espace.
          </p>
<div className="flex items-center justify-between text-[11px] text-on-surface-variant">
<span>MTN Cameroon (Passerelle USSD)</span>
<span className="text-primary font-semibold">Reçu 14:18:04</span>
</div>
</div>
{/* SMS 3 */}
<div className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between gap-space-sm">
<div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
<span className="font-bold text-on-surface">Suzanne Kamga</span>
<span>+237 675***881</span>
</div>
<p className="font-mono text-xs text-on-surface bg-surface-container-lowest p-2.5 rounded-lg leading-relaxed">
            [KOTIS-NOTAIRE] Notification: Vos reserves sur le geometre ont ete consignees sous le scelle #PV-8824-B transmis a Me Ndong.
          </p>
<div className="flex items-center justify-between text-[11px] text-on-surface-variant">
<span>Orange Cameroun (SMS Flash)</span>
<span className="text-primary font-semibold">Reçu 14:18:09</span>
</div>
</div>
</div>
</section>

</div>
</div>
        </motion.div>

        {/* MODAL DE SIGNATURE OTP / SIMULATION INTERACTIVE */}
        <AnimatePresence>
          {otpModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-sm flex items-center justify-center p-4"
              id="otpModal"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                transition={{ duration: 0.2 }}
                className="bg-surface-container-lowest rounded-2xl shadow-xl max-w-md w-full p-space-lg flex flex-col gap-space-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-base">pin</span>
                    </span>
                    <h3 className="font-title-lg text-title-lg text-on-surface font-bold">Signature Numérique OTP</h3>
                  </div>
                  <button
                    className="text-on-surface-variant hover:text-on-surface"
                    id="closeOtpModal"
                    type="button"
                    onClick={() => setOtpModalOpen(false)}
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Un code de confirmation sécurisé à 6 chiffres a été envoyé par SMS Flash sur votre numéro certifié <strong>+237 670***102</strong>.
                </p>
                <div className="flex flex-col gap-space-xs">
                  <label className="font-label-sm text-label-sm uppercase tracking-wider font-bold text-on-surface-variant">Code de Validation OTP</label>
                  <input
                    className="w-full text-center tracking-[0.5em] font-currency-md text-currency-md py-3 rounded-xl bg-surface-container text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-inner"
                    maxLength={6}
                    placeholder="8 4 9 2 0 1"
                    type="text"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                  />
                </div>
                <div className="p-space-sm rounded-xl bg-surface-container-low text-[12px] text-on-surface-variant flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-sm">lock</span>
                  <span>Signature qualifiée au sens du règlement CEMAC 02/18/CEMAC/UMAC</span>
                </div>
                <div className="flex items-center gap-space-sm pt-space-xs">
                  <button
                    className="flex-1 py-2.5 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-semibold hover:bg-surface-container-high transition-colors"
                    id="cancelOtpBtn"
                    type="button"
                    onClick={() => setOtpModalOpen(false)}
                  >
                    Annuler
                  </button>
                  <button
                    className="flex-1 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold hover:bg-primary-container hover:text-on-primary-container transition-all shadow-md flex items-center justify-center gap-1.5"
                    id="confirmOtpBtn"
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleConfirmOtp}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                        <span>Validation...</span>
                      </>
                    ) : (
                      <span>Sceller mon Vote</span>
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
