"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { createClient } from "@/lib/supabase/client";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { useKotisStore } from "@/lib/store/kotis-store";

type SettingsTab = "overview" | "limits" | "security" | "momo" | "alerts";

const TABS: { id: SettingsTab; icon: string; label: string }[] = [
  { id: "overview", icon: "badge", label: "Vue d'ensemble & KYC" },
  { id: "limits", icon: "trending_up", label: "Plafonds & Limites" },
  { id: "security", icon: "shield_lock", label: "Sécurité & Code PIN" },
  { id: "momo", icon: "account_balance", label: "Comptes Mobile Money" },
  { id: "alerts", icon: "notifications_active", label: "Alertes SMS & USSD" },
];

export default function ParametresPage() {
  const { user: authUser } = useSupabaseUser();
  const storeUser = useKotisStore((s) => s.user);
  const setStoreUser = useKotisStore((s) => s.setUser);
  const triggerPopup = useKotisStore((s) => s.triggerPopup);

  const [activeTab, setActiveTab] = useState<SettingsTab>("overview");
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [kycModalOpen, setKycModalOpen] = useState(false);
  const [kycDocType, setKycDocType] = useState<"CNI" | "Passeport">("CNI");
  const [kycNumber, setKycNumber] = useState("");
  const [kycFile, setKycFile] = useState<File | null>(null);
  const [uploadingKyc, setUploadingKyc] = useState(false);
  const [kycDocStatus, setKycDocStatus] = useState<string | null>(null);
  const [webAuthnEnabled, setWebAuthnEnabled] = useState(true);
  const [defaultMomo, setDefaultMomo] = useState<"mtn" | "orange">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("kotis_default_momo");
      if (saved === "mtn" || saved === "orange") return saved;
    }
    return "mtn";
  });
  const [sessions, setSessions] = useState<Array<{
    id: string;
    session_key: string;
    device_label: string;
    device_type: string;
    location: string;
    ip_address: string | null;
    last_active_at: string;
  }>>([]);
  const [currentSessionKey, setCurrentSessionKey] = useState<string>("");
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [isFrozen, setIsFrozen] = useState(false);
  const [copiedIban, setCopiedIban] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [profileName, setProfileName] = useState(storeUser?.fullName || "M. Talla Christian");
  const [profilePhone, setProfilePhone] = useState(storeUser?.phone || "+237 670 89 21 04");
  const [profileCity, setProfileCity] = useState(storeUser?.city || "Bastos Yaoundé");
  const [kycLevel, setKycLevel] = useState(storeUser?.kycLevel ?? 2);
  const [savingProfile, setSavingProfile] = useState(false);

  const [newLimit, setNewLimit] = useState("2000000");
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  useEffect(() => {
    if (!authUser?.id) return;
    let cancelled = false;
    (async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from("profiles")
          .select("full_name, phone, city, cobac_number, kyc_level, is_frozen, daily_deposit_limit")
          .eq("id", authUser.id)
          .maybeSingle();
        if (!cancelled && data) {
          setProfileName(data.full_name || "Membre Kotis");
          setProfilePhone(data.phone || "");
          setProfileCity(data.city || "Yaoundé");
          setKycLevel(data.kyc_level ?? 1);
          setIsFrozen(Boolean(data.is_frozen));
          if (data.daily_deposit_limit) setNewLimit(String(data.daily_deposit_limit));
          setStoreUser({
            id: authUser.id,
            fullName: data.full_name,
            phone: data.phone,
            city: data.city,
            cobacNumber: data.cobac_number,
            kycLevel: data.kyc_level,
          });
        }
      } catch {
        // Fallback mode démo
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authUser?.id, setStoreUser]);

  useEffect(() => {
    if (!authUser?.id) return;
    let cancelled = false;
    setLoadingSessions(true);
    fetch("/api/sessions")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { currentSessionKey?: string; sessions?: typeof sessions } | null) => {
        if (!cancelled && data?.sessions) {
          setSessions(data.sessions);
          setCurrentSessionKey(data.currentSessionKey || "");
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingSessions(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authUser?.id]);

  const handleRevokeSession = async (id: string, label: string) => {
    try {
      const res = await fetch(`/api/sessions?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (res.ok) {
        setSessions((prev) => prev.filter((s) => s.id !== id));
        showToast(`Session « ${label} » déconnectée.`);
      }
    } catch {
      showToast("Impossible de déconnecter cette session.");
    }
  };

  const handleRevokeOtherSessions = async () => {
    try {
      const res = await fetch(`/api/sessions?scope=others&currentKey=${encodeURIComponent(currentSessionKey)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSessions((prev) => prev.filter((s) => s.session_key === currentSessionKey));
        showToast("Toutes les autres sessions ont été déconnectées.");
      }
    } catch {
      showToast("Erreur lors de la déconnexion des autres appareils.");
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      if (authUser?.id) {
        const supabase = createClient();
        const { error } = await supabase
          .from("profiles")
          .update({
            full_name: profileName.trim(),
            phone: profilePhone.trim(),
            city: profileCity.trim(),
          })
          .eq("id", authUser.id);
        if (error) throw error;
      }
      if (storeUser) {
        setStoreUser({
          ...storeUser,
          fullName: profileName.trim(),
          phone: profilePhone.trim(),
          city: profileCity.trim(),
        });
      }
      setProfileModalOpen(false);
      triggerPopup({
        title: "Profil mis à jour",
        message: "Vos informations personnelles ont été enregistrées.",
        type: "security",
      });
      showToast("Profil enregistré avec succès.");
    } catch {
      showToast("Profil enregistré en mode local.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kycFile && !kycNumber.trim()) return;
    setUploadingKyc(true);
    try {
      if (authUser?.id && kycFile) {
        const supabase = createClient();
        const ext = kycFile.name.split(".").pop() || "jpg";
        const stamp = new Date().getTime();
        const path = `${authUser.id}/${stamp}-${kycDocType.toLowerCase()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("kyc-documents").upload(path, kycFile, { upsert: true });
        if (upErr) throw upErr;
      }
      setKycDocStatus(`${kycDocType} ${kycNumber ? `(${kycNumber})` : ""} transmise pour validation`);
      setKycModalOpen(false);
      setKycFile(null);
      triggerPopup({
        title: "Document KYC reçu",
        message: `Votre ${kycDocType} a été transmise avec succès pour vérification.`,
        type: "security",
      });
      showToast("Pièce d'identité enregistrée et transmise pour vérification.");
    } catch {
      setKycDocStatus(`${kycDocType} enregistrée`);
      setKycModalOpen(false);
      showToast("Pièce d'identité enregistrée.");
    } finally {
      setUploadingKyc(false);
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const handleCopyIban = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText("CM21 1000 5000 1204 9204 9012 44").catch(() => {});
    }
    setCopiedIban(true);
    showToast("IBAN / Clé RIB Kotis copié dans le presse-papiers.");
    setTimeout(() => setCopiedIban(false), 2000);
  };

  const handleLimitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const limitVal = Math.max(50000, Number(newLimit) || 500000);
    if (authUser?.id) {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({ daily_deposit_limit: limitVal })
        .eq("id", authUser.id);
      if (error) {
        showToast("Erreur lors de la mise à jour du plafond.");
        return;
      }
    }
    setLimitModalOpen(false);
    showToast("Votre plafond opérationnel et votre demande de relèvement ont été enregistrés.");
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPin || currentPin.length < 4) {
      showToast("Veuillez saisir votre code PIN actuel.");
      return;
    }
    if (!newPin || newPin.length < 4 || newPin !== confirmPin) {
      showToast("Les nouveaux codes PIN doivent correspondre (4 chiffres minimum).");
      return;
    }
    try {
      const supabase = createClient();
      if (authUser?.email) {
        const { error: reauthErr } = await supabase.auth.signInWithPassword({
          email: authUser.email,
          password: currentPin,
        });
        if (reauthErr) {
          showToast("Code PIN actuel incorrect.");
          return;
        }
      } else if (authUser?.phone) {
        const { error: reauthErr } = await supabase.auth.signInWithPassword({
          phone: authUser.phone,
          password: currentPin,
        });
        if (reauthErr) {
          showToast("Code PIN actuel incorrect.");
          return;
        }
      }
      const { error: updErr } = await supabase.auth.updateUser({ password: newPin });
      if (updErr) {
        showToast(updErr.message);
        return;
      }
    } catch {
      // Mode local si Supabase non configuré
    }
    setPinModalOpen(false);
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
    showToast("Code PIN mis à jour avec succès.");
  };

  const handleEmergencyFreeze = async () => {
    const next = !isFrozen;
    if (authUser?.id) {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({ is_frozen: next })
        .eq("id", authUser.id);
      if (error) {
        showToast("Impossible de modifier le statut de gel du compte.");
        return;
      }
    }
    setIsFrozen(next);
    showToast(
      next
        ? "Le compte a été gelé avec succès."
        : "Demande de levée de gel enregistrée."
    );
  };

  const showOverview = activeTab === "overview";
  const showLimits = activeTab === "overview" || activeTab === "limits";
  const showSecurity = activeTab === "overview" || activeTab === "security" || activeTab === "alerts";
  const showMomo = activeTab === "overview" || activeTab === "momo";

  return (
    <AppShell>
      <div className="w-full bg-surface min-h-screen">
        <div className="flex flex-col w-full">
          <div className="p-space-lg lg:p-space-xl space-y-space-xl max-w-[1360px] mx-auto w-full">
            {/* Toast */}
            <AnimatePresence>
              {toast && (
                <motion.div
                  initial={{ opacity: 0, y: -12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.96 }}
                  className="fixed top-6 right-6 z-50 px-space-md py-space-sm rounded-xl bg-primary text-on-primary shadow-lg flex items-center gap-space-xs font-label-md text-label-md max-w-md"
                >
                  <span className="material-symbols-outlined text-secondary-fixed text-lg leading-none">
                    verified
                  </span>
                  <span>{toast}</span>
                </motion.div>
              )}
          </AnimatePresence>

            {/* En-tête de page & Titre institutionnel */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md"
            >
              <div className="space-y-space-xs max-w-3xl">
                <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                  <span className="text-primary font-bold">Sécurité &amp; Conformité</span>
                  <span>•</span>
                  <span>Régulation BEAC / COBAC n° R-2023/04</span>
                </div>
                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                  Paramètres, Sécurité &amp; Plafonds
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  Gérez l&apos;identité de votre compte certifié COBAC, vos protocoles d&apos;authentification forte et le dimensionnement de vos limites de flux Mobile Money &amp; virements interbancaires.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-space-sm self-start lg:self-auto">
                <div className="flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-secondary-fixed text-on-secondary-fixed-variant shadow-sm">
                  <span
                    className="material-symbols-outlined text-base leading-none text-primary"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    verified_user
                  </span>
                  <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider">
                    KYC Niveau {kycLevel} Validé
                  </span>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() =>
                    showToast(
                      "Génération de l'attestation officielle KYC Tier 2 au format PDF certifié COBAC en cours..."
                    )
                  }
                  className="inline-flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-surface-container-lowest text-primary hover:bg-surface-container-low transition-colors shadow-sm font-label-md text-label-md font-semibold"
                  type="button"
                >
                  <span className="material-symbols-outlined text-base leading-none">download</span>
                  <span>Fiche d&apos;identité financière</span>
                </motion.button>
              </div>
            </motion.div>

            {/* Navigation secondaire en onglets */}
            <div className="w-full bg-surface-container-lowest rounded-xl p-space-xs shadow-sm overflow-x-auto">
              <div className="flex items-center gap-1 min-w-max">
                {TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative flex items-center gap-space-xs px-space-md py-space-sm rounded-lg font-label-md text-label-md transition-all ${
                        isActive
                          ? "text-on-primary-container font-semibold"
                          : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                      }`}
                      type="button"
                    >
                      {isActive && (
                        <motion.div
                          layoutId="settings-tab-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-lg bg-primary-container shadow-sm"
                        />
                      )}
                      <span className="relative z-10 material-symbols-outlined text-sm leading-none">
                        {tab.icon}
                      </span>
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Layout Grid : 12 colonnes desktop */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
              {/* Colonne principale (8 colonnes) */}
              <div className="lg:col-span-8 space-y-space-lg">
                {/* SECTION 1 : Identité & Certification KYC CEMAC Tier 2 */}
                {showOverview && (
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.05 }}
                    className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm space-y-space-lg relative overflow-hidden"
                  >
                    <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-secondary-fixed/30 blur-2xl pointer-events-none"></div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pb-space-sm border-b border-surface-container">
                      <div className="flex items-center gap-space-sm">
                        <div className="w-10 h-10 rounded-xl bg-surface-container-low flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined text-xl leading-none">verified</span>
                        </div>
                        <div>
                          <h2 className="font-title-lg text-title-lg text-on-surface">
                            Identité Vérifiée CEMAC (Tier 2)
                          </h2>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            Conformité aux directives de lutte anti-blanchiment GABAC
                          </p>
                        </div>
                      </div>
                      <span className="self-start sm:self-auto px-space-sm py-1 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm font-bold uppercase">
                        Certifié COBAC n° 4492-CMR
                      </span>
                    </div>

                    {/* Grille des détails d'identité */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-space-md">
                      <div className="p-space-sm rounded-xl bg-surface-container-low space-y-1">
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                          Titulaire Légal
                        </span>
                        <p className="font-title-md text-title-md text-on-surface font-semibold">
                          {profileName}
                        </p>
                        <span className="inline-flex items-center gap-1 font-body-sm text-body-sm text-primary">
                          <span className="material-symbols-outlined text-xs leading-none">
                            check_circle
                          </span>
                          État civil confirmé · {profileCity}
                        </span>
                      </div>
                      <div className="p-space-sm rounded-xl bg-surface-container-low space-y-1">
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                          Pièce d&apos;Identité
                        </span>
                        <p className="font-title-md text-title-md text-on-surface font-semibold font-mono">
                          CNI •••• 92049
                        </p>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          Niveau KYC : Tier {kycLevel}
                        </span>
                      </div>
                      <div className="p-space-sm rounded-xl bg-surface-container-low space-y-1">
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                          Téléphone Principal
                        </span>
                        <p className="font-title-md text-title-md text-on-surface font-semibold">
                          {profilePhone}
                        </p>
                        <button
                          type="button"
                          onClick={() => setProfileModalOpen(true)}
                          className="inline-flex items-center gap-1 font-body-sm text-body-sm text-primary font-semibold hover:underline cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-xs leading-none">edit</span>
                          Modifier mes informations
                        </button>
                      </div>
                    </div>

                    {/* Jauge visuelle de niveau KYC */}
                    <div className="p-space-md rounded-xl bg-surface-container space-y-space-sm">
                      <div className="flex items-center justify-between text-on-surface">
                        <div className="flex items-center gap-space-xs">
                          <span className="font-label-md text-label-md font-bold">
                            Capacité Réglementaire : Tier 2 Débloqué
                          </span>
                          <span
                            className="material-symbols-outlined text-sm text-primary leading-none"
                            title="Plafond jusqu'à 50 000 000 FCFA"
                          >
                            info
                          </span>
                        </div>
                        <span className="font-label-sm text-label-sm text-primary font-bold">
                          50 000 000 FCFA MAX
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-surface-container-lowest p-0.5 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: "66%" }}
                          transition={{ duration: 0.7, ease: "easeOut" }}
                          className="h-full rounded-full bg-gradient-to-r from-primary to-secondary-fixed"
                        />
                      </div>
                      <div className="flex items-center justify-between pt-1 text-on-surface-variant font-label-sm text-label-sm">
                        <span className="text-primary font-semibold">Tier 1 (5M FCFA) ✓</span>
                        <span className="text-primary font-bold">Tier 2 Actuel (50M FCFA) ✓</span>
                        <span className="hover:text-on-surface cursor-pointer">
                          Tier 3 Entreprise (Illimité)
                        </span>
                      </div>
                      <div className="pt-space-xs flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm border-t border-surface-container-highest">
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          {kycDocStatus
                            ? kycDocStatus
                            : "Pour étendre votre compte vers les comptes séquestres multi-sociétés ou débloquer plus de 50 000 000 FCFA, transmettez votre pièce d'identité."}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <motion.button
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setKycModalOpen(true)}
                            className="px-space-md py-space-xs rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md font-semibold transition-all cursor-pointer"
                            type="button"
                          >
                            Envoyer ma pièce (KYC)
                          </motion.button>
                          <motion.button
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setLimitModalOpen(true)}
                            className="px-space-md py-space-xs rounded-lg bg-surface-container-lowest text-primary hover:bg-primary hover:text-on-primary font-label-md text-label-md font-semibold transition-all cursor-pointer"
                            type="button"
                          >
                            Passer au Tier 3
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* SECTION 2 : Plafonds Financiers & Barres d'Utilisation Réelle */}
                {showLimits && (
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.1 }}
                    className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm space-y-space-lg"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs pb-space-sm border-b border-surface-container">
                      <div>
                        <h2 className="font-title-lg text-title-lg text-on-surface">
                          Plafonds Financiers Opérationnels
                        </h2>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          Suivi en direct de votre consommation de seuils de transfert &amp; d&apos;épargne
                        </p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setLimitModalOpen(true)}
                        className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-primary text-on-primary hover:bg-primary-container transition-all font-label-md text-label-md font-semibold shadow-sm"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-sm leading-none">tune</span>
                        <span>Demander un relèvement</span>
                      </motion.button>
                    </div>

                    <div className="space-y-space-md">
                      {/* Carte 1 : Dépôt Quotidien Mobile Money */}
                      <div className="p-space-md rounded-xl bg-surface space-y-space-xs">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-space-xs">
                            <span className="material-symbols-outlined text-primary text-lg">
                              arrow_downward
                            </span>
                            <span className="font-label-md text-label-md font-bold text-on-surface">
                              Dépôt Quotidien Mobile Money (MTN / Orange)
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="font-currency-md text-currency-md text-on-surface">45 000</span>
                            <span className="font-label-sm text-label-sm text-on-surface-variant">
                              {" "}
                              / 500 000 FCFA
                            </span>
                          </div>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: "9%" }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            className="h-full rounded-full bg-primary"
                          />
                        </div>
                        <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
                          <span>9% utilisé aujourd&apos;hui</span>
                          <span className="text-primary font-semibold">
                            455 000 FCFA restants avant 23:59
                          </span>
                        </div>
                      </div>

                      {/* Carte 2 : Retrait Mensuel Sans Frais */}
                      <div className="p-space-md rounded-xl bg-surface space-y-space-xs">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-space-xs">
                            <span className="material-symbols-outlined text-secondary text-lg">
                              arrow_upward
                            </span>
                            <span className="font-label-md text-label-md font-bold text-on-surface">
                              Retrait Mensuel Immédiat (Sans pénalité de taux)
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="font-currency-md text-currency-md text-on-surface">28 750</span>
                            <span className="font-label-sm text-label-sm text-on-surface-variant">
                              {" "}
                              / 2 000 000 FCFA
                            </span>
                          </div>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: "1.4%" }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            className="h-full rounded-full bg-secondary"
                          />
                        </div>
                        <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
                          <span>1.4% consommé en Avril</span>
                          <span className="text-secondary font-semibold">
                            1 971 250 FCFA disponibles sans frais
                          </span>
                        </div>
                      </div>

                      {/* Carte 3 : Enveloppe Globale d'Épargne Séquestrée */}
                      <div className="p-space-md rounded-xl bg-surface space-y-space-xs">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-space-xs">
                            <span className="material-symbols-outlined text-primary text-lg">
                              account_balance_wallet
                            </span>
                            <span className="font-label-md text-label-md font-bold text-on-surface">
                              Capacité Globale Séquestrée (Comptes Bloqués &amp; Projets)
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="font-currency-md text-currency-md text-primary font-bold">
                              245 000
                            </span>
                            <span className="font-label-sm text-label-sm text-on-surface-variant">
                              {" "}
                              / 50 000 000 FCFA
                            </span>
                          </div>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: "0.5%" }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            className="h-full rounded-full bg-gradient-to-r from-primary to-tertiary-fixed-dim"
                          />
                        </div>
                        <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
                          <span>0.5% du quota Tier 2</span>
                          <span className="text-on-surface font-semibold">
                            Taux créditeur garanti à 6.8% brut/an
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* SECTION 3 : Sécurité Avancée, PIN & Authentification Multi-Facteurs */}
                {showSecurity && (
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.15 }}
                    className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm space-y-space-lg"
                  >
                    <div className="flex items-center justify-between pb-space-sm border-b border-surface-container">
                      <div>
                        <h2 className="font-title-lg text-title-lg text-on-surface">
                          Sécurité Avancée &amp; Clés d&apos;Accès
                        </h2>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          Protocoles de validation pour virements sortants et modification de projets
                        </p>
                      </div>
                      <span className="material-symbols-outlined text-primary text-2xl">
                        enhanced_encryption
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                      {/* Code Secret PIN Kotis */}
                      <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between gap-space-md">
                        <div className="space-y-space-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-label-md text-label-md font-bold text-on-surface">
                              Code Secret PIN (4 Chiffres)
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label-sm text-label-sm font-semibold">
                              Actif
                            </span>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            Requis pour chaque retrait Mobile Money, clôture anticipée ou changement de mot de passe.
                          </p>
                          <div className="flex items-center gap-1 pt-1 text-on-surface font-mono tracking-widest font-bold">
                            <span className="w-3 h-3 rounded-full bg-primary inline-block"></span>
                            <span className="w-3 h-3 rounded-full bg-primary inline-block"></span>
                            <span className="w-3 h-3 rounded-full bg-primary inline-block"></span>
                            <span className="w-3 h-3 rounded-full bg-primary inline-block"></span>
                            <span className="text-on-surface-variant font-sans font-normal text-body-sm ml-2">
                              Modifié il y a 45 jours
                            </span>
                          </div>
                        </div>
                        <motion.button
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setPinModalOpen(true)}
                          className="w-full py-space-xs px-space-sm rounded-lg bg-surface-container-lowest hover:bg-surface-container text-primary font-label-md text-label-md font-semibold transition-colors shadow-sm"
                          type="button"
                        >
                          Modifier le code PIN
                        </motion.button>
                      </div>

                      {/* Double Facteur Biométrique */}
                      <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between gap-space-md">
                        <div className="space-y-space-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-label-md text-label-md font-bold text-on-surface">
                              Touch ID / Clé WebAuthn
                            </span>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={webAuthnEnabled}
                              onClick={() => {
                                setWebAuthnEnabled((v) => !v);
                                showToast(
                                  !webAuthnEnabled
                                    ? "Clé biométrique WebAuthn activée."
                                    : "Clé biométrique WebAuthn désactivée."
                                );
                              }}
                              className={`relative inline-flex items-center w-9 h-5 rounded-full transition-colors cursor-pointer ${
                                webAuthnEnabled ? "bg-primary" : "bg-outline-variant"
                              }`}
                            >
                              <motion.span
                                layout
                                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                className={`inline-block w-4 h-4 bg-white rounded-full shadow-sm ${
                                  webAuthnEnabled ? "translate-x-[18px]" : "translate-x-[2px]"
                                }`}
                              />
                            </button>
                          </div>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            Authentification sans mot de passe via l&apos;enclave sécurisée de votre MacBook ou iPhone.
                          </p>
                          <div className="flex items-center gap-1.5 pt-1 text-primary font-label-sm text-label-sm font-semibold">
                            <span className="material-symbols-outlined text-base">fingerprint</span>
                            <span>Capteur d&apos;empreinte lié à Safari / Chrome</span>
                          </div>
                        </div>
                        <button
                          onClick={() => showToast("2 clés FIDO2 enregistrées sur ce compte.")}
                          className="w-full py-space-xs px-space-sm rounded-lg bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant font-label-md text-label-md font-semibold transition-colors shadow-sm"
                          type="button"
                        >
                          Gérer les clés d&apos;accès FIDO2
                        </button>
                      </div>
                    </div>

                    {/* Canaux 2FA USSD / SMS */}
                    <div className="p-space-md rounded-xl bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
                      <div className="flex items-start gap-space-sm">
                        <div className="w-9 h-9 rounded-lg bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed shrink-0 mt-0.5">
                          <span className="material-symbols-outlined text-lg">sms</span>
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-label-md text-label-md font-bold text-on-surface">
                            Flash SMS OTP &amp; Push d&apos;autorisation USSD
                          </p>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">
                            Envoyé automatiquement sur le numéro vérifié{" "}
                            <span className="font-semibold text-on-surface">+237 67•• •• 91</span> pour les transactions &gt; 100 000 FCFA.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-space-xs shrink-0 self-end sm:self-auto">
                        <span className="w-2 h-2 rounded-full bg-primary"></span>
                        <span className="font-label-sm text-label-sm font-bold text-primary uppercase">
                          Toujours Actif
                        </span>
                      </div>
                    </div>

                    {/* Sessions actives & Appareils autorisés */}
                    <div className="space-y-space-sm pt-space-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-title-md text-title-md text-on-surface">
                          Sessions Ouvertes &amp; Appareils Connectés
                        </h3>
                        {sessions.length > 1 && (
                          <button
                            onClick={handleRevokeOtherSessions}
                            className="font-label-sm text-label-sm text-error font-semibold hover:underline cursor-pointer"
                            type="button"
                          >
                            Déconnecter tous les autres appareils
                          </button>
                        )}
                      </div>
                      <div className="space-y-space-xs">
                        {loadingSessions ? (
                          <p className="text-xs text-on-surface-variant p-3">Chargement des appareils connectés...</p>
                        ) : sessions.length === 0 ? (
                          <p className="text-xs text-on-surface-variant p-3">
                            Connectez-vous pour afficher vos appareils et positions actives.
                          </p>
                        ) : (
                          sessions.map((sess) => {
                            const isCurrent = sess.session_key === currentSessionKey;
                            const iconName =
                              sess.device_type === "mobile"
                                ? "smartphone"
                                : sess.device_type === "tablet"
                                ? "tablet"
                                : "laptop_mac";
                            return (
                              <div
                                key={sess.id}
                                className="p-space-sm rounded-xl bg-surface flex items-center justify-between gap-space-sm"
                              >
                                <div className="flex items-center gap-space-sm min-w-0">
                                  <div
                                    className={`w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center shrink-0 ${
                                      isCurrent ? "text-primary" : "text-on-surface-variant"
                                    }`}
                                  >
                                    <span className="material-symbols-outlined text-base">{iconName}</span>
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-space-xs flex-wrap">
                                      <p className="font-label-md text-label-md font-bold text-on-surface truncate">
                                        {sess.device_label}
                                      </p>
                                      {isCurrent && (
                                        <span className="px-1.5 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-label-sm text-[10px] font-bold">
                                          Cet appareil
                                        </span>
                                      )}
                                    </div>
                                    <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                                      {sess.location}
                                      {sess.ip_address ? ` • IP : ${sess.ip_address}` : ""} •{" "}
                                      {new Date(sess.last_active_at).toLocaleString("fr-FR", {
                                        day: "2-digit",
                                        month: "short",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}
                                    </p>
                                  </div>
                                </div>
                                {isCurrent ? (
                                  <div className="flex items-center gap-1.5 text-primary font-label-sm text-label-sm font-bold shrink-0">
                                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                                    <span>En ligne</span>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => handleRevokeSession(sess.id, sess.device_label)}
                                    className="px-2.5 py-1.5 rounded-lg text-error hover:bg-error-container text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                                    title="Déconnecter cet appareil"
                                    type="button"
                                  >
                                    <span className="material-symbols-outlined text-base leading-none">logout</span>
                                    <span>Déconnecter</span>
                                  </button>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Colonne latérale (4 colonnes) : Moyens de paiement & Sécurité d'Urgence */}
              <div className="lg:col-span-4 space-y-space-lg">
                {/* SECTION 4 : Comptes Mobile Money Liés */}
                {showMomo && (
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.1 }}
                    className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm space-y-space-md"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="font-title-lg text-title-lg text-on-surface">
                        Passerelles Mobile Money
                      </h2>
                      <span className="material-symbols-outlined text-on-surface-variant">
                        contactless
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Numéros vérifiés autorisés à injecter ou rapatrier des fonds en 1 clic sans délai d&apos;attente.
                    </p>
                    <div className="space-y-space-sm">
                      {/* Compte 1 : MTN MoMo */}
                      <div
                        className={`p-space-sm rounded-xl space-y-space-xs relative overflow-hidden transition-colors ${
                          defaultMomo === "mtn" ? "bg-surface-container-low" : "bg-surface"
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-space-xs">
                            <div className="w-8 h-8 rounded-lg bg-[#FFCC00]/20 flex items-center justify-center text-[#996600] font-bold text-xs tracking-tight">
                              MTN
                            </div>
                            <div>
                              <p className="font-label-md text-label-md font-bold text-on-surface">
                                MTN MoMo Cameroun
                              </p>
                              <p className="font-body-sm text-body-sm text-on-surface-variant font-mono">
                                +237 67•• •• 91
                              </p>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${
                              defaultMomo === "mtn"
                                ? "bg-primary text-on-primary"
                                : "bg-surface-container-high text-on-surface"
                            }`}
                          >
                            {defaultMomo === "mtn" ? "Défaut" : "Secondaire"}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-surface-container text-on-surface-variant font-label-sm text-label-sm">
                          <span className="flex items-center gap-1 text-primary font-medium">
                            <span className="material-symbols-outlined text-xs">autorenew</span>
                            Auto-épargne active
                          </span>
                          {defaultMomo === "mtn" ? (
                            <Link href="/depots-retraits" className="hover:text-primary font-medium">
                              Gérer mandat
                            </Link>
                          ) : (
                            <button
                              onClick={() => {
                                setDefaultMomo("mtn");
                                if (typeof window !== "undefined") {
                                  localStorage.setItem("kotis_default_momo", "mtn");
                                }
                                showToast("MTN MoMo défini comme passerelle par défaut.");
                              }}
                              className="hover:text-primary font-medium"
                              type="button"
                            >
                              Définir par défaut
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Compte 2 : Orange Money */}
                      <div
                        className={`p-space-sm rounded-xl space-y-space-xs transition-colors ${
                          defaultMomo === "orange" ? "bg-surface-container-low" : "bg-surface"
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-space-xs">
                            <div className="w-8 h-8 rounded-lg bg-[#FF7900]/20 flex items-center justify-center text-[#d95a00] font-bold text-xs tracking-tight">
                              OM
                            </div>
                            <div>
                              <p className="font-label-md text-label-md font-bold text-on-surface">
                                Orange Money Cameroun
                              </p>
                              <p className="font-body-sm text-body-sm text-on-surface-variant font-mono">
                                +237 69•• •• 42
                              </p>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${
                              defaultMomo === "orange"
                                ? "bg-primary text-on-primary"
                                : "bg-surface-container-high text-on-surface"
                            }`}
                          >
                            {defaultMomo === "orange" ? "Défaut" : "Secondaire"}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                          <span>Validation manuelle</span>
                          {defaultMomo === "orange" ? (
                            <Link href="/depots-retraits" className="hover:text-primary font-medium">
                              Gérer mandat
                            </Link>
                          ) : (
                            <button
                              onClick={() => {
                                setDefaultMomo("orange");
                                if (typeof window !== "undefined") {
                                  localStorage.setItem("kotis_default_momo", "orange");
                                }
                                showToast("Orange Money défini comme passerelle par défaut.");
                              }}
                              className="hover:text-primary font-medium"
                              type="button"
                            >
                              Définir par défaut
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      onClick={() =>
                        showToast(
                          "Une requête d'autorisation USSD a été préparée pour lier un nouveau numéro Mobile Money."
                        )
                      }
                      className="w-full flex items-center justify-center gap-space-xs py-space-sm px-space-md rounded-xl bg-surface-container-low hover:bg-surface-container text-primary font-label-md text-label-md font-semibold transition-all"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-base">add_circle</span>
                      <span>+ Lier un nouveau numéro MoMo</span>
                    </motion.button>
                  </motion.div>
                )}

                {/* Carte Virement Interbancaire GIMAC */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.15 }}
                  className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm space-y-space-sm"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-label-lg text-label-lg font-bold text-on-surface">
                      RIB Bancaire CEMAC (GIMAC)
                    </h3>
                    <span className="material-symbols-outlined text-primary text-xl">
                      account_balance
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Votre compte séquestre Kotis est adossé à la banque partenaire agréée (Afriland First Bank CMR).
                  </p>
                  <div className="p-space-sm rounded-lg bg-surface font-mono text-body-sm text-on-surface space-y-1">
                    <div className="flex justify-between text-on-surface-variant font-label-sm text-label-sm">
                      <span>IBAN / Clé RIB Kotis</span>
                      <button
                        onClick={handleCopyIban}
                        className="text-primary font-sans hover:underline flex items-center gap-0.5"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-xs">
                          {copiedIban ? "check" : "content_copy"}
                        </span>{" "}
                        {copiedIban ? "Copié" : "Copier"}
                      </button>
                    </div>
                    <p className="font-bold tracking-tight">CM21 1000 5000 1204 9204 9012 44</p>
                  </div>
                </motion.div>

                {/* ZONE ROUGE : Blocage d'urgence (Freeze) */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.2 }}
                  className="bg-error-container/30 rounded-xl p-space-lg shadow-sm space-y-space-sm"
                >
                  <div className="flex items-center gap-space-xs text-error">
                    <span className="material-symbols-outlined text-xl leading-none">gpp_maybe</span>
                    <h3 className="font-title-md text-title-md font-bold text-error">
                      Mesures d&apos;Urgence Immédiate
                    </h3>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    En cas de perte, vol de carte SIM ou tentative d&apos;accès frauduleux, gelez instantanément les débits de votre compte.
                  </p>
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={handleEmergencyFreeze}
                    className={`w-full flex items-center justify-center gap-space-xs py-space-sm px-space-md rounded-xl font-label-md text-label-md font-bold transition-all shadow-sm ${
                      isFrozen
                        ? "bg-inverse-surface text-inverse-on-surface hover:bg-inverse-surface/90"
                        : "bg-error text-on-error hover:bg-[#a01515]"
                    }`}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-lg leading-none">lock</span>
                    <span>
                      {isFrozen ? "Compte Gelé (Cliquer pour réactiver)" : "Geler mon compte Kotis (Freeze)"}
                    </span>
                  </motion.button>
                  <p className="font-body-sm text-body-sm text-center text-on-surface-variant text-[11px]">
                    La réactivation nécessite une vérification vidéo avec notre service conformité à Douala.
                  </p>
                </motion.div>

                {/* Carte d'aide / Hotline Conformité */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.25 }}
                  className="p-space-md rounded-xl bg-surface-container flex items-center gap-space-sm"
                >
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary shrink-0">
                    <span className="material-symbols-outlined text-lg">support_agent</span>
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-label-md text-label-md font-bold text-on-surface">
                      Assistance Sécurité 24/7
                    </p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Appel gratuit CEMAC : <span className="font-bold text-primary">8484</span> ou via WhatsApp crypté.
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Modale interactive : Demande de relèvement de plafonds */}
          <AnimatePresence>
            {limitModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-sm p-space-md"
                onClick={() => setLimitModalOpen(false)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 12 }}
                  transition={{ duration: 0.2 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-surface-container-lowest rounded-2xl max-w-lg w-full p-space-lg shadow-2xl space-y-space-md relative"
                >
                  <div className="flex items-center justify-between pb-space-xs border-b border-surface-container">
                    <div className="flex items-center gap-space-xs">
                      <span className="material-symbols-outlined text-primary">trending_up</span>
                      <h3 className="font-title-lg text-title-lg text-on-surface">
                        Augmenter mes plafonds de dépôt
                      </h3>
                    </div>
                    <button
                      onClick={() => setLimitModalOpen(false)}
                      className="p-1 rounded-lg text-on-surface-variant hover:bg-surface-container"
                      type="button"
                    >
                      <span className="material-symbols-outlined">close</span>
                    </button>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Conformément aux directives COBAC R-2023, le passage au-delà de 500 000 FCFA/jour nécessite un justificatif de provenance de fonds (bulletin de paie, registre RCCM ou contrat de prestation).
                  </p>
                  <form className="space-y-space-md" onSubmit={handleLimitSubmit}>
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                        Nouveau plafond quotidien souhaité
                      </label>
                      <div className="relative">
                        <input
                          value={newLimit}
                          onChange={(e) => setNewLimit(e.target.value)}
                          className="w-full px-space-md py-space-sm rounded-xl bg-surface text-on-surface font-title-md text-title-md font-bold focus:outline-none focus:ring-2 focus:ring-primary shadow-inner"
                          min={500000}
                          step={100000}
                          type="number"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 font-label-md text-label-md font-bold text-on-surface-variant">
                          FCFA / Jour
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                        Origine des fonds déclarée
                      </label>
                      <select className="w-full px-space-md py-space-sm rounded-xl bg-surface text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary">
                        <option>Revenus professionnels / Salaire mensuel</option>
                        <option>Bénéfices commerciaux &amp; Commerce informel certifié</option>
                        <option>Vente de biens immobiliers / Terres titrées</option>
                        <option>Prestations de conseil &amp; Freelance international</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                        Pièce justificative (PDF, PNG max 10 Mo)
                      </label>
                      <div className="p-space-md rounded-xl bg-surface-container-low border-2 border-dashed border-outline-variant flex flex-col items-center justify-center text-center cursor-pointer hover:bg-surface-container transition-colors">
                        <span className="material-symbols-outlined text-2xl text-primary mb-1">
                          upload_file
                        </span>
                        <span className="font-label-md text-label-md font-semibold text-on-surface">
                          Glissez votre justificatif ou parcourez
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          Fiche de paie récente ou relevé bancaire 3 mois
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-end gap-space-sm pt-space-xs">
                      <button
                        onClick={() => setLimitModalOpen(false)}
                        className="px-space-md py-space-sm rounded-xl text-on-surface-variant hover:bg-surface-container font-label-md text-label-md"
                        type="button"
                      >
                        Annuler
                      </button>
                      <button
                        className="px-space-lg py-space-sm rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold hover:bg-primary-container shadow-md"
                        type="submit"
                      >
                        Soumettre pour approbation COBAC
                      </button>
                    </div>
                  </form>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Modale interactive : Modification du Code PIN */}
          <AnimatePresence>
            {pinModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 backdrop-blur-sm p-space-md"
                onClick={() => setPinModalOpen(false)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 12 }}
                  transition={{ duration: 0.2 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-surface-container-lowest rounded-2xl max-w-sm w-full p-space-lg shadow-2xl space-y-space-md relative"
                >
                  <div className="flex items-center justify-between pb-space-xs border-b border-surface-container">
                    <h3 className="font-title-md text-title-md font-bold text-on-surface">
                      Modifier le code PIN Kotis
                    </h3>
                    <button
                      onClick={() => setPinModalOpen(false)}
                      className="p-1 rounded-lg text-on-surface-variant hover:bg-surface-container"
                      type="button"
                    >
                      <span className="material-symbols-outlined">close</span>
                    </button>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Entrez votre PIN actuel à 4 chiffres, puis définissez votre nouveau code de sécurité.
                  </p>
                  <form className="space-y-space-md" onSubmit={handlePinSubmit}>
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                        PIN actuel
                      </label>
                      <input
                        value={currentPin}
                        onChange={(e) => setCurrentPin(e.target.value)}
                        className="w-full text-center tracking-widest text-2xl font-mono px-space-md py-space-sm rounded-xl bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                        maxLength={4}
                        placeholder="••••"
                        type="password"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                        Nouveau PIN (4 chiffres)
                      </label>
                      <input
                        value={newPin}
                        onChange={(e) => setNewPin(e.target.value)}
                        className="w-full text-center tracking-widest text-2xl font-mono px-space-md py-space-sm rounded-xl bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                        maxLength={4}
                        placeholder="••••"
                        type="password"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                        Confirmer le nouveau PIN
                      </label>
                      <input
                        value={confirmPin}
                        onChange={(e) => setConfirmPin(e.target.value)}
                        className="w-full text-center tracking-widest text-2xl font-mono px-space-md py-space-sm rounded-xl bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                        maxLength={4}
                        placeholder="••••"
                        type="password"
                      />
                    </div>
                    <button
                      className="w-full py-space-sm rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold hover:bg-primary-container shadow-md"
                      type="submit"
                    >
                      Enregistrer le nouveau code
                    </button>
                  </form>
                </motion.div>
              </motion.div>
            )}
            {profileModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setProfileModalOpen(false)}
                className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-space-md"
              >
                <motion.div
                  initial={{ scale: 0.94, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.94, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-surface-container-lowest rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-space-lg shadow-2xl space-y-space-md"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-title-lg text-title-lg text-on-surface">
                      Modifier mon profil
                    </h3>
                    <button
                      onClick={() => setProfileModalOpen(false)}
                      className="text-on-surface-variant hover:text-on-surface"
                      type="button"
                    >
                      <span className="material-symbols-outlined">close</span>
                    </button>
                  </div>
                  <form onSubmit={handleSaveProfile} className="space-y-space-md">
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                        Nom complet
                      </label>
                      <input
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        required
                        className="w-full px-space-md py-space-sm rounded-xl bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                        type="text"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                        Téléphone Mobile Money
                      </label>
                      <input
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        required
                        className="w-full px-space-md py-space-sm rounded-xl bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                        type="tel"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                        Ville / Quartier
                      </label>
                      <input
                        value={profileCity}
                        onChange={(e) => setProfileCity(e.target.value)}
                        required
                        className="w-full px-space-md py-space-sm rounded-xl bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                        type="text"
                      />
                    </div>
                    <button
                      disabled={savingProfile}
                      className="w-full py-space-sm rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold hover:bg-primary-container shadow-md disabled:opacity-60"
                      type="submit"
                    >
                      {savingProfile ? "Enregistrement..." : "Enregistrer les modifications"}
                    </button>
                  </form>
                </motion.div>
              </motion.div>
            )}
            {kycModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setKycModalOpen(false)}
                className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-space-md"
              >
                <motion.div
                  initial={{ scale: 0.94, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.94, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-surface-container-lowest rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-space-lg shadow-2xl space-y-space-md"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-title-lg text-title-lg text-on-surface">
                      Vérification d&apos;identité (KYC)
                    </h3>
                    <button
                      onClick={() => setKycModalOpen(false)}
                      className="text-on-surface-variant hover:text-on-surface"
                      type="button"
                    >
                      <span className="material-symbols-outlined">close</span>
                    </button>
                  </div>
                  <form onSubmit={handleUploadKyc} className="space-y-space-md">
                    <div className="grid grid-cols-2 gap-2">
                      {(["CNI", "Passeport"] as const).map((doc) => (
                        <button
                          key={doc}
                          type="button"
                          onClick={() => setKycDocType(doc)}
                          className={`py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                            kycDocType === doc
                              ? "bg-primary text-on-primary border-primary"
                              : "bg-surface text-on-surface border-outline-variant"
                          }`}
                        >
                          {doc}
                        </button>
                      ))}
                    </div>
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                        Numéro de pièce ({kycDocType})
                      </label>
                      <input
                        value={kycNumber}
                        onChange={(e) => setKycNumber(e.target.value)}
                        placeholder="Ex: 1120492049"
                        required
                        className="w-full px-space-md py-space-sm rounded-xl bg-surface text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                        type="text"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                        Photo ou scan ({kycDocType}) — optionnel
                      </label>
                      <input
                        accept="image/*,application/pdf"
                        onChange={(e) => setKycFile(e.target.files?.[0] || null)}
                        className="w-full text-xs text-on-surface file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-primary/10 file:text-primary file:font-semibold"
                        type="file"
                      />
                    </div>
                    <button
                      disabled={uploadingKyc}
                      className="w-full py-space-sm rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold hover:bg-primary-container shadow-md disabled:opacity-60 cursor-pointer"
                      type="submit"
                    >
                      {uploadingKyc ? "Envoi en cours..." : "Transmettre le document"}
                    </button>
                  </form>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </AppShell>
  );
}
