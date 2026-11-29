"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { joinSalon } from "@/lib/actions/salon";
import { useKotisStore } from "@/lib/store/kotis-store";

export default function InvitationPage() {
  const triggerPopup = useKotisStore((s) => s.triggerPopup);
  const [ussdStep, setUssdStep] = useState<1 | 2 | 3>(1);
  const [pinInput, setPinInput] = useState("");
  const [pinDots, setPinDots] = useState([false, false, false, false]);
  const [timeLeft, setTimeLeft] = useState(272);
  const [showSuccess, setShowSuccess] = useState(false);
  const [ussdChoice, setUssdChoice] = useState("1");

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  const formatTimer = (s: number) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  const handleKeypad = (key: string) => {
    if (ussdStep === 1) {
      if (["1", "2", "3"].includes(key)) setUssdChoice(key);
    } else if (ussdStep === 2) {
      if (key === "back") {
        const newPin = pinInput.slice(0, -1);
        setPinInput(newPin);
        setPinDots([newPin.length > 0, newPin.length > 1, newPin.length > 2, newPin.length > 3]);
      } else if (key !== "#" && pinInput.length < 4) {
        const newPin = pinInput + key;
        setPinInput(newPin);
        setPinDots([newPin.length > 0, newPin.length > 1, newPin.length > 2, newPin.length > 3]);
        if (newPin.length === 4) {
          joinSalon("TONT-CMR-8824").catch(() => {});
          setTimeout(() => {
            setUssdStep(3);
            setShowSuccess(true);
            triggerPopup({
              title: "Adhésion USSD validée",
              message: "Votre participation au salon #TONT-CMR-8824 est scellée.",
              type: "quorum",
            });
          }, 600);
        }
      }
    }
  };

  const proceedToPin = () => setUssdStep(2);

  return (
    <AppShell>
      <div className="flex flex-col w-full">
        {/* Breadcrumb & Status */}
        <div className="px-space-xl pt-space-lg pb-space-sm flex flex-col md:flex-row md:items-center justify-between gap-space-md">
          <div className="flex flex-col">
            <div className="flex items-center gap-space-xs font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
              <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
              <span>Passerelle CEMAC GIMAC • Session USSD Flash active</span>
              <span className="text-outline-variant">•</span>
              <span className="text-on-surface-variant font-medium">Session #OM-CM-8824-KW</span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight mt-1">
              Simulation Séquestre &amp; Adhésion Collective
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Projet : <span className="font-semibold text-on-surface">Acquisition Terrain Agricole Obala</span> — Collectif Nguema &amp; Associés (Réf. #TONT-CMR-8824)
            </p>
          </div>
          <div className="flex items-center gap-space-md p-space-sm rounded-xl bg-surface-container-lowest shadow-sm">
            <div className="flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
              <span className="material-symbols-outlined text-sm leading-none">satellite_alt</span>
              <span>Orange Money CM (Tier 2)</span>
            </div>
            <div className="flex flex-col text-right">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Délai d&apos;expiration</span>
              <span className={`font-title-md text-title-md font-bold ${timeLeft < 60 ? "text-error" : "text-on-surface"}`}>{formatTimer(timeLeft)}</span>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="px-space-xl py-space-md grid grid-cols-1 xl:grid-cols-12 gap-space-xl items-start">
          {/* LEFT: Phone USSD Simulator */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="xl:col-span-5 flex flex-col items-center"
          >
            {/* Phone */}
            <div className="relative w-full max-w-[390px] bg-inverse-surface rounded-[48px] p-3 shadow-2xl ring-1 ring-white/10 select-none">
              <div className="relative w-full aspect-[9/19.5] rounded-[40px] bg-surface-container-lowest overflow-hidden flex flex-col justify-between">
                <div className="absolute inset-0 bg-gradient-to-b from-surface-container-high/40 via-surface to-surface-container-low pointer-events-none" />
                {/* Status bar */}
                <div className="relative z-30 pt-3 px-6 flex items-center justify-between text-on-surface">
                  <span className="font-label-md text-label-md font-bold tracking-tight">10:28</span>
                  <div className="w-24 h-6 rounded-full bg-inverse-surface flex items-center justify-end px-2 gap-1.5 shadow-inner">
                    <span className="w-2.5 h-2.5 rounded-full bg-primary/80" />
                    <span className="w-2 h-2 rounded-full bg-tertiary-fixed" />
                  </div>
                  <div className="flex items-center gap-1.5 font-label-sm text-label-sm">
                    <span className="font-bold text-[10px]">Orange CM</span>
                    <span className="material-symbols-outlined text-xs leading-none">signal_cellular_4_bar</span>
                    <span className="material-symbols-outlined text-xs leading-none">battery_full</span>
                  </div>
                </div>

                {/* SMS preview */}
                <div className="relative z-10 px-4 pt-4 flex flex-col gap-2">
                  <div className="p-3 rounded-2xl bg-surface-container-lowest shadow-md flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-sm">sms</span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-label-sm text-label-sm font-bold text-on-surface">Orange Money Flash</span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant text-[10px]">Il y a 10s</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant text-[11px] leading-tight mt-0.5 line-clamp-2">
                        Kotis Épargne : M. Laurent Nguema vous a invité au séquestre #TONT-CMR-8824. Répondez au prompt ou composez #150*50*8824#.
                      </p>
                    </div>
                  </div>
                </div>

                {/* USSD Modal */}
                <div className="relative z-20 mx-3 my-auto p-4 rounded-3xl bg-surface-container-lowest shadow-2xl">
                  <div className="flex items-center justify-between pb-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm text-[10px] font-bold">OM CEMAC USSD</span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">Prompt Sécurisé</span>
                    </div>
                    <span className="material-symbols-outlined text-base text-primary">lock</span>
                  </div>

                  <AnimatePresence mode="wait">
                    {ussdStep === 1 && (
                      <motion.div key="step1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex flex-col font-mono text-[11px] leading-tight text-on-surface bg-surface-container-low p-3 rounded-2xl">
                        <p className="font-bold text-primary mb-1">=== INVITATION KOTIS ÉPARGNE ===</p>
                        <p className="font-semibold text-on-surface">Projet : Terrain Obala (Collectif Nguema)</p>
                        <p className="text-on-surface-variant">Quote-part : 14.3% (1 000 000 FCFA)</p>
                        <p className="text-on-surface-variant">Rôle : Co-séquestre &amp; Quorum (4/6)</p>
                        <p className="text-on-surface-variant mb-2">Frais signature : 0 FCFA (Offerts)</p>
                        <p className="font-semibold text-primary">1: Accepter &amp; Valider Adhésion</p>
                        <p>2: Consulter convention notariée</p>
                        <p>3: Refuser l&apos;invitation</p>
                        <div className="mt-3 pt-2 flex items-center justify-between">
                          <span className="text-[10px] text-on-surface-variant font-sans">Réponse :</span>
                          <span className="px-2 py-0.5 rounded bg-surface-container-lowest text-primary font-bold text-xs">{ussdChoice}</span>
                        </div>
                      </motion.div>
                    )}
                    {ussdStep === 2 && (
                      <motion.div key="step2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex flex-col font-mono text-[11px] leading-tight text-on-surface bg-surface-container-low p-3 rounded-2xl">
                        <p className="font-bold text-primary mb-1">=== CONFIRMATION DU MANDAT ===</p>
                        <p className="text-on-surface font-semibold">Montant sous-séquestre : 1 000 000 FCFA</p>
                        <p className="text-on-surface-variant">Bénéficiaire : Notaire Me Ebongue</p>
                        <p className="text-on-surface-variant mb-2">Frais Kotis : 0 FCFA (Offerts)</p>
                        <p className="mt-1 text-primary font-bold">Veuillez autoriser avec votre code secret OM :</p>
                        <div className="flex justify-center gap-2 py-2">
                          {pinDots.map((filled, i) => (
                            <span key={i} className={`w-3 h-3 rounded-full ${filled ? "bg-primary" : "bg-outline-variant"}`} />
                          ))}
                        </div>
                      </motion.div>
                    )}
                    {ussdStep === 3 && (
                      <motion.div key="step3" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-secondary-fixed/20 text-center">
                        <span className="material-symbols-outlined text-3xl text-primary">verified</span>
                        <p className="font-bold text-primary text-sm">Adhésion Confirmée !</p>
                        <p className="text-[11px] text-on-surface-variant font-mono">Ref : #OM-CEMAC-8824-OK</p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {ussdStep < 3 && (
                    <div className="grid grid-cols-2 gap-2 mt-3 pt-1">
                      <button className="py-2 px-3 rounded-xl bg-surface-container-high text-on-surface font-label-md text-label-md text-center hover:bg-surface-variant transition-colors" type="button">
                        Annuler
                      </button>
                      <button onClick={ussdStep === 1 ? proceedToPin : undefined}
                        className="py-2 px-3 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold text-center hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm" type="button">
                        {ussdStep === 1 ? `Envoyer (${ussdChoice})` : "Confirmer PIN"}
                      </button>
                    </div>
                  )}
                </div>

                {/* Keypad */}
                <div className="relative z-20 pb-4 px-6 pt-1 bg-surface-container-lowest/80 backdrop-blur-md">
                  <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto">
                    {["1","2","3","4","5","6","7","8","9","#","0","back"].map((key) => (
                      <button key={key} onClick={() => handleKeypad(key)} type="button"
                        className={`h-10 rounded-2xl font-title-md text-title-md font-bold flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors ${
                          key === "#" || key === "back" ? "bg-surface-container-high text-on-surface-variant" : "bg-surface-container text-on-surface"}`}>
                        {key === "back" ? <span className="material-symbols-outlined text-sm">backspace</span> : key}
                      </button>
                    ))}
                  </div>
                  <div className="w-28 h-1 bg-on-surface-variant/30 rounded-full mx-auto mt-3" />
                </div>
              </div>
            </div>

            <div className="mt-space-sm flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
              <span className="material-symbols-outlined text-sm text-primary">touch_app</span>
              <span>Simulateur dynamique en temps réel — Cliquez sur le pavé ou les boutons démo</span>
            </div>
          </motion.div>

          {/* RIGHT: Telemetry & Audit */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="xl:col-span-7 flex flex-col gap-space-lg"
          >
            {/* Target Identity Card */}
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between pb-space-sm">
                <div className="flex items-center gap-space-sm">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-full bg-secondary-container flex items-center justify-center">
                      <span className="material-symbols-outlined text-2xl text-primary-container">person</span>
                    </div>
                    <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center text-on-primary">
                      <span className="material-symbols-outlined text-xs">verified</span>
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <h2 className="font-title-lg text-title-lg text-on-surface">Mme Jeanne Wandji</h2>
                      <span className="px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">Tier 2 CEMAC</span>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">Avocate d&apos;affaires &amp; Juriste associée — Barreau du Cameroun</span>
                    <span className="font-label-sm text-label-sm text-primary font-mono mt-0.5">+237 699 45 12 80 (SIM Orange Money Validée)</span>
                  </div>
                </div>
                <div className="hidden sm:flex flex-col items-end">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Protocole Réseau</span>
                  <span className="font-title-md text-title-md font-bold text-primary">USSD Class-0 Push</span>
                  <span className="font-label-sm text-label-sm text-secondary font-medium">Session #OM-CM-8824</span>
                </div>
              </div>

              {/* Metric Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm">
                {[
                  { label: "Apport en capital", value: "1 000 000", unit: "FCFA", color: "text-on-surface" },
                  { label: "Quote-part", value: "14.28%", unit: "sur 7 000 000 FCFA", color: "text-secondary" },
                  { label: "Statut Quorum", value: "4 sur 6", unit: "Majorité 66.7%", color: "text-primary" },
                  { label: "Rendement Kotis", value: "+7.2%", unit: "+62 000 FCFA/an", color: "text-tertiary" },
                ].map((m) => (
                  <div key={m.label} className="p-space-sm rounded-xl bg-surface-container-low flex flex-col">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">{m.label}</span>
                    <span className={`font-currency-md text-currency-md font-bold ${m.color} mt-1`}>{m.value}</span>
                    <span className="font-body-sm text-body-sm text-[11px] text-on-surface-variant">{m.unit}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Legal Escrow Card */}
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-primary">gavel</span>
                  <h3 className="font-title-md text-title-md text-on-surface font-bold">Mandat de Co-séquestre &amp; Droits Notariés</h3>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm font-semibold">Étude Me Ebongue — Yaoundé</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md text-on-surface">
                <div className="p-space-md rounded-xl bg-surface flex items-start gap-space-sm">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-base">draw</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-lg text-label-lg font-bold text-on-surface">Double Signature Conjointe</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Tout décaissement envers le vendeur foncier requiert l&apos;aval électronique de Mme Wandji et de M. Nguema.</p>
                  </div>
                </div>
                <div className="p-space-md rounded-xl bg-surface flex items-start gap-space-sm">
                  <div className="w-8 h-8 rounded-lg bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-base">security</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-lg text-label-lg font-bold text-on-surface">Séquestre Bancaire Garanti</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Fonds cantonnés sur le compte sous-séquestre Kotis auprès d&apos;une banque partenaire agréée COBAC.</p>
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col gap-2">
                <div className="flex items-center justify-between font-label-sm text-label-sm">
                  <span className="text-on-surface font-bold">Capital Sécurisé du Collectif (Terrain Obala)</span>
                  <span className="text-primary font-bold">5 000 000 FCFA sur 7 000 000 FCFA (71.4%)</span>
                </div>
                <div className="w-full h-3 rounded-full bg-surface-container-high overflow-hidden flex">
                  <div className="h-full bg-primary" style={{ width: "71.4%" }} />
                  <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1.5 }}
                    className="h-full bg-tertiary-fixed" style={{ width: "14.3%" }} />
                </div>
                <div className="flex items-center justify-between text-[11px] text-on-surface-variant mt-1">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-primary inline-block" /> 4 souscripteurs validés</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-tertiary-fixed inline-block" /> Part Mme Wandji en attente (+14.3%)</span>
                  <span>Reste: 1 000 000 FCFA</span>
                </div>
              </div>
            </div>

            {/* Audit Trail */}
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-sm">
              <div className="flex items-center justify-between pb-space-xs">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-primary">receipt_long</span>
                  <h3 className="font-title-md text-title-md text-on-surface font-bold">Journal d&apos;Événements &amp; Protocole SHA-256</h3>
                </div>
                <span className="font-mono text-label-sm text-label-sm text-on-surface-variant">Latence totale : 1.84s</span>
              </div>
              {[
                { dot: "bg-primary", title: "Émission du mandat par Laurent Nguema", sub: "Signature HMAC certifiée — Réf #MND-8824-LN", time: "10:28:15.102" },
                { dot: "bg-primary", title: "Acheminement Passerelle Orange Money CEMAC", sub: "Handshake GIMAC validé, acquittement nœud Douala", time: "10:28:17.024" },
                { dot: "bg-tertiary-fixed animate-ping", title: "Dialogue USSD Flash affiché sur terminal +237 699 45 12 80", sub: "Acquittement réseau radio reçu — En attente du choix utilisateur", time: "10:28:19.418" },
              ].map((ev, i) => (
                <div key={i} className="flex items-start gap-space-sm py-2">
                  <span className={`w-2 h-2 rounded-full ${ev.dot} mt-1.5 shrink-0`} />
                  <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between">
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md font-semibold text-on-surface">{ev.title}</span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant text-xs">{ev.sub}</span>
                    </div>
                    <span className="font-mono text-label-sm text-label-sm text-on-surface-variant">{ev.time}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Controls */}
            <div className="p-space-lg rounded-2xl bg-surface-container-high/60 shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-on-surface-variant">Console de test interactive</span>
                <span className="font-label-sm text-label-sm text-primary font-bold">Simulateur bancaire actif</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
                <button onClick={proceedToPin} className="flex items-center justify-center gap-space-xs py-space-sm px-space-md bg-primary text-on-primary rounded-xl font-label-md text-label-md font-semibold hover:bg-primary-container hover:text-on-primary-container transition-all shadow-sm" type="button">
                  <span className="material-symbols-outlined text-base">check_circle</span>
                  <span>Simuler Saisie PIN Jeanne</span>
                </button>
                <button onClick={() => { setUssdStep(1); setPinInput(""); setPinDots([false,false,false,false]); setTimeLeft(272); }} className="flex items-center justify-center gap-space-xs py-space-sm px-space-md bg-surface-container-lowest text-on-surface rounded-xl font-label-md text-label-md font-semibold hover:bg-surface-variant transition-all shadow-sm" type="button">
                  <span className="material-symbols-outlined text-base">refresh</span>
                  <span>Renvoyer le Push USSD</span>
                </button>
                <button className="flex items-center justify-center gap-space-xs py-space-sm px-space-md bg-surface-container-lowest text-on-surface rounded-xl font-label-md text-label-md font-semibold hover:bg-surface-variant transition-all shadow-sm" type="button">
                  <span className="material-symbols-outlined text-base">description</span>
                  <span>Avenant Légal (PDF)</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Success banner */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: 50, x: 20 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed bottom-6 right-6 max-w-md p-space-md rounded-2xl bg-primary text-on-primary shadow-2xl z-50"
            >
              <div className="flex items-start gap-space-sm">
                <div className="w-10 h-10 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-xl">verified</span>
                </div>
                <div className="flex flex-col flex-1">
                  <h4 className="font-title-md text-title-md font-bold leading-tight">Adhésion Confirmée avec Succès !</h4>
                  <p className="font-body-sm text-body-sm text-on-primary-container mt-1">
                    Mme Jeanne Wandji a validé son mandat de co-séquestre. 1 000 000 FCFA ont été cantonnés sur le compte séquestre #TONT-CMR-8824.
                  </p>
                  <div className="mt-2 pt-2 flex items-center justify-between text-xs text-on-primary-container/80">
                    <span>Réf Transaction : #OM-CEMAC-8824-OK</span>
                    <button onClick={() => setShowSuccess(false)} className="font-bold underline text-on-primary" type="button">Fermer</button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
