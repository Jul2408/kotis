"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { useKotisStore } from "@/lib/store/kotis-store";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { useDossiers } from "@/lib/hooks/useDossiers";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";

function formatNumber(num: number): string {
  return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function parseAmount(val: string): number {
  const clean = (val || "").replace(/\D/g, "");
  return parseInt(clean, 10) || 0;
}

interface PendingPayment {
  reference: string;
  campayReference: string;
  ussdCode?: string;
  operator?: string;
  amount: number;
  status: "PENDING" | "SUCCESSFUL" | "FAILED";
}

export default function DepotsRetraitsPage() {
  const { user } = useSupabaseUser();
  const { dossiers: liveDossiers, tirelires: liveTirelires, refresh, createDossier } = useDossiers(user?.id ?? null);
  const isLiveMode = Boolean(user && isSupabaseClientConfigured());

  const storeBalance = useKotisStore((s) => s.totalBalance);
  const storeUser = useKotisStore((s) => s.user);
  const triggerPopup = useKotisStore((s) => s.triggerPopup);

  const totalBalance = isLiveMode
    ? liveTirelires.reduce((sum, t) => sum + t.currentAmount, 0)
    : storeBalance;

  const [activeTab, setActiveTab] = useState<"depot" | "retrait" | "virement">("depot");
  const [amount, setAmount] = useState(10000);
  const [phone, setPhone] = useState(storeUser?.phone?.replace(/\s/g, "") || "");
  const [selectedOperator, setSelectedOperator] = useState<"mtn" | "orange">("mtn");
  const [selectedTirelireId, setSelectedTirelireId] = useState<string>("");
  const [destinationTirelireId, setDestinationTirelireId] = useState<string>("");

  // Quick Dossier Naming & Lock Calendar
  const [createNewMode, setCreateNewMode] = useState(false);
  const [newDossierName, setNewDossierName] = useState("");
  const [newTirelireName, setNewTirelireName] = useState("");
  const [newTargetAmount, setNewTargetAmount] = useState(150000);
  const [lockFunds, setLockFunds] = useState(false);
  const [lockDate, setLockDate] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [pendingPayment, setPendingPayment] = useState<PendingPayment | null>(null);

  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    if (storeUser?.phone && !phone) {
      setPhone(storeUser.phone.replace(/\s/g, ""));
    }
  }, [storeUser?.phone, phone]);

  useEffect(() => {
    if (liveTirelires.length > 0 && !selectedTirelireId) {
      setSelectedTirelireId(liveTirelires[0].id);
      setDestinationTirelireId(liveTirelires[1]?.id || liveTirelires[0].id);
    } else if (isLiveMode && liveTirelires.length === 0) {
      setCreateNewMode(true);
    }
  }, [liveTirelires, selectedTirelireId, isLiveMode]);

  // Poll real CamPay transaction status while PENDING
  useEffect(() => {
    if (!pendingPayment || pendingPayment.status !== "PENDING") return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(
          `/api/payments/status?reference=${encodeURIComponent(pendingPayment.reference)}&campayReference=${encodeURIComponent(pendingPayment.campayReference)}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as { status?: string; confirmed?: boolean };
        if (data.status === "SUCCESSFUL" || data.confirmed) {
          setPendingPayment((prev) => (prev ? { ...prev, status: "SUCCESSFUL" } : null));
          setSuccessMsg(`Dépôt de ${formatNumber(pendingPayment.amount)} FCFA confirmé et crédité !`);
          triggerPopup({
            title: "Dépôt confirmé",
            message: `+${formatNumber(pendingPayment.amount)} FCFA crédités sur votre tirelire.`,
            type: "ussd",
            url: "/transactions",
          });
          refresh();
        } else if (data.status === "FAILED") {
          setPendingPayment((prev) => (prev ? { ...prev, status: "FAILED" } : null));
          setErrorMsg("Le paiement Mobile Money a échoué ou a été annulé.");
        }
      } catch {
        // Keep polling on transient network issue
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [pendingPayment, refresh, triggerPopup]);

  const selectedTirelire = liveTirelires.find((t) => t.id === selectedTirelireId);
  const selectedDossier = liveDossiers.find((d) => d.slug === selectedTirelire?.dossierSlug);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isLiveMode) {
      setErrorMsg("Connectez-vous à votre compte pour effectuer une opération réelle.");
      return;
    }

    if (amount < 500) {
      setErrorMsg("Le montant minimum est de 500 FCFA.");
      return;
    }

    if (activeTab !== "virement" && phone.replace(/\D/g, "").length < 9) {
      setErrorMsg("Saisissez un numéro Mobile Money valide (ex: 670000000).");
      return;
    }

    if (activeTab === "retrait" && amount > totalBalance) {
      setErrorMsg("Solde insuffisant pour effectuer ce retrait.");
      return;
    }

    if (activeTab === "virement" && selectedTirelireId === destinationTirelireId) {
      setErrorMsg("La tirelire source et la tirelire destination doivent être différentes.");
      return;
    }

    setSubmitting(true);
    try {
      let targetTirelireId = selectedTirelireId;

      // If creating a new named dossier + tirelire on the fly during deposit
      if (activeTab === "depot" && createNewMode) {
        if (!newDossierName.trim()) {
          setErrorMsg("Veuillez donner un nom à votre dossier / projet.");
          setSubmitting(false);
          return;
        }
        if (lockFunds && !lockDate) {
          setErrorMsg("Choisissez une date de déblocage dans le calendrier.");
          setSubmitting(false);
          return;
        }
        const created = await createDossier({
          title: newDossierName.trim(),
          category: "Projet Personnel",
          targetAmount: Math.max(amount, newTargetAmount || 100000),
          dueDate: lockFunds && lockDate ? lockDate : undefined,
        });
        if (!created?.data?.id) {
          throw new Error(created?.error?.message || "Impossible de créer le dossier.");
        }

        // Fetch the newly created tirelire for this dossier
        const { data: newTir } = await supabase
          .from("tirelires")
          .select("id")
          .eq("dossier_id", created.data.id)
          .limit(1)
          .maybeSingle();

        if (!newTir?.id) {
          throw new Error("Tirelire associée introuvable.");
        }
        targetTirelireId = newTir.id;

        if (newTirelireName.trim() || (lockFunds && lockDate)) {
          await supabase
            .from("tirelires")
            .update({
              ...(newTirelireName.trim() ? { name: newTirelireName.trim() } : {}),
              ...(lockFunds && lockDate
                ? { status: "locked", lock_date: lockDate, savings_mode: "bloquee" }
                : {}),
            })
            .eq("id", targetTirelireId);
        }

        setSelectedTirelireId(targetTirelireId);
        setCreateNewMode(false);
        setNewDossierName("");
        setNewTirelireName("");
        await refresh();
      } else if (activeTab === "depot" && lockFunds && lockDate && targetTirelireId) {
        await supabase
          .from("tirelires")
          .update({ status: "locked", lock_date: lockDate, savings_mode: "bloquee" })
          .eq("id", targetTirelireId);
      }

      if (!targetTirelireId) {
        setErrorMsg("Sélectionnez ou créez un dossier/tirelire.");
        setSubmitting(false);
        return;
      }

      if (activeTab === "depot") {
        const res = await fetch("/api/payments/collect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount,
            phone,
            tirelireId: targetTirelireId,
            channel: selectedOperator,
            description: `Dépôt Kotis (${newDossierName.trim() || selectedDossier?.title || "Épargne"})`,
          }),
        });
        const data = (await res.json()) as {
          error?: string;
          reference?: string;
          campayReference?: string;
          ussdCode?: string;
          operator?: string;
        };
        if (!res.ok) throw new Error(data.error || "Erreur lors de l'initiation du dépôt.");

        setPendingPayment({
          reference: data.reference || "",
          campayReference: data.campayReference || "",
          ussdCode: data.ussdCode,
          operator: data.operator,
          amount,
          status: "PENDING",
        });
        triggerPopup({
          title: "Demande de paiement envoyée",
          message: `Validez le prompt USSD ${data.ussdCode || "*126#"} sur votre téléphone.`,
          type: "ussd",
          url: "/depots-retraits",
        }, false);
      } else if (activeTab === "retrait") {
        const res = await fetch("/api/payments/withdraw", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount,
            phone,
            tirelireId: targetTirelireId,
            channel: selectedOperator,
          }),
        });
        const data = (await res.json()) as { error?: string; reference?: string };
        if (!res.ok) throw new Error(data.error || "Erreur lors du retrait.");

        setSuccessMsg(`Retrait de ${formatNumber(amount)} FCFA envoyé vers votre Mobile Money (Réf: ${data.reference}).`);
        triggerPopup({
          title: "Retrait envoyé",
          message: `${formatNumber(amount)} FCFA transférés vers ${phone}.`,
          type: "ussd",
          url: "/transactions",
        });
        refresh();
      } else {
        const ref = `KTS-VIR-${Date.now().toString().slice(-6)}`;
        const { error: rpcErr } = await supabase.rpc("rpc_transfer_tirelire", {
          p_from_tirelire_id: targetTirelireId,
          p_to_tirelire_id: destinationTirelireId,
          p_amount: amount,
          p_reference: ref,
        });
        if (rpcErr) throw rpcErr;

        setSuccessMsg(`Virement interne de ${formatNumber(amount)} FCFA effectué.`);
        triggerPopup({
          title: "Virement effectué",
          message: `${formatNumber(amount)} FCFA transférés entre vos tirelires.`,
          type: "reminder",
          url: "/transactions",
        });
        refresh();
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setSubmitting(false);
    }
  };

  const minDate = new Date(Date.now() + 86400000).toISOString().split("T")[0];

  return (
    <AppShell>
      <div className="w-full bg-surface min-h-screen">
        <div className="px-margin py-space-lg max-w-6xl mx-auto flex flex-col gap-space-lg">
          {/* Hero Balance Header */}
          <div className="rounded-3xl bg-gradient-to-br from-[#061e28] via-[#005139] to-[#087f5b] text-white p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-white/75 text-xs font-medium">
                <Link href="/tableau-de-bord" className="hover:text-white">Accueil</Link>
                <span className="material-symbols-outlined text-sm">chevron_right</span>
                <span className="text-[#c3f53c] font-bold">Dépôts, Retraits &amp; Blocage</span>
              </div>
              <h1 className="font-headline-lg text-2xl sm:text-3xl font-extrabold">
                Gérer vos mouvements de fonds
              </h1>
              <p className="text-xs sm:text-sm text-white/80 max-w-xl">
                Nommez vos dossiers de projets, bloquez votre épargne jusqu&apos;à une date choisie et alimentez vos tirelires en direct via CamPay.
              </p>
            </div>
            <div className="px-5 py-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shrink-0">
              <span className="text-[11px] uppercase tracking-wider text-[#94f6ca] font-bold block">
                Épargne totale sécurisée
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold text-white">
                {formatNumber(totalBalance)} <span className="text-sm font-semibold text-[#c3f53c]">FCFA</span>
              </span>
            </div>
          </div>

          {/* Pending CamPay Payment Banner */}
          {pendingPayment && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-space-md rounded-2xl border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${pendingPayment.status === "SUCCESSFUL"
                ? "bg-secondary-fixed/30 border-primary/40"
                : pendingPayment.status === "FAILED"
                  ? "bg-error-container/50 border-error/40"
                  : "bg-surface-container-lowest border-primary/40"
                }`}
            >
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-2xl mt-0.5">
                  {pendingPayment.status === "SUCCESSFUL"
                    ? "check_circle"
                    : pendingPayment.status === "FAILED"
                      ? "error"
                      : "hourglass_top"}
                </span>
                <div>
                  <p className="font-title-md text-title-md font-bold text-on-surface">
                    {pendingPayment.status === "SUCCESSFUL"
                      ? "Paiement confirmé !"
                      : pendingPayment.status === "FAILED"
                        ? "Paiement non abouti"
                        : `Confirmez sur votre téléphone (${pendingPayment.ussdCode || "*126#"})`}
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Montant : <strong>{formatNumber(pendingPayment.amount)} FCFA</strong> • Réf :{" "}
                    <code className="font-mono">{pendingPayment.reference}</code>
                  </p>
                </div>
              </div>
              {pendingPayment.status !== "PENDING" && (
                <button
                  type="button"
                  onClick={() => setPendingPayment(null)}
                  className="px-3 py-1.5 rounded-xl bg-surface-container text-on-surface font-label-sm font-semibold cursor-pointer"
                >
                  Fermer
                </button>
              )}
            </motion.div>
          )}

          {/* 2-Column Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            {/* Left Form (8 cols) */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm flex flex-col gap-5"
            >
              {/* Tabs */}
              <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-surface-container">
                {[
                  { id: "depot" as const, label: "Dépôt", icon: "add_circle" },
                  { id: "retrait" as const, label: "Retrait", icon: "payments" },
                  { id: "virement" as const, label: "Virement", icon: "swap_horiz" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(t.id);
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className={`py-2.5 px-3 rounded-xl font-label-md text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      activeTab === t.id
                        ? "bg-primary text-on-primary shadow-sm"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    <span className="material-symbols-outlined text-lg">{t.icon}</span>
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>

              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-error-container text-on-error-container text-xs sm:text-sm font-semibold">
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="p-3.5 rounded-xl bg-secondary-fixed/40 text-on-secondary-fixed-variant text-xs sm:text-sm font-semibold">
                  {successMsg}
                </div>
              )}

              {/* Dossier / Tirelire selection + Create New Dossier */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-label-md text-sm font-bold text-on-surface">
                    {activeTab === "virement" ? "Dossier / Tirelire source" : "Dossier & Tirelire"}
                  </label>
                  {activeTab === "depot" && (
                    <button
                      type="button"
                      onClick={() => setCreateNewMode((v) => !v)}
                      className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-base">
                        {createNewMode ? "folder_open" : "create_new_folder"}
                      </span>
                      {createNewMode ? "Choisir un dossier existant" : "+ Créer un nouveau dossier nommé"}
                    </button>
                  )}
                </div>

                {activeTab === "depot" && createNewMode ? (
                  <div className="p-4 rounded-2xl bg-surface-container-low border border-primary/30 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                          Nom du dossier / projet *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Ex: Projet Maison, Boutique..."
                          value={newDossierName}
                          onChange={(e) => setNewDossierName(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/70 text-sm focus:outline-none focus:border-primary"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                          Nom de la tirelire (optionnel)
                        </label>
                        <input
                          type="text"
                          placeholder="Ex: Ciment, Stock initial..."
                          value={newTirelireName}
                          onChange={(e) => setNewTirelireName(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/70 text-sm focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                        Objectif cible du dossier (FCFA)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={formatNumber(newTargetAmount)}
                        onChange={(e) => setNewTargetAmount(parseAmount(e.target.value))}
                        className="w-full px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/70 text-sm font-semibold focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                ) : (
                  <select
                    value={selectedTirelireId}
                    onChange={(e) => setSelectedTirelireId(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-surface-container-low border border-outline-variant/60 text-sm font-medium text-on-surface focus:outline-none focus:border-primary"
                  >
                    {liveTirelires.length === 0 ? (
                      <option value="">Aucun dossier — cliquez sur « + Créer un nouveau dossier »</option>
                    ) : (
                      liveTirelires.map((t) => {
                        const d = liveDossiers.find((dos) => dos.slug === t.dossierSlug);
                        return (
                          <option key={t.id} value={t.id}>
                            {d ? `${d.title} → ` : ""}{t.name} ({formatNumber(t.currentAmount)} FCFA)
                          </option>
                        );
                      })
                    )}
                  </select>
                )}
              </div>

              {activeTab === "virement" && (
                <div>
                  <label className="block font-label-md text-sm font-bold text-on-surface mb-1.5">
                    Tirelire destination
                  </label>
                  <select
                    value={destinationTirelireId}
                    onChange={(e) => setDestinationTirelireId(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-surface-container-low border border-outline-variant/60 text-sm font-medium text-on-surface focus:outline-none focus:border-primary"
                  >
                    {liveTirelires.map((t) => {
                      const d = liveDossiers.find((dos) => dos.slug === t.dossierSlug);
                      return (
                        <option key={t.id} value={t.id}>
                          {d ? `${d.title} → ` : ""}{t.name} ({formatNumber(t.currentAmount)} FCFA)
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              {/* Lock Calendar (Dépôt) */}
              {activeTab === "depot" && (
                <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/50 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                        <span className="material-symbols-outlined text-xl">calendar_lock</span>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-on-surface">Calendrier de blocage</p>
                        <p className="text-xs text-on-surface-variant">
                          Empêchez tout retrait anticipé jusqu&apos;à une date précise
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={lockFunds}
                      onClick={() => setLockFunds((v) => !v)}
                      className={`relative inline-flex items-center w-11 h-6 rounded-full transition-colors cursor-pointer ${
                        lockFunds ? "bg-primary" : "bg-surface-container-high"
                      }`}
                    >
                      <span
                        className={`inline-block w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                          lockFunds ? "translate-x-[22px]" : "translate-x-[2px]"
                        }`}
                      />
                    </button>
                  </div>
                  {lockFunds && (
                    <div>
                      <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                        Date de déblocage souhaitée
                      </label>
                      <input
                        type="date"
                        min={minDate}
                        value={lockDate}
                        onChange={(e) => setLockDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant text-sm font-semibold focus:outline-none focus:border-primary"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Amount */}
              <div>
                <label className="block font-label-md text-sm font-bold text-on-surface mb-1.5">
                  Montant (FCFA)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatNumber(amount)}
                  onChange={(e) => setAmount(parseAmount(e.target.value))}
                  className="w-full px-4 py-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/60 font-headline-md text-2xl font-extrabold text-on-surface focus:outline-none focus:border-primary"
                />
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {[5000, 10000, 25000, 50000, 100000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmount(preset)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                        amount === preset
                          ? "bg-primary text-on-primary shadow-sm"
                          : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                      }`}
                    >
                      {formatNumber(preset)} FCFA
                    </button>
                  ))}
                </div>
              </div>

              {/* Operator Cards & Phone */}
              {activeTab !== "virement" && (
                <div className="space-y-4">
                  <div>
                    <label className="block font-label-md text-sm font-bold text-on-surface mb-2">
                      Choisissez votre opérateur Mobile Money
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedOperator("mtn")}
                        className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 cursor-pointer transition-all ${
                          selectedOperator === "mtn"
                            ? "border-primary bg-secondary-fixed/30 shadow-sm"
                            : "border-outline-variant/50 bg-surface-container-low"
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#061e28] font-extrabold text-xs flex items-center justify-center shrink-0">
                          MTN
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-on-surface">MTN MoMo</p>
                          <p className="text-[11px] text-on-surface-variant">Instantané via CamPay</p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedOperator("orange")}
                        className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 cursor-pointer transition-all ${
                          selectedOperator === "orange"
                            ? "border-primary bg-secondary-fixed/30 shadow-sm"
                            : "border-outline-variant/50 bg-surface-container-low"
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-orange-500 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                          OM
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-on-surface">Orange Money</p>
                          <p className="text-[11px] text-on-surface-variant">Instantané via CamPay</p>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-label-md text-sm font-bold text-on-surface mb-1.5">
                      Numéro Mobile Money
                    </label>
                    <input
                      type="tel"
                      placeholder="Ex: 670892104"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-surface-container-low border border-outline-variant/60 text-sm font-semibold text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 px-5 rounded-2xl bg-primary text-on-primary font-title-md text-base font-bold shadow-md hover:bg-primary-container disabled:opacity-60 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined">
                  {submitting ? "hourglass_top" : activeTab === "depot" ? "send_to_mobile" : activeTab === "retrait" ? "payments" : "swap_horiz"}
                </span>
                <span>
                  {submitting
                    ? "Traitement en cours..."
                    : activeTab === "depot"
                    ? `Déposer ${formatNumber(amount)} FCFA`
                    : activeTab === "retrait"
                    ? `Retirer ${formatNumber(amount)} FCFA`
                    : `Transférer ${formatNumber(amount)} FCFA`}
                </span>
              </button>
            </form>

            {/* Right Summary Card (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="p-6 rounded-3xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-title-md font-extrabold text-on-surface">Récapitulatif</h2>
                  <span className="px-2.5 py-1 rounded-full bg-secondary-fixed/50 text-on-secondary-fixed-variant text-[10px] font-bold">
                    CamPay Direct
                  </span>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between py-2 border-b border-outline-variant/30">
                    <span className="text-on-surface-variant">Type d&apos;opération</span>
                    <span className="font-bold capitalize text-on-surface">{activeTab}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-outline-variant/30">
                    <span className="text-on-surface-variant">Dossier / Projet</span>
                    <span className="font-bold text-on-surface truncate max-w-[160px]">
                      {createNewMode ? newDossierName || "Nouveau dossier" : selectedDossier?.title || "—"}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-outline-variant/30">
                    <span className="text-on-surface-variant">Tirelire</span>
                    <span className="font-bold text-on-surface truncate max-w-[160px]">
                      {createNewMode ? newTirelireName || newDossierName || "Principale" : selectedTirelire?.name || "—"}
                    </span>
                  </div>
                  {activeTab === "depot" && (
                    <div className="flex justify-between py-2 border-b border-outline-variant/30">
                      <span className="text-on-surface-variant">Blocage calendrier</span>
                      <span className="font-bold text-primary">
                        {lockFunds && lockDate ? `Jusqu'au ${new Date(lockDate).toLocaleDateString("fr-FR")}` : "Flexible (non bloqué)"}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between py-2 border-b border-outline-variant/30">
                    <span className="text-on-surface-variant">Frais Kotis</span>
                    <span className="font-bold text-primary">0 FCFA</span>
                  </div>
                  <div className="flex justify-between pt-2 text-sm">
                    <span className="font-bold text-on-surface">Montant total</span>
                    <span className="font-extrabold text-primary">{formatNumber(amount)} FCFA</span>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/40 flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-xl shrink-0">verified_user</span>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Toutes les transactions sont exécutées en temps réel via l&apos;agrégateur Mobile Money CamPay et enregistrées dans votre historique Supabase.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
