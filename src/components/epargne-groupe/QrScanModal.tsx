"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface QrScanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function QrScanModal({ isOpen, onClose }: QrScanModalProps) {
  const [chunks, setChunks] = useState(["KOTIS", "OBA", "8824", "X9"]);
  const [paymentMethod, setPaymentMethod] = useState<"mtn" | "orange" | "bank">("mtn");
  const [submitting, setSubmitting] = useState(false);
  const [pushSent, setPushSent] = useState(false);
  const [toast, setToast] = useState<{ title: string; desc: string } | null>(null);

  const showToastMsg = (title: string, desc: string) => {
    setToast({ title, desc });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSubmit = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setPushSent(true);
      showToastMsg(
        "Push Mobile Envoyé",
        "Veuillez saisir votre code PIN secret sur votre téléphone pour finaliser le versement."
      );
    }, 900);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-space-md bg-inverse-surface/40 backdrop-blur-sm overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[1280px] my-auto bg-surface rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
          >
            {/* Top Bar */}
            <div className="px-space-lg py-space-md bg-surface-container-lowest border-b border-outline-variant/40 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl">qr_code_scanner</span>
                </div>
                <div>
                  <h2 className="font-title-lg text-title-lg text-on-surface font-bold">
                    Détection QR Code &amp; Déverrouillage Instantané — KOTIS-OBA-8824-X9
                  </h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    ✓ QR Code Détecté avec Succès (SHA-256 Validé) • Transaction USSD Validée #848*4#
                  </p>
                </div>
              </div>
              <button
                aria-label="Fermer"
                onClick={onClose}
                className="w-9 h-9 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-colors shrink-0"
                type="button"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="px-space-md lg:px-space-xl py-space-lg overflow-y-auto flex flex-col gap-space-xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
                {/* COLONNE GAUCHE (7 COLONNES) */}
                <div className="lg:col-span-7 flex flex-col gap-space-lg">
                  {/* Carte 1 : Code Déverrouillé + QR Détecté */}
                  <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-md flex flex-col gap-space-md relative overflow-hidden border-2 border-primary/20">
                    <div className="flex flex-wrap items-center justify-between gap-space-sm border-b border-surface-container pb-space-sm">
                      <div className="flex items-center gap-space-sm">
                        <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-sm">
                          <span className="material-symbols-outlined text-2xl">vpn_key</span>
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-label-sm text-label-sm uppercase tracking-wider font-extrabold text-primary bg-primary-fixed px-2 py-0.5 rounded-full">
                              Étape 1 sur 2
                            </span>
                            <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                              Accès Sécurisé Notarié
                            </span>
                          </div>
                          <h2 className="font-headline-sm text-headline-sm text-on-surface font-extrabold tracking-tight">
                            Saisie du Code d&apos;Invitation du Salon
                          </h2>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold shadow-sm">
                        <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        <span>Salon Actif &amp; Détecté</span>
                      </span>
                    </div>

                    {/* 4 Chunks with checkmarks */}
                    <div className="grid grid-cols-4 gap-2 sm:gap-space-sm pt-1">
                      {[
                        { label: "Préfixe ✓", val: chunks[0], max: 5 },
                        { label: "Zone ✓", val: chunks[1], max: 3 },
                        { label: "Salon N° ✓", val: chunks[2], max: 4 },
                        { label: "Clé ✓", val: chunks[3], max: 2 },
                      ].map((item, idx) => (
                        <div key={item.label} className="relative flex flex-col items-center">
                          <div className="w-full relative">
                            <input
                              className="w-full text-center font-currency-md text-currency-md uppercase tracking-widest font-extrabold py-3 px-1 rounded-xl bg-secondary-container/20 text-primary focus:outline-none ring-2 ring-primary shadow-sm border border-secondary-fixed transition-all"
                              maxLength={item.max}
                              type="text"
                              value={item.val}
                              onChange={(e) => {
                                const next = [...chunks];
                                next[idx] = e.target.value.toUpperCase();
                                setChunks(next);
                              }}
                            />
                            <span className="absolute right-2 top-2 text-primary font-bold material-symbols-outlined text-sm leading-none">
                              check_circle
                            </span>
                          </div>
                          <span className="font-label-sm text-[10px] text-primary mt-1 font-bold flex items-center gap-0.5">
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-space-sm pt-space-xs">
                      <button
                        className="flex-1 flex items-center justify-center gap-space-xs py-space-sm px-space-md bg-primary-container text-on-primary-container rounded-xl font-label-lg text-label-lg font-bold shadow-md transition-all border border-secondary-fixed"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-xl leading-none text-secondary-fixed">verified</span>
                        <span>✓ Code Déverrouillé &amp; Salon Débloqué</span>
                      </button>
                    </div>

                    {/* QR Code Détecté Panel */}
                    <div className="flex flex-col gap-space-sm p-space-md rounded-xl bg-inverse-surface text-inverse-on-surface shadow-lg mt-1">
                      <div className="flex items-center justify-between border-b border-surface-variant/30 pb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary-container">
                            <span className="material-symbols-outlined text-lg">videocam</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="font-title-md text-title-md font-bold text-on-primary">
                              Scanner QR Code d&apos;Invitation
                            </span>
                            <span className="font-body-sm text-xs text-inverse-on-surface/80">
                              Viseur optique en temps réel
                            </span>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-[10px] font-extrabold flex items-center gap-1 shadow-[0_0_20px_rgba(112,251,196,0.35)] animate-pulse">
                          <span className="material-symbols-outlined text-xs font-black">check_circle</span>
                          ✓ QR Code Détecté avec Succès !
                        </span>
                      </div>

                      <div className="relative w-full h-48 rounded-xl bg-inverse-surface/80 flex items-center justify-center overflow-hidden border border-surface-variant/30">
                        <div className="absolute inset-0 bg-primary/20 backdrop-blur-sm" />
                        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#94f6ca_1px,transparent_1px)] [background-size:16px_16px]" />
                        <div className="relative w-44 h-36 rounded-2xl border-2 border-secondary-fixed bg-inverse-surface/90 flex flex-col items-center justify-center p-2 shadow-[0_0_20px_rgba(112,251,196,0.35)] gap-1 text-center z-10">
                          <div className="w-10 h-10 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center shadow-md animate-pulse">
                            <span className="material-symbols-outlined text-2xl font-black">check</span>
                          </div>
                          <span className="font-mono font-extrabold text-xs text-secondary-fixed tracking-wider">
                            KOTIS-OBA-8824-X9
                          </span>
                          <span className="font-label-sm text-[10px] text-inverse-on-surface font-semibold">
                            Scanné avec succès ! (SHA-256 Validé)
                          </span>
                          <div className="w-full flex justify-between px-2 pt-1">
                            <span className="w-3 h-3 border-b-2 border-l-2 border-secondary-fixed rounded-bl" />
                            <span className="w-3 h-3 border-b-2 border-r-2 border-secondary-fixed rounded-br" />
                          </div>
                        </div>
                        <div className="absolute bottom-2 px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label-sm text-xs font-bold shadow-md flex items-center gap-1.5 z-10">
                          <span className="material-symbols-outlined text-xs text-secondary-fixed">verified</span>
                          <span>Capture instantanée certifiée • Clé décodée</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => showToastMsg("Import QR", "Image QR re-vérifiée : KOTIS-OBA-8824-X9")}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-variant/30 hover:bg-surface-variant/40 text-inverse-on-surface font-label-md text-xs font-semibold transition-colors"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-sm text-secondary-fixed">upload_file</span>
                            <span>Importer une image de QR code</span>
                          </button>
                        </div>
                        <button
                          className="px-3 py-1.5 rounded-lg bg-secondary-fixed text-on-secondary-fixed-variant font-label-md text-xs font-extrabold flex items-center gap-1 shadow-[0_0_20px_rgba(112,251,196,0.35)] cursor-default"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-sm font-bold">check_circle</span>
                          <span>✓ Détection confirmée (KOTIS-OBA-8824-X9)</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2 p-2.5 rounded-xl bg-primary-container text-on-primary-container text-xs font-medium border border-primary-fixed shadow-sm mt-1">
                        <span className="material-symbols-outlined text-base text-secondary-fixed flex-shrink-0">gavel</span>
                        <span>
                          <strong>Code de Salon décrypté instantanément</strong> — Projet vérifié en direct par le greffe notarial et le protocole COBAC.
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Carte 2 : Salon Déverrouillé */}
                  <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
                    <div className="w-full flex items-center justify-between p-2.5 rounded-xl bg-secondary-container text-on-secondary-container border border-primary font-label-sm text-xs font-bold shadow-sm">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-lg leading-none">qr_code_scanner</span>
                        <span>DÉVERROUILLÉ EN TEMPS RÉEL VIA SCAN QR</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-primary text-on-primary text-[10px] font-extrabold uppercase tracking-wider animate-pulse">
                        Accès Ouvert
                      </span>
                    </div>

                    <div className="flex flex-wrap items-start justify-between gap-space-sm">
                      <div className="flex items-start gap-space-md">
                        <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-sm flex-shrink-0">
                          <span className="material-symbols-outlined text-2xl">agriculture</span>
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-space-xs flex-wrap">
                            <span className="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">
                              Projet Terrain Agricole Obala
                            </span>
                            <span className="px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                              Séquestre Notarié
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-on-surface-variant font-body-sm text-body-sm mt-0.5">
                            <span className="font-mono text-xs font-semibold">Ref: #TONT-CMR-8824</span>
                            <span>•</span>
                            <span>Créé le 12 Fév 2025</span>
                          </div>
                        </div>
                      </div>

                      <div className="px-space-sm py-1.5 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex flex-col items-end">
                        <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold">
                          Rendement Séquestre
                        </span>
                        <span className="font-title-lg text-title-lg font-black leading-tight">+7.2% / an</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-space-xs">
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-bold">
                        Sélectionnez le mode de paiement
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-xs">
                        {[
                          { id: "mtn" as const, badge: "MTN", badgeBg: "bg-[#FFCC00]/20", label: "MoMo CMR" },
                          { id: "orange" as const, badge: "OM", badgeBg: "bg-[#FF7900]/20", label: "Orange Money" },
                          { id: "bank" as const, icon: "account_balance", badgeBg: "bg-surface-container-highest text-primary", label: "Virement RIB" },
                        ].map((pm) => (
                          <label
                            key={pm.id}
                            className="flex items-center gap-space-xs p-space-sm rounded-xl bg-surface-container cursor-pointer hover:bg-surface-container-high transition-all"
                          >
                            <input
                              checked={paymentMethod === pm.id}
                              onChange={() => setPaymentMethod(pm.id)}
                              className="text-primary focus:ring-primary w-4 h-4"
                              name="payment_method_qr"
                              type="radio"
                              value={pm.id}
                            />
                            <div className="flex items-center gap-2">
                              <div className={`w-7 h-7 rounded-lg ${pm.badgeBg} flex items-center justify-center font-bold text-xs text-on-surface`}>
                                {pm.icon ? (
                                  <span className="material-symbols-outlined text-sm">{pm.icon}</span>
                                ) : (
                                  pm.badge
                                )}
                              </div>
                              <span className="font-label-md text-label-md font-semibold text-on-surface">
                                {pm.label}
                              </span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="pt-space-xs flex flex-col gap-space-xs">
                      <button
                        onClick={handleSubmit}
                        disabled={submitting || pushSent}
                        className="w-full flex items-center justify-center gap-space-sm py-space-md px-space-lg bg-tertiary-fixed text-on-tertiary-fixed rounded-xl font-headline-sm text-headline-sm font-extrabold hover:bg-tertiary-fixed-dim transition-all shadow-md transform active:scale-[0.99] ring-2 ring-primary relative"
                        type="button"
                      >
                        <span className={`material-symbols-outlined text-2xl font-bold ${submitting ? "animate-spin" : "animate-pulse"}`}>
                          {submitting ? "refresh" : pushSent ? "lock_clock" : "verified"}
                        </span>
                        <span>
                          {submitting
                            ? "Initialisation du versement Mobile Money..."
                            : pushSent
                            ? "Demande Push envoyée au +237 6•• •• •• 89"
                            : "Confirmer & Verser 1 000 000 FCFA"}
                        </span>
                        {!submitting && !pushSent && (
                          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-[11px] font-bold ml-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-secondary-fixed animate-pulse" />
                            Prêt pour validation USSD
                          </span>
                        )}
                      </button>
                      {pushSent && (
                        <Link
                          href="/epargne-groupe/adhesion"
                          onClick={onClose}
                          className="w-full text-center py-2 px-4 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold hover:bg-primary-container transition-colors"
                        >
                          Accéder à l&apos;Attestation Scellée →
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                {/* COLONNE DROITE (5 COLONNES) : Confirmation USSD #848*4# Succès */}
                <div className="lg:col-span-5 flex flex-col gap-space-lg">
                  <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md relative">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-space-sm">
                        <div className="w-9 h-9 rounded-lg bg-secondary-container flex items-center justify-center text-on-secondary-container">
                          <span className="material-symbols-outlined text-xl">cell_tower</span>
                        </div>
                        <div className="flex flex-col">
                          <h2 className="font-title-lg text-title-lg text-on-surface font-bold">Canal Déconnecté USSD</h2>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            Accès direct universel sans Internet
                          </span>
                        </div>
                      </div>
                      <span className="px-space-xs py-1 rounded-full bg-surface-container text-primary font-mono text-xs font-bold">
                        *848#
                      </span>
                    </div>

                    <div className="mx-auto w-full max-w-sm rounded-[2.5rem] bg-inverse-surface p-4 text-inverse-on-surface shadow-xl flex flex-col gap-3 relative">
                      <div className="flex justify-center items-center gap-2 mb-1">
                        <div className="w-12 h-1 bg-surface-variant/30 rounded-full" />
                        <div className="w-2.5 h-2.5 rounded-full bg-surface-variant/30" />
                      </div>

                      <div className="flex justify-between items-center text-[10px] font-mono text-outline-variant px-1">
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-xs">signal_cellular_alt</span>
                          Orange CM / MTN
                        </span>
                        <span>15:42</span>
                        <span className="flex items-center gap-1">
                          100% <span className="material-symbols-outlined text-xs">battery_full</span>
                        </span>
                      </div>

                      <div className="bg-surface-container-lowest rounded-2xl p-4 text-on-surface shadow-lg flex flex-col gap-3">
                        <div className="flex items-center justify-between border-b pb-2">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-primary" />
                            <span className="font-mono text-xs font-bold text-primary">Transaction USSD Validée</span>
                          </div>
                          <span className="font-mono text-[10px] text-primary font-bold bg-primary-fixed px-1.5 py-0.5 rounded">
                            #848*4# SUCCÈS
                          </span>
                        </div>

                        <div className="font-mono text-xs text-on-surface leading-relaxed flex flex-col gap-1 bg-surface-container-low p-2.5 rounded-lg">
                          <div className="text-primary font-bold">=== KOTIS - PAIEMENT CONFIRME ===</div>
                          <div>
                            Projet: <span className="font-bold text-on-surface">Terrain Agricole Obala</span>
                          </div>
                          <div className="text-on-surface-variant font-mono text-[11px]">Ref: #TONT-CMR-8824</div>
                          <div className="text-primary font-bold">Montant débité: 1 000 000 FCFA</div>
                          <div className="text-on-surface-variant">
                            Quote-part: <strong>14.28% scellée</strong>
                          </div>
                          <div className="text-on-surface-variant text-[11px]">Fonds séquestrés en compte CARPA.</div>
                          <div className="text-on-surface-variant text-[11px]">SMS &amp; Reçu transmis au +237 699 *** 142.</div>
                          <div className="pt-1 text-on-surface font-semibold text-[11px]">Tapez 0 pour Menu Principal</div>
                        </div>

                        <div className="w-full flex items-center justify-between p-2 rounded-lg bg-secondary-fixed text-on-secondary-fixed-variant font-mono text-[11px] font-bold shadow-sm">
                          <div className="flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-sm font-bold">check_circle</span>
                            <span>Dépôt Séquestre Validé (PIN saisi)</span>
                          </div>
                          <span className="text-[10px] opacity-80">15:43</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <Link
                            href="/epargne-groupe/recu-sms"
                            onClick={onClose}
                            className="py-1.5 px-2 rounded-lg bg-surface-container text-on-surface text-[11px] font-bold hover:bg-surface-container-high transition-colors flex items-center justify-center gap-1"
                          >
                            <span className="material-symbols-outlined text-xs">sms</span>
                            <span>Reçu SMS</span>
                          </Link>
                          <button
                            onClick={onClose}
                            className="py-1.5 px-2 rounded-lg bg-primary text-on-primary text-[11px] font-bold hover:bg-primary-container transition-colors shadow-sm flex items-center justify-center gap-1"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-xs">check</span>
                            <span>Terminer session (0)</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex justify-center items-center py-1">
                        <div className="w-24 h-1 bg-surface-variant/40 rounded-full" />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 pt-space-xs">
                      <div className="flex items-start gap-space-sm p-space-xs rounded-lg bg-surface-container-low">
                        <div className="w-6 h-6 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-bold text-xs flex items-center justify-center flex-shrink-0">
                          <span className="material-symbols-outlined text-xs font-bold">check</span>
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface">
                          Confirmé avec succès via le{" "}
                          <strong className="text-primary font-semibold">Code Secret Mobile Money</strong> (Orange Money CMR).
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {toast && (
              <div className="fixed bottom-6 right-6 z-50 bg-inverse-surface text-inverse-on-surface px-space-md py-space-sm rounded-xl shadow-2xl flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-secondary-fixed text-2xl">check_circle</span>
                <div className="flex flex-col">
                  <span className="font-title-md text-title-md font-bold leading-tight">{toast.title}</span>
                  <span className="font-body-sm text-body-sm text-inverse-on-surface/80">{toast.desc}</span>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
