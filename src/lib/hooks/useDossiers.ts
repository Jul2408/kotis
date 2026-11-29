"use client";
import { useEffect, useState, useCallback, useMemo } from "react";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";
import { INITIAL_DOSSIERS, INITIAL_TIRELIRES } from "@/lib/kotis-data";

export function useDossiers(userId: string | null) {
  const isLive = Boolean(userId && isSupabaseClientConfigured());
  const [dossiers, setDossiers] = useState(isLive ? [] : INITIAL_DOSSIERS);
  const [tirelires, setTirelires] = useState(isLive ? [] : INITIAL_TIRELIRES);
  const [loading, setLoading] = useState(isLive);
  const supabase = useMemo(() => createClient(), []);

  const refresh = useCallback(async () => {
    if (!userId || !isSupabaseClientConfigured()) {
      return;
    }
    try {
      const [dRes, tRes] = await Promise.all([
        supabase.from("dossiers").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
        supabase.from("tirelires").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
      ]);
      if (!dRes.error && dRes.data) {
        setDossiers(
          dRes.data.map((d) => ({
            id: d.id,
            slug: d.slug,
            title: d.title,
            category: d.category,
            description: d.description || "",
            currentAmount: d.current_amount,
            targetAmount: d.target_amount,
            tireliresCount: tRes.data?.filter((t) => t.dossier_id === d.id).length ?? 0,
            dueDate: d.due_date || "Flexible",
            badge: d.badge || "Actif",
          }))
        );
      }
      if (!tRes.error && tRes.data) {
        setTirelires(
          tRes.data.map((t) => ({
            id: t.id,
            slug: t.slug,
            name: t.name,
            dossierSlug: t.dossier_id,
            currentAmount: t.current_amount,
            targetAmount: t.target_amount,
            monthlyAuto: t.monthly_auto,
            dueDate: t.due_date || "Flexible",
            status: t.status,
            lastDeposit: t.last_deposit_at ? new Date(t.last_deposit_at).toLocaleDateString("fr-FR") : "Aucun",
          }))
        );
      }
    } finally {
      setLoading(false);
    }
  }, [userId, supabase]);

  useEffect(() => {
    if (!isLive) return;
    const t = setTimeout(() => {
      void refresh();
    }, 0);
    return () => clearTimeout(t);
  }, [isLive, refresh]);

  const createDossier = async (payload: {
    title: string;
    category: string;
    description?: string;
    color?: string;
    targetAmount: number;
    dueDate?: string;
  }) => {
    if (!userId) return null;
    const slug = payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const { data, error } = await supabase
      .from("dossiers")
      .insert({
        user_id: userId,
        slug: `${slug}-${Date.now()}`,
        title: payload.title,
        category: payload.category,
        description: payload.description || null,
        color: payload.color || "emerald",
        target_amount: payload.targetAmount,
        due_date: payload.dueDate || null,
      })
      .select()
      .single();
    if (!error) await refresh();
    return { data, error };
  };

  const createTirelire = async (payload: {
    dossierId: string;
    name: string;
    targetAmount: number;
    monthlyAuto?: number;
    savingsMode?: "flexible" | "objectif" | "bloquee";
    dueDate?: string;
  }) => {
    if (!userId) return null;
    const slug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const { data, error } = await supabase
      .from("tirelires")
      .insert({
        user_id: userId,
        dossier_id: payload.dossierId,
        slug: `${slug}-${Date.now()}`,
        name: payload.name,
        target_amount: payload.targetAmount,
        monthly_auto: payload.monthlyAuto || 0,
        savings_mode: payload.savingsMode || "objectif",
        due_date: payload.dueDate || null,
      })
      .select()
      .single();
    if (!error) await refresh();
    return { data, error };
  };

  return { dossiers, tirelires, loading, refresh, createDossier, createTirelire };
}
