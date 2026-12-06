"use client";
import { useEffect, useState, useCallback, useMemo, useId } from "react";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";
import { INITIAL_TRANSACTIONS, type TransactionItem } from "@/lib/kotis-data";

export function useTransactions(userId: string | null, pageSize = 50) {
  const isLive = Boolean(userId && isSupabaseClientConfigured());
  const [transactions, setTransactions] = useState<TransactionItem[]>(isLive ? [] : INITIAL_TRANSACTIONS);
  const [loading, setLoading] = useState(isLive);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const channelId = useId();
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
        .select("*, tirelires(name), dossiers(title)", { count: "exact" })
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
          data.map((tx) => {
            const tirelireObj = tx.tirelires as { name?: string } | null;
            const dossierObj = tx.dossiers as { title?: string } | null;
            return {
              id: tx.id,
              reference: tx.reference,
              type: tx.type === "yield" ? "deposit" : tx.type,
              title: tx.title,
              target: tirelireObj?.name || dossierObj?.title || "Portefeuille Kotis",
              channel: channelMap[tx.channel] || "MTN MoMo *848#",
              amount: tx.amount,
              date: new Date(tx.created_at).toLocaleString("fr-FR"),
              status: tx.status === "failed" ? "rejected" : tx.status,
            };
          })
        );
      }
    } finally {
      setLoading(false);
    }
  }, [userId, page, pageSize, supabase]);

  useEffect(() => {
    if (!isLive || !userId) return;
    const t = setTimeout(() => {
      void refresh();
    }, 0);

    const channel = supabase
      .channel(`transactions:${userId}:${channelId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "transactions",
          filter: `user_id=eq.${userId}`,
        },
        () => {
          void refresh();
        }
      )
      .subscribe();

    return () => {
      clearTimeout(t);
      supabase.removeChannel(channel);
    };
  }, [isLive, userId, channelId, refresh, supabase]);

  return { transactions, loading, page, setPage, totalCount, refresh };
}
