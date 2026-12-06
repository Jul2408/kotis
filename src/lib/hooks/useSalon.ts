"use client";
import { useEffect, useState, useCallback, useMemo, useId } from "react";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";
import { INITIAL_SALON_MEMBERS, type SalonMember } from "@/lib/kotis-data";

export function useSalon(salonId: string | null) {
  const isLive = Boolean(salonId && isSupabaseClientConfigured());
  const [members, setMembers] = useState<SalonMember[]>(isLive ? [] : INITIAL_SALON_MEMBERS);
  const [status, setStatus] = useState<"active" | "locked" | "executed" | "rejected">("active");
  const [loading, setLoading] = useState(isLive);
  const channelId = useId();
  const supabase = useMemo(() => createClient(), []);

  const loadSalon = useCallback(async () => {
    if (!salonId || !isSupabaseClientConfigured()) {
      return;
    }
    try {
      const [salonRes, memRes, voteRes] = await Promise.all([
        supabase.from("salons").select("*").eq("id", salonId).single(),
        supabase.from("salon_members").select("*").eq("salon_id", salonId),
        supabase.from("salon_votes").select("*").eq("salon_id", salonId),
      ]);

      if (salonRes.data) setStatus(salonRes.data.status);
      if (!memRes.error && memRes.data) {
        const voteMap = new Map(voteRes.data?.map((v) => [v.member_id, v.vote]) || []);
        const roleMap: Record<string, SalonMember["role"]> = {
          admin: "Administrateur",
          membre: "Membre",
          notaire: "Notaire / Séquestre",
        };
        setMembers(
          memRes.data.map((m) => ({
            id: m.id,
            name: m.name,
            phone: m.phone,
            role: roleMap[m.role] || "Membre",
            contribution: m.contribution,
            status: m.status === "scelle" ? "scellé" : "en_attente",
            vote: voteMap.get(m.id) || "pending",
            joinedAt: new Date(m.joined_at).toLocaleDateString("fr-FR"),
          }))
        );
      }
    } finally {
      setLoading(false);
    }
  }, [salonId, supabase]);

  useEffect(() => {
    if (!salonId || !isSupabaseClientConfigured()) return;
    const t = setTimeout(() => {
      void loadSalon();
    }, 0);

    const channel = supabase
      .channel(`salon:${salonId}:${channelId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "salon_votes", filter: `salon_id=eq.${salonId}` },
        () => loadSalon()
      )
      .subscribe();

    return () => {
      clearTimeout(t);
      supabase.removeChannel(channel);
    };
  }, [salonId, channelId, supabase, loadSalon]);

  return { members, status, loading, refresh: loadSalon };
}
