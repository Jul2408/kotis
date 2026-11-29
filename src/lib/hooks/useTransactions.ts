"use client";
import { useEffect, useState, useCallback, useMemo } from "react";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";
import { INITIAL_TRANSACTIONS, type TransactionItem } from "@/lib/kotis-data";

export function useTransactions(userId: string | null, pageSize = 20) {
  const isLive = Boolean(userId && isSupabaseClientConfigured());
  const [transactions, setTransactions] = useState<TransactionItem[]>(isLive ? [] : INITIAL_TRANSACTIONS);
  const [loading, setLoading] = useState(isLive);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const supabase = useMemo(() => createClient(), []);

  const refresh = useCallback(async () => {
    if (!userId || !isSupabaseClientConfigured()) {
      return;
    }
    try {
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      const { data, error, count } = await supabase
        .from("transactions")
        .select("*", { count: "exact" })
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .range(from, to);

      if (!error && data) {
        setTotalCount(count ?? data.length);
        const channelMap: Record<string, TransactionItem["channel"]> = {
          mtn: "MTN MoMo *848#",
          orange: "Orange Money *848#",
          wave: "Wave",
          sequestre: "Séquestre Notarié",
        };
        setTransactions(
          data.map((tx) => ({
            id: tx.id,
            reference: tx.reference,
            type: tx.type === "yield" ? "deposit" : tx.type,
            title: tx.title,
            target: tx.tirelire_id || "Portefeuille Kotis",
            channel: channelMap[tx.channel] || "MTN MoMo *848#",
            amount: tx.amount,
            date: new Date(tx.created_at).toLocaleString("fr-FR"),
            status: tx.status === "failed" ? "rejected" : tx.status,
          }))
        );
      }
    } finally {
      setLoading(false);
    }
  }, [userId, page, pageSize, supabase]);

  useEffect(() => {
    if (!isLive) return;
    const t = setTimeout(() => {
      void refresh();
    }, 0);
    return () => clearTimeout(t);
  }, [isLive, refresh]);

  return { transactions, loading, page, setPage, totalCount, refresh };
}
