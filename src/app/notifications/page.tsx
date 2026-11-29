"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { useNotifications, KotisNotif } from "@/lib/hooks/useNotifications";
import { useSmartReminders } from "@/lib/hooks/useSmartReminders";
import { useKotisStore } from "@/lib/store/kotis-store";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";

type NotifCategory = "all" | "security" | "ussd" | "goals" | "yield";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function mapTypeToCategory(type: string): Exclude<NotifCategory, "all"> {
  if (type === "security") return "security";
  if (type === "ussd" || type === "deposit" || type === "withdrawal") return "ussd";
  if (type === "yield") return "yield";
  return "goals";
}

export default function NotificationsPage() {
  const { user } = useSupabaseUser();
  const { notifications: liveNotifications, markAllRead: markSupabaseAllRead } = useNotifications(user?.id ?? null);
  useSmartReminders(user?.id ?? null);
  const supabase = useMemo(() => createClient(), []);
  const isLiveMode = Boolean(user && isSupabaseClientConfigured());

  const setUnreadCount = useKotisStore((s) => s.setUnreadCount);
  const triggerPopup = useKotisStore((s) => s.triggerPopup);
  const soundEnabled = useKotisStore((s) => s.soundEnabled);
  const setSoundEnabled = useKotisStore((s) => s.setSoundEnabled);

  const [activeCategory, setActiveCategory] = useState<NotifCategory>("all");
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [pushStatus, setPushStatus] = useState<"default" | "granted" | "denied" | "unsupported">("default");
  const [pushSubActive, setPushSubActive] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [localReadIds, setLocalReadIds] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("Notification" in window) || !("serviceWorker" in navigator)) {
      setPushStatus("unsupported");
      return;
    }
    setPushStatus(Notification.permission);
    if (Notification.permission === "granted") {
      navigator.serviceWorker.ready
        .then((reg) => reg.pushManager?.getSubscription())
        .then((sub) => {
          setPushSubActive(Boolean(sub));
        })
        .catch(() => {});
    }
  }, []);

  const togglePushNotifications = async () => {
    if (pushBusy || pushStatus === "unsupported") return;
    setPushBusy(true);
    try {
      if (pushSubActive) {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (sub) await sub.unsubscribe();
        setPushSubActive(false);
        showToast("Notifications Push désactivées sur cet appareil.");
        return;
      }

      const permission = await Notification.requestPermission();
      setPushStatus(permission);
      if (permission !== "granted") {
        showToast("Permission refusée. Autorisez les notifications dans votre navigateur.");
        return;
      }

      const reg = await navigator.serviceWorker.ready;
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (vapidKey && reg.pushManager) {
        const sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey),
        });
        await fetch("/api/notifications/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subscription: sub.toJSON() }),
        }).catch(() => {});
      }
      setPushSubActive(true);
      triggerPopup({
        title: "Push activés sur cet appareil",
        message: "Vous recevrez les alertes en temps réel même en arrière-plan.",
        type: "ussd",
        url: "/notifications",
      }, false);
      showToast("Notifications Push activées avec succès.");
    } catch {
      showToast("Impossible de modifier le statut Push sur ce navigateur.");
    } finally {
      setPushBusy(false);
    }
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    showToast(next ? "Son des notifications activé." : "Son des notifications muté.");
  };

  const handleTestPopup = async () => {
    triggerPopup({
      title: "Alerte Kotis en direct",
      message: soundEnabled
        ? "Pop-up affiché en haut de la fenêtre avec signal sonore."
        : "Pop-up affiché en haut de la fenêtre (mode silencieux).",
      type: "ussd",
      url: "/notifications",
    }, false);

    if (isLiveMode) {
      await fetch("/api/notifications/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Test Push Kotis",
          body: "Votre canal de notifications Push et pop-up est opérationnel.",
          url: "/notifications",
          tag: "test-popup",
        }),
      }).catch(() => {});
    }
  };

  const items: KotisNotif[] = liveNotifications;

  const isRead = (n: KotisNotif) => n.is_read || Boolean(localReadIds[n.id]);

  const unreadCount = useMemo(
    () => items.filter((n) => !isRead(n)).length,
    [items, localReadIds]
  );

  const filteredItems = useMemo(() => {
    return items.filter((n) => {
      const cat = mapTypeToCategory(n.type);
      const matchCat = activeCategory === "all" || activeCategory === cat;
      const matchUnread = !onlyUnread || !isRead(n);
      return matchCat && matchUnread;
    });
  }, [items, activeCategory, onlyUnread, localReadIds]);

  const markSingleRead = async (id: string) => {
    setLocalReadIds((prev) => ({ ...prev, [id]: true }));
    if (isLiveMode) {
      await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    }
  };

  const handleMarkAllRead = async () => {
    const nextMap: Record<string, boolean> = {};
    items.forEach((n) => {
      nextMap[n.id] = true;
    });
    setLocalReadIds(nextMap);
    setUnreadCount(0);
    await markSupabaseAllRead();
    showToast("Toutes les notifications ont été marquées comme lues.");
  };

  const tabs: { key: NotifCategory; label: string; count: number }[] = [
    { key: "all", label: "Toutes", count: items.length },
    { key: "ussd", label: "Paiements & MoMo", count: items.filter((n) => mapTypeToCategory(n.type) === "ussd").length },
    { key: "goals", label: "Objectifs & Rappels", count: items.filter((n) => mapTypeToCategory(n.type) === "goals").length },
    { key: "security", label: "Sécurité", count: items.filter((n) => mapTypeToCategory(n.type) === "security").length },
    { key: "yield", label: "Bonus & Intérêts", count: items.filter((n) => mapTypeToCategory(n.type) === "yield").length },
  ];

  return (
    <AppShell>
      <div className="w-full bg-surface min-h-screen">
        <div className="px-margin py-space-lg flex flex-col gap-space-lg max-w-6xl mx-auto">
          {/* Toast */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.96 }}
                className="fixed bottom-6 right-6 z-50 px-space-md py-space-sm rounded-xl bg-primary text-on-primary shadow-lg flex items-center gap-space-xs font-label-md text-label-md"
              >
                <span className="material-symbols-outlined text-secondary-fixed text-lg leading-none">done_all</span>
                <span>{toast}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md">
            <div>
              <div className="flex items-center gap-1.5 text-on-surface-variant font-label-md text-label-md mb-1">
                <Link href="/tableau-de-bord" className="hover:text-on-surface">Accueil</Link>
                <span className="material-symbols-outlined text-sm">chevron_right</span>
                <span className="text-primary font-semibold">Notifications</span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-on-surface font-extrabold">
                Centre de Notifications
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Gérez vos alertes en temps réel, vos notifications Push, le son et les pop-ups.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleTestPopup}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold shadow-sm hover:bg-primary-container transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">notifications_active</span>
                <span>Tester Pop-up</span>
              </button>
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={unreadCount === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-semibold hover:bg-surface-container-high disabled:opacity-50 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">done_all</span>
                <span>Tout marquer comme lu ({unreadCount})</span>
              </button>
            </div>
          </div>

          {/* Controls Strip: Push ON/OFF + Sound/Mute + Unread filter */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
            {/* Push Toggle */}
            <div className="p-space-md rounded-2xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${pushSubActive ? "bg-secondary-fixed/50 text-primary" : "bg-surface-container text-on-surface-variant"}`}>
                  <span className="material-symbols-outlined text-xl">
                    {pushSubActive ? "notifications_on" : "notifications_off"}
                  </span>
                </div>
                <div>
                  <p className="font-title-md text-title-md font-bold text-on-surface">Notifications Push</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {pushStatus === "unsupported"
                      ? "Non supporté sur ce navigateur"
                      : pushStatus === "denied"
                      ? "Bloqué dans le navigateur"
                      : pushSubActive
                      ? "Activées sur cet appareil"
                      : "Désactivées"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={pushSubActive}
                disabled={pushBusy || pushStatus === "unsupported"}
                onClick={togglePushNotifications}
                className={`relative inline-flex items-center w-11 h-6 rounded-full transition-colors cursor-pointer disabled:opacity-40 ${
                  pushSubActive ? "bg-primary" : "bg-surface-container-high"
                }`}
              >
                <span
                  className={`inline-block w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                    pushSubActive ? "translate-x-[22px]" : "translate-x-[2px]"
                  }`}
                />
              </button>
            </div>

            {/* Sound / Mute Toggle */}
            <div className="p-space-md rounded-2xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${soundEnabled ? "bg-secondary-fixed/50 text-primary" : "bg-surface-container text-on-surface-variant"}`}>
                  <span className="material-symbols-outlined text-xl">
                    {soundEnabled ? "volume_up" : "volume_off"}
                  </span>
                </div>
                <div>
                  <p className="font-title-md text-title-md font-bold text-on-surface">Son des alertes</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {soundEnabled ? "Signal sonore activé" : "Mode silencieux (Muté)"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                onClick={handleToggleSound}
                className={`relative inline-flex items-center w-11 h-6 rounded-full transition-colors cursor-pointer ${
                  soundEnabled ? "bg-primary" : "bg-surface-container-high"
                }`}
              >
                <span
                  className={`inline-block w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                    soundEnabled ? "translate-x-[22px]" : "translate-x-[2px]"
                  }`}
                />
              </button>
            </div>

            {/* Unread Only Toggle */}
            <div className="p-space-md rounded-2xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-surface-container text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl">mark_email_unread</span>
                </div>
                <div>
                  <p className="font-title-md text-title-md font-bold text-on-surface">Non lues uniquement</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {unreadCount} alerte{unreadCount > 1 ? "s" : ""} en attente
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={onlyUnread}
                onClick={() => setOnlyUnread((v) => !v)}
                className={`relative inline-flex items-center w-11 h-6 rounded-full transition-colors cursor-pointer ${
                  onlyUnread ? "bg-primary" : "bg-surface-container-high"
                }`}
              >
                <span
                  className={`inline-block w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                    onlyUnread ? "translate-x-[22px]" : "translate-x-[2px]"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {tabs.map((tab) => {
              const active = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveCategory(tab.key)}
                  className={`px-3.5 py-2 rounded-xl font-label-md text-label-md shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? "bg-primary text-on-primary font-semibold shadow-sm"
                      : "bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${active ? "bg-on-primary/20 text-on-primary" : "bg-surface-container-high"}`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Notifications List */}
          <div className="flex flex-col gap-3">
            {filteredItems.length === 0 ? (
              <div className="p-space-xl rounded-2xl bg-surface-container-lowest border border-outline-variant/40 text-center flex flex-col items-center gap-2">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant/60">notifications_none</span>
                <p className="font-title-md text-title-md font-bold text-on-surface">
                  Aucune notification pour le moment
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md">
                  Vos alertes de dépôts, retraits, rappels d&apos;épargne et confirmations de sécurité apparaîtront ici en temps réel.
                </p>
              </div>
            ) : (
              filteredItems.map((n) => {
                const read = isRead(n);
                return (
                  <motion.article
                    key={n.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-space-md rounded-2xl bg-surface-container-lowest border shadow-sm flex items-start gap-space-md transition-all ${
                      read ? "border-outline-variant/30 opacity-85" : "border-primary/40"
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${read ? "bg-surface-container text-on-surface-variant" : "bg-primary/10 text-primary"}`}>
                      <span className="material-symbols-outlined">notifications_active</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {!read && <span className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                          <h3 className="font-title-md text-title-md font-bold text-on-surface truncate">
                            {n.title}
                          </h3>
                        </div>
                        <span className="font-label-sm text-label-sm text-on-surface-variant shrink-0">
                          {new Date(n.created_at).toLocaleString("fr-FR", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{n.message}</p>
                      {!read && (
                        <button
                          type="button"
                          onClick={() => markSingleRead(n.id)}
                          className="mt-2 font-label-sm text-label-sm text-primary font-semibold hover:underline cursor-pointer"
                        >
                          Marquer comme lu
                        </button>
                      )}
                    </div>
                  </motion.article>
                );
              })
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
