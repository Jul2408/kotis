"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";

export default function RecuSmsPage() {
  const pathname = usePathname();
  const [chunk1, setChunk1] = useState("KOTIS");
  const [chunk2, setChunk2] = useState("OBA");
  const [chunk3, setChunk3] = useState("8824");
  const [chunk4, setChunk4] = useState("X9");
  const [paymentMethod, setPaymentMethod] = useState<"mtn" | "orange" | "bank">("mtn");
  const [toast, setToast] = useState<{ title: string; desc: string } | null>(null);

  const showToast = (title: string, desc: string) => {
    setToast({ title, desc });
    setTimeout(() => setToast(null), 4000);
  };

  const handlePaste = () => {
    setChunk1("KOTIS");
    setChunk2("OBA");
    setChunk3("8824");
    setChunk4("X9");
    showToast("Code Collé", "Code KOTIS-OBA-8824-X9 inséré avec succès.");
  };

  const handleReset = () => {
    setChunk1("");
    setChunk2("");
    setChunk3("");
    setChunk4("");
    showToast("Champs effacés", "Saisissez un nouveau code d'invitation.");
  };

  const handleVerify = () => {
    showToast("Salon Déverrouillé", "Le séquestre #TONT-CMR-8824 a été confirmé conforme.");
  };

  const handleSubmit = () => {
    showToast(
      "Push Mobile Envoyé",
      "Veuillez saisir votre code PIN secret sur votre téléphone pour finaliser le versement."
    );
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
<div className="px-space-md lg:px-space-xl py-space-lg max-w-[1440px] mx-auto w-full flex flex-col gap-space-xl">
{/* Navigation contextuelle & Titre de page */}
<div className="flex flex-col gap-space-md">
<div className="flex flex-wrap items-center justify-between gap-space-md">
{/* Fil d'Ariane */}
<nav aria-label="Breadcrumb" className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md">
<span className="hover:text-primary transition-colors cursor-pointer">Accueil</span>
<span className="material-symbols-outlined text-sm leading-none text-outline-variant">chevron_right</span>
<span className="hover:text-primary transition-colors cursor-pointer">Épargne de Groupe</span>
<span className="material-symbols-outlined text-sm leading-none text-outline-variant">chevron_right</span>
<span className="text-on-surface font-semibold">Rejoindre un Salon Collectif</span>
</nav>
{/* Sceaux réglementaires & réassurance */}
<div className="flex flex-wrap items-center gap-space-xs">
<div className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm shadow-sm">
<span className="material-symbols-outlined text-sm text-primary leading-none">verified_user</span>
<span>Agrément COBAC / CEMAC</span>
</div>
<div className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm shadow-sm">
<span className="material-symbols-outlined text-sm text-primary-container leading-none">shield</span>
<span>Fonds Garanti FOGADAC</span>
</div>
<div className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm shadow-sm font-bold">
<span className="material-symbols-outlined text-sm leading-none">dialpad</span>
<span>Passerelle USSD *848#</span>
</div>
</div>
</div>
{/* Hero Titre & Description de l'action */}
<div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
<div className="max-w-3xl">
<div className="inline-flex items-center gap-2 px-space-xs py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm font-bold uppercase tracking-wider mb-2">
<span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
            Espace Invité &amp; Souscription Sécurisée
          </div>
<h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">Rejoindre un Salon d&apos;Épargne Séquestrée</h1>
<p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">
            Saisissez votre clé d&apos;accès alphanumérique unique ou composez le code USSD universel <span className="font-bold text-on-surface">*848#</span> pour intégrer une tontine rotative ou un séquestre notarié avec vote démocratique.
          </p>
</div>
{/* Profil invité détecté */}
<div className="flex items-center gap-space-sm p-space-sm rounded-xl bg-surface-container-lowest shadow-sm self-start md:self-auto">
<div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-title-md text-title-md">
            JW
          </div>
<div className="flex flex-col pr-space-xs">
<span className="font-label-sm text-label-sm text-on-surface-variant leading-none">Invité identifié</span>
<span className="font-title-md text-title-md text-on-surface font-semibold leading-tight">Mme Jeanne Wandji</span>
<span className="font-label-sm text-label-sm text-primary font-medium flex items-center gap-1">
<span className="w-1.5 h-1.5 rounded-full bg-primary"></span> KYC Mobile Validé
            </span>
</div>
</div>
</div>
</div>
{/* Section Principale : 2 Colonnes Asymétriques (Portail Web vs Canal USSD) */}
<div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
{/* COLONNE GAUCHE (7 COLONNES) : Saisie Web, Vérification & Fiche de Salon Détecté */}
<div className="lg:col-span-7 flex flex-col gap-space-lg">
{/* Carte 1 : Formulaire de Saisie du Code Salon */}
<div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-md flex flex-col gap-space-md relative overflow-hidden border-2 border-primary/20" id="code-entry-section"><div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-primary-fixed-dim/30 blur-2xl pointer-events-none"></div><div className="flex flex-wrap items-center justify-between gap-space-sm border-b border-surface-container pb-space-sm"><div className="flex items-center gap-space-sm"><div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-sm"><span className="material-symbols-outlined text-2xl">vpn_key</span></div><div className="flex flex-col"><div className="flex items-center gap-2"><span className="font-label-sm text-label-sm uppercase tracking-wider font-extrabold text-primary bg-primary-fixed px-2 py-0.5 rounded-full">Étape 1 sur 2</span><span className="font-label-sm text-label-sm text-on-surface-variant font-medium">Accès Sécurisé Notarié</span></div><h2 className="font-headline-sm text-headline-sm text-on-surface font-extrabold tracking-tight">Saisie du Code d&apos;Invitation du Salon</h2></div></div><div className="flex items-center gap-2"><span className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold shadow-sm"><span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span><span>Salon Actif &amp; Détecté</span></span><span className="hidden sm:inline-flex items-center gap-1 px-space-xs py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-bold"><span className="material-symbols-outlined text-xs leading-none">timer</span>Valable 72h</span></div></div><div className="flex flex-col gap-space-xs"><div className="flex flex-wrap items-center justify-between gap-2"><span className="font-label-md text-label-md uppercase tracking-wider text-on-surface font-bold flex items-center gap-1.5"><span className="material-symbols-outlined text-base text-primary">pin</span><span>Code d&apos;invitation (Reçu par SMS / E-mail / WhatsApp)</span></span><div className="flex items-center gap-2"><button className="text-primary hover:text-primary-container font-semibold font-label-sm text-label-sm normal-case flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-lg transition-colors" id="btn-paste" type="button" onClick={handlePaste}><span className="material-symbols-outlined text-sm leading-none">content_paste</span><span>Coller le code</span></button><button className="text-on-surface-variant hover:text-error font-medium font-label-sm text-label-sm normal-case flex items-center gap-1 px-2 py-1 rounded-lg transition-colors" id="btn-reset-code" type="button" onClick={handleReset}><span className="material-symbols-outlined text-sm leading-none">restart_alt</span><span>Effacer</span></button></div></div><div className="grid grid-cols-4 gap-2 sm:gap-space-sm pt-1"><div className="relative flex flex-col items-center"><div className="w-full relative"><input className="w-full text-center font-currency-md text-currency-md uppercase tracking-widest font-extrabold py-3 px-1 rounded-xl bg-secondary-container/20 text-primary focus:outline-none ring-2 ring-primary shadow-sm border border-secondary-fixed transition-all" id="chunk-1" maxLength={5} placeholder="KOTIS" type="text" value={chunk1} onChange={(e) => setChunk1(e.target.value.toUpperCase())}/><span className="absolute right-2 top-2 text-primary font-bold material-symbols-outlined text-sm leading-none">check_circle</span></div><span className="font-label-sm text-[10px] text-primary mt-1 font-bold flex items-center gap-0.5">Préfixe ✓</span><span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 text-primary font-black text-xl z-10 hidden sm:block pointer-events-none">-</span></div><div className="relative flex flex-col items-center"><div className="w-full relative"><input className="w-full text-center font-currency-md text-currency-md uppercase tracking-widest font-extrabold py-3 px-1 rounded-xl bg-secondary-container/20 text-primary focus:outline-none ring-2 ring-primary shadow-sm border border-secondary-fixed transition-all" id="chunk-2" maxLength={3} placeholder="OBA" type="text" value={chunk2} onChange={(e) => setChunk2(e.target.value.toUpperCase())}/><span className="absolute right-2 top-2 text-primary font-bold material-symbols-outlined text-sm leading-none">check_circle</span></div><span className="font-label-sm text-[10px] text-primary mt-1 font-bold flex items-center gap-0.5">Zone ✓</span><span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 text-primary font-black text-xl z-10 hidden sm:block pointer-events-none">-</span></div><div className="relative flex flex-col items-center"><div className="w-full relative"><input className="w-full text-center font-currency-md text-currency-md uppercase tracking-widest font-extrabold py-3 px-1 rounded-xl bg-secondary-container/20 text-primary focus:outline-none ring-2 ring-primary shadow-sm border border-secondary-fixed transition-all" id="chunk-3" maxLength={4} placeholder="8824" type="text" value={chunk3} onChange={(e) => setChunk3(e.target.value.toUpperCase())}/><span className="absolute right-2 top-2 text-primary font-bold material-symbols-outlined text-sm leading-none">check_circle</span></div><span className="font-label-sm text-[10px] text-primary mt-1 font-bold flex items-center gap-0.5">Salon N° ✓</span><span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 text-primary font-black text-xl z-10 hidden sm:block pointer-events-none">-</span></div><div className="relative flex flex-col items-center"><div className="w-full relative"><input className="w-full text-center font-currency-md text-currency-md uppercase tracking-widest font-extrabold py-3 px-1 rounded-xl bg-secondary-container/20 text-primary focus:outline-none ring-2 ring-primary shadow-sm border border-secondary-fixed transition-all" id="chunk-4" maxLength={2} placeholder="X9" type="text" value={chunk4} onChange={(e) => setChunk4(e.target.value.toUpperCase())}/><span className="absolute right-2 top-2 text-primary font-bold material-symbols-outlined text-sm leading-none">check_circle</span></div><span className="font-label-sm text-[10px] text-primary mt-1 font-bold flex items-center gap-0.5">Clé ✓</span></div></div><div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-container-low mt-1"><div className="flex items-center gap-2 text-body-sm font-medium text-primary"><span className="material-symbols-outlined text-lg text-primary">verified</span><span>Format détecté &amp; cryptographiquement scellé : <strong>Protocole CEMAC Escrow #TONT-CMR-8824</strong></span></div><span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-[11px] font-bold">Conforme COBAC</span></div></div><div className="flex flex-col sm:flex-row gap-space-sm pt-space-xs"><button className="flex-1 flex items-center justify-center gap-space-xs py-space-sm px-space-md bg-primary-container text-on-primary-container rounded-xl font-label-lg text-label-lg font-bold shadow-md transition-all border border-secondary-fixed" id="btn-verify" type="button" onClick={handleVerify}><span className="material-symbols-outlined text-xl leading-none text-secondary-fixed">verified</span><span>✓ Code Déverrouillé &amp; Salon Débloqué</span></button><button className="flex items-center justify-center gap-space-xs py-space-sm px-space-md bg-surface-container-high text-on-surface rounded-xl font-label-lg text-label-lg font-bold hover:bg-surface-container-highest shadow-sm transition-colors border border-outline-variant/30" id="btn-toggle-qr" type="button"><span className="material-symbols-outlined text-xl leading-none text-primary">qr_code_scanner</span><span>Ouvrir Scanner QR</span></button></div><div className="flex flex-col gap-space-sm p-space-md rounded-xl bg-inverse-surface text-inverse-on-surface shadow-lg mt-1" id="qr-scanner-panel"><div className="flex items-center justify-between border-b border-surface-variant/30 pb-2"><div className="flex items-center gap-2"><div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary-container"><span className="material-symbols-outlined text-lg">videocam</span></div><div className="flex flex-col"><span className="font-title-md text-title-md font-bold text-on-primary">Scanner QR Code d&apos;Invitation</span><span className="font-body-sm text-xs text-inverse-on-surface/80">Viseur optique en temps réel</span></div></div><div className="flex items-center gap-1"><span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-[10px] font-extrabold flex items-center gap-1 shadow-[0_0_20px_rgba(112,251,196,0.35)] animate-pulse"><span className="material-symbols-outlined text-xs font-black">check_circle</span>✓ QR Code Détecté avec Succès !</span></div></div><div className="relative w-full h-48 rounded-xl bg-inverse-surface/80 flex items-center justify-center overflow-hidden border border-surface-variant/30"><div className="absolute inset-0 bg-primary/20 backdrop-blur-sm"></div><div className="absolute inset-0 opacity-20 bg-[radial-gradient(#94f6ca_1px,transparent_1px)] [background-size:16px_16px]"></div><div className="relative w-44 h-36 rounded-2xl border-2 border-secondary-fixed bg-inverse-surface/90 flex flex-col items-center justify-center p-2 shadow-[0_0_20px_rgba(112,251,196,0.35)] gap-1 text-center z-10"><div className="w-10 h-10 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center shadow-md animate-pulse"><span className="material-symbols-outlined text-2xl font-black">check</span></div><span className="font-mono font-extrabold text-xs text-secondary-fixed tracking-wider">KOTIS-OBA-8824-X9</span><span className="font-label-sm text-[10px] text-inverse-on-surface font-semibold">Scanné avec succès ! (SHA-256 Validé)</span><div className="w-full flex justify-between px-2 pt-1"><span className="w-3 h-3 border-b-2 border-l-2 border-secondary-fixed rounded-bl"></span><span className="w-3 h-3 border-b-2 border-r-2 border-secondary-fixed rounded-br"></span></div></div><div className="absolute bottom-2 px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label-sm text-xs font-bold shadow-md flex items-center gap-1.5 z-10"><span className="material-symbols-outlined text-xs text-secondary-fixed">verified</span><span>Capture instantanée certifiée • Clé décodée</span></div></div><div className="flex flex-wrap items-center justify-between gap-2 pt-1"><div className="flex items-center gap-2"><button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-variant/30 hover:bg-surface-variant/40 text-inverse-on-surface font-label-md text-xs font-semibold transition-colors" id="btn-upload-qr" type="button"><span className="material-symbols-outlined text-sm text-secondary-fixed">upload_file</span><span>Importer une image de QR code</span></button><button className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-variant/30 hover:bg-surface-variant/40 text-inverse-on-surface font-label-md text-xs font-semibold transition-colors" id="btn-switch-camera" type="button"><span className="material-symbols-outlined text-sm">flip_camera_ios</span><span>Changer de caméra</span></button></div><button className="px-3 py-1.5 rounded-lg bg-secondary-fixed text-on-secondary-fixed-variant font-label-md text-xs font-extrabold flex items-center gap-1 shadow-[0_0_20px_rgba(112,251,196,0.35)] cursor-default" id="btn-simulate-scan" type="button"><span className="material-symbols-outlined text-sm font-bold">check_circle</span><span>✓ Détection confirmée (KOTIS-OBA-8824-X9)</span></button></div><div className="flex items-center gap-2 p-2.5 rounded-xl bg-primary-container text-on-primary-container text-xs font-medium border border-primary-fixed shadow-sm mt-1"><span className="material-symbols-outlined text-base text-secondary-fixed flex-shrink-0">gavel</span><span><strong>Code de Salon décrypté instantanément</strong> — Projet vérifié en direct par le greffe notarial et le protocole COBAC.</span></div></div></div>
{/* Carte 2 : Fiche Dynamique du Salon Détecté (Faux Séquestre Bancaire) */}
<div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md" id="salon-card"><div className="w-full flex items-center justify-between p-2.5 rounded-xl bg-secondary-container text-on-secondary-container border border-primary font-label-sm text-xs font-bold shadow-sm"><div className="flex items-center gap-2"><span className="material-symbols-outlined text-lg leading-none">qr_code_scanner</span><span>DÉVERROUILLÉ EN TEMPS RÉEL VIA SCAN QR</span></div><span className="px-2 py-0.5 rounded-full bg-primary text-on-primary text-[10px] font-extrabold uppercase tracking-wider animate-pulse">Accès Ouvert</span></div>
{/* En-tête du salon déverrouillé */}
<div className="flex flex-wrap items-start justify-between gap-space-sm">
<div className="flex items-start gap-space-md">
<div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-sm flex-shrink-0">
<span className="material-symbols-outlined text-2xl">agriculture</span>
</div>
<div className="flex flex-col">
<div className="flex items-center gap-space-xs flex-wrap">
<span className="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">Projet Terrain Agricole Obala</span>
<span className="px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">Séquestre Notarié</span>
</div>
<div className="flex items-center gap-2 text-on-surface-variant font-body-sm text-body-sm mt-0.5">
<span className="font-mono text-xs font-semibold">Ref: #TONT-CMR-8824</span>
<span>•</span>
<span>Créé le 12 Fév 2025</span>
</div>
</div>
</div>
{/* Taux de yield Kotis */}
<div className="px-space-sm py-1.5 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex flex-col items-end">
<span className="font-label-sm text-label-sm uppercase tracking-wider font-bold">Rendement Séquestre</span>
<span className="font-title-lg text-title-lg font-black leading-tight">+7.2% / an</span>
</div>
</div>
{/* Séparateur visuel subtil */}
<div className="h-px w-full bg-surface-container"></div>
{/* Parties prenantes & Mandats juridiques */}
<div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
{/* Administrateur */}
<div className="p-space-sm rounded-xl bg-surface-container-low flex items-center gap-space-sm">
<img alt="" className="w-10 h-10 rounded-full object-cover shadow-sm" data-alt="Portrait photograph of Laurent Nguema, a middle-aged professional Cameroonian entrepreneur wearing a tailored dark blazer, sharp corporate studio lighting, clean background, African fintech executive vibe" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAfGUkmeKH4RBvVaW5xxgaHwWqZmPa85AzZAFwwoGyXtsXVn9JFHO1wtiridLXA6dbn0fAL1pvML0aqGX-TrfAk5S9oJsqNrzBNiazIGt4v8nldi64ac0v4AqonB0XC578OXBq49LxB2UD5Xw91XClLE48pyk28Ec4-XEWhLQ12-vXmqNXNW9wMJz4ckEfU84_ovd6KBdseUHswl19m-6mmeXHsO9s-WdNHLac4_g"/>
<div className="flex flex-col min-w-0">
<span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Initiateur / Mandataire</span>
<span className="font-title-md text-title-md text-on-surface font-bold truncate">Laurent Nguema</span>
<span className="font-label-sm text-label-sm text-primary font-semibold flex items-center gap-1">
<span className="material-symbols-outlined text-xs leading-none">verified</span> Tier 2 Vérifié
                </span>
</div>
</div>
{/* Étude Notariale Mandatée */}
<div className="p-space-sm rounded-xl bg-surface-container-low flex items-center gap-space-sm">
<div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-primary-container">
<span className="material-symbols-outlined text-xl">gavel</span>
</div>
<div className="flex flex-col min-w-0">
<span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Officier Séquestre</span>
<span className="font-title-md text-title-md text-on-surface font-bold truncate">Étude Me Ebongue</span>
<span className="font-label-sm text-label-sm text-on-surface-variant truncate">Barreau de Yaoundé (CMR)</span>
</div>
</div>
</div>
{/* Tableau de Bord Financier de la Quote-Part */}
<div className="p-space-md rounded-xl bg-surface-container-high flex flex-col gap-space-sm">
<div className="flex flex-wrap items-center justify-between gap-space-xs">
<span className="font-label-md text-label-md text-on-surface font-bold uppercase tracking-wider">Modalités d&apos;intégration</span>
<span className="font-label-sm text-label-sm font-semibold px-2 py-0.5 rounded-full bg-surface-container-lowest text-on-surface">Reste 2 places sur 7</span>
</div>
<div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm text-left">
<div className="flex flex-col p-space-xs rounded-lg bg-surface-container-lowest">
<span className="font-label-sm text-label-sm text-on-surface-variant">Apport Requis</span>
<span className="font-currency-md text-currency-md font-extrabold text-primary">1 000 000 <span className="text-xs font-semibold">FCFA</span></span>
<span className="font-body-sm text-body-sm text-on-surface-variant">Versement unique</span>
</div>
<div className="flex flex-col p-space-xs rounded-lg bg-surface-container-lowest">
<span className="font-label-sm text-label-sm text-on-surface-variant">Quote-Part Accordée</span>
<span className="font-currency-md text-currency-md font-extrabold text-on-surface">14.28%</span>
<span className="font-body-sm text-body-sm text-on-surface-variant">1 part sur 7 co-indivis</span>
</div>
<div className="flex flex-col p-space-xs rounded-lg bg-surface-container-lowest">
<span className="font-label-sm text-label-sm text-on-surface-variant">Quorum Décisionnel</span>
<span className="font-currency-md text-currency-md font-extrabold text-on-surface">4 / 6 <span className="text-xs font-semibold">Voix</span></span>
<span className="font-body-sm text-body-sm text-on-surface-variant">Majorité qualifiée (66.7%)</span>
</div>
</div>
{/* Jauge de progression du capital global séquestré */}
<div className="flex flex-col gap-1 mt-1">
<div className="flex justify-between items-center text-xs font-medium text-on-surface">
<span>Capital réuni : <strong className="font-bold">5 000 000 FCFA</strong></span>
<span>Cible totale : <strong className="font-bold">7 000 000 FCFA</strong></span>
</div>
<div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
<div className="h-full bg-gradient-to-r from-primary to-secondary-container rounded-full" style={{ width: "71.4%" }}></div>
</div>
<p className="font-label-sm text-label-sm text-on-surface-variant flex items-center justify-between">
<span>5 membres déjà validés</span>
<span className="text-primary font-bold">71.4% complété</span>
</p>
</div>
</div>
{/* Règle de transparence & Alerte Sécurité */}
<div className="p-space-sm rounded-xl bg-surface-container-low flex items-start gap-space-sm">
<span className="material-symbols-outlined text-primary-container text-xl mt-0.5">policy</span>
<div className="flex flex-col text-on-surface">
<span className="font-label-md text-label-md font-bold">Protocole de Double Séquestre Numérique</span>
<p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                En intégrant ce salon, vos fonds sont cantonnés sous séquestre bancaire. Aucun transfert ni paiement au vendeur du terrain agricole ne pourra s&apos;effectuer sans le vote numérique conjoint d&apos;au moins 4 membres et la contre-signature de l&apos;Étude notariale.
              </p>
</div>
</div>
{/* Sélecteur de méthode de versement express */}
<div className="flex flex-col gap-space-xs">
<span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-bold">Sélectionnez le mode de paiement</span>
<div className="grid grid-cols-1 sm:grid-cols-3 gap-space-xs">
{/* MTN Mobile Money */}
<label className="flex items-center gap-space-xs p-space-sm rounded-xl bg-surface-container cursor-pointer hover:bg-surface-container-high transition-all">
<input checked={paymentMethod === "mtn"} onChange={() => setPaymentMethod("mtn")} className="text-primary focus:ring-primary w-4 h-4" name="payment_method" type="radio" value="mtn"/>
<div className="flex items-center gap-2">
<div className="w-7 h-7 rounded-lg bg-[#FFCC00]/20 flex items-center justify-center font-bold text-xs text-on-surface">
                    MTN
                  </div>
<span className="font-label-md text-label-md font-semibold text-on-surface">MoMo CMR</span>
</div>
</label>
{/* Orange Money */}
<label className="flex items-center gap-space-xs p-space-sm rounded-xl bg-surface-container cursor-pointer hover:bg-surface-container-high transition-all">
<input checked={paymentMethod === "orange"} onChange={() => setPaymentMethod("orange")} className="text-primary focus:ring-primary w-4 h-4" name="payment_method" type="radio" value="orange"/>
<div className="flex items-center gap-2">
<div className="w-7 h-7 rounded-lg bg-[#FF7900]/20 flex items-center justify-center font-bold text-xs text-on-surface">
                    OM
                  </div>
<span className="font-label-md text-label-md font-semibold text-on-surface">Orange Money</span>
</div>
</label>
{/* Virement Bancaire CEMAC */}
<label className="flex items-center gap-space-xs p-space-sm rounded-xl bg-surface-container cursor-pointer hover:bg-surface-container-high transition-all">
<input checked={paymentMethod === "bank"} onChange={() => setPaymentMethod("bank")} className="text-primary focus:ring-primary w-4 h-4" name="payment_method" type="radio" value="bank"/>
<div className="flex items-center gap-2">
<div className="w-7 h-7 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary">
<span className="material-symbols-outlined text-sm">account_balance</span>
</div>
<span className="font-label-md text-label-md font-semibold text-on-surface">Virement RIB</span>
</div>
</label>
</div>
</div>
{/* Bouton CTA Principal de souscription */}
<div className="pt-space-xs flex flex-col gap-space-xs">
<button className="w-full flex items-center justify-center gap-space-sm py-space-md px-space-lg bg-tertiary-fixed text-on-tertiary-fixed rounded-xl font-headline-sm text-headline-sm font-extrabold hover:bg-tertiary-fixed-dim transition-all shadow-md transform active:scale-[0.99] ring-2 ring-primary relative" id="btn-submit" type="button" onClick={handleSubmit}><span className="material-symbols-outlined text-2xl font-bold animate-pulse">verified</span><span>Confirmer &amp; Verser 1 000 000 FCFA</span><span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-[11px] font-bold ml-2"><span className="w-1.5 h-1.5 rounded-full bg-secondary-fixed animate-pulse"></span>Prêt pour validation USSD</span></button>
<p className="font-label-sm text-label-sm text-center text-on-surface-variant flex items-center justify-center gap-1">
<span className="material-symbols-outlined text-sm text-primary">lock</span>
              Transaction chiffrée SSL 256-bit • Révocation sous 24h sans pénalité
            </p>
</div>
</div>
</div>
{/* COLONNE DROITE (5 COLONNES) : Canal USSD Universel *848# & Simulateur Déconnecté */}
<div className="lg:col-span-5 flex flex-col gap-space-lg">
{/* Carte USSD Smartphone Interactif */}
<div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md relative">
<div className="flex items-center justify-between">
<div className="flex items-center gap-space-sm">
<div className="w-9 h-9 rounded-lg bg-secondary-container flex items-center justify-center text-on-secondary-container">
<span className="material-symbols-outlined text-xl">cell_tower</span>
</div>
<div className="flex flex-col">
<h2 className="font-title-lg text-title-lg text-on-surface font-bold">Canal Déconnecté &amp; Récépissé SMS</h2>
<span className="font-body-sm text-body-sm text-on-surface-variant">Accès direct universel sans Internet</span>
</div>
</div>
<span className="px-space-xs py-1 rounded-full bg-surface-container text-primary font-mono text-xs font-bold">
              *848#
            </span>
</div>
<p className="font-body-sm text-body-sm text-on-surface-variant">
            Idéal sur tout téléphone 2G/3G/4G (feature phones ou smartphones) en zone périurbaine ou rurale. Zéro frais de données mobiles.
          </p>
{/* Simulateur de Terminal Mobile avec Session USSD Class-0 */}
<div className="mx-auto w-full max-w-sm rounded-[2.5rem] bg-inverse-surface p-4 text-inverse-on-surface shadow-xl flex flex-col gap-3 relative">
{/* Haut-parleur & caméra frontale du téléphone */}
<div className="flex justify-center items-center gap-2 mb-1">
<div className="w-12 h-1 bg-surface-variant/30 rounded-full"></div>
<div className="w-2.5 h-2.5 rounded-full bg-surface-variant/30"></div>
</div>
{/* Barre de statut téléphone */}
<div className="flex justify-between items-center text-[10px] font-mono text-outline-variant px-1">
<span className="flex items-center gap-1">
<span className="material-symbols-outlined text-xs">signal_cellular_alt</span>
                Orange CM / MTN
              </span>
<span>15:42</span>
<span className="flex items-center gap-1">
                100%
                <span className="material-symbols-outlined text-xs">battery_full</span>
</span>
</div>
{/* Dialogue USSD Interactif Boîte de dialogue Pop-up */}
<div className="flex flex-col gap-2.5"><div className="bg-surface-container-lowest rounded-2xl p-2.5 shadow-lg border border-secondary-fixed/50 flex items-start gap-2 text-on-surface animate-pulse"><div className="w-7 h-7 rounded-lg bg-primary text-on-primary flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm"><span className="material-symbols-outlined text-base">sms</span></div><div className="flex flex-col flex-1 min-w-0"><div className="flex items-center justify-between"><span className="font-label-sm text-[11px] font-extrabold text-on-surface flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-primary"></span>KOTIS-SECURE</span><span className="font-mono text-[9px] text-on-surface-variant">À l&apos;instant</span></div><p className="font-body-sm text-[11px] text-on-surface-variant truncate font-medium">1 000 000 FCFA séquestrés avec succès (#TX-CMR-8824)</p></div></div><div className="bg-surface-container-lowest rounded-2xl p-3 shadow-lg flex flex-col gap-2.5 text-on-surface border border-outline-variant/30"><div className="flex items-center justify-between border-b pb-2"><div className="flex items-center gap-2"><div className="w-7 h-7 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold text-xs"><span className="material-symbols-outlined text-sm font-bold">mark_email_read</span></div><div className="flex flex-col"><div className="flex items-center gap-1"><span className="font-mono text-xs font-bold text-on-surface">KOTIS-SECURE</span><span className="material-symbols-outlined text-xs text-primary leading-none font-bold">verified</span></div><span className="font-label-sm text-[9px] text-on-surface-variant">Expéditeur Certifié CEMAC</span></div></div><div className="flex flex-col items-end"><span className="font-mono text-[9px] font-bold text-primary bg-primary-fixed px-1.5 py-0.5 rounded-full">SMS OFFICIEL</span><span className="font-mono text-[9px] text-on-surface-variant">15:44</span></div></div><div className="p-2.5 rounded-xl bg-surface-container-low border border-primary/20 flex flex-col gap-1.5"><div className="flex items-center justify-between border-b border-surface-container pb-1"><span className="font-label-sm text-[10px] uppercase tracking-wider font-extrabold text-primary flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-primary"></span>Kotis &amp; Orange Money</span><span className="font-mono text-[9px] text-on-surface-variant font-bold">#TX-CMR-8824</span></div><p className="font-mono text-[11px] text-on-surface leading-relaxed">Kotis Épargne &amp; Orange Money : Transaction <strong>#TX-CMR-8824</strong> réussie. <strong>1 000 000 FCFA</strong> débités vers <em>Séquestre CARPA Me Ebongue</em> pour le Projet &apos;Terrain Agricole Obala&apos; (Salon #TONT-CMR-8824). Quote-part <strong>14.28% (1/7)</strong> validée et scellée. Quorum atteint : <strong>6/6 voix</strong>. Frais : 0 FCFA. Solde restant : 3 245 000 FCFA.<br/><span className="text-primary font-semibold">Télécharger reçu : https://kotis.app/r/8824x9</span> ou composez *848*9#.</p><div className="flex items-center gap-1.5 pt-1 border-t border-surface-container text-[9px] text-on-surface-variant font-medium"><span className="material-symbols-outlined text-xs text-primary leading-none">shield</span><span>Fonds cantonnés et assurés FOGADAC. Réf: <strong>CEMAC-ESC-2025-9941</strong></span></div></div><div className="flex flex-col gap-1.5 pt-0.5"><button className="w-full py-1.5 px-2 rounded-xl bg-primary text-on-primary font-label-md text-xs font-bold shadow-sm hover:bg-primary-container transition-all flex items-center justify-center gap-1.5" type="button"><span className="material-symbols-outlined text-sm leading-none">open_in_new</span><span>Ouvrir mon Salon Kotis</span></button><div className="grid grid-cols-2 gap-1.5"><button className="py-1.5 px-2 rounded-lg bg-surface-container text-on-surface font-label-sm text-[11px] font-semibold hover:bg-surface-container-high transition-colors flex items-center justify-center gap-1" type="button"><span className="material-symbols-outlined text-xs leading-none text-primary">picture_as_pdf</span><span>Voir reçu PDF</span></button><button className="py-1.5 px-2 rounded-lg bg-surface-container text-on-surface font-label-sm text-[11px] font-semibold hover:bg-surface-container-high transition-colors flex items-center justify-center gap-1" type="button"><span className="material-symbols-outlined text-xs leading-none text-primary">share</span><span>Partager</span></button></div></div></div></div>
{/* Clavier de navigation virtuel */}
<div className="flex justify-center items-center py-1">
<div className="w-24 h-1 bg-surface-variant/40 rounded-full"></div>
</div>
</div>
{/* Guide pas à pas USSD */}
<div className="flex flex-col gap-space-xs pt-space-xs">
<span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-bold">Marche à suivre sur votre clavier d&apos;appel</span>
<div className="flex flex-col gap-2">
<div className="flex items-start gap-space-sm p-space-xs rounded-lg bg-surface-container-low">
<div className="w-6 h-6 rounded-full bg-primary-fixed text-primary font-bold text-xs flex items-center justify-center flex-shrink-0">
                  1
                </div>
<p className="font-body-sm text-body-sm text-on-surface">
                  Composez <strong className="text-primary font-mono">*848#</strong> puis tapez <strong className="font-mono">4</strong> pour <em>&quot;Rejoindre un Salon&quot;</em>.
                </p>
</div>
<div className="flex items-start gap-space-sm p-space-xs rounded-lg bg-surface-container-low">
<div className="w-6 h-6 rounded-full bg-primary-fixed text-primary font-bold text-xs flex items-center justify-center flex-shrink-0">
                  2
                </div>
<p className="font-body-sm text-body-sm text-on-surface">
                  Entrez votre code salon unique <strong className="font-mono text-xs">8824</strong> (chiffres du salon).
                </p>
</div>
<div className="flex items-start gap-space-sm p-space-xs rounded-lg bg-surface-container-low"><div className="w-6 h-6 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-bold text-xs flex items-center justify-center flex-shrink-0"><span className="material-symbols-outlined text-xs font-bold">check</span></div><p className="font-body-sm text-body-sm text-on-surface">Confirmé avec succès via le <strong className="text-primary font-semibold">Code Secret Mobile Money</strong> (Orange Money CMR).</p></div>
</div>
</div>
{/* Bandeau assistance téléphonique dédiée */}
<div className="p-space-sm rounded-xl bg-surface-container flex items-center justify-between">
<div className="flex items-center gap-space-xs">
<span className="material-symbols-outlined text-primary text-xl">support_agent</span>
<div className="flex flex-col">
<span className="font-label-md text-label-md font-bold text-on-surface">Besoin d&apos;aide vocale ?</span>
<span className="font-body-sm text-body-sm text-on-surface-variant">Ligne verte gratuite 24/7</span>
</div>
</div>
<a className="px-space-sm py-1 rounded-lg bg-primary-container text-on-primary font-mono text-sm font-bold hover:bg-primary transition-colors" href="tel:8484">
              Appelez le 8484
            </a>
</div>
</div>
{/* Mini-fiche d'illustration terrain agricole Obala */}
<div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-xs overflow-hidden">
<div className="relative w-full h-36 rounded-lg overflow-hidden bg-surface-container">
<img alt="" className="w-full h-full object-cover" data-alt="A lush green aerial photograph of fertile agricultural farmland in Obala Cameroon, rich red volcanic soil, rows of sustainable plantain and cassava crops, golden late afternoon African sunlight, high clarity editorial photography" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCLnbFcqr667O3P3ieD10XDvyoOPv01UeWuv3y_WUffqUD8I_SOaC8linqPMmPTOP8vlo1zrhEsJXJenkOMrMikOcyoPjQftF1cFSqAZKyrctwpS5v3zXIJxAs1iuRpIOE0QGHeQt-YQH6xEM0pfMeUCcpsC3SQarChHCQsry5AdBZZFBOCiHUQrl-aAiFr1hFLCWXmbEt5i9CcqhHazilMDEpcEVqsnXfF7aVPlw"/>
<div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-inverse-surface/80 backdrop-blur-sm text-inverse-on-surface font-label-sm text-label-sm font-semibold">
              Obala, Région du Centre (CMR)
            </div>
<div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-bold flex items-center gap-1">
<span className="material-symbols-outlined text-xs">verified</span> Titre Foncier N° 4412/L
            </div>
</div>
<div className="flex items-center justify-between text-xs text-on-surface-variant pt-1">
<span>Surface : <strong>5,5 Hectares sécurisés</strong></span>
<span>Usage : <strong>Agropastoral &amp; Maraîcher</strong></span>
</div>
</div>
</div>
</div>
{/* Section Inférieure : FAQ, Garanties Juridiques & Rassurance Institutionnelle */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-space-md pt-space-xs">
{/* Carte 1 : Séquestre bancaire */}
<div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-xs">
<div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary mb-1">
<span className="material-symbols-outlined text-2xl">account_balance</span>
</div>
<h3 className="font-title-md text-title-md text-on-surface font-bold">Séquestre Bancaire Garanti</h3>
<p className="font-body-sm text-body-sm text-on-surface-variant">
          Vos fonds sont cantonnés sur un compte fiduciaire séquestré auprès d&apos;une banque partenaire agréée COBAC. Aucun intermédiaire ne peut détourner l&apos;épargne.
        </p>
</div>
{/* Carte 2 : Quorum démocratique */}
<div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-xs">
<div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary mb-1">
<span className="material-symbols-outlined text-2xl">how_to_vote</span>
</div>
<h3 className="font-title-md text-title-md text-on-surface font-bold">Gouvernance Démocratique</h3>
<p className="font-body-sm text-body-sm text-on-surface-variant">
          Chaque membre dispose d&apos;une clé de vote électronique certifiée SHA-256. Chaque dépense nécessite un quorum qualifié validé par l&apos;ensemble des souscripteurs.
        </p>
</div>
{/* Carte 3 : Médiation & Arbitrage notarial */}
<div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-xs">
<div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary mb-1">
<span className="material-symbols-outlined text-2xl">balance</span>
</div>
<h3 className="font-title-md text-title-md text-on-surface font-bold">Arbitrage &amp; Rétractation</h3>
<p className="font-body-sm text-body-sm text-on-surface-variant">
          Délai de rétractation légale de 24 heures après adhésion avec remboursement intégral sans frais via le compte d&apos;origine Orange ou MTN MoMo.
        </p>
</div>
</div>

</div>

          </div>
        </motion.div>

        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              className="fixed bottom-6 right-6 z-50 bg-inverse-surface text-inverse-on-surface px-space-md py-space-sm rounded-xl shadow-2xl flex items-center gap-space-sm"
              id="toast-notification"
            >
              <span className="material-symbols-outlined text-secondary-fixed text-2xl">check_circle</span>
              <div className="flex flex-col">
                <span className="font-title-md text-title-md font-bold leading-tight">{toast.title}</span>
                <span className="font-body-sm text-body-sm text-inverse-on-surface/80">{toast.desc}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
