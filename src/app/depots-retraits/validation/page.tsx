"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { useKotisStore } from "@/lib/store/kotis-store";

export default function ValidationDepotPage() {
  const latestTx = useKotisStore((s) => s.storeTransactions[0]);
  const totalBalance = useKotisStore((s) => s.totalBalance);
  const displayRef = latestTx?.reference || "KTS-TX-882310-CMR";
  const displayTitle = latestTx?.title || "Dépôt Mobile Money confirmé";
  const displayTime = latestTx?.date || "Aujourd'hui";
  const displayAmount = latestTx ? Math.abs(latestTx.amount) : 25000;
  const displayTarget = latestTx?.target || "Fondations & Gros-œuvre";
  return (
    <AppShell>
      <div className="flex flex-col w-full bg-surface min-h-screen">
        {/* Dynamic Confetti Ambient Background Container */}
        <div className="relative w-full px-space-lg lg:px-space-xl py-space-xl overflow-hidden">
          {/* Ambient Luminous Mesh */}
          <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-secondary-fixed/25 blur-3xl pointer-events-none"></div>
          <div className="absolute top-1/2 -left-32 w-80 h-80 rounded-full bg-primary-fixed/20 blur-3xl pointer-events-none"></div>

          <div className="max-w-7xl mx-auto flex flex-col gap-space-xl relative z-10">
            {/* TOP BANNER: Transaction Validée & Séquestrée */}
            <motion.section
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg">
                <div className="flex items-start sm:items-center gap-space-md">
                  <div className="relative flex-shrink-0">
                    <div className="w-16 h-16 rounded-2xl bg-primary-container text-on-primary flex items-center justify-center shadow-md">
                      <span
                        className="material-symbols-outlined text-3xl font-bold"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        verified
                      </span>
                    </div>
                    <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed shadow-sm">
                      <span className="material-symbols-outlined text-xs font-black">bolt</span>
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex flex-wrap items-center gap-space-xs sm:gap-space-sm mb-1">
                      <span className="font-label-sm text-label-sm uppercase tracking-wider bg-primary-container text-on-primary-container px-2.5 py-0.5 rounded-full font-bold">
                        TRANSACTION VALIDÉE &amp; SÉQUESTRÉE
                      </span>
                      <span className="font-label-sm text-label-sm bg-surface-container-high text-on-surface-variant px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs text-primary leading-none">lock</span>
                        Garantie CEMAC / GIMAC / COBAC
                      </span>
                    </div>
                    <div className="flex flex-wrap items-baseline gap-x-space-md gap-y-1">
                      <h1 className="font-headline-md text-headline-md text-on-surface">
                        {displayTitle}
                      </h1>
                      <span className="font-label-md text-label-md text-primary font-bold">
                        Ref: #{displayRef}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Metadata & Telemetry */}
                <div className="flex flex-wrap items-center gap-space-md bg-surface-container-low px-space-md py-space-sm rounded-xl">
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Horodatage Direct
                    </span>
                    <span className="font-title-md text-title-md text-on-surface font-semibold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                      {displayTime}
                    </span>
                  </div>
                  <div className="w-px h-8 bg-surface-variant hidden sm:block"></div>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Banque Séquestre
                    </span>
                    <span className="font-title-md text-title-md text-primary font-bold">Afriland First Bank</span>
                  </div>
                  <div className="w-px h-8 bg-surface-variant hidden sm:block"></div>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Frais Réseau
                    </span>
                    <span className="font-title-md text-title-md text-secondary font-extrabold">
                      0 FCFA (Offerts)
                    </span>
                  </div>
                </div>
              </div>
            </motion.section>

            {/* TWO-COLUMN MAIN EXECUTION GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
              {/* LEFT COLUMN: The Native Mobile Device Success Screen */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="lg:col-span-5 flex flex-col items-center"
              >
                <div className="w-full max-w-sm bg-surface-container-lowest p-space-md rounded-2xl shadow-md">
                  {/* Simulated Handset Outer Shell */}
                  <div className="w-full rounded-2xl bg-inverse-surface p-3 shadow-xl">
                    {/* Handset Screen Notch & Status Bar */}
                    <div className="bg-surface-container-lowest rounded-xl p-4 flex flex-col justify-between min-h-[580px] relative overflow-hidden">
                      {/* OS Status Bar */}
                      <div className="flex items-center justify-between text-on-surface-variant mb-4 font-label-sm text-label-sm">
                        <span className="font-bold">10:14</span>
                        <div className="w-20 h-4 bg-inverse-surface rounded-full mx-auto"></div>
                        <div className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-xs">signal_cellular_alt</span>
                          <span className="material-symbols-outlined text-xs">wifi</span>
                          <span className="material-symbols-outlined text-xs">battery_full</span>
                        </div>
                      </div>

                      {/* Operator Badge */}
                      <div className="flex items-center justify-between pb-3 bg-surface-container-low px-3 py-2 rounded-xl mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-surface-container-highest flex items-center justify-center font-bold font-title-lg text-primary">
                            <span className="material-symbols-outlined text-base text-primary">contactless</span>
                          </div>
                          <div>
                            <p className="font-label-sm text-label-sm font-bold text-on-surface leading-tight">
                              Orange Money Cameroun
                            </p>
                            <p className="font-body-sm text-body-sm text-on-surface-variant text-[10px] leading-tight">
                              Passerelle API GIMAC v2.4
                            </p>
                          </div>
                        </div>
                        <span className="font-label-sm text-label-sm bg-secondary-fixed text-on-secondary-fixed-variant px-2 py-0.5 rounded-full font-bold">
                          PIN OK
                        </span>
                      </div>

                      {/* Success Illustration Card */}
                      <div className="flex flex-col items-center text-center my-auto py-2">
                        <div className="relative mb-3">
                          <div className="w-20 h-20 rounded-full bg-secondary-fixed/40 flex items-center justify-center animate-pulse">
                            <div className="w-14 h-14 rounded-full bg-primary-container text-on-primary flex items-center justify-center shadow-lg">
                              <span
                                className="material-symbols-outlined text-3xl font-extrabold"
                                style={{ fontVariationSettings: "'FILL' 1" }}
                              >
                                check
                              </span>
                            </div>
                          </div>
                          <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shadow">
                            <span className="material-symbols-outlined text-sm font-bold">format_image_left</span>
                          </div>
                        </div>

                        <p className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
                          Paiement Réussi
                        </p>
                        <p className="font-currency-md text-currency-md font-extrabold text-on-surface mt-0.5">
                          {new Intl.NumberFormat("fr-FR").format(displayAmount)} FCFA
                        </p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant max-w-[240px] mt-1">
                          Débit de votre portefeuille effectué pour le compte de{" "}
                          <strong className="text-on-surface">Kotis Épargne</strong>.
                        </p>

                        {/* Native Push / SMS Receipt Mock */}
                        <div className="w-full mt-4 bg-surface-container-high rounded-xl p-3 text-left">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-label-sm text-label-sm text-primary font-bold flex items-center gap-1">
                              <span className="material-symbols-outlined text-xs">sms</span> Notification SMS reçue
                            </span>
                            <span className="font-body-sm text-body-sm text-on-surface-variant text-[10px]">
                              Il y a 10s
                            </span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface text-[11px] leading-tight font-mono bg-surface-container-lowest p-2 rounded-lg">
                            « Dépôt validé: 25.000 FCFA vers KOTIS ESCROW. Solde restant MoMo: 142.850 FCFA. ID TX: OM-237-994102-SEC. »
                          </p>
                        </div>

                        {/* Details pill list */}
                        <div className="w-full mt-3 space-y-1 text-left">
                          <div className="flex justify-between py-1 text-[11px]">
                            <span className="font-body-sm text-body-sm text-on-surface-variant">Bénéficiaire</span>
                            <span className="font-label-sm text-label-sm font-semibold text-on-surface">
                              Kotis Capital / Tierce-Détention
                            </span>
                          </div>
                          <div className="flex justify-between py-1 text-[11px]">
                            <span className="font-body-sm text-body-sm text-on-surface-variant">Ligne mobile</span>
                            <span className="font-label-sm text-label-sm font-semibold text-on-surface">
                              +237 67•• •• 02
                            </span>
                          </div>
                          <div className="flex justify-between py-1 text-[11px]">
                            <span className="font-body-sm text-body-sm text-on-surface-variant">Frais prélevés</span>
                            <span className="font-label-sm text-label-sm font-bold text-primary">0 FCFA</span>
                          </div>
                        </div>
                      </div>

                      {/* In-Handset Interactive Close Button */}
                      <div className="pt-2">
                        <Link
                          href="/depots-retraits"
                          className="w-full py-2.5 px-4 bg-inverse-surface text-inverse-on-surface rounded-xl font-label-md text-label-md hover:bg-on-surface transition-colors flex items-center justify-center gap-2"
                        >
                          <span>Fermer le dialogue USSD</span>
                          <span className="material-symbols-outlined text-sm">keyboard_return</span>
                        </Link>
                        <p className="text-center font-body-sm text-body-sm text-on-surface-variant text-[10px] mt-2">
                          Session USSD terminée en toute sécurité
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Handset Footnote */}
                  <div className="flex items-center justify-center gap-2 mt-space-sm text-on-surface-variant">
                    <span className="material-symbols-outlined text-sm text-primary">verified_user</span>
                    <span className="font-label-sm text-label-sm">
                      Session sécurisée par chiffrement bout-en-bout RSA 4096
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* RIGHT COLUMN: Lifecycle Telemetry + Savings Impact */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                className="lg:col-span-7 flex flex-col gap-space-lg"
              >
                {/* 4-STEP AUDIT TRAIL / REAL-TIME LIFECYCLE */}
                <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm">
                  <div className="flex items-center justify-between mb-space-md">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-xl">conversion_path</span>
                      <h2 className="font-title-lg text-title-lg text-on-surface font-bold">
                        Cycle d&apos;exécution Kotis
                      </h2>
                    </div>
                    <span className="font-label-sm text-label-sm font-bold bg-primary-container text-on-primary-container px-2.5 py-1 rounded-full">
                      100% EXÉCUTÉ (2.7s Total)
                    </span>
                  </div>

                  {/* Steps Progress Graphic */}
                  <div className="space-y-3">
                    {/* Step 1 */}
                    <div className="flex items-start gap-space-md p-3 rounded-xl bg-surface-container-low">
                      <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center flex-shrink-0 font-bold shadow-sm">
                        <span className="material-symbols-outlined text-sm">check</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-label-md text-label-md font-bold text-on-surface">
                            1. Demande initiée et chiffrée
                          </p>
                          <span className="font-body-sm text-body-sm font-semibold text-primary">0.3s</span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                          Token d&apos;authentification unique généré et synchronisé avec le serveur Kotis Central.
                        </p>
                      </div>
                    </div>

                    {/* Step 2 */}
                    <div className="flex items-start gap-space-md p-3 rounded-xl bg-surface-container-low">
                      <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center flex-shrink-0 font-bold shadow-sm">
                        <span className="material-symbols-outlined text-sm">check</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-label-md text-label-md font-bold text-on-surface">
                            2. Push USSD validé par PIN client
                          </p>
                          <span className="font-body-sm text-body-sm font-semibold text-primary">1.2s</span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                          Combiné +237 67•• •• 02 authentifié par empreinte SIM cryptographique opérateur.
                        </p>
                      </div>
                    </div>

                    {/* Step 3 */}
                    <div className="flex items-start gap-space-md p-3 rounded-xl bg-surface-container-low">
                      <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center flex-shrink-0 font-bold shadow-sm">
                        <span className="material-symbols-outlined text-sm">check</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-label-md text-label-md font-bold text-on-surface">
                            3. Passerelle de débit Mobile Money exécutée
                          </p>
                          <span className="font-body-sm text-body-sm font-semibold text-primary">0.8s</span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                          Compensation interbancaire instantanée GIMAC XAF validée sans incident.
                        </p>
                      </div>
                    </div>

                    {/* Step 4 */}
                    <div className="flex items-start gap-space-md p-3 rounded-xl bg-surface-container-high">
                      <div className="w-8 h-8 rounded-full bg-secondary text-on-secondary flex items-center justify-center flex-shrink-0 font-bold shadow-sm">
                        <span className="material-symbols-outlined text-sm">lock_open_right</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-label-md text-label-md font-bold text-on-surface">
                            4. Crédit immédiat sur le compte séquestre
                          </p>
                          <span className="font-body-sm text-body-sm font-semibold text-secondary">0.4s</span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                          Fonds alloués à 100% dans la tirelire dédiée chez{" "}
                          <strong>Afriland First Bank / BICEC</strong>.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SAVINGS IMPACT & TARGET METRICS (HERO STYLE) */}
                <div className="bg-surface-container-lowest p-space-lg rounded-2xl shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-md">
                    <div>
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
                        Mise à jour en direct
                      </span>
                      <h3 className="font-title-lg text-title-lg text-on-surface font-bold">
                        Impact direct sur votre patrimoine
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 bg-tertiary-fixed text-on-tertiary-fixed px-3 py-1 rounded-full font-label-sm text-label-sm font-bold">
                      <span className="material-symbols-outlined text-base">trending_up</span>
                      Rendement Kotis Yield +5.5% l&apos;an actif
                    </div>
                  </div>

                  {/* Balances Mosaic */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md mb-space-lg">
                    {/* Total Balance Card */}
                    <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between">
                      <div>
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-medium">
                          Nouveau Solde Total Kotis
                        </span>
                        <div className="flex items-baseline gap-2 mt-1">
                          <p className="font-currency-display text-currency-display font-extrabold text-on-surface">
                            {new Intl.NumberFormat("fr-FR").format(totalBalance)}
                          </p>
                          <span className="font-title-md text-title-md font-bold text-on-surface-variant">FCFA</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-primary font-label-sm text-label-sm font-bold mt-2">
                        <span className="material-symbols-outlined text-sm">arrow_upward</span>
                        {new Intl.NumberFormat("fr-FR").format(displayAmount)} FCFA traités sur « {displayTarget} »
                      </div>
                    </div>

                    {/* Project Impact Card */}
                    <div className="p-space-md rounded-xl bg-surface-container-high flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-medium">
                            Tirelire Ciblée
                          </span>
                          <span className="font-label-sm text-label-sm bg-surface-container-lowest text-primary px-2 py-0.5 rounded-full font-bold">
                            Épargne Bloquée
                          </span>
                        </div>
                        <h4 className="font-title-md text-title-md text-on-surface font-extrabold mt-1">
                          Fondations &amp; Gros-œuvre
                        </h4>
                      </div>
                      <div className="flex items-baseline justify-between mt-2">
                        <span className="font-currency-md text-currency-md font-extrabold text-primary">
                          110 000 FCFA
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          Objectif: 150 000 FCFA
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Animated Progress Gauge for the Project */}
                  <div className="bg-surface-container-low p-space-md rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-secondary-fixed animate-ping"></span>
                        <span className="font-label-md text-label-md font-bold text-on-surface">
                          Progression du projet immobilier
                        </span>
                      </div>
                      <span className="font-title-md text-title-md font-extrabold text-primary">
                        73%{" "}
                        <span className="font-body-sm text-body-sm text-on-surface-variant font-normal">
                          (Était à 57%)
                        </span>
                      </span>
                    </div>

                    {/* Dual Layer Custom Progress Bar */}
                    <div className="w-full h-4 bg-surface-container-highest rounded-full overflow-hidden relative p-0.5">
                      <motion.div
                        initial={{ width: "57%" }}
                        animate={{ width: "73%" }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full rounded-full bg-primary-container flex items-center justify-end pr-2"
                      >
                        <span className="w-2 h-2 rounded-full bg-tertiary-fixed shadow"></span>
                      </motion.div>
                    </div>

                    {/* Motivational callout */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-3 pt-2 text-on-surface-variant">
                      <div className="flex items-center gap-1.5 font-label-sm text-label-sm font-semibold text-secondary">
                        <span className="material-symbols-outlined text-base">celebration</span>
                        Cap franchi ! Vous gagnez 18 jours sur votre calendrier prévisionnel.
                      </div>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Reste: <strong>40 000 FCFA</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* PRIMARY, SECONDARY & TERTIARY ACTIONS */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-space-sm pt-2">
                  <Link
                    href="/dossiers"
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-space-md rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-bold hover:bg-primary-container shadow-sm transition-all"
                  >
                    <span className="material-symbols-outlined text-xl">savings</span>
                    <span>Voir la tirelire Fondations &amp; Gros-œuvre</span>
                  </Link>
                  <button
                    className="flex items-center justify-center gap-2 py-3 px-space-md rounded-xl bg-surface-container-lowest text-on-surface font-label-lg text-label-lg font-semibold hover:bg-surface-container-low shadow-sm transition-all"
                    type="button"
                    onClick={() => window.print()}
                  >
                    <span className="material-symbols-outlined text-lg text-primary">download</span>
                    <span>Reçu PDF Officiel (CEMAC)</span>
                  </button>
                  <Link
                    className="flex items-center justify-center gap-2 py-3 px-space-md rounded-xl bg-surface-container-high text-on-surface font-label-lg text-label-lg font-medium hover:bg-surface-variant transition-colors"
                    href="/tableau-de-bord"
                  >
                    <span className="material-symbols-outlined text-lg">dashboard</span>
                    <span>Tableau de bord</span>
                  </Link>
                </div>
              </motion.div>
            </div>

            {/* LEGAL & CERTIFICATION FOOTER BLOCK */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-space-lg items-center">
                {/* SHA-256 Hash and Timestamp */}
                <div className="md:col-span-8 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-label-sm text-label-sm uppercase font-bold text-on-surface-variant bg-surface-container px-2 py-0.5 rounded">
                      Contrôle d&apos;intégrité &amp; Horodatage Blockchain
                    </span>
                    <span className="font-label-sm text-label-sm text-primary font-semibold flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">verified</span> Certifié non répudiable
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm font-mono text-on-surface-variant text-[11px] break-all bg-surface-container-low p-2 rounded-lg">
                    SHA-256: 7f8a9e21c3b4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Conformément à la réglementation COBAC R-2020/04 sur les services de paiement numérique et la tierce-détention fiduciaire. Les dépôts sont couverts à hauteur des plafonds légaux par le Fonds de Garantie des Dépôts en Afrique Centrale (FOGADAC).
                  </p>
                </div>

                {/* QR Code Authentication Box */}
                <div className="md:col-span-4 flex items-center justify-start md:justify-end gap-space-md bg-surface-container-low p-space-md rounded-xl">
                  {/* Inline High Contrast Decorative SVG QR Code */}
                  <div className="w-16 h-16 bg-surface-container-lowest p-1 rounded-lg flex-shrink-0 shadow-sm flex items-center justify-center">
                    <svg
                      aria-label="QR Code d'authentification"
                      className="w-full h-full text-on-surface fill-current"
                      viewBox="0 0 24 24"
                    >
                      <path d="M2 2h8v8H2V2zm2 2v4h4V4H4zm10-2h8v8h-8V2zm2 2v4h4V4h-4zM2 14h8v8H2v-8zm2 2v4h4v-4H4zm13 0h3v3h-3v-3zm0 5h5v1h-5v-1zm3-3h2v2h-2v-2zm-5-2h2v2h-2v-2zm-1 4h2v2h-2v-2zm5-11h-2v2h2V7zm-2 2h-2v2h2V9zm4-2h-1v3h1V7zM5 5h2v2H5V5zm12 0h2v2h-2V5zM5 17h2v2H5v-2z"></path>
                    </svg>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm font-bold text-on-surface">
                      Authentifier le reçu
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant text-[11px]">
                      Scannez pour vérifier l&apos;état du séquestre bancaire
                    </span>
                    <span className="font-label-sm text-label-sm text-primary font-semibold mt-1">
                      ID: TX-882310-CMR
                    </span>
                  </div>
                </div>
              </div>
            </motion.section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
