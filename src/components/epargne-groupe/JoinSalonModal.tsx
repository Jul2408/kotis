"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface JoinSalonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenQrModal?: () => void;
}

export default function JoinSalonModal({ isOpen, onClose, onOpenQrModal }: JoinSalonModalProps) {
  const [chunks, setChunks] = useState(["KOTIS", "OBA", "8824", "X9"]);
  const [paymentMethod, setPaymentMethod] = useState<"mtn" | "orange" | "bank">("mtn");
  const [ussdInput, setUssdInput] = useState("1");
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [pushSent, setPushSent] = useState(false);
  const [showQrPanel, setShowQrPanel] = useState(true);
  const [toast, setToast] = useState<{ title: string; desc: string } | null>(null);

  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];
  const salonCardRef = useRef<HTMLDivElement>(null);

  const showToastMsg = (title: string, desc: string) => {
    setToast({ title, desc });
    setTimeout(() => setToast(null), 4000);
  };

  const handleChunkChange = (idx: number, val: string, maxLen: number) => {
    const next = [...chunks];
    next[idx] = val.toUpperCase();
    setChunks(next);
    if (val.length >= maxLen && idx < 3) {
      inputRefs[idx + 1].current?.focus();
      inputRefs[idx + 1].current?.select();
    }
  };

  const handlePaste = () => {
    setChunks(["KOTIS", "OBA", "8824", "X9"]);
    showToastMsg("Code Collé", "Code KOTIS-OBA-8824-X9 inséré avec succès.");
  };

  const handleReset = () => {
    setChunks(["", "", "", ""]);
    setVerified(false);
    inputRefs[0].current?.focus();
  };

  const handleVerify = () => {
    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      setVerified(true);
      showToastMsg("Salon Déverrouillé", "Le séquestre #TONT-CMR-8824 a été confirmé conforme.");
      salonCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 700);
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

  const handleUssdSend = () => {
    showToastMsg("Session USSD Validée", "Ordre de débit USSD class-0 initié. Réponse reçue sous 3 secondes.");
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
                <div className="w-9 h-9 rounded-xl bg-primary text-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl">dialpad</span>
                </div>
                <div>
                  <h2 className="font-title-lg text-title-lg text-on-surface font-bold">
                    Rejoindre un Salon d&apos;Épargne Séquestrée (Code &amp; USSD *848#)
                  </h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Espace Invité &amp; Souscription Sécurisée — Mme Jeanne Wandji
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
              {/* Navigation contextuelle & Titre */}
              <div className="flex flex-col gap-space-md">
                <div className="flex flex-wrap items-center justify-between gap-space-md">
                  <nav aria-label="Breadcrumb" className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md">
                    <span className="hover:text-primary transition-colors cursor-pointer">Accueil</span>
                    <span className="material-symbols-outlined text-sm leading-none text-outline-variant">chevron_right</span>
                    <span className="hover:text-primary transition-colors cursor-pointer">Épargne de Groupe</span>
                    <span className="material-symbols-outlined text-sm leading-none text-outline-variant">chevron_right</span>
                    <span className="text-on-surface font-semibold">Rejoindre un Salon Collectif</span>
                  </nav>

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

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
                  <div className="max-w-3xl">
                    <div className="inline-flex items-center gap-2 px-space-xs py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-label-sm font-bold uppercase tracking-wider mb-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                      Espace Invité &amp; Souscription Sécurisée
                    </div>
                    <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                      Rejoindre un Salon d&apos;Épargne Séquestrée
                    </h1>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">
                      Saisissez votre clé d&apos;accès alphanumérique unique ou composez le code USSD universel{" "}
                      <span className="font-bold text-on-surface">*848#</span> pour intégrer une tontine rotative ou un séquestre notarié avec vote démocratique.
                    </p>
                  </div>

                  <div className="flex items-center gap-space-sm p-space-sm rounded-xl bg-surface-container-lowest shadow-sm self-start md:self-auto">
                    <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-title-md text-title-md">
                      JW
                    </div>
                    <div className="flex flex-col pr-space-xs">
                      <span className="font-label-sm text-label-sm text-on-surface-variant leading-none">Invité identifié</span>
                      <span className="font-title-md text-title-md text-on-surface font-semibold leading-tight">
                        Mme Jeanne Wandji
                      </span>
                      <span className="font-label-sm text-label-sm text-primary font-medium flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" /> KYC Mobile Validé
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section Principale : 2 Colonnes */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
                {/* COLONNE GAUCHE (7 COLONNES) */}
                <div className="lg:col-span-7 flex flex-col gap-space-lg">
                  {/* Carte 1 : Formulaire Saisie Code Salon */}
                  <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-md flex flex-col gap-space-md relative overflow-hidden border-2 border-primary/20">
                    <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-primary-fixed-dim/30 blur-2xl pointer-events-none" />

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

                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-space-sm py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold shadow-sm">
                          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                          <span>Salon Actif &amp; Détecté</span>
                        </span>
                        <span className="hidden sm:inline-flex items-center gap-1 px-space-xs py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-bold">
                          <span className="material-symbols-outlined text-xs leading-none">timer</span>
                          Valable 72h
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-space-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface font-bold flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-base text-primary">pin</span>
                          <span>Code d&apos;invitation (Reçu par SMS / E-mail / WhatsApp)</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={handlePaste}
                            className="text-primary hover:text-primary-container font-semibold font-label-sm text-label-sm normal-case flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-lg transition-colors"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-sm leading-none">content_paste</span>
                            <span>Coller le code</span>
                          </button>
                          <button
                            onClick={handleReset}
                            className="text-on-surface-variant hover:text-error font-medium font-label-sm text-label-sm normal-case flex items-center gap-1 px-2 py-1 rounded-lg transition-colors"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-sm leading-none">restart_alt</span>
                            <span>Effacer</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-2 sm:gap-space-sm pt-1">
                        {[
                          { label: "Préfixe", placeholder: "KOTIS", max: 5 },
                          { label: "Zone", placeholder: "OBA", max: 3 },
                          { label: "Salon N°", placeholder: "8824", max: 4 },
                          { label: "Clé", placeholder: "X9", max: 2 },
                        ].map((field, idx) => (
                          <div key={field.label} className="relative flex flex-col items-center">
                            <input
                              ref={inputRefs[idx]}
                              className="w-full text-center font-currency-md text-currency-md uppercase tracking-widest font-extrabold py-3 px-1 rounded-xl bg-surface-container-low text-primary focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary shadow-sm border border-outline-variant/40 transition-all"
                              maxLength={field.max}
                              placeholder={field.placeholder}
                              type="text"
                              value={chunks[idx]}
                              onChange={(e) => handleChunkChange(idx, e.target.value, field.max)}
                            />
                            <span className="font-label-sm text-[10px] text-on-surface-variant mt-1 font-semibold">
                              {field.label}
                            </span>
                            {idx < 3 && (
                              <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 text-outline-variant font-black text-xl z-10 hidden sm:block pointer-events-none">
                                -
                              </span>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-container-low mt-1">
                        <div className="flex items-center gap-2 text-body-sm font-medium text-primary">
                          <span className="material-symbols-outlined text-lg text-primary">verified</span>
                          <span>
                            Format détecté &amp; cryptographiquement scellé :{" "}
                            <strong>Protocole CEMAC Escrow #TONT-CMR-8824</strong>
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-sm text-[11px] font-bold">
                          Conforme COBAC
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-space-sm pt-space-xs">
                      <button
                        onClick={handleVerify}
                        disabled={verifying}
                        className={`flex-1 flex items-center justify-center gap-space-xs py-space-sm px-space-md rounded-xl font-label-lg text-label-lg font-bold shadow-sm transition-all transform active:scale-[0.99] ${
                          verified
                            ? "bg-secondary text-on-secondary"
                            : "bg-primary text-on-primary hover:bg-primary-container"
                        }`}
                        type="button"
                      >
                        <span className={`material-symbols-outlined text-xl leading-none ${verifying ? "animate-spin" : ""}`}>
                          {verifying ? "refresh" : verified ? "check_circle" : "lock_open"}
                        </span>
                        <span>
                          {verifying
                            ? "Vérification auprès de la banque..."
                            : verified
                            ? "Salon Vérifié & Déverrouillé"
                            : "Valider le Code & Déverrouiller"}
                        </span>
                      </button>

                      <button
                        onClick={() => setShowQrPanel((v) => !v)}
                        className="flex items-center justify-center gap-space-xs py-space-sm px-space-md bg-surface-container-high text-on-surface rounded-xl font-label-lg text-label-lg font-bold hover:bg-surface-container-highest shadow-sm transition-colors border border-outline-variant/30"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-xl leading-none text-primary">qr_code_scanner</span>
                        <span>{showQrPanel ? "Masquer Scanner QR" : "Ouvrir Scanner QR"}</span>
                      </button>
                    </div>

                    {/* Scanner QR intégré */}
                    {showQrPanel && (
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
                          <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-[10px] font-bold animate-pulse">
                            Caméra active
                          </span>
                        </div>

                        <div className="relative w-full h-48 rounded-xl bg-inverse-surface/80 flex items-center justify-center overflow-hidden border border-surface-variant/30">
                          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#94f6ca_1px,transparent_1px)] [background-size:16px_16px]" />
                          <div className="relative w-36 h-36 rounded-2xl border-2 border-primary-fixed flex flex-col items-center justify-between p-2 shadow-[0_0_20px_rgba(112,251,196,0.35)]">
                            <div className="w-full flex justify-between">
                              <span className="w-4 h-4 border-t-2 border-l-2 border-secondary-fixed rounded-tl" />
                              <span className="w-4 h-4 border-t-2 border-r-2 border-secondary-fixed rounded-tr" />
                            </div>
                            <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-secondary-fixed to-transparent animate-pulse shadow-sm" />
                            <span className="material-symbols-outlined text-4xl text-secondary-fixed/40">qr_code_2</span>
                            <div className="w-full flex justify-between">
                              <span className="w-4 h-4 border-b-2 border-l-2 border-secondary-fixed rounded-bl" />
                              <span className="w-4 h-4 border-b-2 border-r-2 border-secondary-fixed rounded-br" />
                            </div>
                          </div>
                          <div className="absolute bottom-2 px-3 py-1 rounded-full bg-inverse-surface/90 backdrop-blur-sm text-inverse-on-surface font-label-sm text-xs font-medium border border-outline-variant/30 flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-xs text-secondary-fixed">center_focus_strong</span>
                            <span>Alignez le QR code reçu dans le viseur</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => showToastMsg("Import QR", "Image QR décodée : KOTIS-OBA-8824-X9")}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-variant/30 hover:bg-surface-variant/40 text-inverse-on-surface font-label-md text-xs font-semibold transition-colors"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-sm text-secondary-fixed">upload_file</span>
                              <span>Importer une image de QR code</span>
                            </button>
                            <button
                              onClick={() => showToastMsg("Caméra", "Basculement vers caméra arrière")}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-variant/30 hover:bg-surface-variant/40 text-inverse-on-surface font-label-md text-xs font-semibold transition-colors"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-sm">flip_camera_ios</span>
                              <span>Changer de caméra</span>
                            </button>
                          </div>
                          <button
                            onClick={() => {
                              if (onOpenQrModal) {
                                onClose();
                                onOpenQrModal();
                              } else {
                                handleVerify();
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-md text-xs font-bold transition-colors flex items-center gap-1"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-sm">check_circle</span>
                            <span>Simuler Détection QR</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Carte 2 : Fiche Dynamique du Salon Détecté */}
                  <div ref={salonCardRef} className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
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

                    <div className="h-px w-full bg-surface-container" />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                      <div className="p-space-sm rounded-xl bg-surface-container-low flex items-center gap-space-sm">
                        <img
                          alt="Laurent Nguema"
                          className="w-10 h-10 rounded-full object-cover shadow-sm"
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuAfGUkmeKH4RBvVaW5xxgaHwWqZmPa85AzZAFwwoGyXtsXVn9JFHO1wtiridLXA6dbn0fAL1pvML0aqGX-TrfAk5S9oJsqNrzBNiazIGt4v8nldi64ac0v4AqonB0XC578OXBq49LxB2UD5Xw91XClLE48pyk28Ec4-XEWhLQ12-vXmqNXNW9wMJz4ckEfU84_ovd6KBdseUHswl19m-6mmeXHsO9s-WdNHLac4_g"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                            Initiateur / Mandataire
                          </span>
                          <span className="font-title-md text-title-md text-on-surface font-bold truncate">
                            Laurent Nguema
                          </span>
                          <span className="font-label-sm text-label-sm text-primary font-semibold flex items-center gap-1">
                            <span className="material-symbols-outlined text-xs leading-none">verified</span> Tier 2 Vérifié
                          </span>
                        </div>
                      </div>

                      <div className="p-space-sm rounded-xl bg-surface-container-low flex items-center gap-space-sm">
                        <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-primary-container">
                          <span className="material-symbols-outlined text-xl">gavel</span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                            Officier Séquestre
                          </span>
                          <span className="font-title-md text-title-md text-on-surface font-bold truncate">
                            Étude Me Ebongue
                          </span>
                          <span className="font-label-sm text-label-sm text-on-surface-variant truncate">
                            Barreau de Yaoundé (CMR)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-space-md rounded-xl bg-surface-container-high flex flex-col gap-space-sm">
                      <div className="flex flex-wrap items-center justify-between gap-space-xs">
                        <span className="font-label-md text-label-md text-on-surface font-bold uppercase tracking-wider">
                          Modalités d&apos;intégration
                        </span>
                        <span className="font-label-sm text-label-sm font-semibold px-2 py-0.5 rounded-full bg-surface-container-lowest text-on-surface">
                          Reste 2 places sur 7
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm text-left">
                        <div className="flex flex-col p-space-xs rounded-lg bg-surface-container-lowest">
                          <span className="font-label-sm text-label-sm text-on-surface-variant">Apport Requis</span>
                          <span className="font-currency-md text-currency-md font-extrabold text-primary">
                            1 000 000 <span className="text-xs font-semibold">FCFA</span>
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">Versement unique</span>
                        </div>
                        <div className="flex flex-col p-space-xs rounded-lg bg-surface-container-lowest">
                          <span className="font-label-sm text-label-sm text-on-surface-variant">Quote-Part Accordée</span>
                          <span className="font-currency-md text-currency-md font-extrabold text-on-surface">14.28%</span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">1 part sur 7 co-indivis</span>
                        </div>
                        <div className="flex flex-col p-space-xs rounded-lg bg-surface-container-lowest">
                          <span className="font-label-sm text-label-sm text-on-surface-variant">Quorum Décisionnel</span>
                          <span className="font-currency-md text-currency-md font-extrabold text-on-surface">
                            4 / 6 <span className="text-xs font-semibold">Voix</span>
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">Majorité qualifiée (66.7%)</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1 mt-1">
                        <div className="flex justify-between items-center text-xs font-medium text-on-surface">
                          <span>
                            Capital réuni : <strong className="font-bold">5 000 000 FCFA</strong>
                          </span>
                          <span>
                            Cible totale : <strong className="font-bold">7 000 000 FCFA</strong>
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-primary to-secondary-container rounded-full"
                            style={{ width: "71.4%" }}
                          />
                        </div>
                        <p className="font-label-sm text-label-sm text-on-surface-variant flex items-center justify-between">
                          <span>5 membres déjà validés</span>
                          <span className="text-primary font-bold">71.4% complété</span>
                        </p>
                      </div>
                    </div>

                    <div className="p-space-sm rounded-xl bg-surface-container-low flex items-start gap-space-sm">
                      <span className="material-symbols-outlined text-primary-container text-xl mt-0.5">policy</span>
                      <div className="flex flex-col text-on-surface">
                        <span className="font-label-md text-label-md font-bold">
                          Protocole de Double Séquestre Numérique
                        </span>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                          En intégrant ce salon, vos fonds sont cantonnés sous séquestre bancaire. Aucun transfert ni paiement au vendeur du terrain agricole ne pourra s&apos;effectuer sans le vote numérique conjoint d&apos;au moins 4 membres et la contre-signature de l&apos;Étude notariale.
                        </p>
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
                              name="payment_method"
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
                        className="w-full flex items-center justify-center gap-space-sm py-space-md px-space-lg bg-tertiary-fixed text-on-tertiary-fixed rounded-xl font-headline-sm text-headline-sm font-extrabold hover:bg-tertiary-fixed-dim transition-all shadow-md transform active:scale-[0.99]"
                        type="button"
                      >
                        <span className={`material-symbols-outlined text-2xl font-bold ${submitting ? "animate-spin" : ""}`}>
                          {submitting ? "refresh" : pushSent ? "lock_clock" : "verified"}
                        </span>
                        <span>
                          {submitting
                            ? "Initialisation du versement Mobile Money..."
                            : pushSent
                            ? "Demande Push envoyée au +237 6•• •• •• 89"
                            : "Confirmer & Verser 1 000 000 FCFA"}
                        </span>
                      </button>

                      {pushSent && (
                        <Link
                          href="/epargne-groupe/adhesion"
                          onClick={onClose}
                          className="w-full text-center py-2 px-4 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold hover:bg-primary-container transition-colors"
                        >
                          Voir la Confirmation d&apos;Adhésion &amp; Quorum Scellé →
                        </Link>
                      )}

                      <p className="font-label-sm text-label-sm text-center text-on-surface-variant flex items-center justify-center gap-1">
                        <span className="material-symbols-outlined text-sm text-primary">lock</span>
                        Transaction chiffrée SSL 256-bit • Révocation sous 24h sans pénalité
                      </p>
                    </div>
                  </div>
                </div>

                {/* COLONNE DROITE (5 COLONNES) : Canal USSD */}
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

                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Idéal sur tout téléphone 2G/3G/4G (feature phones ou smartphones) en zone périurbaine ou rurale. Zéro frais de données mobiles.
                    </p>

                    {/* Simulateur Mobile USSD */}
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
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                            <span className="font-mono text-xs font-bold text-primary">Session USSD Active</span>
                          </div>
                          <span className="font-mono text-[10px] text-on-surface-variant">#848*4#</span>
                        </div>

                        <div className="font-mono text-xs text-on-surface leading-relaxed flex flex-col gap-1 bg-surface-container-low p-2.5 rounded-lg">
                          <div className="text-primary font-bold">=== KOTIS REJOINDRE SALON ===</div>
                          <div>
                            Code détecté : <span className="font-bold text-on-surface">KOTIS-OBA-8824-X9</span>
                          </div>
                          <div className="text-on-surface-variant">Projet: Terrain Agricole Obala</div>
                          <div className="text-on-surface-variant">Montant: 1 000 000 FCFA</div>
                          <div className="pt-1 text-on-surface font-semibold">1: Valider adhésion &amp; Payer</div>
                          <div className="text-on-surface font-semibold">2: Écouter vocal (FR/ENG/Douala)</div>
                          <div className="text-on-surface font-semibold">3: Annuler</div>
                        </div>

                        <input
                          className="w-full text-center font-mono font-bold text-base py-1 px-2 rounded-lg bg-surface-container text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                          type="text"
                          value={ussdInput}
                          onChange={(e) => setUssdInput(e.target.value)}
                        />

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            onClick={() => setUssdInput("")}
                            className="py-1.5 px-3 rounded-lg bg-surface-container text-on-surface-variant text-xs font-bold hover:bg-surface-container-high transition-colors"
                            type="button"
                          >
                            Annuler
                          </button>
                          <button
                            onClick={handleUssdSend}
                            className="py-1.5 px-3 rounded-lg bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-colors shadow-sm"
                            type="button"
                          >
                            Envoyer
                          </button>
                        </div>
                      </div>

                      <div className="flex justify-center items-center py-1">
                        <div className="w-24 h-1 bg-surface-variant/40 rounded-full" />
                      </div>
                    </div>

                    {/* Guide pas à pas USSD */}
                    <div className="flex flex-col gap-space-xs pt-space-xs">
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-bold">
                        Marche à suivre sur votre clavier d&apos;appel
                      </span>
                      <div className="flex flex-col gap-2">
                        <div className="flex items-start gap-space-sm p-space-xs rounded-lg bg-surface-container-low">
                          <div className="w-6 h-6 rounded-full bg-primary-fixed text-primary font-bold text-xs flex items-center justify-center flex-shrink-0">
                            1
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface">
                            Composez <strong className="text-primary font-mono">*848#</strong> puis tapez{" "}
                            <strong className="font-mono">4</strong> pour <em>&quot;Rejoindre un Salon&quot;</em>.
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
                        <div className="flex items-start gap-space-sm p-space-xs rounded-lg bg-surface-container-low">
                          <div className="w-6 h-6 rounded-full bg-primary-fixed text-primary font-bold text-xs flex items-center justify-center flex-shrink-0">
                            3
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface">
                            Confirmez avec votre{" "}
                            <strong className="text-on-surface font-semibold">Code Secret Mobile Money</strong> (Orange ou MTN).
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-space-sm rounded-xl bg-surface-container flex items-center justify-between">
                      <div className="flex items-center gap-space-xs">
                        <span className="material-symbols-outlined text-primary text-xl">support_agent</span>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md font-bold text-on-surface">Besoin d&apos;aide vocale ?</span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">Ligne verte gratuite 24/7</span>
                        </div>
                      </div>
                      <a
                        className="px-space-sm py-1 rounded-lg bg-primary-container text-on-primary font-mono text-sm font-bold hover:bg-primary transition-colors"
                        href="tel:8484"
                      >
                        Appelez le 8484
                      </a>
                    </div>
                  </div>

                  {/* Mini-fiche terrain agricole Obala */}
                  <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-xs overflow-hidden">
                    <div className="relative w-full h-36 rounded-lg overflow-hidden bg-surface-container">
                      <img
                        alt="Terrain agricole Obala Cameroun"
                        className="w-full h-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCLnbFcqr667O3P3ieD10XDvyoOPv01UeWuv3y_WUffqUD8I_SOaC8linqPMmPTOP8vlo1zrhEsJXJenkOMrMikOcyoPjQftF1cFSqAZKyrctwpS5v3zXIJxAs1iuRpIOE0QGHeQt-YQH6xEM0pfMeUCcpsC3SQarChHCQsry5AdBZZFBOCiHUQrl-aAiFr1hFLCWXmbEt5i9CcqhHazilMDEpcEVqsnXfF7aVPlw"
                      />
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-inverse-surface/80 backdrop-blur-sm text-inverse-on-surface font-label-sm text-label-sm font-semibold">
                        Obala, Région du Centre (CMR)
                      </div>
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-bold flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">verified</span> Titre Foncier N° 4412/L
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-on-surface-variant pt-1">
                      <span>
                        Surface : <strong>5,5 Hectares sécurisés</strong>
                      </span>
                      <span>
                        Usage : <strong>Agropastoral &amp; Maraîcher</strong>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section Inférieure : Garanties Juridiques */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md pt-space-xs">
                <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-xs">
                  <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary mb-1">
                    <span className="material-symbols-outlined text-2xl">account_balance</span>
                  </div>
                  <h3 className="font-title-md text-title-md text-on-surface font-bold">Séquestre Bancaire Garanti</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Vos fonds sont cantonnés sur un compte fiduciaire séquestré auprès d&apos;une banque partenaire agréée COBAC. Aucun intermédiaire ne peut détourner l&apos;épargne.
                  </p>
                </div>

                <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-xs">
                  <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary mb-1">
                    <span className="material-symbols-outlined text-2xl">how_to_vote</span>
                  </div>
                  <h3 className="font-title-md text-title-md text-on-surface font-bold">Gouvernance Démocratique</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Chaque membre dispose d&apos;une clé de vote électronique certifiée SHA-256. Chaque dépense nécessite un quorum qualifié validé par l&apos;ensemble des souscripteurs.
                  </p>
                </div>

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
