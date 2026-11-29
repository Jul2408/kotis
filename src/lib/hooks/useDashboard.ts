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

export function useDashboard(userId: string | null) {
  const [profile, setProfile] = useState<{ full_name: string; city: string; cobac_number: string } | null>(null);
  const [totalBalance, setTotalBalance] = useState(0);
  const [dossiers, setDossiers] = useState<Array<Record<string, unknown>>>([]);
  const [recentTransactions, setRecentTransactions] = useState<DashboardTransaction[]>([]);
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
          supabase.from("transactions").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(8),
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
        if (txRes.data) {
          setRecentTransactions(txRes.data as DashboardTransaction[]);
        }
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [userId, supabase, setGlobalBalance, setStoreUser]);

  return { profile, totalBalance, dossiers, recentTransactions, loading };
}
