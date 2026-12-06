"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import {
  PageTransition,
  AnimatedCard,
  AnimatedCounter,
  AnimatedProgressBar,
  AnimatedModal,
} from "@/components/motion/MotionPrimitives";
import { useSalon } from "@/lib/hooks/useSalon";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";
import jsQR from "jsqr";
import { castVote as castVoteAction, joinSalon, inviteMember, createSalon } from "@/lib/actions/salon";
import { useKotisStore } from "@/lib/store/kotis-store";
import KotisQrCode from "@/components/ui/KotisQrCode";

interface SalonSummary {
  id: string;
  code: string;
  name: string;
  target_amount: number;
  current_amount: number;
  status: string;
  admin_id: string;
}

type ActiveTab = "salon" | "tours" | "rejoindre" | "sequestre";

export default function EpargneGroupePage() {
  const { user } = useSupabaseUser();
  const isLiveMode = Boolean(user?.id && isSupabaseClientConfigured());
  const triggerPopup = useKotisStore((s) => s.triggerPopup);

  const [salons, setSalons] = useState<SalonSummary[]>([]);
  const [activeSalonId, setActiveSalonId] = useState<string | null>(null);
  const [loadingSalons, setLoadingSalons] = useState(true);
  const { members, status: remoteStatus, refresh: refreshSalon } = useSalon(activeSalonId);

  const [tab, setTab] = useState<ActiveTab>("salon");
  const [originUrl, setOriginUrl] = useState("https://kotis-epargne.cm");

  // Create Salon Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newSalonName, setNewSalonName] = useState("");
  const [newSalonTarget, setNewSalonTarget] = useState("500000");
  const [creatingSalon, setCreatingSalon] = useState(false);

  // Invite & Share Modal
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [invitePhone, setInvitePhone] = useState("");
  const [inviting, setInviting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Join & QR Scanner
  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  // Tontine rounds
  const [rounds, setRounds] = useState<Array<{ id: string; round_number: number; amount: number; status: string; due_date: string | null }>>([]);

  const loadMySalons = useCallback(async (preferredId?: string) => {
    if (!user?.id || !isSupabaseClientConfigured()) {
      setLoadingSalons(false);
      return;
    }
    setLoadingSalons(true);
    try {
      const supabase = createClient();
      const [{ data: adminSalons }, { data: memberRows }] = await Promise.all([
        supabase.from("salons").select("*").eq("admin_id", user.id).order("created_at", { ascending: false }),
        supabase.from("salon_members").select("salon_id, salons(*)").eq("user_id", user.id),
      ]);

      const map = new Map<string, SalonSummary>();
      (adminSalons || []).forEach((s) => map.set(s.id, s as SalonSummary));
      (memberRows || []).forEach((row) => {
        const s = row.salons as unknown as SalonSummary | null;
        if (s && s.id) map.set(s.id, s);
      });

      const list = Array.from(map.values());
      setSalons(list);
      if (preferredId && map.has(preferredId)) {
        setActiveSalonId(preferredId);
      } else if (list.length > 0 && (!activeSalonId || !map.has(activeSalonId))) {
        setActiveSalonId(list[0].id);
      }
    } finally {
      setLoadingSalons(false);
    }
  }, [user?.id, activeSalonId]);

  useEffect(() => {
    void loadMySalons();
  }, [user?.id]);

  // Handle ?join=CODE URL parameter
  useEffect(() => {
    if (typeof window === "undefined") return;
    setOriginUrl(window.location.origin);
    const params = new URLSearchParams(window.location.search);
    const codeParam = params.get("join");
    if (codeParam && codeParam.trim().length >= 3) {
      setJoinCode(codeParam.trim().toUpperCase());
      setTab("rejoindre");
    }
  }, []);

  // Load tontine rounds for active salon
  useEffect(() => {
    if (!activeSalonId || !isSupabaseClientConfigured()) {
      setRounds([]);
      return;
    }
    const supabase = createClient();
    supabase
      .from("tontine_rounds")
      .select("id, round_number, amount, status, due_date")
      .eq("salon_id", activeSalonId)
      .order("round_number", { ascending: true })
      .then(({ data }) => {
        if (data) setRounds(data);
      });
  }, [activeSalonId]);

  const handleJoinByCode = useCallback(async (codeToJoin: string) => {
    const clean = codeToJoin.trim().toUpperCase();
    if (!clean) return;
    setJoining(true);
    try {
      const res = await joinSalon(clean);
      if (!res.success && "error" in res && res.error) {
        triggerPopup({
          title: "Adhésion impossible",
          message: res.error,
          type: "security",
        });
        return;
      }
      if ("salonId" in res && res.salonId) {
        await loadMySalons(res.salonId);
      } else {
        await loadMySalons();
      }
      setTab("salon");
      setJoinCode("");
      triggerPopup({
        title: "Vous avez rejoint le salon",
        message: `Adhésion confirmée au groupe #${clean}.`,
        type: "quorum",
      });
    } finally {
      setJoining(false);
    }
  }, [loadMySalons, triggerPopup]);

  // Real camera QR code scanner
  useEffect(() => {
    if (!scannerOpen) return;
    let stream: MediaStream | null = null;
    let rafId = 0;
    let stopped = false;

    const startScan = async () => {
      setScannerError(null);
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setScannerError("Caméra non disponible sur cet appareil. Saisissez le code du salon manuellement.");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (stopped) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        const DetectorCtor = (window as unknown as {
          BarcodeDetector?: new (opts: { formats: string[] }) => {
            detect: (src: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
          };
        }).BarcodeDetector;
        const detector = DetectorCtor ? new DetectorCtor({ formats: ["qr_code"] }) : null;
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d", { willReadFrequently: true });

        const handleDecoded = (raw: string) => {
          let extracted = raw;
          try {
            const parsed = new URL(raw);
            extracted = parsed.searchParams.get("join") || raw.split("/").pop() || raw;
          } catch {
            if (raw.includes("join=")) {
              extracted = raw.split("join=")[1]?.split("&")[0] || raw;
            }
          }
          const finalCode = extracted.trim().toUpperCase();
          setJoinCode(finalCode);
          setScannerOpen(false);
          void handleJoinByCode(finalCode);
        };

        const tick = async () => {
          if (stopped || !videoRef.current) return;
          try {
            if (detector) {
              const codes = await detector.detect(videoRef.current);
              if (codes.length > 0 && codes[0].rawValue) {
                handleDecoded(codes[0].rawValue);
                return;
              }
            } else if (ctx && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
              canvas.width = videoRef.current.videoWidth;
              canvas.height = videoRef.current.videoHeight;
              ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
              const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const decoded = jsQR(imgData.data, imgData.width, imgData.height);
              if (decoded?.data) {
                handleDecoded(decoded.data);
                return;
              }
            }
          } catch {
            // Continue scanning
          }
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      } catch {
        setScannerError("Accès à la caméra refusé ou indisponible.");
      }
    };

    void startScan();
    return () => {
      stopped = true;
      cancelAnimationFrame(rafId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [scannerOpen, handleJoinByCode]);

  const activeSalon = salons.find((s) => s.id === activeSalonId) || null;
  const inviteLink = activeSalon
    ? `${originUrl}/epargne-groupe?join=${encodeURIComponent(activeSalon.code)}${user?.id ? `&ref=${encodeURIComponent(user.id.slice(0, 8))}` : ""}`
    : "";

  const approveCount = members.filter((m) => m.vote === "approve").length;
  const quorumPct = members.length > 0 ? Math.round((approveCount / members.length) * 100) : 0;
  const totalPool = members.reduce((acc, m) => acc + m.contribution, 0);

  const handleCreateSalon = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = Number(newSalonTarget.replace(/\s/g, "")) || 500000;
    if (!newSalonName.trim() || targetNum < 5000) return;

    setCreatingSalon(true);
    try {
      const res = await createSalon({
        name: newSalonName.trim(),
        targetAmount: targetNum,
        initialContribution: 0,
      });
      if (res.success && "salonId" in res && res.salonId) {
        await loadMySalons(res.salonId);
        setCreateOpen(false);
        setNewSalonName("");
        setTab("salon");
        triggerPopup({
          title: "Groupe créé avec succès",
          message: `« ${res.name} » (#${res.code}) est prêt. Partagez le lien ou le QR Code !`,
          type: "quorum",
        });
      } else if (!res.success && "error" in res && res.error) {
        triggerPopup({
          title: "Création impossible",
          message: res.error,
          type: "security",
        });
      }
    } finally {
      setCreatingSalon(false);
    }
  };

  const handleCopyInviteLink = () => {
    if (!inviteLink || typeof navigator === "undefined") return;
    navigator.clipboard?.writeText(inviteLink).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleNativeShare = async () => {
    if (!activeSalon || !inviteLink) return;
    const text = `Rejoins mon groupe d'épargne Kotis « ${activeSalon.name} » (Code : ${activeSalon.code}) pour cotiser ensemble :`;
    if (typeof navigator !== "undefined" && navigator.share) {
      await navigator.share({ title: `Kotis — ${activeSalon.name}`, text, url: inviteLink }).catch(() => {});
    } else {
      handleCopyInviteLink();
    }
  };

  const castVote = async (memberId: string, vote: "approve" | "reject") => {
    if (!activeSalonId) return;
    const res = await castVoteAction(activeSalonId, memberId, vote);
    if (!res.success && "error" in res && res.error) {
      triggerPopup({ title: "Vote refusé", message: res.error, type: "security" });
      return;
    }
    await refreshSalon();
    triggerPopup({
      title: "Vote enregistré",
      message: vote === "approve" ? "Vous avez approuvé le déblocage." : "Vous avez voté contre.",
      type: "quorum",
    });
  };

  const handleRecordInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSalonId || !inviteName.trim() || !invitePhone.trim()) return;
    setInviting(true);
    try {
      const res = await inviteMember(activeSalonId, inviteName.trim(), invitePhone.trim());
      if (!res.success && "error" in res && res.error) {
        triggerPopup({ title: "Erreur", message: res.error, type: "security" });
        return;
      }
      setInviteName("");
      setInvitePhone("");
      await refreshSalon();
      triggerPopup({
        title: "Invitation enregistrée",
        message: "Partagez maintenant le lien WhatsApp, SMS ou le QR Code avec votre ami.",
        type: "quorum",
      });
    } finally {
      setInviting(false);
    }
  };

  return (
    <AppShell>
      <div className="px-space-md lg:px-space-xl py-space-lg max-w-[1440px] mx-auto w-full space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface font-extrabold">
              Épargne de Groupe &amp; Tontine
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant">
              {activeSalon
                ? `${activeSalon.name} · Code #${activeSalon.code}`
                : isLiveMode
                ? "Créez un groupe ou rejoignez-en un par lien ou QR Code"
                : "Connectez-vous pour gérer vos groupes réels"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#061e28] hover:bg-[#0d2f3d] text-[#c3f53c] text-xs font-bold shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">add_circle</span>
              Créer un groupe
            </button>
            {activeSalon && (
              <button
                type="button"
                onClick={() => setInviteOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#087f5b] hover:bg-[#006446] text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">share</span>
                Inviter / Partager
              </button>
            )}
          </div>
        </div>

        {/* Selector for all user salons */}
        {salons.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {salons.map((s) => {
              const isSelected = s.id === activeSalonId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSalonId(s.id)}
                  className={`px-4 py-2.5 rounded-xl border text-left shrink-0 transition-all cursor-pointer ${
                    isSelected
                      ? "bg-primary text-on-primary border-primary shadow-sm"
                      : "bg-surface-container-lowest text-on-surface border-outline-variant/50 hover:border-primary/40"
                  }`}
                >
                  <div className="font-label-md font-bold text-xs">{s.name}</div>
                  <div className={`text-[10px] font-mono ${isSelected ? "text-on-primary/80" : "text-on-surface-variant"}`}>
                    #{s.code} · Objectif {s.target_amount.toLocaleString("fr-FR")} FCFA
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <PageTransition className="space-y-6">
          {/* Sub-navigation Tabs */}
          <div className="flex flex-wrap gap-2 bg-surface-container-lowest p-2 rounded-2xl border border-outline-variant/40 w-fit">
            {[
              { id: "salon", label: "Salon & Membres", icon: "groups" },
              { id: "tours", label: "Tours & Cotisations", icon: "calendar_month" },
              { id: "rejoindre", label: "Rejoindre / Scanner QR", icon: "qr_code_scanner" },
              { id: "sequestre", label: "Vote & Déblocage", icon: "how_to_vote" },
            ].map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as ActiveTab)}
                  className={`relative px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                    active ? "bg-primary text-on-primary shadow-sm" : "text-on-surface-variant hover:bg-surface-container"
                  }`}
                >
                  <span className="material-symbols-outlined text-base">{item.icon}</span>
                  {item.label}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {/* TAB 1: SALON & MEMBRES */}
            {tab === "salon" && (
              <motion.div key="salon" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                {loadingSalons ? (
                  <AnimatedCard className="p-8 text-center text-sm text-on-surface-variant">
                    Chargement de vos groupes depuis Supabase...
                  </AnimatedCard>
                ) : !activeSalon ? (
                  <AnimatedCard className="p-8 text-center space-y-4">
                    <span className="material-symbols-outlined text-5xl text-primary">groups</span>
                    <h2 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                      Aucun groupe d&apos;épargne actif
                    </h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md mx-auto">
                      Créez votre premier salon pour épargner à plusieurs ou scannez le QR Code d&apos;un ami pour le rejoindre.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setCreateOpen(true)}
                        className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md font-bold cursor-pointer"
                      >
                        Créer un groupe
                      </button>
                      <button
                        type="button"
                        onClick={() => setTab("rejoindre")}
                        className="px-5 py-2.5 rounded-xl bg-surface-container text-on-surface font-label-md font-bold cursor-pointer"
                      >
                        Rejoindre par QR / Code
                      </button>
                    </div>
                  </AnimatedCard>
                ) : (
                  <>
                    <div className="grid lg:grid-cols-12 gap-6">
                      <AnimatedCard className="lg:col-span-8 p-6 sm:p-8 bg-gradient-to-br from-[#061e28] to-[#087f5b] text-white space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <span className="px-3 py-1 rounded-full bg-white/15 text-[#c3f53c] text-xs font-bold">
                              {activeSalon.name} · #{activeSalon.code}
                            </span>
                            <h2 className="font-display font-extrabold text-2xl sm:text-3xl mt-3">
                              <AnimatedCounter value={totalPool} />
                            </h2>
                            <p className="text-xs text-[#cfffe5]/80 mt-1">
                              Objectif collectif : {activeSalon.target_amount.toLocaleString("fr-FR")} FCFA
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setInviteOpen(true)}
                            className="px-4 py-3 rounded-xl bg-[#c3f53c] text-[#061e28] font-display font-bold text-xs flex items-center gap-2 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-base">share</span>
                            Inviter / Partager le lien
                          </button>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs font-semibold mb-1.5">
                            <span>Quorum collégial</span>
                            <span className="text-[#c3f53c]">{quorumPct}% (Seuil : 75%)</span>
                          </div>
                          <AnimatedProgressBar percent={quorumPct} colorClass="bg-[#c3f53c]" className="!bg-white/15" />
                        </div>
                      </AnimatedCard>

                      {/* Real QR Code Card for Instant Nearby Join */}
                      <AnimatedCard className="lg:col-span-4 p-6 flex flex-col items-center justify-between text-center space-y-3">
                        <KotisQrCode value={inviteLink} size={136} />
                        <div>
                          <p className="font-title-md text-title-md font-bold text-on-surface">
                            QR Code du salon
                          </p>
                          <p className="text-xs text-on-surface-variant">
                            Un ami proche peut scanner ce code pour intégrer <strong>{activeSalon.name}</strong>.
                          </p>
                        </div>
                      </AnimatedCard>
                    </div>

                    {/* Members List */}
                    <AnimatedCard className="p-6 space-y-4">
                      <h3 className="font-title-lg font-bold text-on-surface">
                        Membres du Salon ({members.length})
                      </h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        {members.map((m) => (
                          <div
                            key={m.id}
                            className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-center justify-between gap-3"
                          >
                            <div>
                              <p className="font-title-md font-bold text-sm text-on-surface">{m.name}</p>
                              <p className="text-xs text-on-surface-variant">
                                {m.role} {m.phone ? `· ${m.phone}` : ""}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-sm text-primary">
                                {m.contribution.toLocaleString("fr-FR")} FCFA
                              </p>
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  m.status === "scellé"
                                    ? "bg-secondary-fixed/50 text-on-secondary-fixed-variant"
                                    : "bg-surface-container-high text-on-surface-variant"
                                }`}
                              >
                                {m.status === "scellé" ? "Membre actif" : "En attente"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </AnimatedCard>
                  </>
                )}
              </motion.div>
            )}

            {/* TAB 2: TOURS */}
            {tab === "tours" && (
              <motion.div key="tours" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <AnimatedCard className="p-6 space-y-4">
                  <h2 className="font-headline-sm font-bold text-on-surface">
                    Calendrier des Tours de Tontine
                  </h2>
                  {rounds.length === 0 ? (
                    <p className="text-sm text-on-surface-variant">
                      Aucun tour programmé pour ce salon pour le moment. Les tours apparaîtront ici dès leur planification.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {rounds.map((r) => (
                        <div key={r.id} className="p-4 rounded-xl bg-surface-container-low flex items-center justify-between">
                          <div>
                            <p className="font-bold text-sm">Tour #{r.round_number}</p>
                            <p className="text-xs text-on-surface-variant">
                              {r.due_date ? `Échéance : ${new Date(r.due_date).toLocaleDateString("fr-FR")}` : "Sans date limite"}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-primary">{r.amount.toLocaleString("fr-FR")} FCFA</p>
                            <span className="text-[11px] font-semibold uppercase">{r.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </AnimatedCard>
              </motion.div>
            )}

            {/* TAB 3: REJOINDRE / SCANNER QR */}
            {tab === "rejoindre" && (
              <motion.div key="rejoindre" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="grid lg:grid-cols-12 gap-6">
                <AnimatedCard className="lg:col-span-6 p-6 sm:p-8 space-y-5">
                  <h2 className="font-headline-sm font-extrabold text-xl text-on-surface">
                    Rejoindre un Salon d&apos;Épargne
                  </h2>
                  <div>
                    <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                      Code du Salon (ex: KTS-123-GRP)
                    </label>
                    <input
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="Saisissez le code reçu..."
                      className="w-full px-4 py-3 rounded-xl border border-outline-variant font-mono font-bold text-sm tracking-wider bg-surface-container-low focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setScannerOpen((v) => !v)}
                      className="py-3.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-base">qr_code_scanner</span>
                      {scannerOpen ? "Fermer la caméra" : "Scanner un QR Code"}
                    </button>
                    <button
                      type="button"
                      disabled={joining || !joinCode.trim()}
                      onClick={() => handleJoinByCode(joinCode)}
                      className="py-3.5 rounded-xl bg-[#061e28] text-[#c3f53c] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-base">check_circle</span>
                      {joining ? "Connexion..." : "Rejoindre avec ce code"}
                    </button>
                  </div>
                  {scannerOpen && (
                    <div className="rounded-2xl overflow-hidden border border-outline-variant bg-[#061e28] p-3 space-y-2">
                      <video ref={videoRef} className="w-full h-56 object-cover rounded-xl bg-black" muted playsInline />
                      {scannerError ? (
                        <p className="text-xs text-amber-300 text-center">{scannerError}</p>
                      ) : (
                        <p className="text-xs text-[#c3f53c] text-center">
                          Pointez la caméra vers le QR Code du salon...
                        </p>
                      )}
                    </div>
                  )}
                </AnimatedCard>

                <AnimatedCard className="lg:col-span-6 p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-4">
                  {activeSalon ? (
                    <>
                      <KotisQrCode value={inviteLink} size={180} />
                      <p className="font-bold text-sm text-on-surface">
                        QR Code de votre salon : {activeSalon.name} (#{activeSalon.code})
                      </p>
                      <p className="text-xs text-on-surface-variant max-w-sm">
                        Faites scanner ce QR Code à un proche à côté de vous pour qu&apos;il intègre directement ce groupe.
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-on-surface-variant">
                      Sélectionnez ou créez un groupe pour afficher son QR Code d&apos;invitation.
                    </p>
                  )}
                </AnimatedCard>
              </motion.div>
            )}

            {/* TAB 4: VOTE & DÉBLOCAGE */}
            {tab === "sequestre" && (
              <motion.div key="sequestre" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <AnimatedCard className="p-6 sm:p-8 space-y-5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h2 className="font-headline-sm font-extrabold text-xl text-on-surface">
                      Vote Collégial — Déblocage Séquestre
                    </h2>
                    <span className="px-3 py-1 rounded-full bg-secondary-fixed/50 text-on-secondary-fixed-variant text-xs font-bold">
                      Quorum : {quorumPct}% / 75% · Statut : {remoteStatus}
                    </span>
                  </div>
                  <AnimatedProgressBar percent={quorumPct} heightClass="h-3" />
                  <div className="space-y-3">
                    {members.map((m) => (
                      <div key={m.id} className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/40 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-bold text-sm text-on-surface">{m.name}</p>
                          <p className="text-xs text-on-surface-variant">{m.role}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => castVote(m.id, "approve")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                              m.vote === "approve" ? "bg-primary text-on-primary" : "bg-surface-container-lowest border border-outline-variant"
                            }`}
                          >
                            Approuver
                          </button>
                          <button
                            type="button"
                            onClick={() => castVote(m.id, "reject")}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                              m.vote === "reject" ? "bg-error text-on-error" : "bg-surface-container-lowest border border-outline-variant"
                            }`}
                          >
                            Refuser
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </AnimatedCard>
              </motion.div>
            )}
          </AnimatePresence>
        </PageTransition>

        {/* Modal Création de Groupe */}
        <AnimatedModal open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="max-w-md">
          <form onSubmit={handleCreateSalon} className="p-6 sm:p-8 space-y-5">
            <div>
              <h3 className="font-headline-sm font-extrabold text-lg text-on-surface">
                Créer un Groupe d&apos;Épargne
              </h3>
              <p className="text-xs text-on-surface-variant mt-1">
                Donnez un nom clair à votre groupe pour le retrouver facilement et générer son QR Code.
              </p>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  Nom du groupe / projet
                </label>
                <input
                  value={newSalonName}
                  onChange={(e) => setNewSalonName(e.target.value)}
                  placeholder="Ex: Tontine Famille Douala, Terrain Kribi..."
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-outline-variant text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  Objectif collectif (FCFA)
                </label>
                <input
                  type="number"
                  min={5000}
                  value={newSalonTarget}
                  onChange={(e) => setNewSalonTarget(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-outline-variant text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={creatingSalon}
              className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-bold text-xs cursor-pointer disabled:opacity-60"
            >
              {creatingSalon ? "Création en cours..." : "Créer le groupe & Générer le QR Code"}
            </button>
          </form>
        </AnimatedModal>

        {/* Modal Partage, Lien de Parrainage & QR Code */}
        <AnimatedModal open={inviteOpen} onClose={() => setInviteOpen(false)} maxWidth="max-w-lg">
          <div className="p-6 sm:p-8 space-y-5">
            <div>
              <h3 className="font-headline-sm font-extrabold text-lg text-on-surface">
                Inviter un ami dans « {activeSalon?.name} »
              </h3>
              <p className="text-xs text-on-surface-variant mt-1">
                Partagez le lien d&apos;invitation sur WhatsApp, Facebook, par SMS ou faites scanner le QR Code en face à face.
              </p>
            </div>

            {inviteLink && (
              <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/60 flex items-center justify-between gap-2">
                <span className="text-xs font-mono truncate text-on-surface">{inviteLink}</span>
                <button
                  type="button"
                  onClick={handleCopyInviteLink}
                  className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-bold shrink-0 cursor-pointer"
                >
                  {copiedLink ? "Copié !" : "Copier"}
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`Rejoins mon salon Kotis « ${activeSalon?.name || ""} » (#${activeSalon?.code || ""}) pour cotiser ensemble : ${inviteLink}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-[#25D366]/15 text-[#075E54] font-bold text-xs text-center hover:bg-[#25D366]/25 transition"
              >
                WhatsApp
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(inviteLink)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl bg-[#1877F2]/15 text-[#1877F2] font-bold text-xs text-center hover:bg-[#1877F2]/25 transition"
              >
                Facebook
              </a>
              <a
                href={`sms:?body=${encodeURIComponent(`Rejoins mon salon Kotis « ${activeSalon?.name || ""} » (#${activeSalon?.code || ""}) : ${inviteLink}`)}`}
                className="py-2.5 px-3 rounded-xl bg-surface-container text-on-surface font-bold text-xs text-center hover:bg-surface-container-high transition"
              >
                SMS
              </a>
              <button
                type="button"
                onClick={handleNativeShare}
                className="py-2.5 px-3 rounded-xl bg-[#061e28] text-[#c3f53c] font-bold text-xs text-center cursor-pointer"
              >
                Partager
              </button>
            </div>

            {inviteLink && (
              <div className="flex flex-col items-center p-4 rounded-2xl bg-surface-container-low">
                <KotisQrCode value={inviteLink} size={140} />
                <span className="text-[11px] text-on-surface-variant mt-2">
                  Code : <strong className="font-mono">{activeSalon?.code}</strong>
                </span>
              </div>
            )}

            <form onSubmit={handleRecordInvite} className="pt-3 border-t border-outline-variant/40 space-y-3">
              <p className="text-xs font-bold text-on-surface">Ou pré-enregistrer un membre par nom &amp; téléphone :</p>
              <div className="grid sm:grid-cols-2 gap-2">
                <input
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="Nom complet"
                  className="px-3 py-2 rounded-xl border border-outline-variant text-xs"
                />
                <input
                  value={invitePhone}
                  onChange={(e) => setInvitePhone(e.target.value)}
                  placeholder="+237 6..."
                  className="px-3 py-2 rounded-xl border border-outline-variant text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={inviting || !inviteName.trim() || !invitePhone.trim()}
                className="w-full py-2.5 rounded-xl bg-primary text-on-primary font-bold text-xs cursor-pointer disabled:opacity-50"
              >
                {inviting ? "Enregistrement..." : "Ajouter à la liste d'attente du salon"}
              </button>
            </form>
          </div>
        </AnimatedModal>
      </div>
    </AppShell>
  );
}
