"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { useKotisStore } from "@/lib/store/kotis-store";

export default function SimulationUssdPage() {
  const router = useRouter();
  const pendingOperation = useKotisStore((s) => s.pendingOperation);
  const executeOperation = useKotisStore((s) => s.executeOperation);
  const opAmount = pendingOperation?.amount ?? 25000;
  const opTarget = pendingOperation?.targetName ?? "Fondations & Gros-œuvre";
  const opRef = pendingOperation?.reference ?? "KTS-TX-882310-CMR";
  const opOperatorLabel = pendingOperation?.channel === "orange" ? "Orange Money" : "MTN Mobile Money";
  const [pin, setPin] = useState("");
  const [step, setStep] = useState<2 | 3 | 4 | 5>(2); // 2: waiting PIN, 3: debiting, 4: crediting, 5: complete
  const [secondsLeft, setSecondsLeft] = useState(108);
  const [resendMessage, setResendMessage] = useState(false);

  useEffect(() => {
    if (step === 5 || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, secondsLeft]);

  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const progressPct = step === 5 ? 100 : Math.round((secondsLeft / 120) * 100);

  const pressDigit = (digit: string) => {
    if (step >= 3) return;
    if (pin.length < 5) {
      setPin((prev) => prev + digit);
    }
  };

  const clearPin = () => {
    if (step >= 3) return;
    setPin("");
  };

  const confirmPinSimulation = () => {
    if (step >= 3) return;
    setPin("••••");
    setStep(3);
    setTimeout(() => {
      setStep(4);
      setTimeout(() => {
        const op = pendingOperation || {
          type: "depot" as const,
          amount: 25000,
          channel: "mtn" as const,
          targetName: "Fondations & Gros-œuvre",
          reference: `KTS-TX-${Date.now().toString().slice(-6)}-CMR`,
        };
        executeOperation(op);
        setStep(5);
      }, 800);
    }, 700);
  };

  const handleResendPush = () => {
    setPin("");
    setStep(2);
    setSecondsLeft(108);
    setResendMessage(true);
    setTimeout(() => setResendMessage(false), 3000);
  };

  return (
    <AppShell>
      <div className="flex flex-col w-full relative min-h-screen bg-surface">
        {/* Underlay Dashboard Preview (Contextual background showing the active transaction context) */}
        <div className="w-full px-space-lg py-space-md opacity-35 filter blur-[2px] pointer-events-none select-none">
          <div className="grid grid-cols-12 gap-space-lg">
            <div className="col-span-8 flex flex-col gap-space-md">
              <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-md">
                <div className="flex items-center justify-between mb-space-md">
                  <div>
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">
                      Approvisionnement en cours
                    </span>
                    <h2 className="font-headline-md text-headline-md text-on-surface">
                      Dépôt par Mobile Money CEMAC
                    </h2>
                  </div>
                  <span className="px-space-sm py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm">
                    Session #882310
                  </span>
                </div>
                <div className="h-32 bg-surface-container-low rounded-xl"></div>
              </div>
              <div className="grid grid-cols-3 gap-space-md">
                <div className="h-28 bg-surface-container-lowest rounded-xl shadow-sm"></div>
                <div className="h-28 bg-surface-container-lowest rounded-xl shadow-sm"></div>
                <div className="h-28 bg-surface-container-lowest rounded-xl shadow-sm"></div>
              </div>
            </div>
            <div className="col-span-4 flex flex-col gap-space-md">
              <div className="h-64 bg-surface-container-lowest rounded-xl shadow-md"></div>
              <div className="h-40 bg-surface-container-high rounded-xl"></div>
            </div>
          </div>
        </div>

        {/* Deep Scrim & High-Precision Modal Overlay */}
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-space-md lg:p-space-lg overflow-y-auto"
          id="ussd-modal-wrapper"
          style={{ background: "rgba(15, 23, 42, 0.68)", backdropFilter: "blur(12px)" }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="relative w-full max-w-6xl bg-surface-container-lowest rounded-xl shadow-2xl overflow-hidden flex flex-col my-auto"
            style={{ maxHeight: "calc(100vh - 2.5rem)" }}
          >
            {/* Top Status Banner */}
            <div className="bg-surface-container-low px-space-lg py-space-sm flex items-center justify-between">
              <div className="flex items-center gap-space-sm">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
                </span>
                <span className="font-label-sm text-label-sm text-primary font-bold tracking-wider uppercase">
                  Passerelle Opérateur CEMAC Active • GIMAC/BEAC Sécurisé
                </span>
              </div>
              <div className="flex items-center gap-space-md">
                <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm text-primary leading-none">lock</span>
                  Chiffrement SIM 256-bit
                </span>
                <Link
                  href="/depots-retraits"
                  className="w-8 h-8 rounded-lg bg-surface-container-highest hover:bg-surface-container-high flex items-center justify-center text-on-surface transition-colors"
                >
                  <span className="material-symbols-outlined text-lg leading-none">close</span>
                </Link>
              </div>
            </div>

            {/* Header Section */}
            <div className="px-space-lg py-space-md bg-surface-container-lowest">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
                <div>
                  <div className="flex items-center gap-space-xs mb-0.5">
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed uppercase tracking-wider font-bold">
                      Sandbox &amp; Télémétrie Directe
                    </span>
                    <span className="text-outline text-xs">•</span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">Réf: #{opRef}</span>
                  </div>
                  <h1 className="font-headline-md text-headline-md text-on-surface tracking-tight">
                    Simulation &amp; Validation en direct — Prompt Push USSD
                  </h1>
                  <p className="font-body-md text-body-md text-on-surface-variant mt-0.5">
                    Validez la transaction depuis le simulateur smartphone ou suivez les instructions transmises sur votre terminal mobile physique (
                    <span className="font-semibold text-on-surface">+237 67•• •• 02</span>).
                  </p>
                </div>
                <div className="flex items-center gap-space-xs shrink-0 self-start md:self-auto bg-surface-container px-space-sm py-1.5 rounded-lg">
                  <span className="material-symbols-outlined text-primary text-base">cell_tower</span>
                  <span className="font-label-sm text-label-sm text-on-surface font-semibold">MTN Cameroon • Orange CMR</span>
                </div>
              </div>
            </div>

            {/* Main Dual-Pane Sandbox Body */}
            <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto flex-1 bg-surface-container-low">
              {/* LEFT COLUMN: Realistic Smartphone Mockup */}
              <div className="lg:col-span-5 p-space-md lg:p-space-lg flex flex-col items-center justify-center bg-surface-container">
                <div className="w-full max-w-[340px] flex flex-col items-center">
                  <div className="flex items-center justify-between w-full mb-space-xs px-2">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-bold">
                      Simulateur Combiné
                    </span>
                    <span className="font-label-sm text-label-sm text-primary flex items-center gap-1 font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                      Écran Virtuel Direct
                    </span>
                  </div>

                  {/* Phone Frame */}
                  <div className="w-full bg-inverse-surface rounded-[40px] p-3 shadow-2xl relative">
                    <div className="relative w-full bg-slate-950 rounded-[32px] overflow-hidden flex flex-col h-[520px] text-white select-none shadow-inner">
                      {/* Phone Status Bar */}
                      <div className="h-10 px-5 flex items-center justify-between text-xs font-semibold text-slate-300 relative z-20 shrink-0">
                        <span id="phone-clock">10:14</span>
                        {/* Dynamic Island / Notch */}
                        <div className="absolute left-1/2 -translate-x-1/2 top-2 h-4 w-20 bg-black rounded-full flex items-center justify-end px-2">
                          <div className="w-2 h-2 rounded-full bg-slate-800"></div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] tracking-tight text-slate-400">4G+</span>
                          <span className="material-symbols-outlined text-sm leading-none">signal_cellular_alt</span>
                          <span className="material-symbols-outlined text-sm leading-none">battery_5_bar</span>
                        </div>
                      </div>

                      {/* Phone Wallpaper / Screen Background */}
                      <div className="flex-1 relative flex flex-col justify-center px-3 py-2 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900">
                        {/* Carrier Branding Banner inside OS */}
                        <div className="absolute top-2 left-0 right-0 px-4 flex items-center justify-between opacity-60 text-[10px] uppercase font-bold text-slate-400">
                          <span>MTN-CMR</span>
                          <span>MoMo Gateway v4.2</span>
                        </div>

                        {/* USSD Push Modal Window on Phone */}
                        <div
                          className="bg-slate-900/95 backdrop-blur-xl rounded-2xl p-4 shadow-2xl flex flex-col text-slate-100 transition-all duration-300"
                          id="phone-prompt-card"
                        >
                          {step < 5 ? (
                            <>
                              <div className="flex items-center gap-2 mb-2 pb-2 bg-slate-800/40 -mx-4 -mt-4 px-4 pt-3 rounded-t-2xl">
                                <div className="w-6 h-6 rounded bg-amber-400 text-slate-950 flex items-center justify-center font-black text-xs">
                                  M
                                </div>
                                <div className="flex flex-col">
                                  <span className="text-[11px] font-bold text-amber-300 leading-tight uppercase tracking-wider">
                                    MTN Mobile Money
                                  </span>
                                  <span className="text-[9px] text-slate-400 leading-none">Demande Push USSD Prioritaire</span>
                                </div>
                              </div>
                              <p className="text-[12px] leading-relaxed text-slate-200 mb-2">
                                Approuver l&apos;opération de <strong className="text-white font-extrabold text-[13px]">{opAmount.toLocaleString("fr-FR")} FCFA</strong> ({opOperatorLabel}) pour{" "}
                                <strong className="text-amber-300 font-semibold">{opTarget}</strong> ?
                              </p>
                              <div className="bg-slate-950/60 rounded-lg p-2 mb-2 flex items-center justify-between text-[10px] text-slate-300">
                                <span>
                                  Réf : <span className="text-slate-100 font-mono">KTS-882310</span>
                                </span>
                                <span>
                                  Frais : <strong className="text-secondary-fixed">0 FCFA</strong>
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-300 mb-1.5 font-medium">
                                Entrez votre code secret PIN MoMo :
                              </div>
                              {/* Simulated Masked PIN Screen */}
                              <div className="bg-black/80 rounded-xl py-2 px-3 flex items-center justify-center gap-2 mb-3 min-h-[38px]">
                                <div className="flex items-center gap-2" id="pin-dots">
                                  {[1, 2, 3, 4, 5].map((idx) => (
                                    <span
                                      key={idx}
                                      className={`w-2.5 h-2.5 rounded-full transition-all ${
                                        step >= 3 && idx <= 4
                                          ? "bg-secondary-fixed"
                                          : idx <= pin.length
                                          ? "bg-primary-fixed-dim scale-110"
                                          : "bg-slate-700"
                                      }`}
                                      id={`dot-${idx}`}
                                    ></span>
                                  ))}
                                </div>
                                {step >= 3 && (
                                  <span className="text-[10px] text-primary-fixed-dim font-mono font-bold" id="pin-prompt-status">
                                    Validé ✓
                                  </span>
                                )}
                              </div>
                              {/* Phone Action Buttons */}
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <button
                                  className="py-2 px-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-semibold text-center transition-colors"
                                  type="button"
                                  onClick={() => router.push("/depots-retraits")}
                                >
                                  0. Annuler
                                </button>
                                <button
                                  className="py-2 px-2 bg-primary hover:bg-primary-container text-on-primary rounded-lg font-bold text-center shadow-md transition-all"
                                  type="button"
                                  onClick={confirmPinSimulation}
                                >
                                  1. Confirmer
                                </button>
                              </div>
                            </>
                          ) : (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="flex flex-col items-center justify-center text-center py-4"
                            >
                              <div className="w-12 h-12 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center mb-2 shadow-lg">
                                <span className="material-symbols-outlined text-2xl font-bold">check_circle</span>
                              </div>
                              <h4 className="font-title-md text-title-md text-white font-bold mb-1">Paiement Autorisé</h4>
                              <p className="text-[11px] text-slate-300 leading-relaxed mb-3">
                                Débit de 25 000 FCFA effectué. Kotis a crédité votre tirelire avec succès.
                              </p>
                              <div className="bg-slate-800/80 rounded-lg p-2 w-full text-[10px] text-slate-300 font-mono mb-3">
                                TX: #MTN-CMR-882310-OK
                              </div>
                              <Link
                                href="/depots-retraits/validation"
                                className="w-full py-2 px-3 bg-primary hover:bg-primary-container text-on-primary rounded-lg text-xs font-bold transition-colors"
                              >
                                Voir le reçu officiel →
                              </Link>
                            </motion.div>
                          )}
                        </div>

                        {/* USSD Interactive Keypad */}
                        <div className="mt-3 bg-slate-900/60 p-2 rounded-2xl flex flex-col gap-1.5">
                          <div className="grid grid-cols-3 gap-1.5 text-center">
                            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                              <button
                                key={d}
                                className="h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-sm font-semibold text-white active:scale-95 transition-all"
                                type="button"
                                onClick={() => pressDigit(d)}
                              >
                                {d}
                              </button>
                            ))}
                            <button
                              className="h-8 rounded-lg bg-red-950/60 hover:bg-red-900/60 text-xs font-bold text-red-300 active:scale-95 transition-all"
                              type="button"
                              onClick={clearPin}
                            >
                              Effacer
                            </button>
                            <button
                              className="h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-sm font-semibold text-white active:scale-95 transition-all"
                              type="button"
                              onClick={() => pressDigit("0")}
                            >
                              0
                            </button>
                            <button
                              className="h-8 rounded-lg bg-secondary text-on-secondary text-xs font-bold active:scale-95 transition-all"
                              type="button"
                              onClick={confirmPinSimulation}
                            >
                              Valider
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Phone Bottom Bar Home Indicator */}
                      <div className="h-4 flex items-center justify-center shrink-0">
                        <div className="w-24 h-1 bg-slate-600 rounded-full"></div>
                      </div>
                    </div>
                  </div>
                  <p className="font-body-sm text-body-sm text-outline mt-space-sm text-center">
                    Tapez votre code de test sur le pavé ou cliquez sur « Valider ».
                  </p>
                </div>
              </div>

              {/* RIGHT COLUMN: Telemetry & Real-Time Status */}
              <div className="lg:col-span-7 p-space-md lg:p-space-lg flex flex-col justify-between gap-space-lg bg-surface-container-lowest">
                {/* Live Telemetry Timeline */}
                <div className="flex flex-col gap-space-md">
                  {/* Dynamic Countdown & Session Tracker */}
                  <div className="bg-surface-container-low rounded-xl p-space-md flex items-center justify-between">
                    <div className="flex items-center gap-space-md">
                      <div className="relative w-12 h-12 flex items-center justify-center">
                        <svg className="w-12 h-12 -rotate-90 transform" viewBox="0 0 36 36">
                          <path
                            className="text-surface-container-highest"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3.5"
                          ></path>
                          <path
                            className="text-primary transition-all duration-500"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            id="countdown-progress"
                            stroke="currentColor"
                            strokeDasharray={`${progressPct}, 100`}
                            strokeLinecap="round"
                            strokeWidth="3.5"
                          ></path>
                        </svg>
                        <span
                          className={`absolute font-label-sm text-label-sm font-bold ${
                            step === 5 ? "text-primary" : "text-on-surface"
                          }`}
                          id="countdown-val"
                        >
                          {step === 5 ? "OK" : formatClock(secondsLeft)}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-title-md text-title-md text-on-surface">
                          {step === 5 ? "Transaction autorisée et séquestrée" : "En attente de validation PIN"}
                        </h3>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          {step === 5
                            ? "Fonds crédités sur votre tirelire avec succès"
                            : `Expiration de la session sécurisée opérateur dans ${secondsLeft} secondes`}
                        </p>
                      </div>
                    </div>
                    <span className="px-space-sm py-1 rounded-full bg-primary-container text-on-primary-container font-label-sm text-label-sm font-bold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-secondary-fixed animate-pulse"></span>
                      Socket Live
                    </span>
                  </div>

                  {/* Progression Steps */}
                  <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline mb-space-sm block font-bold">
                      Cycle de Vie de l&apos;Ordre
                    </span>
                    <div className="flex flex-col gap-space-sm relative">
                      {/* Step 1 */}
                      <div className="flex items-start gap-space-sm">
                        <div className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                          <span className="material-symbols-outlined text-sm font-bold">check</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-label-md text-label-md font-semibold text-on-surface">
                              Demande initiée et chiffrée
                            </span>
                            <span className="font-label-sm text-label-sm text-primary font-mono">0.3s • Validé</span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            Transaction enregistrée dans le journal d&apos;ordres Kotis et relayée à la passerelle.
                          </p>
                        </div>
                      </div>

                      {/* Step 2 */}
                      <div className="flex items-start gap-space-sm">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 shadow-sm ${
                            step >= 3 ? "bg-primary text-on-primary" : "bg-secondary text-on-secondary"
                          }`}
                          id="step-2-indicator"
                        >
                          <span className={`material-symbols-outlined text-sm font-bold ${step < 3 ? "animate-spin" : ""}`}>
                            {step >= 3 ? "check" : "refresh"}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-label-md text-label-md font-semibold text-primary">
                              Push USSD envoyé au combiné
                            </span>
                            <span className="font-label-sm text-label-sm text-secondary font-mono">
                              {step >= 3 ? "1.2s • Validé" : "1.2s • Actif"}
                            </span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface">
                            Dialogue SIM affiché sur le numéro lié (+237 67•• •• 02).{" "}
                            {step >= 3 ? "Code PIN validé." : "En attente de saisie."}
                          </p>
                        </div>
                      </div>

                      {/* Step 3 */}
                      <div
                        className={`flex items-start gap-space-sm transition-opacity ${step < 3 ? "opacity-60" : ""}`}
                        id="step-3-container"
                      >
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            step >= 4
                              ? "bg-primary text-on-primary shadow-sm"
                              : step === 3
                              ? "bg-secondary text-on-secondary shadow-sm"
                              : "bg-surface-container-highest text-on-surface-variant"
                          }`}
                          id="step-3-indicator"
                        >
                          <span className={`material-symbols-outlined text-sm ${step === 3 ? "font-bold animate-spin" : ""}`}>
                            {step >= 4 ? "check" : step === 3 ? "refresh" : "schedule"}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-label-md text-label-md font-semibold text-on-surface">
                              Débit du compte Mobile Money
                            </span>
                            <span className="font-label-sm text-label-sm text-outline font-mono">
                              {step >= 4 ? "0.8s • Validé" : step === 3 ? "En cours..." : "En attente..."}
                            </span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            Prélèvement de 25 000 FCFA sur votre portefeuille MTN MoMo.
                          </p>
                        </div>
                      </div>

                      {/* Step 4 */}
                      <div
                        className={`flex items-start gap-space-sm transition-opacity ${step < 4 ? "opacity-60" : ""}`}
                        id="step-4-container"
                      >
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            step >= 5
                              ? "bg-primary text-on-primary shadow-sm"
                              : step === 4
                              ? "bg-secondary text-on-secondary shadow-sm"
                              : "bg-surface-container-highest text-on-surface-variant"
                          }`}
                          id="step-4-indicator"
                        >
                          <span className={`material-symbols-outlined text-sm ${step === 4 ? "font-bold animate-spin" : ""}`}>
                            {step >= 5 ? "check" : step === 4 ? "refresh" : "account_balance_wallet"}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-label-md text-label-md font-semibold text-on-surface">
                              Séquestre Kotis crédité • Tirelire mise à jour
                            </span>
                            <span className="font-label-sm text-label-sm text-outline font-mono">
                              {step >= 5 ? "0.4s • Validé" : step === 4 ? "En cours..." : "En attente..."}
                            </span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            Affectation instantanée vers « Fondations &amp; Gros-œuvre ».
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Transaction Details Summary Card */}
                  <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline mb-space-xs block font-bold">
                      Détails de l&apos;Opération
                    </span>
                    <div className="grid grid-cols-2 gap-space-sm">
                      <div className="flex flex-col">
                        <span className="font-label-sm text-label-sm text-on-surface-variant">Montant net à épargner</span>
                        <span className="font-title-lg text-title-lg font-bold text-primary">25 000 FCFA</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label-sm text-label-sm text-on-surface-variant">Frais de passerelle</span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-title-md text-title-md font-bold line-through text-outline">500 FCFA</span>
                          <span className="font-label-sm text-label-sm text-secondary font-bold">Offerts (0 FCFA)</span>
                        </div>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label-sm text-label-sm text-on-surface-variant">Compte source</span>
                        <span className="font-body-md text-body-md font-semibold text-on-surface flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                          MTN MoMo (+237 677 82 31 02)
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label-sm text-label-sm text-on-surface-variant">Destination</span>
                        <span className="font-body-md text-body-md font-semibold text-on-surface truncate">
                          Projet Maison • Gros-œuvre
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Fallback & Secondary Options */}
                <div className="flex flex-col gap-space-sm bg-surface-container-low p-space-md rounded-xl">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline font-bold">
                    Assistance &amp; Canaux Manuels
                  </span>
                  <div className="flex flex-wrap items-center gap-space-sm">
                    <button
                      className="px-space-sm py-space-xs bg-surface-container-lowest hover:bg-surface-container-highest text-on-surface rounded-lg font-label-md text-label-md font-semibold shadow-sm flex items-center gap-1 transition-all"
                      type="button"
                      onClick={handleResendPush}
                    >
                      <span className="material-symbols-outlined text-base text-primary">send_to_mobile</span>
                      Renvoyer le push USSD (Flash)
                    </button>
                    <div className="px-space-sm py-space-xs bg-surface-container text-on-surface-variant rounded-lg font-label-sm text-label-sm flex items-center gap-1">
                      <span className="material-symbols-outlined text-base text-outline">dialpad</span>
                      Ou composer : <strong className="text-on-surface font-mono font-bold">*126#</strong> (MTN) ou{" "}
                      <strong className="text-on-surface font-mono font-bold">#150#</strong> (Orange)
                    </div>
                  </div>
                  {resendMessage && (
                    <span className="font-label-sm text-label-sm text-primary font-semibold">
                      Nouveau prompt Push USSD renvoyé au +237 67•• •• 02
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer & Safe Action */}
            <div className="px-space-lg py-space-md bg-surface-container-lowest flex flex-col md:flex-row items-center justify-between gap-space-md">
              <div className="flex items-center gap-space-sm text-on-surface-variant max-w-xl">
                <span className="material-symbols-outlined text-primary text-xl shrink-0">verified_user</span>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  <strong className="text-on-surface font-semibold">Certifié par la COBAC &amp; GIMAC.</strong> Kotis ne conserve jamais votre code secret PIN Mobile Money. La saisie s&apos;effectue exclusivement dans l&apos;enclave sécurisée de votre carte SIM opérateur.
                </p>
              </div>
              <div className="flex items-center gap-space-sm w-full md:w-auto shrink-0 justify-end">
                <Link
                  href="/depots-retraits"
                  className="px-space-md py-space-xs rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-md text-label-md transition-colors"
                >
                  Annuler l&apos;opération
                </Link>
                {step < 5 ? (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-space-lg py-space-sm rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-semibold shadow-md flex items-center gap-2 transition-all"
                    type="button"
                    onClick={confirmPinSimulation}
                  >
                    <span className="material-symbols-outlined text-lg">touch_app</span>
                    Simuler validation PIN (Succès immédiat)
                  </motion.button>
                ) : (
                  <Link
                    href="/depots-retraits/validation"
                    className="px-space-lg py-space-sm rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-semibold shadow-md flex items-center gap-2 transition-all"
                  >
                    <span className="material-symbols-outlined text-lg">verified</span>
                    Accéder au reçu officiel
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </AppShell>
  );
}
