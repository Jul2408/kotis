"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { useKotisStore } from "@/lib/store/kotis-store";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { useDossiers } from "@/lib/hooks/useDossiers";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";

function formatNumber(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function parseAmount(val: string): number {
  const clean = (val || "").replace(/\D/g, "");
  return parseInt(clean, 10) || 0;
}

export default function DepotsRetraitsPage() {
  const router = useRouter();
  const { user } = useSupabaseUser();
  const { tirelires: liveTirelires } = useDossiers(user?.id ?? null);
  const isLiveMode = Boolean(user && isSupabaseClientConfigured());
  const storeBalance = useKotisStore((s) => s.totalBalance);
  const totalBalance = isLiveMode
    ? liveTirelires.reduce((sum, t) => sum + t.currentAmount, 0)
    : storeBalance;
  const storeUser = useKotisStore((s) => s.user);
  const customDossiers = useKotisStore((s) => s.customDossiers);
  const setPendingOperation = useKotisStore((s) => s.setPendingOperation);
  const executeOperation = useKotisStore((s) => s.executeOperation);
  const [showBalance, setShowBalance] = useState(true);
  const [activeTab, setActiveTab] = useState<"depot" | "retrait" | "virement">("depot");
  const [amount, setAmount] = useState(25000);
  const [selectedOperator, setSelectedOperator] = useState<"mtn" | "orange">("mtn");
  const [rememberAccount, setRememberAccount] = useState(true);
  const [selectedTirelire, setSelectedTirelire] = useState("Fondations & Gros-œuvre");
  const [selectedTirelireId, setSelectedTirelireId] = useState<string | undefined>(undefined);
  const [destinationTirelire, setDestinationTirelire] = useState("Coussin de sécurité");
  const [destinationTirelireId, setDestinationTirelireId] = useState<string | undefined>(undefined);
  const [selectedSlug, setSelectedSlug] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const supabase = useMemo(() => createClient(), []);

  const effectiveTirelireId = selectedTirelireId || (isLiveMode && liveTirelires[0]?.id) || undefined;
  const effectiveTirelireName =
    selectedTirelireId
      ? selectedTirelire
      : isLiveMode && liveTirelires[0]
      ? liveTirelires[0].name
      : selectedTirelire;
  const effectiveDestTirelireId =
    destinationTirelireId || (isLiveMode && liveTirelires[1]?.id) || (isLiveMode && liveTirelires[0]?.id) || undefined;
  const effectiveDestTirelireName =
    destinationTirelireId
      ? destinationTirelire
      : isLiveMode && liveTirelires[1]
      ? liveTirelires[1].name
      : destinationTirelire;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("dossier");
    if (!slug) return;
    const found = customDossiers.find((d) => d.slug === slug);
    if (!found) return;
    const t = setTimeout(() => {
      setSelectedTirelire(found.tirelireName || found.title);
      setSelectedSlug(found.slug);
    }, 0);
    return () => clearTimeout(t);
  }, [customDossiers]);

  const handleConfirmOperation = async () => {
    setErrorMsg(null);
    if (amount < 500) {
      setErrorMsg("Le montant minimum est de 500 FCFA.");
      return;
    }
    if (activeTab === "retrait" && amount > totalBalance) {
      setErrorMsg("Solde insuffisant pour effectuer ce retrait.");
      return;
    }
    if (activeTab === "virement" && selectedTirelire === destinationTirelire) {
      setErrorMsg("La tirelire source et la tirelire destinataire doivent être différentes.");
      return;
    }

    const ref = `KTS-TX-${Date.now().toString().slice(-6)}-CMR`;

    if (activeTab === "virement") {
      setSubmitting(true);
      try {
        if (isLiveMode) {
          if (!effectiveTirelireId || !effectiveDestTirelireId) {
            setErrorMsg("Sélectionnez une tirelire source et une tirelire destinataire valides.");
            return;
          }
          const { error: rpcErr } = await supabase.rpc("rpc_transfer_tirelire", {
            p_from_tirelire_id: effectiveTirelireId,
            p_to_tirelire_id: effectiveDestTirelireId,
            p_amount: Math.round(amount),
            p_reference: ref,
          });
          if (rpcErr) {
            setErrorMsg(rpcErr.message || "Erreur lors du virement inter-tirelires.");
            return;
          }
        }
        executeOperation({
          type: "virement",
          amount,
          channel: selectedOperator,
          targetName: `${effectiveTirelireName} → ${effectiveDestTirelireName}`,
          targetSlug: selectedSlug,
          reference: ref,
        });
        router.push("/depots-retraits/validation");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Appel API Campay (sandbox ou live selon configuration)
    setSubmitting(true);
    try {
      if (isLiveMode) {
        if (!effectiveTirelireId) {
          setErrorMsg("Veuillez créer ou sélectionner une tirelire avant d'effectuer cette opération.");
          return;
        }
        const endpoint = activeTab === "depot" ? "/api/payments/collect" : "/api/payments/withdraw";
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount,
            phone: storeUser?.phone || "+237670892104",
            tirelireId: effectiveTirelireId,
            channel: selectedOperator,
            description: `${activeTab === "depot" ? "Dépôt" : "Retrait"} ${effectiveTirelireName}`,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string; reference?: string };
        if (!res.ok) {
          setErrorMsg(data.error || "L'opération a été refusée par le serveur.");
          return;
        }
        setPendingOperation({
          type: activeTab,
          amount,
          channel: selectedOperator,
          targetName: effectiveTirelireName,
          targetSlug: selectedSlug,
          reference: data.reference || ref,
        });
        router.push("/depots-retraits/simulation-ussd");
        return;
      }
    } catch {
      if (isLiveMode) {
        setErrorMsg("Erreur réseau lors de la communication avec le serveur de paiement.");
        return;
      }
    } finally {
      setSubmitting(false);
    }

    setPendingOperation({
      type: activeTab,
      amount,
      channel: selectedOperator,
      targetName: effectiveTirelireName,
      targetSlug: selectedSlug,
      reference: ref,
    });
    router.push("/depots-retraits/simulation-ussd");
  };

  const operatorLabel = selectedOperator === "mtn" ? "MTN MoMo" : "Orange Money";
  const operatorPhone = selectedOperator === "mtn" ? "+237 67• •• •• 91" : "+237 69• •• •• 42";

  return (
    <AppShell>
      <div className="flex flex-col w-full bg-surface min-h-screen">
        {/* Top Global Page Content Container */}
        <div className="p-space-lg lg:p-space-xl flex flex-col gap-space-lg max-w-[1440px] mx-auto w-full">
          {/* Header & Action Row */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md"
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
                <Link href="/tableau-de-bord" className="hover:text-primary transition-colors">
                  Accueil
                </Link>
                <span className="material-symbols-outlined text-xs leading-none">chevron_right</span>
                <span className="text-primary font-semibold">Dépôts &amp; Retraits</span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                Centre des Dépôts &amp; Retraits
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
                Alimentez vos tirelires ou récupérez vos fonds disponibles via vos comptes MTN Mobile Money et Orange Money en toute sécurité.
              </p>
            </div>
            <div className="flex items-center gap-space-sm flex-wrap">
              <Link
                className="flex items-center gap-space-xs px-space-md py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-label-md text-label-md shadow-sm hover:bg-surface-container-high transition-all"
                href="/transactions"
              >
                <span className="material-symbols-outlined text-base text-primary">history</span>
                <span>Historique des transactions</span>
              </Link>
              <Link
                className="flex items-center gap-space-xs px-space-md py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-label-md text-label-md shadow-sm hover:bg-surface-container-high transition-all"
                href="/parametres"
              >
                <span className="material-symbols-outlined text-base text-primary">contactless</span>
                <span>Comptes Mobile Money associés</span>
              </Link>
            </div>
          </motion.div>

          {/* Status & Balances Hero Strip */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="grid grid-cols-1 xl:grid-cols-12 gap-space-md items-stretch"
          >
            {/* Balance Card (Deep Navy Architectural Surface) */}
            <div className="xl:col-span-8 rounded-xl bg-inverse-surface text-inverse-on-surface p-space-lg shadow-md relative overflow-hidden flex flex-col justify-between">
              {/* Subtle Ambient Conic Accent */}
              <div className="absolute -right-20 -bottom-24 w-80 h-80 rounded-full bg-gradient-to-br from-primary-container/30 via-secondary-fixed/20 to-transparent blur-3xl pointer-events-none"></div>
              <div className="relative z-10 flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-inverse-on-surface/70">
                      Solde Global Portefeuille
                    </span>
                    <button
                      aria-label="Afficher ou masquer le solde"
                      className="p-1 rounded text-inverse-on-surface/60 hover:text-inverse-on-surface transition-colors"
                      type="button"
                      onClick={() => setShowBalance(!showBalance)}
                    >
                      <span className="material-symbols-outlined text-base leading-none">
                        {showBalance ? "visibility" : "visibility_off"}
                      </span>
                    </button>
                  </div>
                  <span className="px-space-xs py-0.5 rounded-full bg-primary-container text-on-primary-container font-label-sm text-label-sm">
                    XAF • CEMAC Garanti
                  </span>
                </div>
                <div className="flex items-baseline gap-space-xs">
                  <span className="font-display-lg text-display-lg font-bold tracking-tight text-surface-container-lowest">
                    {showBalance ? formatNumber(totalBalance) : "••• •••"}
                  </span>
                  <span className="font-title-lg text-title-lg font-semibold text-secondary-fixed">FCFA</span>
                </div>
                {/* Segregated Balances Sub-Bar */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-space-sm pt-space-xs">
                  <div className="bg-surface-container-lowest/10 backdrop-blur-sm rounded-lg p-space-sm flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-secondary-fixed"></span>
                      <span className="font-label-sm text-label-sm text-inverse-on-surface/80">Épargne Flexible</span>
                    </div>
                    <span className="font-title-md text-title-md font-bold text-surface-container-lowest">
                      {showBalance ? "20 000 FCFA" : "••• FCFA"}
                    </span>
                    <span className="font-body-sm text-body-sm text-inverse-on-surface/70">Immédiatement retirable</span>
                  </div>
                  <div className="bg-surface-container-lowest/10 backdrop-blur-sm rounded-lg p-space-sm flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-tertiary-fixed"></span>
                      <span className="font-label-sm text-label-sm text-inverse-on-surface/80">Objectifs Atteints</span>
                    </div>
                    <span className="font-title-md text-title-md font-bold text-surface-container-lowest">
                      {showBalance ? "80 000 FCFA" : "••• FCFA"}
                    </span>
                    <span className="font-body-sm text-body-sm text-inverse-on-surface/70">Éligible retrait sans frais</span>
                  </div>
                  <div className="bg-surface-container-lowest/10 backdrop-blur-sm rounded-lg p-space-sm flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-xs text-secondary-container leading-none">lock</span>
                      <span className="font-label-sm text-label-sm text-inverse-on-surface/80">Verrouillé sous terme</span>
                    </div>
                    <span className="font-title-md text-title-md font-bold text-surface-container-lowest">
                      {showBalance ? "145 000 FCFA" : "••• FCFA"}
                    </span>
                    <span className="font-body-sm text-body-sm text-inverse-on-surface/70">Rendement +5.5% en cours</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Regulatory & Compliance Badge Box */}
            <div className="xl:col-span-4 rounded-xl bg-surface-container-lowest p-space-lg shadow-sm flex flex-col justify-between">
              <div className="flex flex-col gap-space-sm">
                <div className="flex items-center gap-space-xs">
                  <span className="p-2 rounded-lg bg-surface-container text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">verified_user</span>
                  </span>
                  <div>
                    <p className="font-label-md text-label-md text-on-surface font-bold">Agrément CEMAC / COBAC</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Conformité Monétique Régionale</p>
                  </div>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Transactions sécurisées avec cryptage de bout en bout et validation OTP instantanée via les passerelles agrées Orange Money et MTN Mobile Money.
                </p>
              </div>
              <div className="flex items-center justify-between pt-space-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                  <span className="font-label-sm text-label-sm text-primary font-semibold">Passerelles Opérationnelles 100%</span>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant text-base">lock</span>
              </div>
            </div>
          </motion.div>

          {/* Main Two-Column Layout (Left 62% - Right 38%) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            {/* LEFT COLUMN: Interactive Form Flow */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              className="lg:col-span-7 flex flex-col gap-space-md"
            >
              {/* Tabs Container */}
              <div className="p-1.5 rounded-xl bg-surface-container-high flex items-center gap-1 shadow-sm">
                {[
                  { id: "depot" as const, icon: "arrow_downward", label: "Faire un Dépôt" },
                  { id: "retrait" as const, icon: "arrow_upward", label: "Effectuer un Retrait" },
                  { id: "virement" as const, icon: "swap_horiz", label: "Virement Inter-Tirelires" },
                ].map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-space-sm rounded-lg font-label-md text-label-md transition-all ${active
                        ? "bg-primary text-on-primary font-semibold shadow-sm"
                        : "text-on-surface-variant hover:text-on-surface font-medium"
                        }`}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                    >
                      <span className="material-symbols-outlined text-base">{tab.icon}</span>
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Form Card Container */}
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-lg">
                {/* Étape 1 : Destination du versement */}
                <div className="flex flex-col gap-space-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-xs">
                      <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label-sm text-label-sm font-bold">
                        1
                      </span>
                      <span className="font-title-md text-title-md text-on-surface font-semibold">
                        {activeTab === "depot"
                          ? "Tirelire cible du dépôt"
                          : activeTab === "retrait"
                            ? "Tirelire source du retrait"
                            : "Tirelire source du virement"}
                      </span>
                    </div>
                    <Link href="/dossiers" className="font-label-sm text-label-sm text-primary font-semibold hover:underline cursor-pointer">
                      Voir toutes les tirelires (5)
                    </Link>
                  </div>

                  {/* Target Selection Cards */}
                  <div className="flex flex-col gap-space-xs">
                    {isLiveMode && liveTirelires.length > 0 && (
                      <div className="space-y-2 mb-2">
                        {liveTirelires.map((t) => (
                          <div
                            key={t.id}
                            onClick={() => {
                              setSelectedTirelire(t.name);
                              setSelectedTirelireId(t.id);
                            }}
                            className={`p-space-md rounded-xl shadow-sm flex items-center justify-between gap-space-sm cursor-pointer transition-all ${selectedTirelireId === t.id
                              ? "bg-surface-container-low ring-2 ring-primary/40"
                              : "bg-surface-container-lowest hover:bg-surface-container-low"
                              }`}
                          >
                            <div className="min-w-0">
                              <p className="font-title-md text-title-md font-bold text-on-surface truncate">{t.name}</p>
                              <p className="font-body-sm text-body-sm text-on-surface-variant">
                                Solde : {formatNumber(t.currentAmount)} / {formatNumber(t.targetAmount)} FCFA
                              </p>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed text-xs font-bold shrink-0">
                              {t.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    {/* Dossiers créés par l'utilisateur */}
                    {customDossiers.map((d) => (
                      <div
                        key={d.id}
                        onClick={() => {
                          setSelectedTirelire(d.tirelireName || d.title);
                          setSelectedSlug(d.slug);
                        }}
                        className={`p-space-md rounded-xl shadow-sm flex items-center justify-between gap-space-sm cursor-pointer transition-all ${selectedSlug === d.slug
                          ? "bg-surface-container-low ring-1 ring-primary/30"
                          : "bg-surface-container-lowest hover:bg-surface-container-low"
                          }`}
                      >
                        <div className="flex items-center gap-space-sm min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined">folder_special</span>
                          </div>
                          <div className="min-w-0">
                            <p className="font-title-md text-title-md font-bold text-on-surface truncate">{d.title}</p>
                            <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                              Tirelire : {d.tirelireName} · {formatNumber(d.currentAmount)} / {formatNumber(d.targetAmount)} FCFA
                            </p>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold shrink-0">
                          Nouveau
                        </span>
                      </div>
                    ))}

                    {/* Selected Target: Fondations & Gros-œuvre */}
                    <div
                      onClick={() => setSelectedTirelire("Fondations & Gros-œuvre")}
                      className={`p-space-md rounded-xl shadow-sm flex flex-col gap-space-xs cursor-pointer relative overflow-hidden transition-all ${selectedTirelire === "Fondations & Gros-œuvre"
                        ? "bg-surface-container-low ring-1 ring-primary/20"
                        : "bg-surface-container-lowest hover:bg-surface-container-low"
                        }`}
                    >
                      {selectedTirelire === "Fondations & Gros-œuvre" && (
                        <div className="absolute right-0 top-0 w-1.5 h-full bg-primary"></div>
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-space-xs">
                          <span className="p-2 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center">
                            <span className="material-symbols-outlined text-lg">foundation</span>
                          </span>
                          <div>
                            <h2 className="font-title-md text-title-md text-on-surface font-bold leading-tight">
                              Fondations &amp; Gros-œuvre
                            </h2>
                            <p className="font-body-sm text-body-sm text-on-surface-variant">
                              Dossier : Projet Maison R+1 • Akwa Nord
                            </p>
                          </div>
                        </div>
                        <span className="px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm flex items-center gap-1 font-bold">
                          <span className="material-symbols-outlined text-xs leading-none">lock</span> Bloquée +5.5%
                        </span>
                      </div>
                      {/* Progress Metric */}
                      <div className="flex flex-col gap-1 pt-space-xs">
                        <div className="flex items-center justify-between font-label-sm text-label-sm">
                          <span className="text-on-surface-variant font-medium">85 000 FCFA capitalisés</span>
                          <span className="text-primary font-bold">57% atteint (Cible : 150 000 FCFA)</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-primary to-secondary-container rounded-full" style={{ width: "57%" }}></div>
                        </div>
                      </div>
                    </div>

                    {/* Other Quick Target Options */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-xs">
                      <div
                        onClick={() => setSelectedTirelire("Matériaux & Ciment")}
                        className={`p-space-sm rounded-lg transition-colors shadow-sm flex items-center justify-between cursor-pointer ${selectedTirelire === "Matériaux & Ciment"
                          ? "bg-surface-container-low ring-1 ring-primary/30"
                          : "bg-surface-container-lowest hover:bg-surface-container-low"
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-base text-on-surface-variant">handyman</span>
                          <div className="flex flex-col">
                            <span className="font-label-md text-label-md text-on-surface font-medium">Matériaux &amp; Ciment</span>
                            <span className="font-body-sm text-body-sm text-on-surface-variant">Solde: 40 000 FCFA</span>
                          </div>
                        </div>
                        <span className="material-symbols-outlined text-sm text-outline-variant">chevron_right</span>
                      </div>
                      <div
                        onClick={() => setSelectedTirelire("Coussin de sécurité")}
                        className={`p-space-sm rounded-lg transition-colors shadow-sm flex items-center justify-between cursor-pointer ${selectedTirelire === "Coussin de sécurité"
                          ? "bg-surface-container-low ring-1 ring-primary/30"
                          : "bg-surface-container-lowest hover:bg-surface-container-low"
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-base text-on-surface-variant">health_and_safety</span>
                          <div className="flex flex-col">
                            <span className="font-label-md text-label-md text-on-surface font-medium">Coussin de sécurité</span>
                            <span className="font-body-sm text-body-sm text-on-surface-variant">Solde: 20 000 FCFA</span>
                          </div>
                        </div>
                        <span className="material-symbols-outlined text-sm text-outline-variant">chevron_right</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Étape 2 : Montant à créditer */}
                <div className="flex flex-col gap-space-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-xs">
                      <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label-sm text-label-sm font-bold">
                        2
                      </span>
                      <span className="font-title-md text-title-md text-on-surface font-semibold">
                        {activeTab === "depot"
                          ? "Montant à déposer"
                          : activeTab === "retrait"
                            ? "Montant à retirer"
                            : "Montant à transférer"}
                      </span>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                      Min: 1 000 FCFA • Max: 500 000 FCFA
                    </span>
                  </div>

                  {/* Big Input Row */}
                  <div className="relative flex items-center rounded-xl bg-surface-container-low px-space-md py-space-sm shadow-sm">
                    <span className="material-symbols-outlined text-2xl text-primary mr-space-sm">payments</span>
                    <input
                      className="w-full bg-transparent font-currency-display text-currency-display text-on-surface font-extrabold focus:outline-none tracking-tight"
                      placeholder="0"
                      type="text"
                      value={formatNumber(amount)}
                      onChange={(e) => setAmount(parseAmount(e.target.value))}
                    />
                    <div className="px-space-sm py-1 rounded-lg bg-surface-container-lowest font-title-md text-title-md font-bold text-primary shadow-sm">
                      FCFA
                    </div>
                  </div>

                  {/* Quick Pill Buttons */}
                  <div className="flex items-center gap-space-xs flex-wrap">
                    <button
                      className="px-space-sm py-1.5 rounded-lg bg-surface-container text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-colors font-medium"
                      type="button"
                      onClick={() => setAmount((prev) => prev + 10000)}
                    >
                      +10 000 FCFA
                    </button>
                    <button
                      className="px-space-sm py-1.5 rounded-lg bg-primary-container text-on-primary-container font-label-md text-label-md font-bold shadow-sm"
                      type="button"
                      onClick={() => setAmount((prev) => prev + 25000)}
                    >
                      +25 000 FCFA
                    </button>
                    <button
                      className="px-space-sm py-1.5 rounded-lg bg-surface-container text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-colors font-medium"
                      type="button"
                      onClick={() => setAmount((prev) => prev + 50000)}
                    >
                      +50 000 FCFA
                    </button>
                    <button
                      className="px-space-sm py-1.5 rounded-lg bg-surface-container-high text-primary font-label-md text-label-md hover:bg-surface-container transition-colors font-semibold"
                      type="button"
                      onClick={() => setAmount(65000)}
                    >
                      Compléter le reste (65 000 FCFA)
                    </button>
                  </div>

                  {/* Calculated Financial Impact Banner */}
                  <div className="p-space-sm rounded-lg bg-surface-container flex items-start gap-space-xs text-on-surface">
                    <span className="material-symbols-outlined text-primary text-lg mt-0.5 leading-none">trending_up</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      <strong className="text-on-surface font-semibold">Impact direct :</strong> Ce dépôt fera progresser votre tirelire de{" "}
                      <span className="font-bold text-primary">57% à 73% (+16%)</span> et réduira l&apos;échéance prévisionnelle de{" "}
                      <span className="font-bold text-primary">18 jours</span>.
                    </p>
                  </div>
                </div>

                {/* Étape 3 : Mode de paiement (Dépôt / Retrait) OU Tirelire destinataire (Virement) */}
                {activeTab === "virement" ? (
                  <div className="flex flex-col gap-space-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-space-xs">
                        <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label-sm text-label-sm font-bold">
                          3
                        </span>
                        <span className="font-title-md text-title-md text-on-surface font-semibold">
                          Tirelire destinataire
                        </span>
                      </div>
                      <span className="font-label-sm text-label-sm text-primary font-semibold flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-xs">bolt</span> Transfert interne instantané
                      </span>
                    </div>
                    <select
                      value={isLiveMode ? destinationTirelireId || "" : destinationTirelire}
                      onChange={(e) => {
                        if (isLiveMode) {
                          const found = liveTirelires.find((t) => t.id === e.target.value);
                          setDestinationTirelireId(e.target.value);
                          if (found) setDestinationTirelire(found.name);
                        } else {
                          setDestinationTirelire(e.target.value);
                        }
                      }}
                      className="w-full px-4 py-3 rounded-xl bg-surface-container-low text-on-surface font-title-md text-title-md border border-outline-variant/60 focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      {isLiveMode ? (
                        liveTirelires.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({formatNumber(t.currentAmount)} FCFA)
                          </option>
                        ))
                      ) : (
                        <>
                          <option value="Fondations & Gros-œuvre">Fondations &amp; Gros-œuvre</option>
                          <option value="Matériaux & Ciment">Matériaux &amp; Ciment</option>
                          <option value="Coussin de sécurité">Coussin de sécurité</option>
                          {customDossiers.map((d) => (
                            <option key={d.id} value={d.tirelireName || d.title}>
                              {d.title} — {d.tirelireName || d.title}
                            </option>
                          ))}
                        </>
                      )}
                    </select>
                  </div>
                ) : (
                  <div className="flex flex-col gap-space-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-space-xs">
                        <span className="w-6 h-6 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label-sm text-label-sm font-bold">
                          3
                        </span>
                        <span className="font-title-md text-title-md text-on-surface font-semibold">
                          {activeTab === "depot"
                            ? "Compte Mobile Money à débiter"
                            : "Compte Mobile Money de réception"}
                        </span>
                      </div>
                      <span className="font-label-sm text-label-sm text-primary font-semibold flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-xs">bolt</span>{" "}
                        {activeTab === "depot" ? "Débit immédiat" : "Crédit automatique Campay"}
                      </span>
                    </div>

                    {/* Operators Selection */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
                      {/* MTN Mobile Money */}
                      <div
                        onClick={() => setSelectedOperator("mtn")}
                        className={`p-space-md rounded-xl shadow-sm flex flex-col justify-between gap-space-sm cursor-pointer relative overflow-hidden transition-all ${selectedOperator === "mtn"
                          ? "bg-surface-container-low ring-1 ring-primary/30"
                          : "bg-surface-container-lowest hover:bg-surface-container-low"
                          }`}
                      >
                        {selectedOperator === "mtn" && (
                          <div className="absolute top-2 right-2 flex items-center">
                            <span className="w-4 h-4 rounded-full bg-primary text-on-primary flex items-center justify-center">
                              <span className="material-symbols-outlined text-[10px] font-bold">check</span>
                            </span>
                          </div>
                        )}
                        <div className="flex items-center gap-space-xs">
                          <div className="w-10 h-10 rounded-xl bg-[#FFCC00]/20 flex items-center justify-center font-bold text-[#D49800]">
                            <span className="material-symbols-outlined text-xl">phone_android</span>
                          </div>
                          <div>
                            <h3 className="font-title-md text-title-md text-on-surface font-bold">MTN MoMo (XAF)</h3>
                            <p className="font-label-sm text-label-sm text-on-surface-variant font-mono">+237 67• •• •• 91</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <span className="font-body-sm text-body-sm text-on-surface font-medium truncate">
                            {storeUser?.fullName || "M. Talla Christian"}
                          </span>
                          <span className="px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                            Actif &amp; Enregistré
                          </span>
                        </div>
                      </div>

                      {/* Orange Money */}
                      <div
                        onClick={() => setSelectedOperator("orange")}
                        className={`p-space-md rounded-xl shadow-sm flex flex-col justify-between gap-space-sm cursor-pointer relative overflow-hidden transition-all ${selectedOperator === "orange"
                          ? "bg-surface-container-low ring-1 ring-primary/30"
                          : "bg-surface-container-lowest hover:bg-surface-container-low"
                          }`}
                      >
                        {selectedOperator === "orange" && (
                          <div className="absolute top-2 right-2 flex items-center">
                            <span className="w-4 h-4 rounded-full bg-primary text-on-primary flex items-center justify-center">
                              <span className="material-symbols-outlined text-[10px] font-bold">check</span>
                            </span>
                          </div>
                        )}
                        <div className="flex items-center gap-space-xs">
                          <div className="w-10 h-10 rounded-xl bg-[#FF7900]/15 flex items-center justify-center font-bold text-[#E06000]">
                            <span className="material-symbols-outlined text-xl">contactless</span>
                          </div>
                          <div>
                            <h3 className="font-title-md text-title-md text-on-surface font-bold">Orange Money (XAF)</h3>
                            <p className="font-label-sm text-label-sm text-on-surface-variant font-mono">+237 69• •• •• 42</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <span className="font-body-sm text-body-sm text-on-surface font-medium truncate">
                            {storeUser?.fullName || "M. Talla Christian"}
                          </span>
                          <span className="px-space-xs py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm font-semibold">
                            Disponible
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Alternative / New Operator */}
                    <button
                      className="p-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors flex items-center justify-center gap-2 text-primary font-label-md text-label-md font-semibold"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-base">add_circle</span>
                      <span>Ajouter un autre compte ou numéro tiers</span>
                    </button>

                    {/* Memory Checkbox */}
                    <label className="flex items-center gap-space-xs cursor-pointer pt-1">
                      <input
                        checked={rememberAccount}
                        className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary cursor-pointer"
                        type="checkbox"
                        onChange={(e) => setRememberAccount(e.target.checked)}
                      />
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Mémoriser ce compte et ce numéro pour mes versements programmés
                      </span>
                    </label>
                  </div>
                )}

                {/* Étape 4 : Décomposition & Validation CTA */}
                <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col gap-space-md">
                  <div className="flex flex-col gap-space-xs">
                    <div className="flex items-center justify-between font-body-sm text-body-sm">
                      <span className="text-on-surface-variant">
                        {activeTab === "depot"
                          ? "Montant versé"
                          : activeTab === "retrait"
                            ? "Montant retiré"
                            : "Montant transféré"}
                      </span>
                      <span className="font-semibold text-on-surface">{formatNumber(amount)} FCFA</span>
                    </div>
                    <div className="flex items-center justify-between font-body-sm text-body-sm">
                      <div className="flex items-center gap-1 text-on-surface-variant">
                        <span>Frais Kotis</span>
                        <span className="px-1.5 py-0.2 rounded bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                          100% Offerts
                        </span>
                      </div>
                      <span className="font-semibold text-primary">0 FCFA</span>
                    </div>
                    {activeTab !== "virement" && (
                      <div className="flex items-center justify-between font-body-sm text-body-sm">
                        <span className="text-on-surface-variant">Frais passerelle {operatorLabel} (Accord Partenaire)</span>
                        <span className="font-semibold text-primary">0 FCFA</span>
                      </div>
                    )}
                    <div className="h-px bg-surface-container-high my-1"></div>
                    <div className="flex items-center justify-between">
                      <span className="font-title-md text-title-md text-on-surface font-bold">
                        {activeTab === "depot"
                          ? "Total net débité"
                          : activeTab === "retrait"
                            ? "Total net reçu"
                            : "Total transféré"}
                      </span>
                      <div className="text-right">
                        <span className="font-headline-sm text-headline-sm font-extrabold text-primary">
                          {formatNumber(amount)} FCFA
                        </span>
                        <p className="font-label-sm text-label-sm text-on-surface-variant">
                          {activeTab === "depot"
                            ? `Net crédité sur « ${selectedTirelire} »`
                            : activeTab === "retrait"
                              ? `Envoyé vers ${operatorLabel} (${operatorPhone})`
                              : `De « ${selectedTirelire} » vers « ${destinationTirelire} »`}
                        </p>
                      </div>
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="p-space-sm rounded-xl bg-error-container text-on-error-container font-label-md text-label-md flex items-center gap-2">
                      <span className="material-symbols-outlined text-base">error</span>
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* CTA Button */}
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirmOperation}
                    className="w-full py-3.5 px-space-md rounded-xl bg-primary text-on-primary font-title-md text-title-md font-bold shadow-md hover:bg-primary-container transition-all flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-60"
                  >
                    <span>
                      {activeTab === "retrait"
                        ? `Confirmer le retrait de ${formatNumber(amount)} FCFA`
                        : activeTab === "virement"
                          ? `Confirmer le virement de ${formatNumber(amount)} FCFA`
                          : `Confirmer le dépôt de ${formatNumber(amount)} FCFA`}
                    </span>
                    <span className="material-symbols-outlined text-lg group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </button>

                  {/* Reassurance Note */}
                  <div className="flex items-start gap-space-xs text-on-surface-variant font-body-sm text-body-sm">
                    <span className="material-symbols-outlined text-base text-primary mt-0.5">info</span>
                    <span>
                      Une notification USSD push sera envoyée instantanément sur votre téléphone portable (
                      <strong className="text-on-surface font-semibold font-mono">{operatorPhone}</strong>) pour composer votre code secret {operatorLabel}.
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* RIGHT COLUMN: Real-Time Summary, Withdrawals & Trust */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.15 }}
              className="lg:col-span-5 flex flex-col gap-space-md"
            >
              {/* Card: Déblocage & Retraits Disponibles */}
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <span className="p-2 rounded-lg bg-surface-container text-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-lg">account_balance_wallet</span>
                    </span>
                    <div>
                      <h2 className="font-title-md text-title-md text-on-surface font-bold">Aperçu des Retraits</h2>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">Disponibilité immédiate sans pénalités</p>
                    </div>
                  </div>
                  <span className="px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold">
                    Sans frais
                  </span>
                </div>

                {/* Withdrawal Items Breakdown */}
                <div className="flex flex-col gap-space-xs">
                  <div className="p-space-sm rounded-lg bg-surface-container-low flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-secondary"></span>
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-on-surface font-semibold">Tirelire Flexible (Urgence)</span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">Disponible 24/7 sur MoMo</span>
                      </div>
                    </div>
                    <span className="font-title-md text-title-md font-bold text-on-surface">20 000 FCFA</span>
                  </div>

                  <div className="p-space-sm rounded-lg bg-surface-container-low flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-tertiary"></span>
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-on-surface font-semibold">Plans d&apos;architecte (Terminé)</span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">Objectif 100% atteint</span>
                      </div>
                    </div>
                    <span className="font-title-md text-title-md font-bold text-on-surface">20 000 FCFA</span>
                  </div>

                  <div className="p-space-sm rounded-lg bg-surface-container-low/60 flex items-center justify-between opacity-80">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-xs text-outline leading-none">lock</span>
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-on-surface font-semibold">Tirelires sous terme</span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">Échéance proche : 15 Déc. 2024</span>
                      </div>
                    </div>
                    <span className="font-title-md text-title-md font-bold text-on-surface-variant">105 000 FCFA</span>
                  </div>
                </div>

                <button
                  className="w-full py-2.5 px-space-md rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-bold hover:bg-surface-container-high transition-colors flex items-center justify-center gap-2"
                  type="button"
                  onClick={() => setActiveTab("retrait")}
                >
                  <span className="material-symbols-outlined text-base">outbox</span>
                  <span>Initier une demande de retrait express</span>
                </button>
              </div>

              {/* Card: Derniers mouvements de fonds */}
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
                <div className="flex items-center justify-between">
                  <h2 className="font-title-md text-title-md text-on-surface font-bold">Derniers Mouvements</h2>
                  <Link className="font-label-sm text-label-sm text-primary font-semibold hover:underline" href="/transactions">
                    Voir tout
                  </Link>
                </div>

                {/* Feed Items */}
                <div className="flex flex-col gap-space-sm">
                  {/* Feed 1 */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-xs">
                      <div className="w-8 h-8 rounded-full bg-secondary-fixed/50 text-on-secondary-fixed-variant flex items-center justify-center">
                        <span className="material-symbols-outlined text-sm font-bold">arrow_downward</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-on-surface font-semibold">Dépôt MTN MoMo</span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">Aujourd&apos;hui à 10:14</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-label-lg text-label-lg font-bold text-primary">+20 000 FCFA</span>
                      <span className="block font-label-sm text-label-sm text-primary">Succès</span>
                    </div>
                  </div>
                  <div className="h-px bg-surface-container-high"></div>

                  {/* Feed 2 */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-xs">
                      <div className="w-8 h-8 rounded-full bg-secondary-fixed/50 text-on-secondary-fixed-variant flex items-center justify-center">
                        <span className="material-symbols-outlined text-sm font-bold">arrow_downward</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-on-surface font-semibold">Dépôt Orange Money</span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">Hier à 16:30</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-label-lg text-label-lg font-bold text-primary">+15 000 FCFA</span>
                      <span className="block font-label-sm text-label-sm text-primary">Succès</span>
                    </div>
                  </div>
                  <div className="h-px bg-surface-container-high"></div>

                  {/* Feed 3 */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-space-xs">
                      <div className="w-8 h-8 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center">
                        <span className="material-symbols-outlined text-sm font-bold">arrow_upward</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label-md text-label-md text-on-surface font-semibold">Retrait vers MTN MoMo</span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">28 Oct. 2024</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-label-lg text-label-lg font-bold text-on-surface">-12 500 FCFA</span>
                      <span className="block font-label-sm text-label-sm text-on-surface-variant">Validé</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card: Garantie Zéro Risque & Sécurité Réglementaire */}
              <div className="rounded-xl bg-surface-container-low p-space-lg shadow-sm flex flex-col gap-space-md">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-primary text-xl">shield_lock</span>
                  <h3 className="font-title-md text-title-md text-on-surface font-bold">Garantie Zéro Risque Kotis</h3>
                </div>
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-sm text-primary mt-1">account_balance</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      <strong className="text-on-surface font-semibold">Comptes séquestres agréés :</strong> Vos dépôts sont immédiatement cantonnés auprès de nos banques dépositaires partenaires régulées COBAC (Afriland First Bank / BICEC).
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-sm text-primary mt-1">no_sim</span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      <strong className="text-on-surface font-semibold">Zéro spéculation :</strong> Vos fonds ne sont jamais investis sur des marchés risqués ni prêtés sans garanties d&apos;État.
                    </p>
                  </div>
                </div>

                {/* Emergency WhatsApp / USSD Support */}
                <div className="p-space-sm rounded-lg bg-surface-container-lowest shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-lg">support_agent</span>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-on-surface font-bold">Assistance USSD Push 24/7</span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">Blocage réseau ou rejet SMS ?</span>
                    </div>
                  </div>
                  <Link
                    className="px-space-xs py-1 rounded-md bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-bold hover:bg-secondary-fixed-dim transition-colors flex items-center gap-1"
                    href="/depots-retraits/simulation-ussd"
                  >
                    <span>Aide</span>
                    <span className="material-symbols-outlined text-xs">open_in_new</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
