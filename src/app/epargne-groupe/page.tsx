"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import {
  PageTransition,
  AnimatedCard,
  AnimatedCounter,
  AnimatedProgressBar,
  AnimatedModal,
  kotisEase,
} from "@/components/motion/MotionPrimitives";
import { INITIAL_SALON_MEMBERS, SalonMember } from "@/lib/kotis-data";
import { useSalon } from "@/lib/hooks/useSalon";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";
import jsQR from "jsqr";
import { castVote as castVoteAction, joinSalon, inviteMember, createSalon } from "@/lib/actions/salon";
import { useKotisStore } from "@/lib/store/kotis-store";
import KotisQrCode from "@/components/ui/KotisQrCode";

const MsIcon = ({ name, className = "text-base" }: { name: string; className?: string }) => (
  <span className={`material-symbols-outlined leading-none ${className}`}>{name}</span>
);
const Users = ({ className }: { className?: string }) => <MsIcon name="groups" className={className} />;
const UserPlus = ({ className }: { className?: string }) => <MsIcon name="person_add" className={className} />;
const QrCode = ({ className }: { className?: string }) => <MsIcon name="qr_code_2" className={className} />;
const ShieldCheck = ({ className }: { className?: string }) => <MsIcon name="verified_user" className={className} />;
const Vote = ({ className }: { className?: string }) => <MsIcon name="how_to_vote" className={className} />;
const CheckCircle2 = ({ className }: { className?: string }) => <MsIcon name="check_circle" className={className} />;
const XCircle = ({ className }: { className?: string }) => <MsIcon name="cancel" className={className} />;
const Smartphone = ({ className }: { className?: string }) => <MsIcon name="smartphone" className={className} />;
const MessageSquare = ({ className }: { className?: string }) => <MsIcon name="sms" className={className} />;
const Landmark = ({ className }: { className?: string }) => <MsIcon name="account_balance" className={className} />;
const Lock = ({ className }: { className?: string }) => <MsIcon name="lock" className={className} />;
const Sparkles = ({ className }: { className?: string }) => <MsIcon name="auto_awesome" className={className} />;

const CalendarIcon = ({ className }: { className?: string }) => <MsIcon name="calendar_month" className={className} />;

type ActiveTab = "salon" | "tours" | "rejoindre" | "sequestre";
type InviteSimStep = "form" | "ussd_jeanne" | "quorum_sealed";
type JoinSimStep = "idle" | "qr_detected" | "sms_receipt";
type EscrowOutcome = "voting" | "executed" | "rejected";

export default function EpargneGroupePage() {
  const { user } = useSupabaseUser();
  const [activeSalonId, setActiveSalonId] = useState<string | null>(null);
  const { members: remoteMembers, status: remoteStatus } = useSalon(activeSalonId);
  const triggerPopup = useKotisStore((s) => s.triggerPopup);
  const [tab, setTab] = useState<ActiveTab>("salon");
  const [localMembers, setLocalMembers] = useState<SalonMember[]>(INITIAL_SALON_MEMBERS);
  const members = activeSalonId && remoteMembers.length > 0 ? remoteMembers : localMembers;
  const setMembers = setLocalMembers;

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    (async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from("salon_members")
          .select("salon_id")
          .eq("user_id", user.id)
          .limit(1)
          .maybeSingle();
        if (!cancelled && data?.salon_id) {
          setActiveSalonId(data.salon_id);
        }
      } catch {
        // Fallback mode démo
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  // Invitation & Jeanne Wandji USSD Simulation
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteStep, setInviteStep] = useState<InviteSimStep>("form");
  const [inviteName, setInviteName] = useState("Jeanne Wandji");
  const [invitePhone, setInvitePhone] = useState("+237 699 41 08 22");

  // Création de salon
  const [createOpen, setCreateOpen] = useState(false);
  const [newSalonName, setNewSalonName] = useState("");
  const [newSalonTarget, setNewSalonTarget] = useState("1000000");
  const [newSalonInitial, setNewSalonInitial] = useState("100000");
  const [creatingSalon, setCreatingSalon] = useState(false);
  const [activeSalonName, setActiveSalonName] = useState("Terrain Bonapriso");

  // Rejoindre un salon (Code Salon / QR / SMS)
  const [salonCode, setSalonCode] = useState("KTS-848-IMMO");
  const [joinStep, setJoinStep] = useState<JoinSimStep>("idle");
  const [originUrl, setOriginUrl] = useState("https://kotis-epargne.cm");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const t = setTimeout(() => {
      setOriginUrl(window.location.origin);
      const params = new URLSearchParams(window.location.search);
      const joinParam = params.get("join");
      if (joinParam && joinParam.trim().length >= 3) {
        setSalonCode(joinParam.trim().toUpperCase());
        setTab("rejoindre");
        setJoinStep("qr_detected");
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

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
              extracted = raw.split("join=").pop() || raw;
            } else if (raw.includes("/")) {
              extracted = raw.split("/").pop() || raw;
            }
          }
          setSalonCode(extracted.trim().toUpperCase());
          setScannerOpen(false);
          setJoinStep("qr_detected");
          triggerPopup({
            title: "QR Code détecté",
            message: `Salon #${extracted.trim().toUpperCase()} prêt pour adhésion.`,
            type: "quorum",
          });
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

    startScan();
    return () => {
      stopped = true;
      cancelAnimationFrame(rafId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [scannerOpen, triggerPopup]);

  // Tours de Tontine Rotatifs
  const [paidRounds, setPaidRounds] = useState<number[]>([1]);

  useEffect(() => {
    if (!activeSalonId || !isSupabaseClientConfigured()) return;
    const supabase = createClient();
    supabase
      .from("tontine_rounds")
      .select("round_number, status")
      .eq("salon_id", activeSalonId)
      .then(({ data }) => {
        if (data && data.length > 0) {
          setPaidRounds(data.filter((r) => r.status === "paid").map((r) => r.round_number));
        }
      });
  }, [activeSalonId]);

  // Déblocage Séquestre & Vote Collégial
  const [escrowOutcome, setEscrowOutcome] = useState<EscrowOutcome>(
    remoteStatus === "executed" ? "executed" : remoteStatus === "rejected" ? "rejected" : "voting"
  );

  const approveCount = members.filter((m) => m.vote === "approve").length;
  const quorumPct = Math.round((approveCount / members.length) * 100);
  const totalPool = members.reduce((acc, m) => acc + m.contribution, 0);

  const handleCreateSalon = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = Number(newSalonTarget.replace(/\s/g, "")) || 500000;
    const initNum = Number(newSalonInitial.replace(/\s/g, "")) || 0;
    if (!newSalonName.trim() || targetNum < 5000) return;

    setCreatingSalon(true);
    try {
      const res = await createSalon({
        name: newSalonName.trim(),
        targetAmount: targetNum,
        initialContribution: initNum,
      });
      if (res.success && res.code) {
        setSalonCode(res.code);
        setActiveSalonName(newSalonName.trim());
        if ("salonId" in res && res.salonId) {
          setActiveSalonId(res.salonId);
        }
        setMembers([
          {
            id: "admin-self",
            name: user?.user_metadata?.full_name || "Vous (Administrateur)",
            phone: user?.phone || "+237 670 89 21 04",
            role: "Administrateur",
            contribution: initNum,
            status: "scellé",
            vote: "approve",
            joinedAt: new Date().toLocaleDateString("fr-FR"),
          },
        ]);
        setCreateOpen(false);
        setNewSalonName("");
        setTab("rejoindre");
        setJoinStep("idle");
        triggerPopup({
          title: "Nouveau groupe créé",
          message: `Salon "${newSalonName.trim()}" (#${res.code}) prêt. Partagez son QR Code !`,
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

  const openInviteModal = () => {
    setInviteStep("form");
    setInviteOpen(true);
  };

  const generateNewSalonCode = () => {
    const rand = Math.floor(100 + Math.random() * 900);
    const nextCode = `KTS-${rand}-IMMO`;
    setSalonCode(nextCode);
    setJoinStep("idle");
    triggerPopup({
      title: "Nouveau QR Code généré",
      message: `Le code d'accès ${nextCode} et son QR Code scannable sont prêts.`,
      type: "quorum",
    });
  };

  const castVote = async (id: string, vote: "approve" | "reject") => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, vote } : m))
    );
    if (activeSalonId) {
      const res = await castVoteAction(activeSalonId, id, vote);
      if (!res.success && "error" in res && res.error) {
        triggerPopup({
          title: "Vote refusé",
          message: res.error,
          type: "security",
        });
      }
    }
  };

  const triggerEscrowDecision = () => {
    if (quorumPct >= 75) {
      setEscrowOutcome("executed");
      triggerPopup({
        title: "Quorum 75% atteint — Séquestre débloqué",
        message: "La décision collégiale a été exécutée et notifiée aux membres.",
        type: "quorum",
        url: "/epargne-groupe/deblocage",
      });
    } else {
      setEscrowOutcome("rejected");
      triggerPopup({
        title: "Quorum insuffisant — Déblocage refusé",
        message: `Seulement ${quorumPct}% d'approbation (75% requis).`,
        type: "quorum",
        url: "/epargne-groupe/refus",
      });
    }
  };

  return (
    <AppShell>
      <div className="px-space-md lg:px-space-xl py-space-lg max-w-[1440px] mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              Épargne de Groupe &amp; Tontine Participative
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Salon #{salonCode} · {activeSalonName} · Séquestre &amp; Vote Collégial
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#061e28] hover:bg-[#0d2f3d] text-[#c3f53c] text-xs font-bold shadow-sm cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Créer un groupe
            </button>
            <button
              onClick={openInviteModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#087f5b] hover:bg-[#006446] text-white text-xs font-bold shadow-sm cursor-pointer"
            >
              <UserPlus className="w-4 h-4" /> Inviter un membre
            </button>
          </div>
        </div>
        <PageTransition className="space-y-6">
          {/* Sub-navigation Tabs */}
          <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-[#bdc9c1]/60 w-fit">
            {[
              { id: "salon", label: "Salon & Membres", icon: Users },
              { id: "tours", label: "Calendrier & Tours", icon: CalendarIcon },
              { id: "rejoindre", label: "Rejoindre (*848# / QR)", icon: QrCode },
              { id: "sequestre", label: "Déblocage Séquestre & Vote", icon: Vote },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id as ActiveTab)}
                  className={`relative px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${active ? "text-white" : "text-[#3e4943] hover:bg-[#e7f6ff]/70"
                    }`}
                >
                  {active && (
                    <motion.div
                      layoutId="kotis-groupe-tab"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 bg-[#087f5b] rounded-xl -z-10"
                    />
                  )}
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {/* TAB 1: SALON & MEMBRES */}
            {tab === "salon" && (
              <motion.div
                key="salon"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-6"
              >
                <div className="grid lg:grid-cols-12 gap-6">
                  <AnimatedCard className="lg:col-span-8 p-6 sm:p-8 bg-gradient-to-br from-[#061e28] to-[#087f5b] text-white space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="px-3 py-1 rounded-full bg-white/15 text-[#c3f53c] text-xs font-bold">
                          Salon Actif · #{salonCode}
                        </span>
                        <h2 className="font-display font-extrabold text-2xl sm:text-3xl mt-3">
                          <AnimatedCounter value={totalPool} />
                        </h2>
                        <p className="text-xs text-[#cfffe5]/80 mt-1">
                          Cagnotte collective sous séquestre — {activeSalonName}
                        </p>
                      </div>
                      <button
                        onClick={openInviteModal}
                        className="px-4 py-3 rounded-xl bg-[#c3f53c] text-[#061e28] font-display font-bold text-xs flex items-center gap-2 cursor-pointer"
                      >
                        <UserPlus className="w-4 h-4" />
                        Inviter un membre
                      </button>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-semibold mb-1.5">
                        <span>Quorum collégial scellé</span>
                        <span className="text-[#c3f53c]">{quorumPct}% (Seuil : 75%)</span>
                      </div>
                      <AnimatedProgressBar
                        percent={quorumPct}
                        colorClass="bg-[#c3f53c]"
                        className="!bg-white/15"
                      />
                    </div>
                  </AnimatedCard>

                  <AnimatedCard className="lg:col-span-4 p-6 flex flex-col justify-between space-y-4">
                    <div>
                      <h3 className="font-display font-bold text-base text-[#061e28]">
                        Scellement & Séquestre
                      </h3>
                      <p className="text-xs text-[#3e4943] mt-1">
                        Aucun fonds ne peut être libéré sans l&apos;accord collégial de 75% des membres scellés.
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#cfffe5]/50 border border-[#087f5b]/20 text-xs text-[#005139] flex items-center gap-2.5">
                      <Lock className="w-4 h-4 shrink-0 text-[#087f5b]" />
                      <span>Notaire désigné : Maître Claire Fotso</span>
                    </div>
                    <button
                      onClick={() => setTab("sequestre")}
                      className="w-full py-3 rounded-xl bg-[#087f5b] text-white font-display font-bold text-xs cursor-pointer"
                    >
                      Accéder au Vote Collégial
                    </button>
                  </AnimatedCard>
                </div>

                {/* Members Table */}
                <AnimatedCard className="p-6 space-y-4">
                  <h3 className="font-display font-bold text-base text-[#061e28]">
                    Membres du Salon ({members.length})
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {members.map((m) => (
                      <div
                        key={m.id}
                        className="p-4 rounded-xl bg-[#f4faff] border border-[#bdc9c1]/50 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-display font-bold text-sm text-[#061e28]">
                            {m.name}
                          </p>
                          <p className="text-[11px] text-[#3e4943]">
                            {m.role} · {m.phone}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-display font-bold text-sm text-[#087f5b]">
                            {m.contribution.toLocaleString("fr-FR")} FCFA
                          </p>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#005139]">
                            <ShieldCheck className="w-3 h-3" /> {m.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </AnimatedCard>
              </motion.div>
            )}

            {/* TAB 2: CALENDRIER & TOURS ROTATIFS */}
            {tab === "tours" && (
              <motion.div
                key="tours"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-6"
              >
                <AnimatedCard className="p-6 sm:p-8 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display font-extrabold text-xl text-[#061e28]">
                        Calendrier des Cotisations &amp; Tours de Tontine
                      </h2>
                      <p className="text-xs text-[#3e4943]">
                        Ordre de versement rotatif des bénéficiaires pour le salon #{salonCode}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#cfffe5] text-[#005139] text-xs font-bold">
                      {paidRounds.length} / {members.length} tours réglés
                    </span>
                  </div>

                  <div className="space-y-3">
                    {members.map((m, idx) => {
                      const roundNum = idx + 1;
                      const isPaid = paidRounds.includes(roundNum);
                      const dueMonth = new Date(2026, 10 + idx, 5).toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      });
                      return (
                        <div
                          key={m.id}
                          className="p-4 rounded-xl bg-[#f4faff] border border-[#bdc9c1]/60 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${isPaid ? "bg-[#087f5b] text-white" : "bg-white border border-[#bdc9c1] text-[#061e28]"
                                }`}
                            >
                              T{roundNum}
                            </div>
                            <div>
                              <p className="font-display font-bold text-sm text-[#061e28]">
                                Bénéficiaire : {m.name}
                              </p>
                              <p className="text-[11px] text-[#3e4943]">
                                Échéance : {dueMonth} · Cagnotte : {totalPool.toLocaleString("fr-FR")} FCFA
                              </p>
                            </div>
                          </div>
                          {isPaid ? (
                            <span className="px-3 py-1 rounded-full bg-[#cfffe5] text-[#005139] text-xs font-bold">
                              Tour versé ✓
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={async () => {
                                setPaidRounds((prev) => [...prev, roundNum]);
                                if (activeSalonId && isSupabaseClientConfigured()) {
                                  const supabase = createClient();
                                  await supabase.from("tontine_rounds").upsert({
                                    salon_id: activeSalonId,
                                    round_number: roundNum,
                                    beneficiary_name: m.name,
                                    beneficiary_phone: m.phone,
                                    due_date: new Date(2026, 10 + idx, 5).toISOString().slice(0, 10),
                                    amount: totalPool,
                                    status: "paid",
                                  });
                                }
                                triggerPopup({
                                  title: `Tour #${roundNum} validé`,
                                  message: `Versement enregistré pour ${m.name}.`,
                                  type: "quorum",
                                });
                              }}
                              className="px-3.5 py-2 rounded-xl bg-[#087f5b] hover:bg-[#006446] text-white text-xs font-bold cursor-pointer"
                            >
                              Marquer comme versé
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </AnimatedCard>
              </motion.div>
            )}

            {/* TAB 3: REJOINDRE UN SALON (CODE, USSD *848#, QR, SMS) */}
            {tab === "rejoindre" && (
              <motion.div
                key="rejoindre"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="grid lg:grid-cols-12 gap-6"
              >
                <AnimatedCard className="lg:col-span-6 p-6 sm:p-8 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#cfffe5] text-[#005139] text-xs font-bold">
                    <Smartphone className="w-3.5 h-3.5" />
                    Code Salon & USSD *848#
                  </div>
                  <h2 className="font-display font-extrabold text-xl text-[#061e28]">
                    Rejoindre un Salon d&apos;Épargne
                  </h2>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-[#3e4943]">
                        Code du Salon d&apos;Épargne
                      </label>
                      <button
                        type="button"
                        onClick={generateNewSalonCode}
                        className="text-xs font-bold text-[#087f5b] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm">refresh</span>
                        Générer un nouveau code
                      </button>
                    </div>
                    <input
                      value={salonCode}
                      onChange={(e) => setSalonCode(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-[#bdc9c1] font-mono font-bold text-sm tracking-wider focus:outline-none focus:border-[#087f5b]"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <button
                      onClick={() => setScannerOpen((v) => !v)}
                      className="py-3.5 rounded-xl bg-[#087f5b] hover:bg-[#006446] text-white font-display font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <QrCode className="w-4 h-4 text-[#c3f53c]" />
                      {scannerOpen ? "Fermer la caméra" : "Scanner un QR Code"}
                    </button>
                    <button
                      onClick={() => setJoinStep("qr_detected")}
                      className="py-3.5 rounded-xl bg-[#061e28] text-white font-display font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#c3f53c]" />
                      Rejoindre avec ce code
                    </button>
                  </div>
                  {scannerOpen && (
                    <div className="rounded-2xl overflow-hidden border border-[#bdc9c1] bg-[#061e28] p-3 space-y-2">
                      <video ref={videoRef} className="w-full h-48 object-cover rounded-xl bg-black" muted playsInline />
                      {scannerError ? (
                        <p className="text-xs text-amber-300 text-center">{scannerError}</p>
                      ) : (
                        <p className="text-xs text-[#c3f53c] text-center">Pointez la caméra vers le QR Code d&apos;un membre Kotis...</p>
                      )}
                    </div>
                  )}
                </AnimatedCard>

                <AnimatedCard className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center">
                  <AnimatePresence mode="wait">
                    {joinStep === "idle" && (
                      <motion.div
                        key="qr-idle"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center space-y-3 py-4"
                      >
                        <KotisQrCode value={`${originUrl}/epargne-groupe?join=${salonCode || "KTS-848-IMMO"}`} size={160} />
                        <p className="font-display font-bold text-sm text-[#061e28]">
                          QR Code d&apos;invitation du Salon ({salonCode || "KTS-848-IMMO"})
                        </p>
                        <p className="text-xs text-[#3e4943]">
                          Scannez ce QR Code avec un téléphone pour ouvrir directement le lien d&apos;adhésion au groupe.
                        </p>
                      </motion.div>
                    )}

                    {joinStep === "qr_detected" && (
                      <motion.div
                        key="qr-ok"
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-5 rounded-2xl bg-[#cfffe5]/60 border border-[#087f5b]/30 space-y-4"
                      >
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="w-7 h-7 text-[#087f5b]" />
                          <div>
                            <p className="font-display font-extrabold text-base text-[#061e28]">
                              Détection QR Code Réussie
                            </p>
                            <p className="text-xs text-[#005139]">
                              Validation Immédiate du Salon #{salonCode}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            const res = await joinSalon(salonCode);
                            if (!res.success && "error" in res && res.error) {
                              triggerPopup({
                                title: "Adhésion refusée",
                                message: res.error,
                                type: "security",
                              });
                              return;
                            }
                            if ("salonId" in res && res.salonId) {
                              setActiveSalonId(res.salonId);
                            }
                            setJoinStep("sms_receipt");
                            triggerPopup({
                              title: "Adhésion au salon confirmée",
                              message: `Vous avez rejoint le salon #${salonCode}.`,
                              type: "quorum",
                            });
                          }}
                          className="w-full py-3 rounded-xl bg-[#087f5b] text-white font-display font-bold text-xs cursor-pointer"
                        >
                          Confirmer l&apos;adhésion & Recevoir le Reçu SMS
                        </button>
                      </motion.div>
                    )}

                    {joinStep === "sms_receipt" && (
                      <motion.div
                        key="sms-ok"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-5 rounded-2xl bg-[#061e28] text-white space-y-3"
                      >
                        <div className="flex items-center justify-between text-xs text-[#c3f53c] font-bold">
                          <span className="flex items-center gap-1.5">
                            <MessageSquare className="w-4 h-4" /> REÇU SMS MOBILE — KOTIS *848#
                          </span>
                          <span>À l&apos;instant</span>
                        </div>
                        <p className="text-xs leading-relaxed text-[#d4ecf9]">
                          &laquo; Kotis Épargne : Adhésion & Séquestre Validés pour le salon{" "}
                          <strong className="text-white">#{salonCode}</strong>. Votre part est scellée au quorum collégial. Réf : KTS-SMS-84809. &raquo;
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </AnimatedCard>
              </motion.div>
            )}

            {/* TAB 3: DÉBLOCAGE SÉQUESTRE & VOTE COLLÉGIAL */}
            {tab === "sequestre" && (
              <motion.div
                key="sequestre"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-6"
              >
                <div className="grid lg:grid-cols-12 gap-6">
                  <AnimatedCard className="lg:col-span-7 p-6 sm:p-8 space-y-5">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display font-extrabold text-xl text-[#061e28]">
                        Vote Collégial — Déblocage Séquestre
                      </h2>
                      <span className="px-3 py-1 rounded-full bg-[#cfffe5] text-[#005139] text-xs font-bold">
                        Quorum : {quorumPct}% / 75%
                      </span>
                    </div>

                    <AnimatedProgressBar percent={quorumPct} heightClass="h-3" />

                    <div className="space-y-3">
                      {members.map((m) => (
                        <div
                          key={m.id}
                          className="p-4 rounded-xl bg-[#f4faff] border border-[#bdc9c1]/50 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div>
                            <p className="font-display font-bold text-sm text-[#061e28]">
                              {m.name}
                            </p>
                            <p className="text-[11px] text-[#3e4943]">{m.role}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => castVote(m.id, "approve")}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${m.vote === "approve"
                                ? "bg-[#087f5b] text-white"
                                : "bg-white border border-[#bdc9c1] text-[#3e4943]"
                                }`}
                            >
                              Approuver
                            </button>
                            <button
                              onClick={() => castVote(m.id, "reject")}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${m.vote === "reject"
                                ? "bg-[#ba1a1a] text-white"
                                : "bg-white border border-[#bdc9c1] text-[#3e4943]"
                                }`}
                            >
                              Refuser
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={triggerEscrowDecision}
                      className="w-full py-3.5 rounded-xl bg-[#087f5b] hover:bg-[#006446] text-white font-display font-bold text-sm cursor-pointer"
                    >
                      Clôturer le Vote & Vérifier le Quorum
                    </button>
                  </AnimatedCard>

                  {/* Outcome Card (Executed vs Rejected) */}
                  <AnimatedCard className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center">
                    <AnimatePresence mode="wait">
                      {escrowOutcome === "voting" && (
                        <motion.div
                          key="voting"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-center space-y-3"
                        >
                          <Landmark className="w-12 h-12 mx-auto text-[#087f5b]" />
                          <h3 className="font-display font-bold text-lg text-[#061e28]">
                            En attente de clôture
                          </h3>
                          <p className="text-xs text-[#3e4943]">
                            Ajustez les votes à gauche puis cliquez sur &laquo; Clôturer le Vote &raquo; pour valider l&apos;<strong>Exécution du Virement Notarié</strong> (≥75%) ou le <strong>Refus pour Quorum Non Atteint</strong> (&lt;75%).
                          </p>
                        </motion.div>
                      )}

                      {escrowOutcome === "executed" && (
                        <motion.div
                          key="executed"
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="p-5 rounded-2xl bg-[#cfffe5]/60 border border-[#087f5b]/30 space-y-3"
                        >
                          <CheckCircle2 className="w-10 h-10 text-[#087f5b]" />
                          <h3 className="font-display font-extrabold text-lg text-[#061e28]">
                            Déblocage Séquestre & Virement Notarié Exécuté
                          </h3>
                          <p className="text-xs text-[#005139]">
                            Quorum atteint ({quorumPct}%). Virement de{" "}
                            <strong>{totalPool.toLocaleString("fr-FR")} FCFA</strong> ordonné vers l&apos;étude de Maître Claire Fotso.
                          </p>
                        </motion.div>
                      )}

                      {escrowOutcome === "rejected" && (
                        <motion.div
                          key="rejected"
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="p-5 rounded-2xl bg-[#ffdad6]/70 border border-[#ba1a1a]/30 space-y-3"
                        >
                          <XCircle className="w-10 h-10 text-[#ba1a1a]" />
                          <h3 className="font-display font-extrabold text-lg text-[#93000a]">
                            Refus de Déblocage Séquestre
                          </h3>
                          <p className="text-xs text-[#93000a]">
                            Quorum non atteint ({quorumPct}% &lt; 75%). Les fonds restent intégralement protégés sous séquestre.
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </AnimatedCard>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </PageTransition>

        {/* Modale Création de Nouveau Groupe */}
        <AnimatedModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleCreateSalon} className="p-6 sm:p-8 space-y-5">
            <div>
              <h3 className="font-display font-extrabold text-lg text-[#061e28]">
                Créer un Salon d&apos;Épargne de Groupe
              </h3>
              <p className="text-xs text-[#3e4943] mt-1">
                Un code unique et un QR Code d&apos;invitation seront générés automatiquement.
              </p>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#3e4943] mb-1">
                  Nom du projet ou de la tontine
                </label>
                <input
                  value={newSalonName}
                  onChange={(e) => setNewSalonName(e.target.value)}
                  placeholder="Ex: Tontine Famille Douala, Terrain Kribi..."
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-[#bdc9c1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3e4943] mb-1">
                  Objectif collectif (FCFA)
                </label>
                <input
                  type="number"
                  min={5000}
                  value={newSalonTarget}
                  onChange={(e) => setNewSalonTarget(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-[#bdc9c1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3e4943] mb-1">
                  Votre apport initial (FCFA)
                </label>
                <input
                  type="number"
                  min={0}
                  value={newSalonInitial}
                  onChange={(e) => setNewSalonInitial(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#bdc9c1] text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={creatingSalon}
              className="w-full py-3 rounded-xl bg-[#087f5b] hover:bg-[#006446] text-white font-display font-bold text-xs cursor-pointer disabled:opacity-60"
            >
              {creatingSalon ? "Création en cours..." : "Créer le groupe & Générer le QR Code"}
            </button>
          </form>
        </AnimatedModal>

        {/* Modale Invitation Nouveau Membre + Push USSD Jeanne Wandji + Scellement Quorum */}
        <AnimatedModal
          open={inviteOpen}
          onClose={() => setInviteOpen(false)}
          maxWidth="max-w-md"
        >
          <AnimatePresence mode="wait">
            {inviteStep === "form" && (
              <motion.div
                key="inv-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-6 sm:p-8 space-y-5"
              >
                <h3 className="font-display font-extrabold text-lg text-[#061e28]">
                  Inviter un Nouveau Membre
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#3e4943] mb-1">
                      Nom du membre
                    </label>
                    <input
                      value={inviteName}
                      onChange={(e) => setInviteName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#bdc9c1] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3e4943] mb-1">
                      Numéro Mobile Money
                    </label>
                    <input
                      value={invitePhone}
                      onChange={(e) => setInvitePhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#bdc9c1] text-sm"
                    />
                  </div>
                </div>
                <button
                  onClick={async () => {
                    if (activeSalonId) {
                      await inviteMember(activeSalonId, inviteName, invitePhone).catch(() => { });
                    }
                    setInviteStep("ussd_jeanne");
                  }}
                  className="w-full py-3 rounded-xl bg-[#087f5b] text-white font-display font-bold text-xs cursor-pointer"
                >
                  Envoyer l&apos;invitation Push USSD *848#
                </button>
              </motion.div>
            )}

            {inviteStep === "ussd_jeanne" && (
              <motion.div
                key="inv-ussd"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-6 sm:p-8 bg-[#061e28] text-white space-y-5"
              >
                <span className="text-xs font-bold text-[#c3f53c]">
                  INVITATION PUSH USSD — {inviteName.toUpperCase()}
                </span>
                <div className="p-4 rounded-xl bg-white/10 text-xs space-y-1.5">
                  <p>Kotis Épargne : Vous êtes invité(e) au Salon #KTS-848-IMMO.</p>
                  <p className="font-bold text-[#c3f53c]">
                    1. Accepter &amp; Sceller ma part au Quorum
                  </p>
                </div>
                <button
                  onClick={() => setInviteStep("quorum_sealed")}
                  className="w-full py-3 rounded-xl bg-[#c3f53c] text-[#061e28] font-display font-bold text-xs cursor-pointer"
                >
                  Confirmer l&apos;adhésion de {inviteName}
                </button>
              </motion.div>
            )}

            {inviteStep === "quorum_sealed" && (
              <motion.div
                key="inv-sealed"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: kotisEase }}
                className="p-8 text-center space-y-4"
              >
                <div className="w-14 h-14 mx-auto rounded-full bg-[#cfffe5] text-[#087f5b] flex items-center justify-center">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h3 className="font-display font-extrabold text-lg text-[#061e28]">
                  Adhésion & Scellement Quorum Confirmés
                </h3>
                <p className="text-xs text-[#3e4943]">
                  <strong>{inviteName}</strong> ({invitePhone}) est officiellement scellée dans le salon #KTS-848-IMMO.
                </p>
                <button
                  onClick={() => setInviteOpen(false)}
                  className="w-full py-3 rounded-xl bg-[#087f5b] text-white font-display font-bold text-xs cursor-pointer"
                >
                  Terminer
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </AnimatedModal>
      </div>
    </AppShell>
  );
}
