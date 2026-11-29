"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InviteModal({ isOpen, onClose }: InviteModalProps) {
  const [apport, setApport] = useState(1000000);
  const [dilutionMode, setDilutionMode] = useState<"expand" | "fixed">("expand");
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const baseCapital = 6000000;
  const newTotal = dilutionMode === "expand" ? baseCapital + apport : baseCapital;

  const members = [
    { name: "Laurent Nguema", tag: "(Admin)", amount: 1500000, oldPct: "25.0% (1.5M)", dotClass: "bg-primary", barClass: "bg-primary" },
    { name: "Dr. André Ewane", tag: "", amount: 1200000, oldPct: "20.0% (1.2M)", dotClass: "bg-primary/80", barClass: "bg-primary/80" },
    { name: "Marcelle Biloo", tag: "", amount: 1200000, oldPct: "20.0% (1.2M)", dotClass: "bg-primary/80", barClass: "bg-primary/80" },
    { name: "Fabrice Mballa", tag: "", amount: 900000, oldPct: "15.0% (900k)", dotClass: "bg-primary/70", barClass: "bg-primary/70" },
    { name: "Suzanne Kamga", tag: "", amount: 1200000, oldPct: "20.0% (1.2M)", dotClass: "bg-primary/80", barClass: "bg-primary/80" },
  ];

  const newMemberPct = ((apport / newTotal) * 100).toFixed(1);
  const yieldEst = Math.round((apport * 0.062) / 1000);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText("KOTIS-OBA-8824-X9").catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText("https://kotis.cm/salon/KOTIS-OBA-8824-X9").catch(() => {});
    setCopiedLink(true);
    triggerToast("Lien d'adhésion direct copié !");
    setTimeout(() => setCopiedLink(false), 2000);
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
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[940px] my-auto bg-surface-container-lowest rounded-xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Top Ambient Accent Bar */}
            <div className="h-1.5 w-full bg-gradient-to-r from-primary via-secondary-fixed to-tertiary-fixed" />

            {/* 1. MODAL HEADER */}
            <div className="p-space-lg bg-surface-container-low/60 flex items-start justify-between gap-space-md">
              <div className="flex items-start gap-space-md">
                <div className="w-12 h-12 rounded-xl bg-secondary-fixed/50 flex items-center justify-center text-on-secondary-fixed-variant shrink-0 shadow-sm">
                  <span
                    className="material-symbols-outlined text-2xl"
                    style={{ fontVariationSettings: '"FILL" 1' }}
                  >
                    qr_code_2
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-space-sm flex-wrap">
                    <h2 className="font-headline-sm text-headline-sm text-on-surface tracking-tight">
                      Inviter par Code de Salon Sécurisé — Quorum &amp; Épargne Partagée
                    </h2>
                    <span className="inline-flex items-center gap-1 px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                      Séquestre Sécurisé
                    </span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
                    Collectif Nguema &amp; Associés — Acquisition Terrain Agricole Obala{" "}
                    <span className="font-semibold text-primary font-body-sm text-body-sm">
                      (Réf: #TONT-CMR-8824)
                    </span>
                  </p>
                  <div className="pt-1 flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-sm text-primary">gavel</span>
                    <span className="font-semibold text-on-surface">Règle de gouvernance :</span>
                    <span>Accord unanime requis ou mise aux voix (Quorum en vigueur : 4/5)</span>
                  </div>
                </div>
              </div>

              <button
                aria-label="Fermer la boîte de dialogue"
                onClick={onClose}
                className="w-9 h-9 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-colors shrink-0"
                type="button"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            {/* Main Body: Two Synchronized Structural Columns */}
            <div className="p-space-lg grid grid-cols-1 lg:grid-cols-12 gap-space-lg max-h-[calc(85vh-160px)] overflow-y-auto">
              {/* GAUCHE / SECTION 1 */}
              <div className="lg:col-span-5 space-y-space-md flex flex-col justify-between">
                <div className="space-y-space-md">
                  <div className="flex items-center justify-between pb-space-xs">
                    <div className="flex items-center gap-space-xs">
                      <span className="w-5 h-5 rounded-full bg-primary-container text-on-primary-container font-label-sm text-label-sm flex items-center justify-center font-bold">
                        1
                      </span>
                      <h3 className="font-title-md text-title-md text-on-surface font-bold">
                        Code de Salon Sécurisé &amp; Partage
                      </h3>
                    </div>
                    <span className="px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                      Valide 72h
                    </span>
                  </div>

                  <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm space-y-space-sm border border-surface-container-high">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase tracking-wider">
                        Clé Unique du Salon
                      </span>
                      <span className="font-label-sm text-label-sm text-primary font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">vpn_key</span>
                        Usage unique
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-space-xs p-space-sm rounded-xl bg-surface-container-low border border-surface-container-highest">
                      <div className="flex items-center gap-space-xs">
                        <span className="material-symbols-outlined text-primary text-xl">lock</span>
                        <span className="font-mono font-bold text-title-md text-on-surface tracking-wider">
                          KOTIS-OBA-8824-X9
                        </span>
                      </div>
                      <button
                        onClick={handleCopyCode}
                        className="px-space-sm py-1 rounded-lg bg-surface-container-highest hover:bg-surface-container text-primary font-label-sm text-label-sm font-bold flex items-center gap-1 transition-all"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-sm leading-none">
                          {copiedCode ? "check" : "content_copy"}
                        </span>
                        <span>{copiedCode ? "Copié" : "Copier"}</span>
                      </button>
                    </div>

                    <div className="p-space-sm rounded-xl bg-surface-container-low/60 flex items-center gap-space-md">
                      <div className="w-16 h-16 rounded-lg bg-surface-container-lowest p-1 shadow-sm shrink-0 flex items-center justify-center border border-surface-container-highest">
                        <svg
                          className="w-full h-full text-on-surface"
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                          viewBox="0 0 24 24"
                        >
                          <rect height="7" width="7" x="3" y="3" />
                          <rect height="3" width="3" x="5" y="5" />
                          <rect height="7" width="7" x="14" y="3" />
                          <rect height="3" width="3" x="16" y="5" />
                          <rect height="7" width="7" x="3" y="14" />
                          <rect height="3" width="3" x="5" y="16" />
                          <path d="M14 14h3v3h-3zM14 20h7M17 17v4" />
                        </svg>
                      </div>
                      <div className="flex flex-col space-y-0.5">
                        <div className="flex items-center gap-1 text-on-surface font-label-md text-label-md font-bold">
                          <span className="material-symbols-outlined text-sm text-primary">qr_code_scanner</span>
                          Scan Flash Immédiat
                        </div>
                        <p className="font-body-sm text-body-sm text-on-surface-variant leading-tight">
                          Scan Flash Kotis App ou appareil photo de n&apos;importe quel smartphone.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-space-xs">
                    <span className="block font-label-sm text-label-sm text-on-surface-variant font-bold uppercase tracking-wider">
                      Canaux de partage rapide :
                    </span>
                    <div className="grid grid-cols-1 gap-1.5">
                      <button
                        onClick={() => triggerToast("Invitation WhatsApp préparée pour le salon #TONT-CMR-8824")}
                        className="w-full flex items-center justify-between px-space-md py-2 rounded-xl bg-secondary-fixed/30 hover:bg-secondary-fixed/50 text-on-secondary-fixed-variant transition-all font-label-md text-label-md font-bold shadow-sm"
                        type="button"
                      >
                        <span className="flex items-center gap-space-xs">
                          <span className="material-symbols-outlined text-base text-primary">chat</span>
                          <span>Partager via WhatsApp</span>
                        </span>
                        <span className="material-symbols-outlined text-sm">send</span>
                      </button>

                      <Link
                        href="/epargne-groupe/invitation"
                        onClick={onClose}
                        className="w-full flex items-center justify-between px-space-md py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface transition-all font-label-md text-label-md font-semibold"
                      >
                        <span className="flex items-center gap-space-xs">
                          <span className="material-symbols-outlined text-base text-primary">sms</span>
                          <span>Envoyer par SMS Flash (Simuler Jeanne Wandji)</span>
                        </span>
                        <span className="material-symbols-outlined text-sm text-on-surface-variant">arrow_forward</span>
                      </Link>

                      <button
                        onClick={handleCopyLink}
                        className="w-full flex items-center justify-between px-space-md py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface transition-all font-label-md text-label-md font-semibold"
                        type="button"
                      >
                        <span className="flex items-center gap-space-xs">
                          <span className="material-symbols-outlined text-base text-primary">link</span>
                          <span>{copiedLink ? "Lien copié !" : "Copier lien d'adhésion direct"}</span>
                        </span>
                        <span className="material-symbols-outlined text-sm text-on-surface-variant">content_copy</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-space-sm rounded-xl bg-surface-container-low space-y-1.5 shadow-sm border border-surface-container-high">
                    <span className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase tracking-wider block">
                      Paramètres d&apos;accès appliqués
                    </span>
                    <div className="flex justify-between items-center text-body-sm text-body-sm">
                      <span className="text-on-surface-variant flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm text-primary">badge</span>
                        Rôle attribué
                      </span>
                      <span className="font-semibold text-on-surface">Membre Votant &amp; Co-séquestre</span>
                    </div>
                    <div className="flex justify-between items-center text-body-sm text-body-sm">
                      <span className="text-on-surface-variant flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm text-primary">group</span>
                        Adhésion autorisée
                      </span>
                      <span className="font-semibold text-primary">1 place disponible (Quorum 4/6)</span>
                    </div>
                    <div className="flex justify-between items-center text-body-sm text-body-sm">
                      <span className="text-on-surface-variant flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm text-primary">payments</span>
                        Apport exigé
                      </span>
                      <span className="font-bold text-on-surface font-mono">
                        {apport.toLocaleString("fr-FR")} FCFA
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-space-xs flex items-start gap-space-xs text-on-surface-variant font-body-sm text-body-sm bg-surface-container-low/60 p-space-sm rounded-xl">
                  <span className="material-symbols-outlined text-base text-primary shrink-0 mt-0.5">shield</span>
                  <p className="leading-tight">
                    Validation sécurisée via Push USSD dès que le candidat entre le code dans son application Kotis ou par composeur{" "}
                    <strong className="text-primary font-bold">*848#</strong>.
                  </p>
                </div>
              </div>

              {/* DROITE / SECTION 2: SIMULATEUR & RECALCUL EN DIRECT */}
              <div className="lg:col-span-7 space-y-space-md bg-surface-container-low/70 p-space-md rounded-xl shadow-inner flex flex-col justify-between">
                <div className="space-y-space-md">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-xs">
                      <span className="w-5 h-5 rounded-full bg-primary-container text-on-primary-container font-label-sm text-label-sm flex items-center justify-center font-bold">
                        2
                      </span>
                      <h3 className="font-title-md text-title-md text-on-surface font-bold">
                        Paramètres du Salon &amp; Calcul des Quotes-parts
                      </h3>
                    </div>
                    <span className="font-label-sm text-label-sm px-space-xs py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">trending_up</span> Kotis Yield +7.2%
                    </span>
                  </div>

                  {/* Financial Contribution Input & Range */}
                  <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm space-y-space-sm">
                    <div className="flex items-center justify-between">
                      <label
                        className="font-label-md text-label-md text-on-surface-variant font-bold uppercase tracking-wider"
                        htmlFor="apport_input"
                      >
                        Apport Plancher Requis pour ce Salon
                      </label>
                      <span className="font-currency-md text-currency-md text-primary font-bold">
                        {apport.toLocaleString("fr-FR")}{" "}
                        <span className="font-label-md text-label-md text-on-surface-variant font-semibold">FCFA</span>
                      </span>
                    </div>

                    <div className="space-y-1">
                      <input
                        className="w-full accent-primary h-2 bg-surface-container rounded-lg cursor-pointer"
                        id="apport_input"
                        max={2500000}
                        min={500000}
                        step={100000}
                        type="range"
                        value={apport}
                        onChange={(e) => setApport(Number(e.target.value))}
                      />
                      <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant">
                        <span>Min: 500 000 FCFA</span>
                        <span className="font-semibold text-primary">Palier recommandé: 1 000 000 FCFA</span>
                        <span>Max: 2 500 000 FCFA</span>
                      </div>
                    </div>

                    {/* Dilution Model Toggles */}
                    <div className="pt-space-xs">
                      <span className="block font-label-sm text-label-sm text-on-surface-variant font-bold mb-space-xs uppercase tracking-wider">
                        Mode de répartition du capital :
                      </span>
                      <div className="grid grid-cols-2 gap-space-xs">
                        <button
                          onClick={() => setDilutionMode("expand")}
                          className={`px-space-sm py-2 rounded-lg font-label-sm text-label-sm flex items-center justify-center gap-1.5 text-left transition-colors ${
                            dilutionMode === "expand"
                              ? "bg-primary-container text-on-primary-container font-semibold shadow-sm"
                              : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant font-medium"
                          }`}
                          type="button"
                        >
                          <span className="material-symbols-outlined text-sm leading-none">expand</span>
                          <span>Augmenter Capital Total (6M ➔ 7M)</span>
                        </button>
                        <button
                          onClick={() => setDilutionMode("fixed")}
                          className={`px-space-sm py-2 rounded-lg font-label-sm text-label-sm flex items-center justify-center gap-1.5 text-left transition-colors ${
                            dilutionMode === "fixed"
                              ? "bg-primary-container text-on-primary-container font-semibold shadow-sm"
                              : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant font-medium"
                          }`}
                          type="button"
                        >
                          <span className="material-symbols-outlined text-sm leading-none">pie_chart</span>
                          <span>Dilution Proportionnelle (6M Fixe)</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Impact Recalcul des Parts */}
                  <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm space-y-space-sm">
                    <div className="flex items-center justify-between pb-1">
                      <span className="font-label-md text-label-md text-on-surface font-bold">
                        Évolution des Quotes-parts &amp; Signatures
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        Nouveau Total:{" "}
                        <strong className="text-on-surface font-bold">
                          {newTotal.toLocaleString("fr-FR")} FCFA
                        </strong>
                      </span>
                    </div>

                    <div className="space-y-2 font-body-sm text-body-sm">
                      {members.map((m) => {
                        const pct = ((m.amount / newTotal) * 100).toFixed(1);
                        const shortAmt =
                          m.amount >= 1000000
                            ? `${(m.amount / 1000000).toFixed(1).replace(".0", "")}M FCFA`
                            : `${Math.round(m.amount / 1000)}k FCFA`;
                        return (
                          <div key={m.name} className="space-y-0.5">
                            <div className="flex justify-between text-on-surface">
                              <span className="font-medium flex items-center gap-1">
                                <span className={`w-2 h-2 rounded-full ${m.dotClass}`} /> {m.name}{" "}
                                {m.tag && (
                                  <span className="font-label-sm text-label-sm text-on-surface-variant font-normal">
                                    {m.tag}
                                  </span>
                                )}
                              </span>
                              <span className="font-mono text-on-surface-variant">
                                <span className="line-through text-outline">{m.oldPct}</span> ➔{" "}
                                <strong className="text-primary font-bold">
                                  {pct}% ({shortAmt})
                                </strong>
                              </span>
                            </div>
                            <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
                              <div className={`${m.barClass} h-full rounded-full transition-all`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}

                      {/* Nouveau Membre */}
                      <div className="p-space-xs rounded-lg bg-secondary-fixed/30 space-y-0.5">
                        <div className="flex justify-between text-on-surface">
                          <span className="font-bold flex items-center gap-1 text-on-secondary-fixed-variant">
                            <span className="w-2 h-2 rounded-full bg-secondary-fixed animate-ping" />
                            Adhérent via Code Salon [Requis: {(apport / 1000000).toFixed(1).replace(".0", "")}M FCFA]
                          </span>
                          <span className="font-mono text-on-secondary-fixed-variant font-bold">
                            0.0% ➔ <span className="text-primary font-extrabold">{newMemberPct}%</span>
                          </span>
                        </div>
                        <div className="w-full bg-surface-container-highest rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-primary to-secondary-fixed h-full rounded-full transition-all"
                            style={{ width: `${newMemberPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Governance & Yield Telemetry Metric Tiles */}
                  <div className="grid grid-cols-3 gap-space-sm">
                    <div className="p-space-sm rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-bold">
                        Signataires
                      </span>
                      <p className="font-headline-sm text-headline-sm text-on-surface font-extrabold mt-1">
                        5 ➔ 6{" "}
                        <span className="font-body-sm text-body-sm text-on-surface-variant font-normal">membres</span>
                      </p>
                    </div>
                    <div className="p-space-sm rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-bold">
                        Quorum Requis
                      </span>
                      <p className="font-headline-sm text-headline-sm text-primary font-extrabold mt-1">
                        4 / 6{" "}
                        <span className="font-body-sm text-body-sm text-on-surface-variant font-normal">(66.7%)</span>
                      </p>
                    </div>
                    <div className="p-space-sm rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between">
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase font-bold">
                        Kotis Yield
                      </span>
                      <p className="font-headline-sm text-headline-sm text-tertiary-container font-extrabold mt-1">
                        +{yieldEst}k{" "}
                        <span className="font-body-sm text-body-sm text-on-surface-variant font-normal">FCFA/an</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-space-xs flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Moteur d&apos;affectation actuarielle Kotis v2.4
                  </span>
                  <span className="font-mono">Latence: 12ms</span>
                </div>
              </div>
            </div>

            {/* 4. PROTOCOLE D'INTÉGRATION & CLAUSE LÉGALE */}
            <div className="px-space-lg py-2.5 bg-surface-container-high/60 flex items-start gap-space-sm">
              <span className="material-symbols-outlined text-primary text-lg shrink-0 mt-0.5">verified_user</span>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                <strong className="font-semibold text-on-surface">Protocole Réglementaire COBAC N° 2024-XAF-9021 :</strong>{" "}
                Tout membre intégrant le séquestre via ce Code de Salon Sécurisé active automatiquement l&apos;avenant de quorum. L&apos;intégration financière et le droit de vote deviennent effectifs après authentification USSD OTP et validation d&apos;apport sur compte séquestre Kotis / BEAC.
              </p>
            </div>

            {/* 5. MODAL ACTIONS (FOOTER) */}
            <div className="p-space-lg bg-surface-container-lowest flex flex-col sm:flex-row items-center justify-between gap-space-md shadow-[0_-4px_16px_rgba(20,43,53,0.03)]">
              <button
                onClick={onClose}
                className="w-full sm:w-auto px-space-md py-2.5 rounded-xl text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-label-lg text-label-lg transition-colors"
                type="button"
              >
                Annuler
              </button>

              <div className="flex items-center gap-space-sm w-full sm:w-auto">
                <button
                  onClick={() => triggerToast("Génération de l'affiche PDF & QR Code #TONT-CMR-8824...")}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-space-xs px-space-md py-2.5 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-high font-label-lg text-label-lg font-semibold transition-all shadow-sm"
                  type="button"
                >
                  <span className="material-symbols-outlined text-base">picture_as_pdf</span>
                  <span>Affiche &amp; QR Code (PDF)</span>
                </button>
                <button
                  onClick={() => triggerToast("Code de Salon KOTIS-OBA-8824-X9 prêt à être partagé !")}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-space-xs px-space-lg py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-bold shadow-md hover:-translate-y-0.5 transition-all"
                  type="button"
                >
                  <span className="material-symbols-outlined text-base">share</span>
                  <span>Partager le Code de Salon</span>
                </button>
              </div>
            </div>

            {toastMsg && (
              <div className="absolute bottom-20 right-6 z-50 bg-inverse-surface text-inverse-on-surface px-4 py-2.5 rounded-xl shadow-xl text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary-fixed text-base">check_circle</span>
                <span>{toastMsg}</span>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
