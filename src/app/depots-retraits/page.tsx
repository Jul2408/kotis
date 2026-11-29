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
  const { tirelires: liveTirelires, refresh } = useDossiers(user?.id ?? null);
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
    }
  }, [liveTirelires, selectedTirelireId]);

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

    if (!selectedTirelireId) {
      setErrorMsg("Créez d'abord un dossier/tirelire avant d'effectuer un mouvement.");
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
      if (activeTab === "depot") {
        const res = await fetch("/api/payments/collect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount,
            phone,
            tirelireId: selectedTirelireId,
            channel: selectedOperator,
            description: "Dépôt épargne Kotis",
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
            tirelireId: selectedTirelireId,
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
          p_from_tirelire_id: selectedTirelireId,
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

  return (
    <AppShell>
      <div className="w-full bg-surface min-h-screen">
        <div className="px-margin py-space-lg max-w-3xl mx-auto flex flex-col gap-space-lg">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-on-surface-variant font-label-md text-label-md mb-1">
                <Link href="/tableau-de-bord" className="hover:text-on-surface">Accueil</Link>
                <span className="material-symbols-outlined text-sm">chevron_right</span>
                <span className="text-primary font-semibold">Dépôts &amp; Retraits</span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-on-surface font-extrabold">
                Alimenter ou retirer vos fonds
              </h1>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-primary text-on-primary shadow-sm">
              <span className="font-label-sm text-label-sm opacity-80 block">Solde total disponible</span>
              <span className="font-title-lg text-title-lg font-extrabold">{formatNumber(totalBalance)} FCFA</span>
            </div>
          </div>

          {/* Pending CamPay Payment Banner */}
          {pendingPayment && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-space-md rounded-2xl border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                pendingPayment.status === "SUCCESSFUL"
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

          {/* Main Simple Card */}
          <form
            onSubmit={handleSubmit}
            className="p-space-lg rounded-2xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm flex flex-col gap-space-md"
          >
            {/* Tabs */}
            <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-surface-container">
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
                  className={`py-2.5 px-3 rounded-lg font-label-md text-label-md font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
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
              <div className="p-3 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm font-medium">
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="p-3 rounded-xl bg-secondary-fixed/40 text-on-secondary-fixed-variant font-body-sm text-body-sm font-medium">
                {successMsg}
              </div>
            )}

            {/* Tirelire */}
            <div>
              <label className="block font-label-md text-label-md font-semibold text-on-surface mb-1.5">
                {activeTab === "virement" ? "Tirelire source" : "Tirelire concernée"}
              </label>
              <select
                value={selectedTirelireId}
                onChange={(e) => setSelectedTirelireId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/60 font-body-md text-on-surface focus:outline-none focus:border-primary"
              >
                {liveTirelires.length === 0 ? (
                  <option value="">Aucune tirelire disponible</option>
                ) : (
                  liveTirelires.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({formatNumber(t.currentAmount)} FCFA)
                    </option>
                  ))
                )}
              </select>
            </div>

            {activeTab === "virement" && (
              <div>
                <label className="block font-label-md text-label-md font-semibold text-on-surface mb-1.5">
                  Tirelire destination
                </label>
                <select
                  value={destinationTirelireId}
                  onChange={(e) => setDestinationTirelireId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/60 font-body-md text-on-surface focus:outline-none focus:border-primary"
                >
                  {liveTirelires.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({formatNumber(t.currentAmount)} FCFA)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Amount */}
            <div>
              <label className="block font-label-md text-label-md font-semibold text-on-surface mb-1.5">
                Montant (FCFA)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={formatNumber(amount)}
                onChange={(e) => setAmount(parseAmount(e.target.value))}
                className="w-full px-4 py-3 rounded-xl bg-surface-container-low border border-outline-variant/60 font-headline-md text-headline-md font-bold text-on-surface focus:outline-none focus:border-primary"
              />
              <div className="flex flex-wrap gap-2 mt-2">
                {[5000, 10000, 25000, 50000, 100000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(preset)}
                    className={`px-3 py-1 rounded-lg font-label-sm text-label-sm font-semibold cursor-pointer transition-colors ${
                      amount === preset
                        ? "bg-primary text-on-primary"
                        : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                    }`}
                  >
                    {formatNumber(preset)} FCFA
                  </button>
                ))}
              </div>
            </div>

            {/* Operator & Phone */}
            {activeTab !== "virement" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-label-md text-label-md font-semibold text-on-surface mb-1.5">
                    Opérateur Mobile Money
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOperator("mtn")}
                      className={`py-2.5 px-3 rounded-xl border font-label-md font-bold cursor-pointer transition-all ${
                        selectedOperator === "mtn"
                          ? "border-primary bg-secondary-fixed/40 text-on-secondary-fixed-variant"
                          : "border-outline-variant/60 bg-surface-container-low text-on-surface-variant"
                      }`}
                    >
                      MTN MoMo
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedOperator("orange")}
                      className={`py-2.5 px-3 rounded-xl border font-label-md font-bold cursor-pointer transition-all ${
                        selectedOperator === "orange"
                          ? "border-primary bg-secondary-fixed/40 text-on-secondary-fixed-variant"
                          : "border-outline-variant/60 bg-surface-container-low text-on-surface-variant"
                      }`}
                    >
                      Orange Money
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-label-md text-label-md font-semibold text-on-surface mb-1.5">
                    Numéro Mobile Money
                  </label>
                  <input
                    type="tel"
                    placeholder="Ex: 670892104"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/60 font-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-5 rounded-xl bg-primary text-on-primary font-title-md text-title-md font-bold shadow-md hover:bg-primary-container disabled:opacity-60 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined">
                {submitting ? "hourglass_top" : activeTab === "depot" ? "send_to_mobile" : activeTab === "retrait" ? "payments" : "swap_horiz"}
              </span>
              <span>
                {submitting
                  ? "Traitement en cours..."
                  : activeTab === "depot"
                  ? `Déposer ${formatNumber(amount)} FCFA via CamPay`
                  : activeTab === "retrait"
                  ? `Retirer ${formatNumber(amount)} FCFA`
                  : `Transférer ${formatNumber(amount)} FCFA`}
              </span>
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
