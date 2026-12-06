"use client";
import { useEffect, useId, useMemo, useState } from "react";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";
import { useKotisStore } from "@/lib/store/kotis-store";

export interface KotisNotif {
  id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  metadata?: unknown;
}

export function useNotifications(userId: string | null) {
  const [notifications, setNotifications] = useState<KotisNotif[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const setGlobalUnread = useKotisStore((s) => s.setUnreadCount);
  const triggerPopup = useKotisStore((s) => s.triggerPopup);
  const channelId = useId();
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    if (!userId || !isSupabaseClientConfigured()) return;

    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50)
      .then(({ data, error }) => {
        if (!error && data) {
          setNotifications(data);
          const count = data.filter((n) => !n.is_read).length;
          setUnreadCount(count);
          setGlobalUnread(count);
        }
      });

    const channel = supabase
      .channel(`notifications:${userId}:${channelId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const notif = payload.new as KotisNotif;
          setNotifications((prev) => [notif, ...prev]);
          setUnreadCount((prev) => {
            const next = prev + 1;
            setGlobalUnread(next);
            return next;
          });
          triggerPopup({
            title: notif.title,
            message: notif.message,
            type: (notif.type as "ussd" | "quorum" | "sms" | "security" | "reminder" | "yield") || "reminder",
            url: "/notifications",
          }, false);

          if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
            if ("serviceWorker" in navigator) {
              navigator.serviceWorker.ready
                .then((reg) =>
                  reg.showNotification(notif.title, {
                    body: notif.message,
                    icon: "/icons/icon-192.png",
                    badge: "/icons/icon-96.png",
                  })
                )
                .catch(() => {});
            } else {
              try {
                new Notification(notif.title, {
                  body: notif.message,
                  icon: "/icons/icon-192.png",
                  badge: "/icons/icon-96.png",
                });
              } catch {
                // Ignore browsers that forbid direct Notification constructor
              }
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, channelId, supabase, setGlobalUnread, triggerPopup]);

  const markAllRead = async () => {
    if (!userId) return;
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", userId)
      .eq("is_read", false);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
    setGlobalUnread(0);
  };

  return { notifications, unreadCount, markAllRead };
}
