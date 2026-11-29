"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { useNotifications } from "@/lib/hooks/useNotifications";
import { useSmartReminders } from "@/lib/hooks/useSmartReminders";
import { useKotisStore } from "@/lib/store/kotis-store";

type NotifCategory = "all" | "security" | "ussd" | "goals" | "yield";

const FILTER_TABS: { key: NotifCategory; label: string; count: number }[] = [
  { key: "all", label: "Toutes les alertes", count: 18 },
  { key: "security", label: "Sécurité & Authentification", count: 4 },
  { key: "ussd", label: "Validations USSD & MoMo", count: 8 },
  { key: "goals", label: "Échéances & Versements", count: 4 },
  { key: "yield", label: "Kotis Yield & Bonus", count: 2 },
];

export default function NotificationsPage() {
  const { user } = useSupabaseUser();
  const { notifications: liveNotifications, markAllRead: markSupabaseAllRead } = useNotifications(user?.id ?? null);
  useSmartReminders(user?.id ?? null);
  const setUnreadCount = useKotisStore((s) => s.setUnreadCount);
  const triggerPopup = useKotisStore((s) => s.triggerPopup);
  const [activeCategory, setActiveCategory] = useState<NotifCategory>("all");
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [period, setPeriod] = useState("30 derniers jours");
  const [readIds, setReadIds] = useState<Record<string, boolean>>({
    "notif-1": false,
    "notif-2": false,
    "notif-3": true,
    "notif-4": true,
    "notif-5": true,
  });

  const [channels, setChannels] = useState({
    ussd: true,
    sms: true,
    email: true,
  });

  const [ussdState, setUssdState] = useState<"idle" | "sending" | "sent">("idle");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const unreadCount = useMemo(
    () => Object.values(readIds).filter((isRead) => !isRead).length,
    [readIds]
  );

  const markSingleRead = (id: string) => {
    setReadIds((prev) => ({ ...prev, [id]: true }));
  };

  const markAllRead = async () => {
    setReadIds({
      "notif-1": true,
      "notif-2": true,
      "notif-3": true,
      "notif-4": true,
      "notif-5": true,
    });
    setUnreadCount(0);
    await markSupabaseAllRead();
    showToast("Toutes les notifications ont été marquées comme lues.");
  };

  const handleUssdTest = async () => {
    if (ussdState !== "idle") return;
    setUssdState("sending");
    triggerPopup({
      title: "Notification Push USSD *848#",
      message: "Votre canal d'alertes sonores et pop-up est actif sur cet appareil.",
      type: "ussd",
      url: "/notifications",
    });
    if (user) {
      await fetch("/api/notifications/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          title: "Test Push USSD *848#",
          body: "Votre canal de notifications instantanées Kotis est opérationnel.",
          url: "/notifications",
          tag: "test-ussd",
        }),
      }).catch(() => {});
    }
    setTimeout(() => {
      setUssdState("sent");
      setTimeout(() => {
        setUssdState("idle");
      }, 3000);
    }, 1400);
  };

  const isVisible = (id: string, category: Exclude<NotifCategory, "all">) => {
    const matchCategory = activeCategory === "all" || activeCategory === category;
    const matchUnread = !onlyUnread || !readIds[id];
    return matchCategory && matchUnread;
  };

  const showTodaySection =
    isVisible("notif-1", "goals") || isVisible("notif-2", "ussd");
  const showWeekSection =
    isVisible("notif-3", "security") ||
    isVisible("notif-4", "yield") ||
    isVisible("notif-5", "goals");

  return (
    <AppShell>
      <div className="w-full bg-surface min-h-screen">
        <div className="flex flex-col w-full">
          <div className="px-margin py-space-lg flex flex-col gap-space-lg">
            {/* Toast */}
            <AnimatePresence>
              {toast && (
                <motion.div
                  initial={{ opacity: 0, y: -12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.96 }}
                  className="fixed top-6 right-6 z-50 px-space-md py-space-sm rounded-xl bg-primary text-on-primary shadow-lg flex items-center gap-space-xs font-label-md text-label-md"
                >
                  <span className="material-symbols-outlined text-secondary-fixed text-lg leading-none">
                    done_all
                  </span>
                  <span>{toast}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* EN-TÊTE DE PAGE & ACTIONS GLOBALES */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-space-md"
            >
              <div className="flex flex-col gap-space-xs max-w-3xl">
                <div className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md">
                  <Link href="/tableau-de-bord" className="hover:text-on-surface transition-colors">
                    Accueil
                  </Link>
                  <span className="material-symbols-outlined text-sm leading-none">chevron_right</span>
                  <span className="text-primary font-semibold">Notifications &amp; Alertes</span>
                </div>
                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-extrabold">
                  Centre de Notifications &amp; Alertes USSD
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Supervisez en direct vos alertes de sécurité, validations USSD Mobile Money, rappels de versements programmés et bonifications Kotis Yield.
                </p>
              </div>

              {/* Actions & Statut Opérationnel */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-space-sm pt-space-xs">
                <div className="flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-secondary-fixed/30 text-on-secondary-fixed-variant font-label-sm text-label-sm">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                  </span>
                  <span className="font-semibold">
                    Passerelles MTN MoMo &amp; Orange Money : 100% Opérationnelles
                  </span>
                </div>
                <div className="flex items-center gap-space-xs">
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={markAllRead}
                    className="flex items-center justify-center gap-space-xs px-space-md py-space-xs bg-surface-container text-on-surface rounded-xl font-label-md text-label-md hover:bg-surface-container-high transition-colors shadow-sm"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-base leading-none">done_all</span>
                    <span>Tout marquer comme lu</span>
                  </motion.button>
                  <Link
                    href="/parametres"
                    className="flex items-center justify-center p-space-xs bg-surface-container text-on-surface rounded-xl hover:bg-surface-container-high transition-colors shadow-sm"
                    title="Préférences des alertes"
                  >
                    <span className="material-symbols-outlined text-xl leading-none">tune</span>
                  </Link>
                </div>
              </div>
            </motion.div>

            {/* KPI STRIP / BANDEAU SYNTHÈSE STATISTIQUE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
              {/* KPI 1 */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.05 }}
                whileHover={{ y: -2 }}
                className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex items-center justify-between"
              >
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                    Alertes Prioritaires
                  </span>
                  <div className="flex items-baseline gap-space-xs mt-0.5">
                    <span className="font-headline-md text-headline-md text-primary font-bold">
                      {unreadCount}
                    </span>
                    <span className="font-label-sm text-label-sm text-primary font-semibold">
                      Non lues
                    </span>
                  </div>
                  <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                    Nécessitent votre attention
                  </span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-error-container text-error flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl leading-none">
                    mark_email_unread
                  </span>
                </div>
              </motion.div>

              {/* KPI 2 */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                whileHover={{ y: -2 }}
                className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex items-center justify-between"
              >
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                    Validations USSD
                  </span>
                  <div className="flex items-baseline gap-space-xs mt-0.5">
                    <span className="font-headline-md text-headline-md text-on-surface font-bold">
                      14
                    </span>
                    <span className="font-label-sm text-label-sm text-secondary font-semibold">
                      Réussies
                    </span>
                  </div>
                  <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                    Ce mois (Taux de succès : 100%)
                  </span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-secondary-fixed/40 text-on-secondary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl leading-none">cell_tower</span>
                </div>
              </motion.div>

              {/* KPI 3 */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.15 }}
                whileHover={{ y: -2 }}
                className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex items-center justify-between"
              >
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                    Canal SMS Sécurisé
                  </span>
                  <div className="flex items-baseline gap-space-xs mt-0.5">
                    <span className="font-title-md text-title-md text-on-surface font-bold truncate max-w-[140px]">
                      +237 67•• •• 91
                    </span>
                  </div>
                  <span className="font-body-sm text-body-sm text-primary font-medium mt-0.5">
                    MTN Cameroun (Vérifié Tier 2)
                  </span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-surface-container-high text-on-surface flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl leading-none">sms</span>
                </div>
              </motion.div>

              {/* KPI 4 */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                whileHover={{ y: -2 }}
                className="p-space-md rounded-xl bg-surface-container-lowest shadow-sm flex items-center justify-between"
              >
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                    Rappels Automatiques
                  </span>
                  <div className="flex items-baseline gap-space-xs mt-0.5">
                    <span className="font-title-md text-title-md text-on-surface font-bold">
                      Actifs (J-2)
                    </span>
                  </div>
                  <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                    Échéance suivante : 12 Déc.
                  </span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-surface-container-low text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl leading-none">alarm_on</span>
                </div>
              </motion.div>
            </div>

            {/* ONGLETS DE FILTRAGE & OPTIONS RAPIDES */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-sm pb-space-xs">
              {/* Tabs Horizontaux */}
              <div className="flex items-center gap-space-xs overflow-x-auto no-scrollbar py-1">
                {FILTER_TABS.map((tab) => {
                  const isActive = activeCategory === tab.key;
                  return (
                    <button
                      key={tab.key}
                      onClick={() => setActiveCategory(tab.key)}
                      className={`px-space-md py-space-xs rounded-xl font-label-md text-label-md transition-all shrink-0 flex items-center gap-space-xs ${
                        isActive
                          ? "bg-primary text-on-primary font-semibold shadow-sm"
                          : "bg-surface-container-lowest text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-medium"
                      }`}
                      type="button"
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none ${
                          isActive
                            ? "bg-on-primary/20 text-on-primary font-bold"
                            : "bg-surface-container-high text-on-surface-variant"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Filtres combinés */}
              <div className="flex items-center gap-space-md shrink-0">
                <label className="inline-flex items-center gap-space-xs cursor-pointer select-none">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={onlyUnread}
                    onClick={() => setOnlyUnread((v) => !v)}
                    className={`relative inline-flex items-center w-9 h-5 rounded-full transition-colors ${
                      onlyUnread ? "bg-primary" : "bg-surface-container-high"
                    }`}
                  >
                    <motion.span
                      layout
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      className={`inline-block w-4 h-4 bg-white rounded-full shadow-sm ${
                        onlyUnread ? "translate-x-[18px]" : "translate-x-[2px]"
                      }`}
                    />
                  </button>
                  <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                    Non lues uniquement
                  </span>
                </label>

                <div className="flex items-center bg-surface-container-lowest rounded-xl px-space-sm py-1 shadow-sm">
                  <span className="material-symbols-outlined text-sm text-on-surface-variant mr-1">
                    calendar_today
                  </span>
                  <select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    className="bg-transparent font-label-sm text-label-sm text-on-surface focus:outline-none cursor-pointer"
                  >
                    <option>7 derniers jours</option>
                    <option>30 derniers jours</option>
                    <option>Ce trimestre (Q4)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* CORPS DE PAGE EN 2 COLONNES (2/3 FLUX, 1/3 GESTION DES CANAUX) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
              {/* COLONNE GAUCHE (FLUX DE NOTIFICATIONS) */}
              <div className="lg:col-span-8 flex flex-col gap-space-lg">
                {/* Notifications temps réel Supabase */}
                {liveNotifications.length > 0 && (
                  <div className="flex flex-col gap-space-sm">
                    <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-primary">
                      Temps réel (Supabase)
                    </span>
                    {liveNotifications.map((n) => (
                      <motion.article
                        key={n.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm border border-primary/20 flex items-start gap-space-md"
                      >
                        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined">notifications_active</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-title-md text-title-md font-bold text-on-surface truncate">{n.title}</h3>
                            <span className="font-label-sm text-label-sm text-on-surface-variant shrink-0">
                              {new Date(n.created_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{n.message}</p>
                        </div>
                      </motion.article>
                    ))}
                  </div>
                )}

                {!showTodaySection && !showWeekSection && liveNotifications.length === 0 && (
                  <div className="p-space-xl rounded-2xl bg-surface-container-lowest shadow-sm text-center text-on-surface-variant font-body-md">
                    Aucune notification dans cette catégorie pour le filtre sélectionné.
                  </div>
                )}

                {/* SECTION : AUJOURD'HUI */}
                {showTodaySection && (
                  <div className="flex flex-col gap-space-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-on-surface-variant">
                        Aujourd&apos;hui
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        {unreadCount} {unreadCount > 1 ? "nouvelles alertes" : "nouvelle alerte"}
                      </span>
                    </div>

                    <AnimatePresence>
                      {/* NOTIFICATION 1 [NON LUE - ÉCHÉANCE / VERSEMENT] */}
                      {isVisible("notif-1", "goals") && (
                        <motion.article
                          key="notif-1"
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={{ duration: 0.25 }}
                          className={`relative p-space-md rounded-2xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row gap-space-md group ${
                            readIds["notif-1"] ? "opacity-90" : ""
                          }`}
                        >
                          <div className="flex sm:flex-col items-center justify-between sm:justify-start gap-space-xs shrink-0">
                            <div className="w-12 h-12 rounded-xl bg-secondary-fixed/50 text-on-secondary-container flex items-center justify-center relative">
                              <span className="material-symbols-outlined text-2xl leading-none">
                                event_upcoming
                              </span>
                              {!readIds["notif-1"] && (
                                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-primary ring-2 ring-white"></span>
                              )}
                            </div>
                            <span className="font-label-sm text-label-sm text-on-surface-variant text-center whitespace-nowrap">
                              Il y a 25 min
                            </span>
                          </div>

                          <div className="flex-1 flex flex-col gap-space-xs">
                            <div className="flex flex-wrap items-center justify-between gap-space-xs">
                              <div className="flex items-center gap-space-xs">
                                <span className="px-space-xs py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-bold">
                                  Épargne Programmée
                                </span>
                                <span className="font-label-sm text-label-sm text-primary font-semibold flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                                  MTN Mobile Money
                                </span>
                              </div>
                              <button
                                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg"
                                title="Options"
                                type="button"
                              >
                                <span className="material-symbols-outlined text-base leading-none">
                                  more_horiz
                                </span>
                              </button>
                            </div>
                            <h2 className="font-title-md text-title-md text-on-surface font-bold group-hover:text-primary transition-colors">
                              Prélèvement programmé MTN MoMo dans 48h (20 000 FCFA)
                            </h2>
                            <p className="font-body-md text-body-md text-on-surface-variant">
                              Le versement automatique mensuel pour la tirelire{" "}
                              <strong className="text-on-surface font-semibold">
                                « Fondations &amp; Gros-œuvre »
                              </strong>{" "}
                              sera initié le 12 Déc. à 08:00 sur le numéro{" "}
                              <strong className="text-on-surface font-semibold">+237 67•• •• 91</strong>.
                              Assurez-vous que le solde de votre compte MTN MoMo est suffisant pour maintenir votre bonus de discipline{" "}
                              <strong className="text-primary font-semibold">+5.5%</strong>.
                            </p>

                            {/* Actions Contextuelles */}
                            <div className="flex flex-wrap items-center gap-space-sm pt-space-xs">
                              <Link
                                href="/dossiers/projet-maison/fondations"
                                className="px-space-md py-space-xs rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold hover:bg-primary-container transition-colors shadow-sm flex items-center gap-1"
                              >
                                <span>Voir la tirelire</span>
                                <span className="material-symbols-outlined text-xs leading-none">
                                  arrow_forward
                                </span>
                              </Link>
                              <Link
                                href="/depots-retraits"
                                className="px-space-md py-space-xs rounded-xl bg-surface-container text-on-surface-variant hover:text-on-surface font-label-sm text-label-sm font-medium transition-colors"
                              >
                                Ajuster la date de prélèvement
                              </Link>
                              {!readIds["notif-1"] && (
                                <button
                                  onClick={() => markSingleRead("notif-1")}
                                  className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors ml-auto"
                                  type="button"
                                >
                                  Marquer comme lu
                                </button>
                              )}
                            </div>
                          </div>
                        </motion.article>
                      )}

                      {/* NOTIFICATION 2 [NON LUE - VALIDATION USSD MOMO] */}
                      {isVisible("notif-2", "ussd") && (
                        <motion.article
                          key="notif-2"
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={{ duration: 0.25, delay: 0.04 }}
                          className={`relative p-space-md rounded-2xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row gap-space-md group ${
                            readIds["notif-2"] ? "opacity-90" : ""
                          }`}
                        >
                          <div className="flex sm:flex-col items-center justify-between sm:justify-start gap-space-xs shrink-0">
                            <div className="w-12 h-12 rounded-xl bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center relative">
                              <span className="material-symbols-outlined text-2xl leading-none">
                                check_circle
                              </span>
                              {!readIds["notif-2"] && (
                                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-primary ring-2 ring-white"></span>
                              )}
                            </div>
                            <span className="font-label-sm text-label-sm text-on-surface-variant text-center whitespace-nowrap">
                              À 10:14
                            </span>
                          </div>

                          <div className="flex-1 flex flex-col gap-space-xs">
                            <div className="flex flex-wrap items-center justify-between gap-space-xs">
                              <div className="flex items-center gap-space-xs">
                                <span className="px-space-xs py-0.5 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm font-bold">
                                  Dépôt Instantané
                                </span>
                                <span className="px-space-xs py-0.5 rounded-full bg-[#ff7900]/15 text-[#b35300] font-label-sm text-label-sm font-bold flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#ff7900]"></span>
                                  Orange Money (XAF)
                                </span>
                              </div>
                              <span className="font-label-sm text-label-sm text-primary font-bold bg-secondary-container/40 px-2 py-0.5 rounded-md">
                                Séquestré COBAC
                              </span>
                            </div>
                            <h2 className="font-title-md text-title-md text-on-surface font-bold group-hover:text-primary transition-colors">
                              Validation push USSD réussie : +25 000 FCFA reçus
                            </h2>
                            <p className="font-body-md text-body-md text-on-surface-variant">
                              Votre transaction{" "}
                              <code className="px-1.5 py-0.5 rounded bg-surface-container font-mono text-body-sm font-semibold text-on-surface">
                                #KTS-TX-882310-CEMAC
                              </code>{" "}
                              via Orange Money a été confirmée en 1.4s et créditée avec succès. Réf Opérateur :{" "}
                              <span className="font-mono text-body-sm text-on-surface">
                                OM-237-994102-SEC
                              </span>
                              .
                            </p>

                            {/* Actions Contextuelles */}
                            <div className="flex flex-wrap items-center gap-space-sm pt-space-xs">
                              <button
                                onClick={() =>
                                  showToast("Téléchargement du reçu PDF #KTS-TX-882310-CEMAC...")
                                }
                                className="px-space-md py-space-xs rounded-xl bg-surface-container-high text-on-surface font-label-sm text-label-sm font-semibold hover:bg-surface-container transition-colors shadow-sm flex items-center gap-1.5"
                                type="button"
                              >
                                <span className="material-symbols-outlined text-sm leading-none">
                                  download
                                </span>
                                <span>Télécharger le reçu PDF (Certifié)</span>
                              </button>
                              <Link
                                href="/transactions"
                                className="px-space-md py-space-xs rounded-xl text-primary hover:bg-surface-container-low font-label-sm text-label-sm font-medium transition-colors"
                              >
                                Détails transaction
                              </Link>
                              {!readIds["notif-2"] && (
                                <button
                                  onClick={() => markSingleRead("notif-2")}
                                  className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors ml-auto"
                                  type="button"
                                >
                                  Marquer comme lu
                                </button>
                              )}
                            </div>
                          </div>
                        </motion.article>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* SECTION : CETTE SEMAINE */}
                {showWeekSection && (
                  <div className="flex flex-col gap-space-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-on-surface-variant">
                        Cette semaine
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        Archivées / Lues
                      </span>
                    </div>

                    <AnimatePresence>
                      {/* NOTIFICATION 3 [LUE - SÉCURITÉ CONNEXION] */}
                      {isVisible("notif-3", "security") && (
                        <motion.article
                          key="notif-3"
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={{ duration: 0.25 }}
                          className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm opacity-90 hover:opacity-100 transition-all flex flex-col sm:flex-row gap-space-md"
                        >
                          <div className="flex sm:flex-col items-center justify-between sm:justify-start gap-space-xs shrink-0">
                            <div className="w-12 h-12 rounded-xl bg-surface-container text-on-surface-variant flex items-center justify-center">
                              <span className="material-symbols-outlined text-2xl leading-none">
                                shield
                              </span>
                            </div>
                            <span className="font-label-sm text-label-sm text-on-surface-variant text-center whitespace-nowrap">
                              Hier à 18:30
                            </span>
                          </div>
                          <div className="flex-1 flex flex-col gap-space-xs">
                            <div className="flex items-center justify-between">
                              <span className="px-space-xs py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm font-semibold">
                                Authentification Biométrique
                              </span>
                              <span className="font-label-sm text-label-sm text-on-surface-variant">
                                Douala, CM
                              </span>
                            </div>
                            <h2 className="font-title-md text-title-md text-on-surface font-semibold">
                              Connexion autorisée : MacBook Pro 14 (Safari / macOS)
                            </h2>
                            <p className="font-body-md text-body-md text-on-surface-variant">
                              Session validée par clé WebAuthn / Touch ID. Adresse IP enregistrée :{" "}
                              <code className="text-body-sm font-mono text-on-surface">
                                154.72.168.42
                              </code>
                              .
                            </p>
                            <div className="flex items-center gap-space-md pt-space-xs">
                              <Link
                                href="/parametres"
                                className="font-label-sm text-label-sm text-error font-semibold hover:underline flex items-center gap-1"
                              >
                                <span className="material-symbols-outlined text-sm leading-none">lock</span>
                                <span>Ce n&apos;était pas moi (Geler mon compte)</span>
                              </Link>
                            </div>
                          </div>
                        </motion.article>
                      )}

                      {/* NOTIFICATION 4 [LUE - RENDEMENT KOTIS YIELD] */}
                      {isVisible("notif-4", "yield") && (
                        <motion.article
                          key="notif-4"
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={{ duration: 0.25, delay: 0.04 }}
                          className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm opacity-90 hover:opacity-100 transition-all flex flex-col sm:flex-row gap-space-md"
                        >
                          <div className="flex sm:flex-col items-center justify-between sm:justify-start gap-space-xs shrink-0">
                            <div className="w-12 h-12 rounded-xl bg-tertiary-fixed/30 text-on-tertiary-fixed-variant flex items-center justify-center">
                              <span className="material-symbols-outlined text-2xl leading-none">
                                auto_awesome
                              </span>
                            </div>
                            <span className="font-label-sm text-label-sm text-on-surface-variant text-center whitespace-nowrap">
                              31 Oct. 23:59
                            </span>
                          </div>
                          <div className="flex-1 flex flex-col gap-space-xs">
                            <div className="flex items-center justify-between">
                              <span className="px-space-xs py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm font-bold">
                                Kotis Yield Capitalisé
                              </span>
                              <span className="font-label-sm text-label-sm text-primary font-bold">
                                +1 250 FCFA
                              </span>
                            </div>
                            <h2 className="font-title-md text-title-md text-on-surface font-semibold">
                              Bonus mensuel de discipline versé : +1 250 FCFA
                            </h2>
                            <p className="font-body-md text-body-md text-on-surface-variant">
                              Félicitations Laurent ! Votre série continue de 105 jours sans rupture de versement vous octroie la prime mensuelle Yield à 5.5% l&apos;an sur le dossier{" "}
                              <strong className="text-on-surface">Projet Maison</strong>.
                            </p>
                            <div className="flex items-center gap-space-md pt-space-xs">
                              <Link
                                href="/transactions"
                                className="font-label-sm text-label-sm text-primary font-semibold hover:underline"
                              >
                                Consulter la ventilation des intérêts →
                              </Link>
                            </div>
                          </div>
                        </motion.article>
                      )}

                      {/* NOTIFICATION 5 [LUE - JALON TIRELIRE] */}
                      {isVisible("notif-5", "goals") && (
                        <motion.article
                          key="notif-5"
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={{ duration: 0.25, delay: 0.08 }}
                          className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm opacity-90 hover:opacity-100 transition-all flex flex-col sm:flex-row gap-space-md"
                        >
                          <div className="flex sm:flex-col items-center justify-between sm:justify-start gap-space-xs shrink-0">
                            <div className="w-12 h-12 rounded-xl bg-surface-container text-primary flex items-center justify-center">
                              <span className="material-symbols-outlined text-2xl leading-none">
                                flag
                              </span>
                            </div>
                            <span className="font-label-sm text-label-sm text-on-surface-variant text-center whitespace-nowrap">
                              20 Oct. 18:40
                            </span>
                          </div>
                          <div className="flex-1 flex flex-col gap-space-xs">
                            <div className="flex items-center justify-between">
                              <span className="px-space-xs py-0.5 rounded-full bg-secondary-container/50 text-on-secondary-container font-label-sm text-label-sm font-semibold">
                                Jalon d&apos;Épargne
                              </span>
                              <span className="font-label-sm text-label-sm text-on-surface-variant">
                                57% Réalisé
                              </span>
                            </div>
                            <h2 className="font-title-md text-title-md text-on-surface font-semibold">
                              Jalon 2/3 franchi pour « Fondations &amp; Gros-œuvre »
                            </h2>
                            <p className="font-body-md text-body-md text-on-surface-variant">
                              Vous avez accumulé{" "}
                              <strong className="text-on-surface">85 000 FCFA</strong> sur un objectif intermédiaire de 150 000 FCFA. Prochaine étape : commande du gravier concassé.
                            </p>
                            {/* Barre de progression jalon */}
                            <div className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden mt-1">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: "57%" }}
                                transition={{ duration: 0.7, ease: "easeOut" }}
                                className="bg-gradient-to-r from-primary to-tertiary-fixed h-full rounded-full"
                              />
                            </div>
                          </div>
                        </motion.article>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* COLONNE DROITE (GESTION CANAUX, DIAGNOSTIC USSD, RÈGLES) */}
              <div className="lg:col-span-4 flex flex-col gap-space-md">
                {/* CARTE 1 : CANAUX DE NOTIFICATION ACTIFS */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.1 }}
                  className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-md"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-title-md text-title-md text-on-surface font-bold">
                      Canaux d&apos;Alerte Actifs
                    </h2>
                    <span className="material-symbols-outlined text-on-surface-variant text-lg leading-none">
                      sensors
                    </span>
                  </div>
                  <div className="flex flex-col gap-space-sm divide-y-0">
                    {/* Canal 1 : USSD Push */}
                    <div className="p-space-xs flex items-center justify-between rounded-xl bg-surface-container-low/40">
                      <div className="flex items-center gap-space-sm">
                        <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center">
                          <span className="material-symbols-outlined text-base leading-none">
                            phone_iphone
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md text-on-surface font-semibold">
                            USSD Push Interactif
                          </span>
                          <span className="font-body-sm text-body-sm text-primary font-medium">
                            MTN &amp; Orange (&lt; 3s)
                          </span>
                        </div>
                      </div>
                      <input
                        checked={channels.ussd}
                        onChange={(e) =>
                          setChannels((c) => ({ ...c, ussd: e.target.checked }))
                        }
                        className="accent-primary w-4 h-4 cursor-pointer"
                        type="checkbox"
                      />
                    </div>

                    {/* Canal 2 : SMS Transactionnel */}
                    <div className="p-space-xs flex items-center justify-between rounded-xl bg-surface-container-low/40">
                      <div className="flex items-center gap-space-sm">
                        <div className="w-8 h-8 rounded-lg bg-surface-container text-on-surface flex items-center justify-center">
                          <span className="material-symbols-outlined text-base leading-none">sms</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md text-on-surface font-semibold">
                            SMS OTP Sécurisé
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            +237 67•• •• 91
                          </span>
                        </div>
                      </div>
                      <input
                        checked={channels.sms}
                        onChange={(e) =>
                          setChannels((c) => ({ ...c, sms: e.target.checked }))
                        }
                        className="accent-primary w-4 h-4 cursor-pointer"
                        type="checkbox"
                      />
                    </div>

                    {/* Canal 3 : E-mail Certifié */}
                    <div className="p-space-xs flex items-center justify-between rounded-xl bg-surface-container-low/40">
                      <div className="flex items-center gap-space-sm">
                        <div className="w-8 h-8 rounded-lg bg-surface-container text-on-surface flex items-center justify-center">
                          <span className="material-symbols-outlined text-base leading-none">mail</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md text-on-surface font-semibold">
                            Relevés E-mail
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            l.nguema@...com
                          </span>
                        </div>
                      </div>
                      <input
                        checked={channels.email}
                        onChange={(e) =>
                          setChannels((c) => ({ ...c, email: e.target.checked }))
                        }
                        className="accent-primary w-4 h-4 cursor-pointer"
                        type="checkbox"
                      />
                    </div>

                    {/* Canal 4 : WhatsApp Business (Inactif) */}
                    <div className="p-space-xs flex items-center justify-between rounded-xl bg-surface-container-high/30">
                      <div className="flex items-center gap-space-sm">
                        <div className="w-8 h-8 rounded-lg bg-surface-container text-on-surface-variant flex items-center justify-center">
                          <span className="material-symbols-outlined text-base leading-none">chat</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md text-on-surface-variant font-medium">
                            WhatsApp Business
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            Non configuré
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          showToast("Demande de liaison WhatsApp Business initiée.")
                        }
                        className="font-label-sm text-label-sm text-primary font-semibold hover:underline"
                        type="button"
                      >
                        Lier
                      </button>
                    </div>
                  </div>
                </motion.div>

                {/* CARTE 2 : DIAGNOSTIC & TEST PUSH USSD EN DIRECT */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.15 }}
                  className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-sm"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-title-md text-title-md text-on-surface font-bold">
                      Diagnostic Push USSD
                    </h2>
                    <span className="w-2 h-2 rounded-full bg-secondary-fixed"></span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Testez la réactivité du prompt interactif sur votre combiné téléphonique.
                  </p>
                  <div className="p-space-sm rounded-xl bg-surface-container-low flex flex-col gap-space-xs">
                    <div className="flex items-center justify-between font-label-sm text-label-sm">
                      <span className="text-on-surface-variant">Ligne testée :</span>
                      <span className="text-on-surface font-semibold">MTN MoMo Cameroon</span>
                    </div>
                    <div className="flex items-center justify-between font-label-sm text-label-sm">
                      <span className="text-on-surface-variant">Statut du relais :</span>
                      <span className="text-primary font-bold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-primary"></span>
                        Excellente (1.8s)
                      </span>
                    </div>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={handleUssdTest}
                    disabled={ussdState === "sending"}
                    className={`w-full py-space-xs px-space-md bg-secondary text-on-secondary rounded-xl font-label-md text-label-md font-semibold hover:bg-primary transition-all flex items-center justify-center gap-space-xs shadow-sm ${
                      ussdState === "sending" ? "opacity-75" : ""
                    }`}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-base leading-none">bolt</span>
                    <span>
                      {ussdState === "sending"
                        ? "Émission du signal..."
                        : ussdState === "sent"
                        ? "Test USSD envoyé (1.4s)"
                        : "Envoyer un ping test USSD (Gratuit)"}
                    </span>
                  </motion.button>
                  <AnimatePresence>
                    {ussdState === "sent" && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-space-xs rounded-lg bg-secondary-fixed/30 text-on-secondary-fixed-variant font-label-sm text-label-sm text-center"
                      >
                        Signal envoyé ! Validez le pop-up sur votre mobile.
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* CARTE 3 : RÈGLES D'ALERTE & SEUILS DE TOLÉRANCE */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.2 }}
                  className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-sm"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-title-md text-title-md text-on-surface font-bold">
                      Règles &amp; Seuils CEMAC
                    </h2>
                    <span className="material-symbols-outlined text-on-surface-variant text-base">
                      security
                    </span>
                  </div>
                  <div className="flex flex-col gap-space-xs font-body-sm text-body-sm">
                    <div className="flex items-start gap-space-xs p-space-xs rounded-lg hover:bg-surface-container-low transition-colors">
                      <span className="material-symbols-outlined text-primary text-base leading-tight mt-0.5">
                        verified_user
                      </span>
                      <div className="flex flex-col">
                        <span className="text-on-surface font-semibold">
                          Double validation &gt; 50 000 FCFA
                        </span>
                        <span className="text-on-surface-variant">
                          Requiert confirmation push USSD + OTP SMS.
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-space-xs p-space-xs rounded-lg hover:bg-surface-container-low transition-colors">
                      <span className="material-symbols-outlined text-primary text-base leading-tight mt-0.5">
                        notifications_active
                      </span>
                      <div className="flex flex-col">
                        <span className="text-on-surface font-semibold">
                          Alerte solde insuffisant
                        </span>
                        <span className="text-on-surface-variant">
                          Déclenchée à J-2 avant le prélèvement d&apos;épargne.
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-space-xs p-space-xs rounded-lg hover:bg-surface-container-low transition-colors">
                      <span className="material-symbols-outlined text-primary text-base leading-tight mt-0.5">
                        calendar_month
                      </span>
                      <div className="flex flex-col">
                        <span className="text-on-surface font-semibold">
                          Synthèse hebdomadaire
                        </span>
                        <span className="text-on-surface-variant">
                          Chaque lundi à 07:00 (Bilan des tirelires).
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* CARTE 4 : ASSISTANCE & CONCILIATION CEMAC 24/7 */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.25 }}
                  className="p-space-md rounded-2xl bg-surface-container-low shadow-sm flex flex-col gap-space-xs"
                >
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-primary text-lg">
                      support_agent
                    </span>
                    <span className="font-title-md text-title-md text-on-surface font-bold">
                      Assistance USSD 24/7
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Un prompt USSD non reçu ou un débit erroné ? Notre centre d&apos;arbitrage CEMAC intervient sous 15 minutes.
                  </p>
                  <div className="flex items-center justify-between pt-space-xs">
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        Numéro Vert Gratuit
                      </span>
                      <span className="font-title-md text-title-md text-primary font-extrabold tracking-wide">
                        8484
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        showToast("Ticket d'assistance USSD #KTS-SUP-8484 ouvert.")
                      }
                      className="px-space-sm py-space-xs rounded-xl bg-surface-container-lowest text-on-surface font-label-sm text-label-sm font-semibold hover:bg-surface-container transition-colors shadow-sm"
                      type="button"
                    >
                      Ouvrir un ticket
                    </button>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
