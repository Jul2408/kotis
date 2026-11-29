"use client";
import { useEffect, useMemo } from "react";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";

export function useSmartReminders(userId: string | null) {
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    if (!userId || !isSupabaseClientConfigured()) return;

    const alreadySentToday = (tag: string) => {
      if (typeof window === "undefined") return false;
      const key = `kotis_rem_${tag}_${new Date().toISOString().slice(0, 10)}`;
      if (localStorage.getItem(key)) return true;
      localStorage.setItem(key, "1");
      return false;
    };

    const checkReminders = async () => {
      const { data: tirelires, error } = await supabase
        .from("tirelires")
        .select("*")
        .eq("user_id", userId)
        .eq("status", "active");

      if (error || !tirelires) return;

      const now = new Date();
      for (const t of tirelires) {
        if (t.due_date) {
          const due = new Date(t.due_date);
          const daysLeft = Math.ceil((due.getTime() - now.getTime()) / (1000 * 86400));

          if (daysLeft === 30 && !alreadySentToday(`reminder-${t.id}`)) {
            await fetch("/api/notifications/push", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                title: "⏰ Échéance dans 30 jours",
                body: `Votre tirelire "${t.name}" arrive à échéance le ${due.toLocaleDateString("fr-FR")}.`,
                url: "/dossiers",
                tag: "reminder-" + t.id,
              }),
            }).catch(() => {});
          }

          if (daysLeft === 7 && !alreadySentToday(`urgent-${t.id}`)) {
            await fetch("/api/notifications/push", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                title: "🚨 Échéance dans 7 jours !",
                body: `"${t.name}" — Il vous reste ${daysLeft} jours pour atteindre votre objectif.`,
                url: "/dossiers",
                tag: "reminder-urgent-" + t.id,
              }),
            }).catch(() => {});
          }
        }

        if (t.last_deposit_at && t.monthly_auto > 0) {
          const lastDeposit = new Date(t.last_deposit_at);
          const daysSinceDeposit = Math.ceil((now.getTime() - lastDeposit.getTime()) / (1000 * 86400));
          if (daysSinceDeposit >= 32 && !alreadySentToday(`missed-${t.id}`)) {
            await fetch("/api/notifications/push", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                title: "💡 Versement mensuel en attente",
                body: `Vous n'avez pas alimenté "${t.name}" depuis plus d'un mois (${t.monthly_auto.toLocaleString("fr-FR")} FCFA).`,
                url: "/depots-retraits",
                tag: "missed-deposit-" + t.id,
              }),
            }).catch(() => {});
          }
        }
      }
    };

    checkReminders();
    const interval = setInterval(checkReminders, 3600000);
    return () => clearInterval(interval);
  }, [userId, supabase]);
}
