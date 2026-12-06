"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";
import { useKotisStore } from "@/lib/store/kotis-store";

export interface DashboardTransaction {
  id: string;
  type: string;
  title: string;
  amount: number;
  channel: string;
  reference: string;
  status: string;
  created_at: string;
}

export interface MonthlyEvolutionPoint {
  label: string;
  amount: number;
  pct: number;
  display: string;
}

const MONTH_SHORT_FR = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sept", "Oct", "Nov", "Déc"];

function formatCompactFCFA(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1000) return `${Math.round(val / 1000)}k`;
  return `${Math.round(val)}`;
}

function buildMonthlyEvolution(txs: DashboardTransaction[], currentTotal: number): {
  points: MonthlyEvolutionPoint[];
  growthPct: number;
  monthDelta: number;
} {
  const now = new Date();
  const months: { year: number; month: number; label: string; net: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      year: d.getFullYear(),
      month: d.getMonth(),
      label: MONTH_SHORT_FR[d.getMonth()],
      net: 0,
    });
  }

  const confirmedTxs = txs.filter((t) => t.status === "confirmed" || t.status === "Validé" || t.status === "Succès");
  let recent6mNet = 0;

  for (const tx of confirmedTxs) {
    const d = new Date(tx.created_at);
    const signed = tx.type === "withdrawal" ? -Math.abs(tx.amount) : tx.type === "transfer" ? 0 : Math.abs(tx.amount);
    const bucket = months.find((m) => m.year === d.getFullYear() && m.month === d.getMonth());
    if (bucket) {
      bucket.net += signed;
      recent6mNet += signed;
    }
  }

  // Reconstruct cumulative balance backwards from currentTotal
  let running = Math.max(0, currentTotal - recent6mNet);
  const cumulative = months.map((m) => {
    running = Math.max(0, running + m.net);
    return { label: m.label, amount: running };
  });

  const maxVal = Math.max(1, ...cumulative.map((c) => c.amount));
  const points: MonthlyEvolutionPoint[] = cumulative.map((c) => ({
    label: c.label,
    amount: c.amount,
    pct: c.amount === 0 ? 4 : Math.max(8, Math.round((c.amount / maxVal) * 100)),
    display: formatCompactFCFA(c.amount),
  }));

  const prevMonthAmt = cumulative[4]?.amount ?? 0;
  const currMonthAmt = cumulative[5]?.amount ?? currentTotal;
  const monthDelta = months[5]?.net ?? 0;
  const growthPct =
    prevMonthAmt > 0
      ? Number((((currMonthAmt - prevMonthAmt) / prevMonthAmt) * 100).toFixed(1))
      : currMonthAmt > 0
      ? 100
      : 0;

  return { points, growthPct, monthDelta };
}

export function useDashboard(userId: string | null) {
  const [profile, setProfile] = useState<{ full_name: string; city: string; cobac_number: string } | null>(null);
  const [totalBalance, setTotalBalance] = useState(0);
  const [dossiers, setDossiers] = useState<Array<Record<string, unknown>>>([]);
  const [recentTransactions, setRecentTransactions] = useState<DashboardTransaction[]>([]);
  const [monthlyEvolution, setMonthlyEvolution] = useState<MonthlyEvolutionPoint[]>([]);
  const [monthlyGrowthPct, setMonthlyGrowthPct] = useState(0);
  const [monthDelta, setMonthDelta] = useState(0);
  const [loading, setLoading] = useState(() => Boolean(userId && isSupabaseClientConfigured()));
  const setGlobalBalance = useKotisStore((s) => s.setTotalBalance);
  const setStoreUser = useKotisStore((s) => s.setUser);
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    if (!userId || !isSupabaseClientConfigured()) {
      return;
    }

    const load = async () => {
      try {
        const [profRes, dosRes, tirRes, txRes] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
          supabase.from("dossiers").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
          supabase.from("tirelires").select("*").eq("user_id", userId),
          supabase.from("transactions").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(200),
        ]);

        if (profRes.data) {
          setProfile(profRes.data);
          setStoreUser({
            id: userId,
            fullName: profRes.data.full_name,
            phone: profRes.data.phone,
            city: profRes.data.city,
            cobacNumber: profRes.data.cobac_number,
            kycLevel: profRes.data.kyc_level,
            role: (profRes.data as { role?: "user" | "admin" | "super_admin" }).role || "user",
          });
        }

        const total = (tirRes.data || []).reduce((sum, t) => sum + (t.current_amount || 0), 0);
        setTotalBalance(total);
        setGlobalBalance(total);

        if (dosRes.data) {
          const list = dosRes.data.map((d) => ({
            ...d,
            tirelires: (tirRes.data || []).filter((t) => t.dossier_id === d.id),
          }));
          setDossiers(list);
        }

        const allTx = (txRes.data || []) as DashboardTransaction[];
        setRecentTransactions(allTx.slice(0, 8));
        const evo = buildMonthlyEvolution(allTx, total);
        setMonthlyEvolution(evo.points);
        setMonthlyGrowthPct(evo.growthPct);
        setMonthDelta(evo.monthDelta);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [userId, supabase, setGlobalBalance, setStoreUser]);

  return {
    profile,
    totalBalance,
    dossiers,
    recentTransactions,
    monthlyEvolution,
    monthlyGrowthPct,
    monthDelta,
    loading,
  };
}
