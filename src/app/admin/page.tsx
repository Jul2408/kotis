"use client";

import React, { useState, useEffect, useCallback, useId, useMemo } from "react";
import AppShell from "@/components/layout/AppShell";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";
import { useKotisStore } from "@/lib/store/kotis-store";

interface AdminStats {
  totalUsers: number;
  totalAum: number;
  totalTransactions: number;
  openTickets: number;
  activeSalons: number;
}

interface AdminProfile {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  city: string;
  kyc_level: number;
  is_frozen: boolean;
  role: string;
  created_at: string;
}

interface AdminTransaction {
  id: string;
  reference: string;
  type: string;
  title: string;
  amount: number;
  channel: string;
  status: string;
  created_at: string;
}

interface AdminTicket {
  id: string;
  reference: string;
  category: string;
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved";
  created_at: string;
}

interface AdminSalon {
  id: string;
  code: string;
  name: string;
  target_amount: number;
  current_amount: number;
  status: string;
  created_at: string;
}

type AdminTab = "overview" | "users" | "tickets" | "transactions";

export default function SuperAdminPage() {
  const { user } = useSupabaseUser();
  const triggerPopup = useKotisStore((s) => s.triggerPopup);
  const channelId = useId();
  const supabase = useMemo(() => createClient(), []);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalAum: 0,
    totalTransactions: 0,
    openTickets: 0,
    activeSalons: 0,
  });
  const [profiles, setProfiles] = useState<AdminProfile[]>([]);
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [tickets, setTickets] = useState<AdminTicket[]>([]);
  const [salons, setSalons] = useState<AdminSalon[]>([]);

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview");
      const data = (await res.json()) as {
        error?: string;
        stats?: AdminStats;
        profiles?: AdminProfile[];
        transactions?: AdminTransaction[];
        tickets?: AdminTicket[];
        salons?: AdminSalon[];
      };
      if (!res.ok) {
        setErrorMsg(data.error || "Accès refusé.");
        return;
      }
      setErrorMsg(null);
      if (data.stats) setStats(data.stats);
      if (data.profiles) setProfiles(data.profiles);
      if (data.transactions) setTransactions(data.transactions);
      if (data.tickets) setTickets(data.tickets);
      if (data.salons) setSalons(data.salons);
    } catch {
      setErrorMsg("Impossible de charger les données Super Admin.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user?.id || !isSupabaseClientConfigured()) return;
    void loadOverview();

    const channel = supabase
      .channel(`admin-live:${user.id}:${channelId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, () => void loadOverview())
      .on("postgres_changes", { event: "*", schema: "public", table: "transactions" }, () => void loadOverview())
      .on("postgres_changes", { event: "*", schema: "public", table: "support_tickets" }, () => void loadOverview())
      .on("postgres_changes", { event: "*", schema: "public", table: "salons" }, () => void loadOverview())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, channelId, supabase, loadOverview]);

  const updateUserKyc = async (userId: string, kycLevel: number) => {
    const res = await fetch("/api/admin/kyc", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, kycLevel }),
    });
    if (res.ok) {
      triggerPopup({ title: "KYC mis à jour", message: `Tier ${kycLevel} appliqué.`, type: "security" }, false);
      void loadOverview();
    }
  };

  const toggleFreezeUser = async (userId: string, currentFrozen: boolean) => {
    const res = await fetch("/api/admin/kyc", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, isFrozen: !currentFrozen }),
    });
    if (res.ok) {
      triggerPopup({
        title: !currentFrozen ? "Compte gelé" : "Compte réactivé",
        message: "Statut du compte mis à jour.",
        type: "security",
      }, false);
      void loadOverview();
    }
  };

  const updateTicketStatus = async (ticketId: string, status: "open" | "in_progress" | "resolved") => {
    const res = await fetch("/api/admin/tickets", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketId, status }),
    });
    if (res.ok) {
      triggerPopup({ title: "Réclamation mise à jour", message: `Statut passé à ${status}.`, type: "reminder" }, false);
      void loadOverview();
    }
  };

  return (
    <AppShell>
      <div className="px-space-md lg:px-space-xl py-space-lg max-w-[1440px] mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#061e28] text-[#c3f53c] text-xs font-bold mb-2">
              <span className="w-2 h-2 rounded-full bg-[#c3f53c] animate-pulse" />
              Super Admin • Temps Réel
            </div>
            <h1 className="font-headline-lg text-2xl sm:text-3xl font-extrabold text-on-surface">
              Console Super Admin Kotis
            </h1>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              Supervision en direct des utilisateurs, validations KYC, réclamations, transactions CamPay et salons.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">refresh</span>
            Actualiser
          </button>
        </div>

        {loading ? (
          <div className="p-10 rounded-2xl bg-surface-container-lowest text-center text-sm text-on-surface-variant">
            Chargement de la console Super Admin...
          </div>
        ) : errorMsg ? (
          <div className="p-8 rounded-2xl bg-error-container text-on-error-container text-center space-y-2">
            <span className="material-symbols-outlined text-4xl">gpp_bad</span>
            <p className="font-bold text-base">{errorMsg}</p>
            <p className="text-xs">
              Connectez-vous avec le compte Super Admin (<code>mbeleglaurent0@gmail.com</code>) pour accéder à cette console.
            </p>
          </div>
        ) : (
          <>
            {/* KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: "Utilisateurs", value: stats.totalUsers, icon: "group" },
                { label: "Encours Total", value: `${stats.totalAum.toLocaleString("fr-FR")} F`, icon: "account_balance_wallet" },
                { label: "Transactions", value: stats.totalTransactions, icon: "receipt_long" },
                { label: "Réclamations ouvertes", value: stats.openTickets, icon: "support_agent" },
                { label: "Salons actifs", value: stats.activeSalons, icon: "diversity_3" },
              ].map((kpi) => (
                <div key={kpi.label} className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm">
                  <div className="flex items-center justify-between text-on-surface-variant mb-1">
                    <span className="text-[11px] font-bold uppercase">{kpi.label}</span>
                    <span className="material-symbols-outlined text-primary text-lg">{kpi.icon}</span>
                  </div>
                  <p className="text-xl font-extrabold text-on-surface">{kpi.value}</p>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 bg-surface-container-lowest p-1.5 rounded-2xl border border-outline-variant/40 w-fit">
              {[
                { id: "overview", label: "Vue d'ensemble" },
                { id: "users", label: `Utilisateurs & KYC (${profiles.length})` },
                { id: "tickets", label: `Réclamations (${tickets.length})` },
                { id: "transactions", label: `Transactions & Salons` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id as AdminTab)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition ${
                    tab === t.id ? "bg-primary text-on-primary shadow-sm" : "text-on-surface-variant hover:bg-surface-container"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab: Overview */}
            {tab === "overview" && (
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 space-y-3">
                  <h2 className="font-title-md font-bold text-on-surface">Dernières Transactions</h2>
                  {transactions.slice(0, 8).map((tx) => (
                    <div key={tx.id} className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-on-surface">{tx.title}</p>
                        <p className="text-on-surface-variant font-mono">{tx.reference} · {tx.channel}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">{tx.amount.toLocaleString("fr-FR")} F</p>
                        <span className="text-[10px] font-bold uppercase">{tx.status}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 space-y-3">
                  <h2 className="font-title-md font-bold text-on-surface">Réclamations Récentes</h2>
                  {tickets.slice(0, 8).map((tk) => (
                    <div key={tk.id} className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-bold text-on-surface truncate">{tk.subject}</p>
                        <p className="text-on-surface-variant">{tk.reference} · {tk.category}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-surface-container-high font-bold text-[10px] uppercase shrink-0">
                        {tk.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Users & KYC */}
            {tab === "users" && (
              <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 space-y-3">
                <h2 className="font-title-md font-bold text-on-surface">Gestion Utilisateurs, KYC &amp; Gel</h2>
                <div className="space-y-2.5">
                  {profiles.map((p) => (
                    <div key={p.id} className="p-4 rounded-xl bg-surface-container-low flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-bold text-sm text-on-surface">
                          {p.full_name} {p.role === "super_admin" && <span className="text-primary">(Super Admin)</span>}
                        </p>
                        <p className="text-on-surface-variant">
                          {p.email || "Sans email"} · {p.phone} · {p.city}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={p.kyc_level}
                          onChange={(e) => void updateUserKyc(p.id, Number(e.target.value))}
                          className="px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant font-bold"
                        >
                          <option value={0}>KYC Tier 0</option>
                          <option value={1}>KYC Tier 1</option>
                          <option value={2}>KYC Tier 2</option>
                          <option value={3}>KYC Tier 3</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => void toggleFreezeUser(p.id, p.is_frozen)}
                          className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                            p.is_frozen
                              ? "bg-secondary-fixed text-on-secondary-fixed-variant"
                              : "bg-error-container text-on-error-container"
                          }`}
                        >
                          {p.is_frozen ? "Réactiver" : "Geler"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Tickets */}
            {tab === "tickets" && (
              <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 space-y-3">
                <h2 className="font-title-md font-bold text-on-surface">Tickets &amp; Réclamations</h2>
                {tickets.map((tk) => (
                  <div key={tk.id} className="p-4 rounded-xl bg-surface-container-low space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono font-bold text-primary mr-2">{tk.reference}</span>
                        <span className="font-bold text-sm text-on-surface">{tk.subject}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {(["open", "in_progress", "resolved"] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => void updateTicketStatus(tk.id, st)}
                            className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                              tk.status === st
                                ? "bg-primary text-on-primary"
                                : "bg-surface-container-lowest border border-outline-variant"
                            }`}
                          >
                            {st === "open" ? "Ouvert" : st === "in_progress" ? "En cours" : "Résolu"}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="text-on-surface-variant">{tk.message}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Tab: Transactions & Salons */}
            {tab === "transactions" && (
              <div className="grid lg:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 space-y-3">
                  <h2 className="font-title-md font-bold text-on-surface">Flux Transactions ({transactions.length})</h2>
                  {transactions.map((tx) => (
                    <div key={tx.id} className="p-3 rounded-xl bg-surface-container-low flex justify-between text-xs">
                      <div>
                        <p className="font-bold">{tx.title}</p>
                        <p className="text-on-surface-variant font-mono">{tx.reference}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">{tx.amount.toLocaleString("fr-FR")} F</p>
                        <span className="uppercase text-[10px] font-bold">{tx.status}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 space-y-3">
                  <h2 className="font-title-md font-bold text-on-surface">Salons d&apos;Épargne ({salons.length})</h2>
                  {salons.map((s) => (
                    <div key={s.id} className="p-3 rounded-xl bg-surface-container-low flex justify-between text-xs">
                      <div>
                        <p className="font-bold">{s.name}</p>
                        <p className="text-on-surface-variant font-mono">#{s.code}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">
                          {s.current_amount.toLocaleString("fr-FR")} / {s.target_amount.toLocaleString("fr-FR")} F
                        </p>
                        <span className="uppercase text-[10px] font-bold">{s.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
