"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  },
};

function formatFCFA(val: number): string {
  return new Intl.NumberFormat("fr-FR").format(Math.round(val));
}

export default function HomePage() {
  const [montant, setMontant] = useState<number>(100000);
  const [duree, setDuree] = useState<number>(12);
  const [formule, setFormule] = useState<"bloque" | "flexible">("bloque");
  const [hideBalance, setHideBalance] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [activeGuideStep, setActiveGuideStep] = useState<number>(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeNav, setActiveNav] = useState<string>("piliers");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const simulatorRef = useRef<HTMLElement | null>(null);

  const tauxAnnuel = formule === "bloque" ? 0.072 : 0.035;
  const tauxLabel = formule === "bloque" ? "+7.2%" : "+3.5%";

  const apportCumule = montant * duree;
  const rMois = tauxAnnuel / 12;
  const totalEpargne = montant * ((Math.pow(1 + rMois, duree) - 1) / rMois);
  const interets = Math.max(0, totalEpargne - apportCumule);

  const ansNum = duree / 12;
  const ansStr = ansNum.toFixed(duree % 12 === 0 ? 0 : 1);
  const dureeLabel = `${duree} Mois (${ansStr} An${ansNum > 1 ? "s" : ""})`;

  const handleCopyCode = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText("KOTIS-OBA-8824-X9").catch(() => {});
    }
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="min-h-screen bg-surface font-body-md text-body-md text-on-surface antialiased">
      {/* Rare Floating Island Navbar */}
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-3 sm:top-4 left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-6xl z-50"
      >
        <div className="relative rounded-2xl bg-[#061e28]/92 backdrop-blur-xl border border-white/12 shadow-[0_20px_50px_rgba(6,30,40,0.32)] px-3.5 sm:px-5 h-16 flex items-center justify-between gap-3">
          {/* Subtle top emerald rim glow */}
          <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#70fbc4]/60 to-transparent" />

          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <motion.div
              whileHover={{ scale: 1.03 }}
              className="bg-white/95 px-2.5 py-1 rounded-xl shadow-sm flex items-center"
            >
              <img
                src="/image/logo.png"
                alt="Kotis"
                className="h-7 w-auto object-contain"
              />
            </motion.div>
            <span className="hidden xl:inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#94f6ca] tracking-wide">
              <motion.span
                animate={{ scale: [1, 1.4, 1], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-1.5 h-1.5 rounded-full bg-[#c3f53c]"
              />
              Coffre *848#
            </span>
          </Link>

          {/* Segmented Center Pill Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
            {[
              { id: "piliers", label: "Coffres" },
              { id: "sequestre", label: "Tontine & QR" },
              { id: "simulateur", label: "Simulateur" },
              { id: "securite", label: "Sécurité" },
            ].map((item) => {
              const isActive = activeNav === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setActiveNav(item.id)}
                  className={`relative px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive ? "text-[#061e28]" : "text-white/80 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="kotis-floating-nav-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-[#c3f53c] shadow-sm -z-10"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 rounded-xl text-xs font-semibold text-white/90 hover:text-white hover:bg-white/10 transition-colors"
              href="/connexion"
            >
              Connexion
            </Link>
            <Link
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#c3f53c] text-[#061e28] hover:brightness-105 transition-all shadow-md"
              href="/inscription"
            >
              <span>Ouvrir un compte</span>
              <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu"
              className="lg:hidden w-9 h-9 rounded-xl bg-white/10 text-white flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                {mobileMenuOpen ? "close" : "menu"}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Floating Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              className="mt-2 rounded-2xl bg-[#061e28]/95 backdrop-blur-xl border border-white/15 p-4 flex flex-col gap-2 shadow-2xl lg:hidden"
            >
              {[
                { id: "piliers", label: "Coffres d'épargne" },
                { id: "sequestre", label: "Tontine & QR Code" },
                { id: "simulateur", label: "Simulateur de rendement" },
                { id: "securite", label: "Sécurité COBAC" },
              ].map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => {
                    setActiveNav(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-2.5 rounded-xl text-sm font-semibold text-white/90 hover:bg-white/10 transition"
                >
                  {item.label}
                </a>
              ))}
              <Link
                href="/connexion"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 px-3 py-2.5 rounded-xl text-sm font-semibold text-center bg-white/10 text-white"
              >
                Se connecter
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <main className="w-full pt-20 bg-white">
        <div className="flex flex-col w-full">

          {/* 1. Hero Section Architecturale avec Animations Infinies & Coffre Mobile */}
          <section className="relative w-full pt-12 pb-16 lg:pt-20 lg:pb-24 overflow-hidden bg-gradient-to-b from-[#061e28] via-[#072a36] to-[#005139] text-white">
            {/* Infinite Ambient Vault Glows */}
            <motion.div
              animate={{ scale: [1, 1.15, 1], opacity: [0.22, 0.42, 0.22] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-24 left-1/4 w-[540px] h-[540px] bg-[#70fbc4]/20 blur-[110px] pointer-events-none rounded-full"
            />
            <motion.div
              animate={{ y: [0, -24, 0], opacity: [0.16, 0.34, 0.16] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-0 right-1/4 w-[420px] h-[420px] bg-[#c3f53c]/15 blur-[100px] pointer-events-none rounded-full"
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
              <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
                {/* Left Column: Crisp Value Proposition */}
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={staggerContainer}
                  className="lg:col-span-6 text-center lg:text-left flex flex-col items-center lg:items-start"
                >
                  <motion.div
                    variants={fadeUp}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#94f6ca] text-xs font-semibold tracking-wide mb-6 backdrop-blur-md"
                  >
                    <motion.span
                      animate={{ scale: [1, 1.45, 1], opacity: [0.7, 1, 0.7] }}
                      transition={{ duration: 2.2, repeat: Infinity }}
                      className="w-2 h-2 rounded-full bg-[#c3f53c]"
                    />
                    <span>Coffre-fort CEMAC · Dépôts *848# sans internet</span>
                  </motion.div>

                  <motion.h1
                    variants={fadeUp}
                    className="text-3xl sm:text-5xl lg:text-[54px] font-bold text-white tracking-tight leading-[1.1] mb-5"
                  >
                    Votre argent protégé,{" "}
                    <span className="text-[#c3f53c]">vos projets réalisés.</span>
                  </motion.h1>

                  <motion.p
                    variants={fadeUp}
                    className="text-base sm:text-lg text-white/80 max-w-xl mb-8 leading-relaxed font-normal"
                  >
                    Ouvrez des tirelires libres ou bloquées jusqu&apos;à la date de votre choix, alimentez-les en 5 secondes par MTN MoMo ou Orange Money, et gérez vos tontines de groupe par QR Code.
                  </motion.p>

                  <motion.div
                    variants={fadeUp}
                    className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto mb-10"
                  >
                    <Link
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-[#c3f53c] text-[#061e28] text-sm font-bold hover:brightness-105 transition-all shadow-[0_12px_30px_rgba(195,245,60,0.28)] group"
                      href="/inscription"
                    >
                      <span>Créer mon coffre gratuit</span>
                      <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
                        arrow_forward
                      </span>
                    </Link>
                    <a
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-white/10 border border-white/15 text-white text-sm font-semibold hover:bg-white/15 transition-all backdrop-blur-md"
                      href="#simulateur"
                    >
                      <span className="material-symbols-outlined text-[#c3f53c] text-[19px]">
                        calculate
                      </span>
                      <span>Calculer mon gain</span>
                    </a>
                  </motion.div>

                  {/* Trust Metrics Row */}
                  <motion.div
                    variants={fadeUp}
                    className="grid grid-cols-3 gap-4 sm:gap-8 pt-6 border-t border-white/10 w-full max-w-lg"
                  >
                    <div>
                      <p className="text-xl sm:text-2xl font-bold text-white">+7.2%</p>
                      <p className="text-[11px] text-white/65">Rendement bloqué / an</p>
                    </div>
                    <div>
                      <p className="text-xl sm:text-2xl font-bold text-[#c3f53c]">0 FCFA</p>
                      <p className="text-[11px] text-white/65">Frais de tenue de compte</p>
                    </div>
                    <div>
                      <p className="text-xl sm:text-2xl font-bold text-white">*848#</p>
                      <p className="text-[11px] text-white/65">MTN &amp; Orange Money</p>
                    </div>
                  </motion.div>
                </motion.div>

                {/* Right Column: Orbiting Vault Rings + Live Mobile Dashboard Mockup */}
                <div className="lg:col-span-6 relative flex items-center justify-center py-4">
                  {/* Infinite Rotating Vault Rings */}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                    className="absolute w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] rounded-full border border-dashed border-[#70fbc4]/25 pointer-events-none"
                  />
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
                    className="absolute w-[280px] h-[280px] sm:w-[370px] sm:h-[370px] rounded-full border border-[#c3f53c]/20 pointer-events-none"
                  />

                  {/* Floating Left Card */}
                  <motion.div
                    animate={{ y: [0, -12, 0] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                    className="hidden sm:flex absolute left-0 xl:-left-4 top-16 z-20 items-center gap-3 bg-white/95 backdrop-blur-md px-4 py-3 rounded-2xl shadow-2xl border border-white/40"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#006446] text-[#c3f53c] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px]">lock</span>
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-[#061e28]">Coffre Projet Maison</p>
                      <p className="text-[11px] text-[#006446] font-semibold">Bloqué · +15 000 F</p>
                    </div>
                  </motion.div>

                  {/* Floating Right Card */}
                  <motion.div
                    animate={{ y: [0, 12, 0] }}
                    transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.7 }}
                    className="hidden sm:flex absolute right-0 xl:-right-4 bottom-16 z-20 items-center gap-3 bg-[#061e28]/95 backdrop-blur-md text-white px-4 py-3 rounded-2xl shadow-2xl border border-[#70fbc4]/30"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#c3f53c] text-[#061e28] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px]">qr_code_2</span>
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold">Tontine Groupe</p>
                      <p className="text-[11px] text-[#70fbc4]">Quorum 75% scellé</p>
                    </div>
                  </motion.div>

                  {/* Phone Mockup */}
                  <motion.div
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: [0, -8, 0] }}
                    transition={{
                      opacity: { duration: 0.6 },
                      y: { duration: 5.5, repeat: Infinity, ease: "easeInOut" },
                    }}
                    className="relative w-full max-w-[320px] sm:max-w-[340px] rounded-[40px] bg-[#0d1f28] p-3 shadow-[0_30px_80px_rgba(0,0,0,0.45)] border border-white/20 z-10"
                  >
                    <div className="w-24 h-5 bg-[#0d1f28] rounded-full mx-auto mb-1.5 relative z-20 flex items-center justify-end px-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400/70" />
                    </div>

                    <div className="rounded-[30px] bg-surface overflow-hidden text-left border border-white/10">
                      <div className="bg-white px-4 py-3 flex items-center justify-between border-b border-outline-variant/30">
                        <img src="/image/logo.png" alt="Kotis" className="h-5 w-auto object-contain" />
                        <div className="flex items-center gap-2">
                          <span className="relative inline-flex">
                            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">notifications</span>
                            <motion.span
                              animate={{ scale: [1, 1.35, 1] }}
                              transition={{ duration: 1.8, repeat: Infinity }}
                              className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-error"
                            />
                          </span>
                          <div className="w-6 h-6 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">
                            TC
                          </div>
                        </div>
                      </div>

                      <div className="p-4 space-y-3.5">
                        <div>
                          <p className="text-[11px] text-on-surface-variant">Bonjour, Talla Christian</p>
                          <p className="text-xs font-semibold text-on-surface">Votre coffre personnel</p>
                        </div>

                        <div className="rounded-2xl bg-gradient-to-br from-[#06543b] to-[#087f5b] text-white p-4 space-y-2.5 shadow-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase tracking-wider text-secondary-fixed font-semibold">
                              Épargne Totale
                            </span>
                            <button
                              type="button"
                              onClick={() => setHideBalance((prev) => !prev)}
                              aria-label="Afficher ou masquer le solde"
                              className="text-white/80 hover:text-white cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[16px]">
                                {hideBalance ? "visibility_off" : "visibility"}
                              </span>
                            </button>
                          </div>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-2xl font-bold tracking-tight">
                              {hideBalance ? "••• •••" : "245 000"}
                            </span>
                            <span className="text-xs font-semibold text-secondary-fixed">FCFA</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] text-secondary-fixed">
                            <span className="material-symbols-outlined text-[13px]">trending_up</span>
                            <span>+25 000 FCFA ce mois (+11.4%)</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <Link
                            href="/depots-retraits"
                            className="p-2.5 rounded-xl bg-white border border-outline-variant/40 flex items-center gap-2 hover:border-primary/40 transition"
                          >
                            <span className="material-symbols-outlined text-[16px] text-primary">add_card</span>
                            <span className="text-[11px] font-semibold text-on-surface">Déposer</span>
                          </Link>
                          <Link
                            href="/dossiers/nouveau"
                            className="p-2.5 rounded-xl bg-white border border-outline-variant/40 flex items-center gap-2 hover:border-primary/40 transition"
                          >
                            <span className="material-symbols-outlined text-[16px] text-primary">create_new_folder</span>
                            <span className="text-[11px] font-semibold text-on-surface">Nouveau</span>
                          </Link>
                        </div>

                        <div className="rounded-xl bg-white p-3 border border-outline-variant/40 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="material-symbols-outlined text-[16px] text-primary">home_work</span>
                              <span className="text-xs font-bold text-on-surface">Projet Maison</span>
                            </div>
                            <span className="text-[10px] font-bold text-primary bg-primary-fixed/50 px-2 py-0.5 rounded-full">
                              Bloqué · 72%
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
                            <motion.div
                              animate={{ width: ["62%", "72%", "68%", "72%"] }}
                              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                              className="h-full rounded-full bg-primary"
                            />
                          </div>
                          <div className="flex justify-between text-[10px] text-on-surface-variant">
                            <span>145 000 FCFA</span>
                            <span>Échéance : Juin 2027</span>
                          </div>
                        </div>

                        <div className="rounded-xl bg-white p-2.5 border border-outline-variant/40 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                              <span className="material-symbols-outlined text-[14px]">arrow_downward</span>
                            </span>
                            <div>
                              <p className="text-[11px] font-semibold text-on-surface">MTN MoMo *848#</p>
                              <p className="text-[10px] text-on-surface-variant">Aujourd&apos;hui</p>
                            </div>
                          </div>
                          <span className="text-[11px] font-bold text-primary">+15 000 F</span>
                        </div>
                      </div>

                      <div className="bg-white border-t border-outline-variant/30 px-4 py-2 flex items-center justify-between text-on-surface-variant">
                        <span className="material-symbols-outlined text-[18px] text-primary">dashboard</span>
                        <span className="material-symbols-outlined text-[18px]">folder_open</span>
                        <span className="material-symbols-outlined text-[18px]">swap_horiz</span>
                        <span className="material-symbols-outlined text-[18px]">diversity_3</span>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Infinite Horizontal Marquee Strip */}
            <div className="mt-14 border-y border-white/10 bg-white/5 backdrop-blur-sm py-3 overflow-hidden">
              <motion.div
                animate={{ x: ["0%", "-50%"] }}
                transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
                className="flex items-center gap-10 whitespace-nowrap w-max text-xs font-semibold text-[#94f6ca]"
              >
                {[
                  "🔒 Coffre Bloqué jusqu'à +7.2%/an",
                  "⚡ Dépôt Mobile Money *848# sans connexion",
                  "📲 Adhésion Tontine par QR Code",
                  "🏦 Fonds sécurisés — Garantie COBAC / CEMAC",
                  "💸 Retrait gratuit 24h/24 en mode Libre",
                  "🛡️ Vote collégial 75% avant déblocage",
                  "🔒 Coffre Bloqué jusqu'à +7.2%/an",
                  "⚡ Dépôt Mobile Money *848# sans connexion",
                  "📲 Adhésion Tontine par QR Code",
                  "🏦 Fonds sécurisés — Garantie COBAC / CEMAC",
                  "💸 Retrait gratuit 24h/24 en mode Libre",
                  "🛡️ Vote collégial 75% avant déblocage",
                ].map((label, idx) => (
                  <span key={idx} className="inline-flex items-center gap-2">
                    {label}
                  </span>
                ))}
              </motion.div>
            </div>
          </section>
          {/* 2. Comment ça fonctionne : Les 3 Piliers d'Épargne Kotis */}
          <section
            id="piliers"
            className="w-full py-space-2xl bg-surface-container-low/60"
          >
            <div className="max-w-7xl mx-auto px-margin">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
                variants={fadeUp}
                className="flex flex-col items-center text-center max-w-3xl mx-auto mb-space-2xl"
              >
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-extrabold bg-primary-fixed/40 px-3 py-1 rounded-full mb-space-xs">
                  Mécanisme Transparent
                </span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                  Trois architectures d&apos;épargne conçues pour votre réalité
                  financière
                </h2>
                <p className="font-body-lg text-body-lg text-on-surface-variant mt-space-xs">
                  Que vous constituiez une réserve d&apos;urgence sans friction,
                  prépariez une acquisition immobilière ou gériez des fonds
                  collégiaux, chaque Franc CFA est compartimenté et protégé.
                </p>
              </motion.div>

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
                variants={staggerContainer}
                className="grid grid-cols-1 md:grid-cols-3 gap-space-lg"
              >
                {/* Pilier 1: Épargne Flexible */}
                <motion.div
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary-container mb-space-md">
                      <span className="material-symbols-outlined text-[28px]">
                        account_balance
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-secondary-container/40 text-on-secondary-container font-label-sm text-label-sm font-bold mb-space-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-container" />
                      Liquidité Immédiate
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">
                      1. Épargne Flexible
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant mb-space-md">
                      Votre coussin de sécurité disponible à tout instant. Dépôt
                      et retrait 24h/24 via MTN MoMo et Orange Money sans aucune
                      pénalité de sortie.
                    </p>
                    <ul className="space-y-2.5 font-body-sm text-body-sm text-on-surface mb-space-md">
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[18px]">
                          check_circle
                        </span>
                        <span>
                          <strong>0 FCFA</strong> de frais de tenue de compte
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[18px]">
                          check_circle
                        </span>
                        <span>Retraits instantanés illimités</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[18px]">
                          check_circle
                        </span>
                        <span>Alimentation par USSD *848#</span>
                      </li>
                    </ul>
                  </div>
                  <div className="pt-space-md border-t border-surface-container">
                    <span className="font-label-sm text-[11px] text-on-surface-variant uppercase font-semibold">
                      Taux Annuel Brut
                    </span>
                    <div className="font-currency-md text-currency-md text-primary font-bold">
                      3.5% / an
                    </div>
                  </div>
                </motion.div>

                {/* Pilier 2: Épargne Objectif & Projets */}
                <motion.div
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative"
                >
                  <div className="absolute -top-3 right-6 bg-primary-container text-on-primary px-3 py-0.5 rounded-full font-label-sm text-[11px] font-bold uppercase tracking-wider">
                    Le Plus Populaire
                  </div>
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-primary-container flex items-center justify-center text-on-primary mb-space-md">
                      <span className="material-symbols-outlined text-[28px]">
                        flag
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-fixed/40 text-primary font-label-sm text-label-sm font-bold mb-space-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                      Discipline Automatisée
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">
                      2. Épargne Objectif &amp; Projets
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant mb-space-md">
                      Créez des sous-tirelires dédiées avec versement
                      automatique programmé pour vos études, investissements
                      agricoles, dot ou matériel professionnel.
                    </p>
                    <ul className="space-y-2.5 font-body-sm text-body-sm text-on-surface mb-space-md">
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[18px]">
                          check_circle
                        </span>
                        <span>Sous-tirelires illimitées (Projet A, B, C)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[18px]">
                          check_circle
                        </span>
                        <span>Prélèvement MoMo automatique sans frais</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[18px]">
                          check_circle
                        </span>
                        <span>Barre de progression et alertes SMS</span>
                      </li>
                    </ul>
                  </div>
                  <div className="pt-space-md border-t border-surface-container">
                    <span className="font-label-sm text-[11px] text-on-surface-variant uppercase font-semibold">
                      Taux Annuel Capitalisé
                    </span>
                    <div className="font-currency-md text-currency-md text-primary font-bold">
                      5.0% / an
                    </div>
                  </div>
                </motion.div>

                {/* Pilier 3: Épargne Bloquée & Séquestre Notarié */}
                <motion.div
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center mb-space-md">
                      <span className="material-symbols-outlined text-[28px]">
                        lock
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm font-bold mb-space-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                      Rendement Maximisé &amp; Sécurité Juridique
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface mb-space-xs">
                      3. Séquestre &amp; Dépôt Terme
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant mb-space-md">
                      Fonds verrouillés pour une durée convenue ou sous condition
                      notariée. Déblocage conditionné au quorum collégial ou à
                      la signature d&apos;acte foncier.
                    </p>
                    <ul className="space-y-2.5 font-body-sm text-body-sm text-on-surface mb-space-md">
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[18px]">
                          check_circle
                        </span>
                        <span>Séquestre certifié sous protocole CARPA</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[18px]">
                          check_circle
                        </span>
                        <span>Vote collégial par clé privée ou SMS</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[18px]">
                          check_circle
                        </span>
                        <span>Intérêts versés au déblocage complet</span>
                      </li>
                    </ul>
                  </div>
                  <div className="pt-space-md border-t border-surface-container">
                    <span className="font-label-sm text-[11px] text-on-surface-variant uppercase font-semibold">
                      Rendement Exceptionnel CEMAC
                    </span>
                    <div className="font-currency-md text-currency-md text-tertiary font-bold">
                      Jusqu&apos;à +7.2% / an
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </section>

          {/* 3. Simulateur d'Épargne Interactif */}
          <section
            ref={simulatorRef}
            className="w-full py-space-2xl bg-surface"
            id="simulateur"
          >
            <div className="max-w-7xl mx-auto px-margin">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
                variants={scaleIn}
                className="bg-surface-container-lowest rounded-3xl p-space-lg md:p-space-2xl shadow-xl"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-2xl items-center">
                  {/* Left: Controls */}
                  <div className="lg:col-span-7 flex flex-col gap-space-lg">
                    <div>
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold bg-primary-fixed/40 px-3 py-1 rounded-full">
                        Calculateur Certifié
                      </span>
                      <h2 className="font-headline-lg text-headline-lg text-on-surface mt-space-xs">
                        Simulez la croissance réelle de votre patrimoine
                      </h2>
                      <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                        Ajustez votre épargne mensuelle et votre horizon de
                        blocage pour observer les intérêts générés garantis par
                        la convention bancaire CEMAC.
                      </p>
                    </div>

                    {/* Slider 1: Montant Mensuel */}
                    <div className="flex flex-col gap-2 bg-surface-container-low/50 p-space-md rounded-2xl">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="inputMontant"
                          className="font-title-md text-title-md font-semibold text-on-surface"
                        >
                          Épargne Mensuelle Prévue
                        </label>
                        <span
                          className="font-currency-md text-currency-md font-extrabold text-primary-container"
                          id="labelMontant"
                        >
                          {formatFCFA(montant)} FCFA
                        </span>
                      </div>
                      <input
                        className="w-full h-2.5 bg-surface-container rounded-lg appearance-none cursor-pointer accent-primary-container"
                        id="inputMontant"
                        max={1000000}
                        min={10000}
                        step={10000}
                        type="range"
                        value={montant}
                        onChange={(e) => setMontant(Number(e.target.value))}
                      />
                      <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant">
                        <span>10 000 FCFA</span>
                        <span>500 000 FCFA</span>
                        <span>1 000 000 FCFA</span>
                      </div>
                    </div>

                    {/* Slider 2: Durée */}
                    <div className="flex flex-col gap-2 bg-surface-container-low/50 p-space-md rounded-2xl">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="inputDuree"
                          className="font-title-md text-title-md font-semibold text-on-surface"
                        >
                          Durée du Placement
                        </label>
                        <span
                          className="font-currency-md text-currency-md font-extrabold text-primary-container"
                          id="labelDuree"
                        >
                          {dureeLabel}
                        </span>
                      </div>
                      <input
                        className="w-full h-2.5 bg-surface-container rounded-lg appearance-none cursor-pointer accent-primary-container"
                        id="inputDuree"
                        max={36}
                        min={3}
                        step={3}
                        type="range"
                        value={duree}
                        onChange={(e) => setDuree(Number(e.target.value))}
                      />
                      <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant">
                        <span>3 Mois</span>
                        <span>12 Mois</span>
                        <span>24 Mois</span>
                        <span>36 Mois</span>
                      </div>
                    </div>

                    {/* Mode Selector */}
                    <div className="flex flex-wrap items-center gap-space-sm pt-space-xs">
                      <span className="font-label-md text-label-md text-on-surface-variant">
                        Formule appliquée :
                      </span>
                      <button
                        type="button"
                        onClick={() => setFormule("bloque")}
                        className={`px-3 py-1.5 rounded-full font-label-sm text-label-sm transition-colors cursor-pointer ${
                          formule === "bloque"
                            ? "bg-primary-container text-on-primary font-semibold"
                            : "bg-surface-container text-on-surface hover:bg-surface-container-high"
                        }`}
                      >
                        Tirelire Projet / Bloqué (7.2%)
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormule("flexible")}
                        className={`px-3 py-1.5 rounded-full font-label-sm text-label-sm transition-colors cursor-pointer ${
                          formule === "flexible"
                            ? "bg-primary-container text-on-primary font-semibold"
                            : "bg-surface-container text-on-surface hover:bg-surface-container-high"
                        }`}
                      >
                        Flexible Coussin (3.5%)
                      </button>
                    </div>
                  </div>

                  {/* Right: Real-time Projection Card */}
                  <div className="lg:col-span-5 bg-inverse-surface rounded-2xl p-space-xl text-on-primary shadow-xl flex flex-col justify-between">
                    <div className="flex items-center justify-between pb-space-md border-b border-white/10">
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary-fixed font-bold">
                        Projection Échéance Nette
                      </span>
                      <span className="material-symbols-outlined text-secondary-fixed text-[20px]">
                        finance_chip
                      </span>
                    </div>

                    <div className="py-space-lg flex flex-col gap-space-md">
                      <div>
                        <span className="font-label-sm text-[11px] text-surface-dim uppercase">
                          Total Capital Récolté Estimé
                        </span>
                        <div className="flex items-baseline gap-2 mt-1">
                          <motion.span
                            key={Math.round(totalEpargne)}
                            initial={{ opacity: 0.7, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                            className="font-currency-display text-currency-display text-on-primary font-extrabold tracking-tight"
                            id="resultTotal"
                          >
                            {formatFCFA(totalEpargne)}
                          </motion.span>
                          <span className="font-headline-sm text-headline-sm text-secondary-fixed">
                            FCFA
                          </span>
                        </div>
                      </div>

                      {/* Breakdown list */}
                      <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between text-body-md font-body-md pb-2 border-b border-white/5">
                          <span className="text-surface-dim">
                            Votre apport personnel cumulé
                          </span>
                          <span
                            className="font-bold text-on-primary"
                            id="resultApport"
                          >
                            {formatFCFA(apportCumule)} FCFA
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-body-md font-body-md pb-2 border-b border-white/5">
                          <span className="text-secondary-fixed flex items-center gap-1 font-semibold">
                            <span className="material-symbols-outlined text-[16px]">
                              add_circle
                            </span>
                            Intérêts nets gagnés ({tauxLabel})
                          </span>
                          <span
                            className="font-bold text-secondary-fixed"
                            id="resultInteret"
                          >
                            +{formatFCFA(interets)} FCFA
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-body-sm font-body-sm text-surface-dim">
                          <span>Prélèvement fiscal CEMAC (IRVM)</span>
                          <span className="font-mono">Inclus / Exonéré PME</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-space-md border-t border-white/10 flex flex-col gap-space-sm">
                      <Link
                        className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed font-title-md text-title-md font-bold hover:bg-tertiary-fixed-dim transition-colors shadow-md"
                        data-path="inscription"
                        href="/inscription"
                      >
                        <span>Verrouiller cette simulation</span>
                        <span className="material-symbols-outlined text-[20px]">
                          lock_open
                        </span>
                      </Link>
                      <span className="text-center font-label-sm text-[11px] text-surface-dim">
                        Simulation indicative conforme au barème COBAC 2025.
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* 4. Section Épargne de Groupe & Séquestre Collégial */}
          <section
            id="sequestre"
            className="w-full py-space-2xl bg-surface-container-low/40"
          >
            <div className="max-w-7xl mx-auto px-margin">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-2xl items-center">
                {/* Visual Column: Salon d'Adhésion Mockup */}
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-80px" }}
                  variants={fadeUp}
                  className="lg:col-span-6 order-2 lg:order-1"
                >
                  <div className="bg-surface-container-lowest rounded-2xl p-space-xl shadow-lg relative">
                    {/* Salon Header */}
                    <div className="flex items-center justify-between mb-space-lg pb-space-sm border-b border-surface-container">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-secondary-container flex items-center justify-center text-primary-container font-bold">
                          <span className="material-symbols-outlined text-[22px]">
                            diversity_3
                          </span>
                        </div>
                        <div>
                          <h4 className="font-title-md text-title-md font-bold text-on-surface">
                            Salon Séquestre Foncier #4402
                          </h4>
                          <span className="font-label-sm text-label-sm text-on-surface-variant">
                            Achat Terrain Sangmélima • 12 Co-investisseurs
                          </span>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm font-semibold">
                        Statut : Actif
                      </span>
                    </div>

                    {/* Salon Passcode Token Display */}
                    <div className="bg-surface-container-low p-space-md rounded-xl mb-space-md flex flex-col sm:flex-row items-center justify-between gap-space-sm">
                      <div>
                        <span className="font-label-sm text-[11px] text-on-surface-variant uppercase font-semibold">
                          Code Salon Unique d&apos;adhésion
                        </span>
                        <div className="font-headline-sm text-headline-sm text-primary-container font-mono tracking-widest font-extrabold">
                          KOTIS-OBA-8824-X9
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-surface-container-lowest text-on-surface rounded-lg font-label-sm text-label-sm shadow-sm hover:bg-surface-container transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {copiedCode ? "check" : "content_copy"}
                        </span>
                        <span>{copiedCode ? "Copié" : "Copier"}</span>
                      </button>
                    </div>

                    {/* College Voting Ledger */}
                    <div className="flex flex-col gap-space-sm">
                      <span className="font-label-md text-label-md text-on-surface-variant font-semibold">
                        Protocole de Libération des Fonds (Quorum CARPA)
                      </span>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-lowest border border-surface-container">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-secondary-container text-primary-container flex items-center justify-center text-xs font-bold">
                              1
                            </span>
                            <span className="font-body-sm text-body-sm font-medium">
                              Me Sylvain Ndong (Notaire CARPA)
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-primary text-xs font-bold">
                            <span className="material-symbols-outlined text-[14px]">
                              check
                            </span>
                            Validé
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-lowest border border-surface-container">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-secondary-container text-primary-container flex items-center justify-center text-xs font-bold">
                              2
                            </span>
                            <span className="font-body-sm text-body-sm font-medium">
                              Mme Jacqueline B. (Représentante Acheteurs)
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-primary text-xs font-bold">
                            <span className="material-symbols-outlined text-[14px]">
                              check
                            </span>
                            Validé
                          </span>
                        </div>
                        <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-lowest border border-surface-container opacity-60">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center text-xs font-bold">
                              3
                            </span>
                            <span className="font-body-sm text-body-sm font-medium">
                              Cabinet Géomètre Agréé Mindcaf
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-on-surface-variant text-xs font-semibold">
                            <span className="material-symbols-outlined text-[14px]">
                              hourglass_empty
                            </span>
                            En attente
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Progress Meter */}
                    <div className="mt-space-md pt-space-sm">
                      <div className="flex justify-between font-label-sm text-label-sm mb-1.5">
                        <span className="text-on-surface-variant">
                          Solde Séquestré Garanti :{" "}
                          <strong>12 000 000 FCFA</strong>
                        </span>
                        <span className="text-primary font-bold">
                          5/6 Signatures (83.3%)
                        </span>
                      </div>
                      <div className="w-full bg-surface-container h-2.5 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: "83.3%" }}
                          viewport={{ once: true }}
                          transition={{
                            duration: 0.9,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="bg-primary-container h-full rounded-full"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Text Content Column */}
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-80px" }}
                  variants={staggerContainer}
                  className="lg:col-span-6 flex flex-col gap-space-md order-1 lg:order-2"
                >
                  <motion.span
                    variants={fadeUp}
                    className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold bg-primary-fixed/40 px-3 py-1 rounded-full w-fit"
                  >
                    Gouvernance Partagée
                  </motion.span>
                  <motion.h2
                    variants={fadeUp}
                    className="font-headline-lg text-headline-lg text-on-surface tracking-tight"
                  >
                    Finie la méfiance dans les tontines et les transactions
                    foncières
                  </motion.h2>
                  <motion.p
                    variants={fadeUp}
                    className="font-body-lg text-body-lg text-on-surface-variant"
                  >
                    Kotis réinvente la solidarité financière et le séquestre
                    commercial en éliminant le risque de détournement.
                    L&apos;argent cotisé ne peut être débloqué que si le quorum
                    préétabli valide la transaction.
                  </motion.p>
                  <motion.div
                    variants={fadeUp}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-space-md pt-space-xs"
                  >
                    <div className="flex flex-col gap-1 p-space-sm bg-surface-container-lowest rounded-xl shadow-sm">
                      <span className="material-symbols-outlined text-primary-container text-[24px]">
                        pin
                      </span>
                      <h4 className="font-title-md text-title-md font-bold text-on-surface">
                        Code Salon Unique
                      </h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Invitez les membres par simple code alphanumérique ou
                        flash QR Code sans formalité lourde.
                      </p>
                    </div>
                    <div className="flex flex-col gap-1 p-space-sm bg-surface-container-lowest rounded-xl shadow-sm">
                      <span className="material-symbols-outlined text-primary-container text-[24px]">
                        how_to_vote
                      </span>
                      <h4 className="font-title-md text-title-md font-bold text-on-surface">
                        Vote Collégial Chiffré
                      </h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Chaque bénéficiaire ou témoin valide le déboursement par
                        signature électronique ou USSD.
                      </p>
                    </div>
                  </motion.div>
                  <motion.div variants={fadeUp} className="pt-space-xs">
                    <Link
                      className="inline-flex items-center gap-2 text-primary-container font-title-md text-title-md font-bold hover:underline"
                      data-path="tontine-digitale"
                      href="/epargne-groupe"
                    >
                      <span>Créer une tontine ou un séquestre collégial</span>
                      <span className="material-symbols-outlined text-[18px]">
                        arrow_forward
                      </span>
                    </Link>
                  </motion.div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* 5. Sécurité, Régulation CEMAC & Partenaires Institutionnels */}
          <section id="securite" className="w-full py-space-2xl bg-surface">
            <div className="max-w-7xl mx-auto px-margin">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
                variants={fadeUp}
                className="flex flex-col items-center text-center max-w-3xl mx-auto mb-space-xl"
              >
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold bg-primary-fixed/40 px-3 py-1 rounded-full mb-space-xs">
                  Souveraineté &amp; Conformité
                </span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                  Supervisé par les plus hautes autorités monétaires
                  d&apos;Afrique Centrale
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                  Vos fonds ne dorment pas dans une boîte noire. Ils sont
                  déposés dans le circuit bancaire régulé de la BEAC et garantis
                  jusqu&apos;au dernier Franc CFA.
                </p>
              </motion.div>

              {/* Trust Pillars Grid */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
                variants={staggerContainer}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md mb-space-xl"
              >
                <motion.div
                  variants={fadeUp}
                  whileHover={{ y: -3 }}
                  className="p-space-lg rounded-2xl bg-surface-container-low flex flex-col items-start gap-space-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-surface-container-lowest flex items-center justify-center text-primary-container shadow-sm mb-2">
                    <span className="material-symbols-outlined text-[24px]">
                      verified
                    </span>
                  </div>
                  <h4 className="font-title-md text-title-md font-bold text-on-surface">
                    Agrément COBAC
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Homologation officielle délivrée pour l&apos;intermédiation
                    financière et le séquestre numérique en zone CEMAC.
                  </p>
                </motion.div>

                <motion.div
                  variants={fadeUp}
                  whileHover={{ y: -3 }}
                  className="p-space-lg rounded-2xl bg-surface-container-low flex flex-col items-start gap-space-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-surface-container-lowest flex items-center justify-center text-primary-container shadow-sm mb-2">
                    <span className="material-symbols-outlined text-[24px]">
                      policy
                    </span>
                  </div>
                  <h4 className="font-title-md text-title-md font-bold text-on-surface">
                    Garantie FOGADAC
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Fonds de Garantie des Dépôts en Afrique Centrale : vos
                    économies couvertes à hauteur de 5 000 000 FCFA par compte.
                  </p>
                </motion.div>

                <motion.div
                  variants={fadeUp}
                  whileHover={{ y: -3 }}
                  className="p-space-lg rounded-2xl bg-surface-container-low flex flex-col items-start gap-space-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-surface-container-lowest flex items-center justify-center text-primary-container shadow-sm mb-2">
                    <span className="material-symbols-outlined text-[24px]">
                      sync_alt
                    </span>
                  </div>
                  <h4 className="font-title-md text-title-md font-bold text-on-surface">
                    Switch GIMAC &amp; MoMo
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Passerelle instantanée avec toutes les banques et opérateurs
                    : MTN MoMo, Orange Money et cartes GIMAC.
                  </p>
                </motion.div>

                <motion.div
                  variants={fadeUp}
                  whileHover={{ y: -3 }}
                  className="p-space-lg rounded-2xl bg-surface-container-low flex flex-col items-start gap-space-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-surface-container-lowest flex items-center justify-center text-primary-container shadow-sm mb-2">
                    <span className="material-symbols-outlined text-[24px]">
                      enhanced_encryption
                    </span>
                  </div>
                  <h4 className="font-title-md text-title-md font-bold text-on-surface">
                    Chiffrement SHA-256
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Horodatage des transactions sur registre infalsifiable avec
                    archivage légal scellé pour les notaires.
                  </p>
                </motion.div>
              </motion.div>

              {/* Partner Badges Showcase Strip */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
                variants={fadeUp}
                className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-wrap items-center justify-around gap-space-lg text-center opacity-85"
              >
                <div className="flex items-center gap-2">
                  <span className="font-headline-sm text-headline-sm font-extrabold text-on-surface tracking-tighter">
                    COBAC
                  </span>
                  <span className="font-label-sm text-[10px] text-on-surface-variant uppercase text-left">
                    Commission
                    <br />
                    Bancaire CEMAC
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-headline-sm text-headline-sm font-extrabold text-on-surface tracking-tighter">
                    BEAC
                  </span>
                  <span className="font-label-sm text-[10px] text-on-surface-variant uppercase text-left">
                    Banque des États
                    <br />
                    de l&apos;Afrique Centrale
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-headline-sm text-headline-sm font-extrabold text-primary-container tracking-tighter">
                    GIMAC
                  </span>
                  <span className="font-label-sm text-[10px] text-on-surface-variant uppercase text-left">
                    Switch Monétique
                    <br />
                    Régional
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#ffcc00]" />
                  <span className="font-title-lg text-title-lg font-bold text-on-surface">
                    MTN MoMo
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#ff7900]" />
                  <span className="font-title-lg text-title-lg font-bold text-on-surface">
                    Orange Money
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    history_edu
                  </span>
                  <span className="font-title-md text-title-md font-semibold text-on-surface">
                    Ordre des Notaires
                  </span>
                </div>
              </motion.div>
            </div>
          </section>

          {/* 6. Cas d'Usage Locaux & Témoignages Concrets */}
          <section className="w-full py-space-2xl bg-surface-container-low/40">
            <div className="max-w-7xl mx-auto px-margin">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
                variants={fadeUp}
                className="flex flex-col items-center text-center max-w-3xl mx-auto mb-space-2xl"
              >
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold bg-primary-fixed/40 px-3 py-1 rounded-full mb-space-xs">
                  Impact Terrain
                </span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                  Ils bâtissent leurs projets d&apos;avenir avec Kotis
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                  De Yaoundé à Douala en passant par Obala et Bafoussam,
                  découvrez comment des entrepreneurs et familles protègent
                  leurs économies au quotidien.
                </p>
              </motion.div>

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
                variants={staggerContainer}
                className="grid grid-cols-1 md:grid-cols-3 gap-space-lg"
              >
                {/* Story 1: Chantier Obala */}
                <motion.div
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-space-sm mb-space-md">
                      <img
                        alt="Portrait chaleureux d'un entrepreneur camerounais souriant sur un chantier de construction à Obala sous une douce lumière naturelle africaine, tons vert et bleu marine sobres"
                        className="w-14 h-14 rounded-full object-cover shadow-sm"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuC9v_xqxfu6TDbgdJXRHQrdr3EZ9u5dVQBHmfDb7wVQK6laMXXBCb1XUCkkZ_eUmqptBIeR3K5x01vPcvfglnBZoVsxHRHviD6o_MJMDPztaBQ-gLjlY6FmFE_oJ_L_ojHaGTlr9Tpd8uZNoap_xbAOF5Vc0HHW7uZLAtytB3svTyRhM_VZ0lG8ehfVWiX8TIIVFIgcYGXSPlCfdqWPtqevTDQrYh8MxraBGeCzaA"
                      />
                      <div>
                        <h4 className="font-title-md text-title-md font-bold text-on-surface">
                          Jean-Paul Ndoumbé
                        </h4>
                        <span className="font-label-sm text-label-sm text-primary font-semibold">
                          Chantier Résidentiel • Obala
                        </span>
                      </div>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant italic mb-space-md">
                      « J&apos;avais l&apos;habitude de garder l&apos;argent des
                      parpaings et du ciment sur mon MoMo classique. Je finissais
                      toujours par dépenser dans des imprévus. Avec la tirelire
                      bloquée Kotis, j&apos;ai fini le gros-œuvre en 9 mois sans
                      interruption. »
                    </p>
                  </div>
                  <div className="pt-space-sm border-t border-surface-container flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                    <span>
                      Objectif atteint : <strong>4 500 000 FCFA</strong>
                    </span>
                    <span className="text-primary font-bold">100% Réalisé</span>
                  </div>
                </motion.div>

                {/* Story 2: Commerce Douala Akwa */}
                <motion.div
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-space-sm mb-space-md">
                      <img
                        alt="Portrait souriant d'une commerçante dynamique de Douala Akwa dans sa boutique de tissus modernes, vêtue avec élégance professionnelle, éclairage lumineux"
                        className="w-14 h-14 rounded-full object-cover shadow-sm"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuAwgKfTL8JQNvK7nfdZsQqg3GDeFMp4-Ir8WKRqXjuHBxXaRy8r-ypGpt5MzvaElXFiUzPzWjkmIBDt3jMlzskkp1-0UOjZew_SMWaGPtQ6J_FqWee_Bw_mF09SzNvLmXuOKIbF20GkO_J5YYPZYHMNU8FTd--MB7NU8PKROCR2__9gzRsKr8uAjNBVRX9tsJX3IhU_T-0KfEoMuwQw0tmx3sNbV7UT4h-FOgqcyQ"
                      />
                      <div>
                        <h4 className="font-title-md text-title-md font-bold text-on-surface">
                          Sandrine Eyenga
                        </h4>
                        <span className="font-label-sm text-label-sm text-primary font-semibold">
                          Import &amp; Prêt-à-porter • Douala Akwa
                        </span>
                      </div>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant italic mb-space-md">
                      « Le séquestre commercial avec nos fournisseurs nous a
                      sauvé la mise. La marchandise est expédiée, inspectée à la
                      douane, et seulement ensuite nous validons par SMS le
                      déblocage du paiement. Zéro arnaque. »
                    </p>
                  </div>
                  <div className="pt-space-sm border-t border-surface-container flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                    <span>
                      Volume sécurisé : <strong>18 200 000 FCFA</strong>
                    </span>
                    <span className="text-primary font-bold">
                      14 Salons CARPA
                    </span>
                  </div>
                </motion.div>

                {/* Story 3: Tontine Bastos Yaoundé */}
                <motion.div
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-space-sm mb-space-md">
                      <img
                        alt="Portrait d'un jeune cadre camerounais sérieux en costume moderne à Bastos Yaoundé consultant son téléphone portable, ambiance architecturale contemporaine et épurée"
                        className="w-14 h-14 rounded-full object-cover shadow-sm"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuAzliK8RRTwj_G9UwIngiOPW3xj9qQpedwhMK1zQYgYEisJ4zfFcizIabMAE6jtoKdEneOKelSPKd9RJS9R3yqE77TqecViFotHFyFi4pUTaRlVFNeKFbkmTm8m3o_qIgyOb_2lgkJ_rao_skbskAWFwkcE4UPEEfImpa-nZfEstrwl7Axo4djzzTBLuefjLNISkqnW2GTL23TDlv6_li7TlRHo0Y0xlEK2NKXt2g"
                      />
                      <div>
                        <h4 className="font-title-md text-title-md font-bold text-on-surface">
                          Dr. Alain Manga
                        </h4>
                        <span className="font-label-sm text-label-sm text-primary font-semibold">
                          Tontine des Cadres • Yaoundé Bastos
                        </span>
                      </div>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant italic mb-space-md">
                      « Notre tontine de 20 membres tourne désormais sur Kotis
                      sans le moindre retard de cotisation. Le système prélève
                      automatiquement les comptes MoMo le 28 du mois et le
                      bénéficiaire est servi avec attestation officielle. »
                    </p>
                  </div>
                  <div className="pt-space-sm border-t border-surface-container flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                    <span>
                      Cotisation mensuelle : <strong>2 000 000 FCFA</strong>
                    </span>
                    <span className="text-primary font-bold">
                      Cycle 3 en cours
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </section>

          {/* 6B. Comment ça marche (Guide Simple + FAQ Interactive) */}
          <section className="w-full py-space-2xl bg-surface-container-lowest">
            <div className="max-w-7xl mx-auto px-margin space-y-space-xl">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
                variants={fadeUp}
                className="text-center max-w-2xl mx-auto space-y-space-xs"
              >
                <span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold uppercase tracking-wider">
                  Simple &amp; Intuitif
                </span>
                <h2 className="font-headline-lg text-headline-lg text-on-surface">
                  Comment fonctionne Kotis en 3 étapes ?
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Pas de jargon compliqué : créez votre objectif, choisissez si l&apos;argent est libre ou bloqué, et épargnez à votre rythme.
                </p>
              </motion.div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
                <div className="lg:col-span-6 space-y-3">
                  {[
                    {
                      step: "01",
                      icon: "create_new_folder",
                      title: "Créez votre dossier & choisissez la date",
                      desc: "Donnez un nom à votre projet (Maison, Commerce, Études) et décidez si votre argent reste libre ou bloqué jusqu'à une date précise sur le calendrier.",
                    },
                    {
                      step: "02",
                      icon: "phone_iphone",
                      title: "Déposez en 10 secondes via *848#",
                      desc: "Alimentez votre tirelire depuis MTN MoMo ou Orange Money sans frais cachés. Chaque versement est confirmé par SMS et reçu numérique.",
                    },
                    {
                      step: "03",
                      icon: "notifications_active",
                      title: "Rappels intelligents & intérêts (+5.5% à +7.2%)",
                      desc: "Kotis vous prévient avant vos échéances et vous aide à rester régulier. Vous voyez votre épargne grandir chaque jour.",
                    },
                  ].map((item, idx) => {
                    const selected = activeGuideStep === idx;
                    return (
                      <motion.button
                        key={item.step}
                        type="button"
                        whileHover={{ x: 4 }}
                        onClick={() => setActiveGuideStep(idx)}
                        className={`w-full text-left p-space-md rounded-2xl transition-all flex items-start gap-space-md cursor-pointer ${
                          selected
                            ? "bg-primary text-on-primary shadow-lg"
                            : "bg-surface-container-low text-on-surface hover:bg-surface-container"
                        }`}
                      >
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 font-bold ${
                            selected ? "bg-tertiary-fixed text-on-tertiary-fixed" : "bg-surface-container-lowest text-primary"
                          }`}
                        >
                          <span className="material-symbols-outlined text-2xl">{item.icon}</span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`font-label-sm text-label-sm font-extrabold ${selected ? "text-secondary-fixed" : "text-primary"}`}>
                              ÉTAPE {item.step}
                            </span>
                          </div>
                          <h3 className="font-title-md text-title-md font-bold">{item.title}</h3>
                          <p className={`font-body-sm text-body-sm ${selected ? "text-on-primary/85" : "text-on-surface-variant"}`}>
                            {item.desc}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {/* FAQ Interactive */}
                <div className="lg:col-span-6 rounded-3xl bg-surface-container-low p-space-lg space-y-3">
                  <div className="flex items-center gap-2 pb-2">
                    <span className="material-symbols-outlined text-primary">help</span>
                    <h3 className="font-title-lg text-title-lg font-bold text-on-surface">
                      Questions fréquentes
                    </h3>
                  </div>
                  {[
                    {
                      q: "Mon argent est-il vraiment en sécurité sur Kotis ?",
                      a: "Oui. Vos fonds sont logés sous agrément COBAC (N°BK-YAO-019) et couverts par la garantie FOGADAC jusqu'à 5 000 000 FCFA par déposant.",
                    },
                    {
                      q: "Puis-je bloquer mon épargne jusqu'à une date précise ?",
                      a: "Oui ! Lors de la création d'un dossier, le calendrier vous permet de choisir la date exacte de déblocage pour protéger votre capital et gagner jusqu'à +7.2%/an.",
                    },
                    {
                      q: "Comment fonctionne l'épargne en groupe (Tontine) ?",
                      a: "Les fonds du groupe sont placés sous séquestre. Aucun membre ne peut retirer seul : un vote collégial à 75% avec code OTP est obligatoire.",
                    },
                    {
                      q: "Puis-je installer Kotis sur mon téléphone comme une app ?",
                      a: "Oui ! Kotis est une application PWA installable directement depuis votre navigateur Android ou iPhone, avec rappels automatiques avant vos échéances.",
                    },
                  ].map((faq, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={faq.q} className="rounded-2xl bg-surface-container-lowest overflow-hidden shadow-xs">
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="w-full p-space-md flex items-center justify-between gap-3 text-left font-title-md text-title-md font-bold text-on-surface cursor-pointer"
                        >
                          <span>{faq.q}</span>
                          <motion.span
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                            className="material-symbols-outlined text-primary shrink-0"
                          >
                            expand_more
                          </motion.span>
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <p className="px-space-md pb-space-md font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                                {faq.a}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 7. Bannière CTA Finale Haute Conversion */}
          <section className="w-full py-space-2xl bg-surface">
            <div className="max-w-7xl mx-auto px-margin">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-80px" }}
                variants={scaleIn}
                className="bg-inverse-surface rounded-3xl p-space-xl md:p-space-2xl text-on-primary relative overflow-hidden shadow-2xl"
              >
                {/* Graphic flourish circles */}
                <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-primary-container/20 blur-3xl pointer-events-none" />
                <div className="absolute -left-24 -bottom-24 w-80 h-80 rounded-full bg-tertiary/20 blur-3xl pointer-events-none" />

                <div className="relative z-10 max-w-3xl mx-auto text-center flex flex-col items-center">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-secondary-fixed text-label-sm font-label-sm font-semibold mb-space-md">
                    <span className="material-symbols-outlined text-[16px]">
                      group
                    </span>
                    <span>
                      Communauté de plus de 18 000 épargnants en zone CEMAC
                    </span>
                  </div>
                  <h2 className="font-display-lg text-display-lg font-extrabold text-on-primary tracking-tight leading-tight mb-space-md">
                    Prêt à donner un vrai avenir à votre argent ?
                  </h2>
                  <p className="font-body-lg text-body-lg text-surface-dim max-w-xl mx-auto mb-space-xl">
                    Créez votre première tirelire sécurisée en moins de 3
                    minutes. Sans paperasse inutile, alimentez votre compte
                    immédiatement par Orange Money ou MTN MoMo.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-space-md w-full sm:w-auto mb-space-lg">
                    <Link
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-space-xl py-4 rounded-xl bg-primary-container text-on-primary font-title-md text-title-md font-bold hover:bg-primary transition-all shadow-lg"
                      data-path="inscription"
                      href="/inscription"
                    >
                      <span>Commencer sans frais</span>
                      <span className="material-symbols-outlined text-[20px]">
                        arrow_forward
                      </span>
                    </Link>
                    <div className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-space-lg py-4 rounded-xl bg-white/10 text-on-primary font-title-md text-title-md">
                      <span className="material-symbols-outlined text-tertiary-fixed text-[22px]">
                        dialpad
                      </span>
                      <span>
                        Accès USSD direct :{" "}
                        <strong className="text-tertiary-fixed font-mono">
                          *848#
                        </strong>
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-surface-dim font-label-sm text-label-sm">
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-secondary-fixed text-[16px]">
                        check
                      </span>
                      Inscription 100% gratuite
                    </span>
                    <span className="opacity-40">•</span>
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-secondary-fixed text-[16px]">
                        check
                      </span>
                      Agrément officiel COBAC
                    </span>
                    <span className="opacity-40">•</span>
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-secondary-fixed text-[16px]">
                        check
                      </span>
                      Dépôt garanti FOGADAC
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full bg-surface-container-low text-on-surface-variant py-space-2xl">
        <div className="max-w-7xl mx-auto px-margin">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-space-xl pb-space-xl">
            <div className="lg:col-span-2 flex flex-col gap-space-md">
              <div className="flex items-center gap-space-sm">
                <img
                  src="/image/logo.png"
                  alt="Kotis Épargne"
                  className="h-9 w-auto object-contain"
                />
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
                Plateforme de micro-épargne institutionnelle, tontines digitales
                et comptes séquestres certifiés sous agrément COBAC. Dépôts
                protégés et fonds garantis par le FOGADAC en zone CEMAC.
              </p>
              <div className="flex items-center gap-space-md pt-space-xs flex-wrap">
                <div className="flex items-center gap-space-xs bg-surface-container-lowest px-space-md py-space-xs rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    dialpad
                  </span>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                      Accès USSD direct
                    </span>
                    <span className="font-title-md text-title-md text-primary font-bold">
                      *848#
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-space-xs bg-surface-container-lowest px-space-md py-space-xs rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
                  <span className="material-symbols-outlined text-secondary text-[20px]">
                    phone_android
                  </span>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm uppercase text-on-surface-variant">
                      MoMo &amp; OM
                    </span>
                    <span className="font-label-lg text-label-lg text-on-surface font-semibold">
                      XAF 0 Frais Dépôt
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-space-sm">
              <span className="font-title-md text-title-md text-on-surface font-bold">
                Solutions d&apos;Épargne
              </span>
              <a
                className="font-body-md text-body-md hover:text-on-surface transition-colors"
                data-path="epargne-flexible"
                href="#piliers"
              >
                Épargne Flexible
              </a>
              <a
                className="font-body-md text-body-md hover:text-on-surface transition-colors"
                data-path="epargne-projet"
                href="#piliers"
              >
                Épargne Projet Objectif
              </a>
              <a
                className="font-body-md text-body-md hover:text-on-surface transition-colors"
                data-path="epargne-bloquee"
                href="#piliers"
              >
                Épargne Bloquée (Séquestre)
              </a>
              <Link
                className="font-body-md text-body-md hover:text-on-surface transition-colors"
                data-path="tontine-digitale"
                href="/epargne-groupe"
              >
                Tontine Communautaire
              </Link>
              <a
                className="font-body-md text-body-md hover:text-on-surface transition-colors"
                data-path="simulateur-et-taux"
                href="#simulateur"
              >
                Simulateur de Rendement
              </a>
            </div>

            <div className="flex flex-col gap-space-sm">
              <span className="font-title-md text-title-md text-on-surface font-bold">
                Sécurité &amp; Régulation
              </span>
              <a
                className="font-body-md text-body-md hover:text-on-surface transition-colors"
                data-path="agrement-cobac"
                href="#securite"
              >
                Agrément COBAC
              </a>
              <a
                className="font-body-md text-body-md hover:text-on-surface transition-colors"
                data-path="garantie-fogadac"
                href="#securite"
              >
                Garantie Dépôts FOGADAC
              </a>
              <a
                className="font-body-md text-body-md hover:text-on-surface transition-colors"
                data-path="conformite-cemac"
                href="#securite"
              >
                Conformité Monétaire CEMAC
              </a>
              <a
                className="font-body-md text-body-md hover:text-on-surface transition-colors"
                data-path="protection-donnees"
                href="#securite"
              >
                Protection des Données &amp; Clés
              </a>
              <a
                className="font-body-md text-body-md hover:text-on-surface transition-colors"
                data-path="mentions-legales"
                href="#securite"
              >
                Mentions Légales &amp; Audits
              </a>
            </div>

            <div className="flex flex-col gap-space-sm">
              <span className="font-title-md text-title-md text-on-surface font-bold">
                Bureaux &amp; Contact
              </span>
              <div className="flex items-start gap-space-xs font-body-sm text-body-sm">
                <span className="material-symbols-outlined text-primary text-[18px] shrink-0">
                  location_on
                </span>
                <span>Bastos, Rue 1.834, Yaoundé, Cameroun</span>
              </div>
              <div className="flex items-start gap-space-xs font-body-sm text-body-sm">
                <span className="material-symbols-outlined text-primary text-[18px] shrink-0">
                  domain
                </span>
                <span>Bonanjo, Immeuble Horizon, Douala</span>
              </div>
              <div className="flex items-center gap-space-xs font-body-sm text-body-sm">
                <span className="material-symbols-outlined text-primary text-[18px] shrink-0">
                  support_agent
                </span>
                <span>support@kotis-epargne.cm</span>
              </div>
              <div className="flex items-center gap-space-xs font-body-sm text-body-sm">
                <span className="material-symbols-outlined text-primary text-[18px]">
                  call
                </span>
                <span>+237 222 20 84 84</span>
              </div>
            </div>
          </div>

          <div className="pt-space-lg flex flex-col md:flex-row items-center justify-between gap-space-md font-body-sm text-body-sm">
            <p>
              © 2025 Kotis Épargne Intelligente. Tous droits réservés.
              Établissement supervisé par la Commission Bancaire de l&apos;Afrique
              Centrale (COBAC).
            </p>
            <div className="flex items-center gap-space-md">
              <span className="bg-surface-container-highest text-on-surface px-space-sm py-0.5 rounded-full font-label-sm text-label-sm font-semibold">
                Garantie FOGADAC 5 000 000 XAF / déposant
              </span>
              <Link
                className="hover:text-on-surface transition-colors"
                data-path="politique-confidentialite"
                href="/confidentialite"
              >
                Confidentialité
              </Link>
              <Link
                className="hover:text-on-surface transition-colors"
                data-path="conditions-utilisation"
                href="/cgu"
              >
                Conditions Générales
              </Link>
              <Link
                className="hover:text-on-surface transition-colors"
                href="/mentions-legales"
              >
                Mentions Légales
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
