"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import AppShell from "@/components/layout/AppShell";
import { useKotisStore } from "@/lib/store/kotis-store";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { useTransactions } from "@/lib/hooks/useTransactions";
import { isSupabaseClientConfigured } from "@/lib/supabase/client";

type CategoryFilter = "all" | "deposit" | "withdrawal" | "yield" | "transfer";

interface TransactionRow {
  id: string;
  dateLabel: string;
  time: string;
  fullDate: string;
  type: Exclude<CategoryFilter, "all">;
  title: string;
  subtitle: string;
  dossier: string;
  dossierFilterKey: string;
  canal: string;
  canalFilterKey: string;
  reference: string;
  receiptId: string;
  partnerRef: string;
  amount: string;
  amountSub: string;
  amountColor: string;
  status: string;
  statusBadgeClass: string;
  statusDotClass: string;
  statusFilterKey: string;
  icon: string;
  iconBgClass: string;
  isFirstHighlight?: boolean;
  actionIcon: string;
  actionTitle: string;
  donneur: string;
  donneurSub: string;
  etablissement: string;
  etablissementSub: string;
  affectationSub: string;
  fraisText: string;
  fraisHighlight?: boolean;
  passerelleBadge: string;
  sha256: string;
}

const TRANSACTIONS: TransactionRow[] = [
  {
    id: "tx-1",
    dateLabel: "Aujourd'hui",
    time: "10:14:22",
    fullDate: "12 Nov 2026 à 10:14:22 GMT+1",
    type: "deposit",
    title: "Dépôt Mobile Money",
    subtitle: "Fondations & Gros-œuvre",
    dossier: "Projet Maison",
    dossierFilterKey: "Projet Maison",
    canal: "MTN MoMo (+237 67•••91)",
    canalFilterKey: "MTN MoMo (Cameroun)",
    reference: "KTS-TX-882310",
    receiptId: "#KTS-TX-882310-CEMAC",
    partnerRef: "MTN-CMR-994102-SEC",
    amount: "+20 000 FCFA",
    amountSub: "Frais: 0 FCFA",
    amountColor: "text-primary",
    status: "Validé",
    statusBadgeClass: "bg-secondary-fixed text-on-secondary-fixed-variant",
    statusDotClass: "bg-primary",
    statusFilterKey: "Validé / Réussi",
    icon: "arrow_downward",
    iconBgClass: "bg-primary text-on-primary",
    isFirstHighlight: true,
    actionIcon: "visibility",
    actionTitle: "Actif",
    donneur: "Laurent Nguema",
    donneurSub: "+237 67•••91 (MoMo CMR)",
    etablissement: "Afriland First Bank / BICEC",
    etablissementSub: "Compte Fiduciaire Dédouané",
    affectationSub: "Dossier: Projet Maison R+1",
    fraisText: "0 FCFA (Offerts par Kotis)",
    fraisHighlight: true,
    passerelleBadge: "Passerelle MTN MoMo 0 FCFA Frais",
    sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  },
  {
    id: "tx-2",
    dateLabel: "Hier",
    time: "16:30:05",
    fullDate: "11 Nov 2026 à 16:30:05 GMT+1",
    type: "deposit",
    title: "Dépôt Mobile Money",
    subtitle: "Matériaux & Ciment",
    dossier: "Projet Maison",
    dossierFilterKey: "Projet Maison",
    canal: "Orange Money (+237 69•••42)",
    canalFilterKey: "Orange Money (Cameroun)",
    reference: "KTS-TX-879412",
    receiptId: "#KTS-TX-879412-CEMAC",
    partnerRef: "OM-CMR-882190-SEC",
    amount: "+15 000 FCFA",
    amountSub: "Frais: 0 FCFA",
    amountColor: "text-primary",
    status: "Validé",
    statusBadgeClass: "bg-secondary-fixed text-on-secondary-fixed-variant",
    statusDotClass: "bg-primary",
    statusFilterKey: "Validé / Réussi",
    icon: "arrow_downward",
    iconBgClass: "bg-primary/10 text-primary",
    actionIcon: "description",
    actionTitle: "Télécharger le reçu PDF",
    donneur: "Laurent Nguema",
    donneurSub: "+237 69•••42 (OM CMR)",
    etablissement: "Afriland First Bank / BICEC",
    etablissementSub: "Compte Fiduciaire Dédouané",
    affectationSub: "Dossier: Projet Maison R+1",
    fraisText: "0 FCFA (Offerts par Kotis)",
    fraisHighlight: true,
    passerelleBadge: "Passerelle Orange Money 0 FCFA Frais",
    sha256: "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
  },
  {
    id: "tx-3",
    dateLabel: "31 Oct 2026",
    time: "23:59:00",
    fullDate: "31 Oct 2026 à 23:59:00 GMT+1",
    type: "yield",
    title: "Prime Discipline Kotis Yield",
    subtitle: "Bonus mensuel +5.5%",
    dossier: "Projet Maison",
    dossierFilterKey: "Projet Maison",
    canal: "Trésorerie Kotis SÉQUESTRE",
    canalFilterKey: "Intérêts Kotis Yield",
    reference: "KTS-INT-09412",
    receiptId: "#KTS-INT-09412-CEMAC",
    partnerRef: "YIELD-COBAC-2026-10",
    amount: "+1 250 FCFA",
    amountSub: "Net d'impôt",
    amountColor: "text-tertiary",
    status: "Capitalisé",
    statusBadgeClass: "bg-tertiary-fixed text-on-tertiary-fixed-variant",
    statusDotClass: "bg-tertiary",
    statusFilterKey: "Capitalisé",
    icon: "auto_graph",
    iconBgClass: "bg-tertiary-fixed text-on-tertiary-fixed-variant",
    actionIcon: "workspace_premium",
    actionTitle: "Certificat d'intérêts",
    donneur: "Trésorerie Kotis Yield",
    donneurSub: "Programme Discipline 5.5% TAEG",
    etablissement: "Afriland First Bank / BICEC",
    etablissementSub: "Compte Séquestre Rémunéré",
    affectationSub: "Dossier: Projet Maison",
    fraisText: "0 FCFA (Net d'impôt)",
    fraisHighlight: true,
    passerelleBadge: "Capitalisation Kotis Yield +5.5%",
    sha256: "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
  },
  {
    id: "tx-4",
    dateLabel: "28 Oct 2026",
    time: "14:15:38",
    fullDate: "28 Oct 2026 à 14:15:38 GMT+1",
    type: "withdrawal",
    title: "Retrait Sécurisé MoMo",
    subtitle: "Coussin de secours",
    dossier: "Fonds d'Urgence",
    dossierFilterKey: "Fonds d'urgence",
    canal: "MTN MoMo (+237 67•••91)",
    canalFilterKey: "MTN MoMo (Cameroun)",
    reference: "KTS-WD-771029",
    receiptId: "#KTS-WD-771029-CEMAC",
    partnerRef: "MTN-WD-771029-SEC",
    amount: "-12 500 FCFA",
    amountSub: "Frais: 0 FCFA",
    amountColor: "text-on-surface",
    status: "Exécuté",
    statusBadgeClass: "bg-surface-container-high text-on-surface-variant",
    statusDotClass: "bg-outline",
    statusFilterKey: "Validé / Réussi",
    icon: "arrow_upward",
    iconBgClass: "bg-surface-container-high text-on-surface",
    actionIcon: "description",
    actionTitle: "Reçu de déblocage",
    donneur: "Kotis Séquestre",
    donneurSub: "Déblocage Fonds d'Urgence",
    etablissement: "MTN Mobile Money CMR",
    etablissementSub: "+237 67•••91 (Bénéficiaire)",
    affectationSub: "Dossier: Fonds d'Urgence",
    fraisText: "0 FCFA (Retrait sans frais)",
    fraisHighlight: true,
    passerelleBadge: "Retrait Sécurisé MTN MoMo",
    sha256: "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
  },
  {
    id: "tx-5",
    dateLabel: "20 Oct 2026",
    time: "18:40:11",
    fullDate: "20 Oct 2026 à 18:40:11 GMT+1",
    type: "deposit",
    title: "Dépôt Exceptionnel",
    subtitle: "Fondations & Gros-œuvre",
    dossier: "Projet Maison",
    dossierFilterKey: "Projet Maison",
    canal: "Orange Money (+237 69•••42)",
    canalFilterKey: "Orange Money (Cameroun)",
    reference: "KTS-TX-865104",
    receiptId: "#KTS-TX-865104-CEMAC",
    partnerRef: "OM-CMR-865104-SEC",
    amount: "+15 000 FCFA",
    amountSub: "Passerelle 100% sans frais",
    amountColor: "text-primary",
    status: "Validé",
    statusBadgeClass: "bg-secondary-fixed text-on-secondary-fixed-variant",
    statusDotClass: "bg-primary",
    statusFilterKey: "Validé / Réussi",
    icon: "arrow_downward",
    iconBgClass: "bg-primary/10 text-primary",
    actionIcon: "description",
    actionTitle: "Télécharger le reçu",
    donneur: "Laurent Nguema",
    donneurSub: "+237 69•••42 (OM CMR)",
    etablissement: "Afriland First Bank / BICEC",
    etablissementSub: "Compte Fiduciaire Dédouané",
    affectationSub: "Dossier: Projet Maison",
    fraisText: "0 FCFA (Passerelle 100% sans frais)",
    fraisHighlight: true,
    passerelleBadge: "Passerelle Orange Money 0 FCFA Frais",
    sha256: "e7f6c011776e8db7cd330b54174fd76f7d0216b612387a5ffcfb81e6f0919683",
  },
  {
    id: "tx-6",
    dateLabel: "12 Oct 2026",
    time: "06:12:00",
    fullDate: "12 Oct 2026 à 06:12:00 GMT+1",
    type: "deposit",
    title: "Épargne Automatisée",
    subtitle: "Fondations & Gros-œuvre",
    dossier: "Projet Maison",
    dossierFilterKey: "Projet Maison",
    canal: "MTN Auto-Debit (+237 67•••91)",
    canalFilterKey: "MTN MoMo (Cameroun)",
    reference: "KTS-TX-773129",
    receiptId: "#KTS-TX-773129-CEMAC",
    partnerRef: "MTN-AUTO-773129",
    amount: "+20 000 FCFA",
    amountSub: "Prélèvement récurrent",
    amountColor: "text-primary",
    status: "Validé",
    statusBadgeClass: "bg-secondary-fixed text-on-secondary-fixed-variant",
    statusDotClass: "bg-primary",
    statusFilterKey: "Validé / Réussi",
    icon: "sync",
    iconBgClass: "bg-primary/10 text-primary",
    actionIcon: "description",
    actionTitle: "Télécharger le reçu",
    donneur: "Laurent Nguema",
    donneurSub: "+237 67•••91 (Mandat Auto-Debit)",
    etablissement: "Afriland First Bank / BICEC",
    etablissementSub: "Compte Fiduciaire Dédouané",
    affectationSub: "Dossier: Projet Maison",
    fraisText: "0 FCFA (Offerts par Kotis)",
    fraisHighlight: true,
    passerelleBadge: "Prélèvement Automatique MTN MoMo",
    sha256: "7902699be42c8a8e46fbbb4501726517e86b22c56a189f7625a6da49081b2451",
  },
  {
    id: "tx-7",
    dateLabel: "05 Oct 2026",
    time: "09:20:44",
    fullDate: "05 Oct 2026 à 09:20:44 GMT+1",
    type: "transfer",
    title: "Virement Inter-Tirelires",
    subtitle: "Conteneur → Roulement",
    dossier: "Business",
    dossierFilterKey: "Business & Commerce",
    canal: "Virement Interne Kotis",
    canalFilterKey: "Solde Kotis",
    reference: "KTS-TR-551043",
    receiptId: "#KTS-TR-551043-CEMAC",
    partnerRef: "KOTIS-INT-551043",
    amount: "10 000 FCFA",
    amountSub: "Instantané / Gratuit",
    amountColor: "text-on-surface",
    status: "Transféré",
    statusBadgeClass: "bg-surface-container-high text-on-surface",
    statusDotClass: "bg-primary",
    statusFilterKey: "Validé / Réussi",
    icon: "swap_horiz",
    iconBgClass: "bg-surface-container-high text-on-surface",
    actionIcon: "description",
    actionTitle: "Bordereau de virement",
    donneur: "Tirelire Conteneur",
    donneurSub: "Réallocation interne",
    etablissement: "Kotis Core Ledger",
    etablissementSub: "Compte Fiduciaire Dédouané",
    affectationSub: "Dossier: Business & Commerce",
    fraisText: "0 FCFA (Instantané / Gratuit)",
    fraisHighlight: true,
    passerelleBadge: "Virement Interne Kotis Instantané",
    sha256: "2c624232cdd221771294dfbb310aca000a0df6ac8b66b696d90ef06fdefb64a3",
  },
  {
    id: "tx-8",
    dateLabel: "12 Août 2026",
    time: "11:20:15",
    fullDate: "12 Août 2026 à 11:20:15 GMT+1",
    type: "deposit",
    title: "Dépôt Initial Ouverture",
    subtitle: "Fondations & Gros-œuvre",
    dossier: "Projet Maison",
    dossierFilterKey: "Projet Maison",
    canal: "Solde Principal Kotis",
    canalFilterKey: "Solde Kotis",
    reference: "KTS-TX-610482",
    receiptId: "#KTS-TX-610482-CEMAC",
    partnerRef: "KOTIS-INIT-610482",
    amount: "+28 750 FCFA",
    amountSub: "Amorçage projet",
    amountColor: "text-primary",
    status: "Validé",
    statusBadgeClass: "bg-secondary-fixed text-on-secondary-fixed-variant",
    statusDotClass: "bg-primary",
    statusFilterKey: "Validé / Réussi",
    icon: "play_arrow",
    iconBgClass: "bg-primary/10 text-primary",
    actionIcon: "description",
    actionTitle: "Certificat d'ouverture",
    donneur: "Laurent Nguema",
    donneurSub: "Solde Principal Kotis",
    etablissement: "Afriland First Bank / BICEC",
    etablissementSub: "Compte Fiduciaire Dédouané",
    affectationSub: "Dossier: Projet Maison",
    fraisText: "0 FCFA (Offerts par Kotis)",
    fraisHighlight: true,
    passerelleBadge: "Amorçage Projet Séquestré",
    sha256: "19581e27de7ced00ff1ce50b2047e7a567c76b1cbaebabe5ef03f7c3017bb5b7",
  },
];

const QUICK_FILTERS: { key: CategoryFilter; label: string; count: number }[] = [
  { key: "all", label: "Toutes les opérations", count: 14 },
  { key: "deposit", label: "Dépôts Mobile Money", count: 8 },
  { key: "withdrawal", label: "Retraits", count: 2 },
  { key: "yield", label: "Intérêts & Bonus Yield", count: 3 },
  { key: "transfer", label: "Virements internes", count: 1 },
];

export default function TransactionsPage() {
  const { user } = useSupabaseUser();
  const { transactions: liveTransactions } = useTransactions(user?.id ?? null);
  const isLiveMode = Boolean(user && isSupabaseClientConfigured());
  const storeTransactions = useKotisStore((s) => s.storeTransactions);
  const storeUser = useKotisStore((s) => s.user);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [canalFilter, setCanalFilter] = useState("Tous les canaux");
  const [dossierFilter, setDossierFilter] = useState("Tous les dossiers");
  const [periodeFilter, setPeriodeFilter] = useState("30 derniers jours (Nov 2026)");
  const [statutFilter, setStatutFilter] = useState("Tous les statuts");
  const [selectedTxId, setSelectedTxId] = useState<string>("tx-1");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const resetFilters = () => {
    setCategoryFilter("all");
    setSearchQuery("");
    setCanalFilter("Tous les canaux");
    setDossierFilter("Tous les dossiers");
    setPeriodeFilter("30 derniers jours (Nov 2026)");
    setStatutFilter("Tous les statuts");
  };

  const allTransactions = useMemo((): TransactionRow[] => {
    if (isLiveMode) {
      return liveTransactions.map((tx) => ({
        id: tx.id,
        dateLabel: tx.date.split(" ")[0] || tx.date,
        time: tx.date.split(" ")[1] || "",
        fullDate: tx.date,
        type: (tx.type === "escrow" ? "transfer" : tx.type === "withdrawal" ? "withdrawal" : "deposit") as Exclude<CategoryFilter, "all">,
        title: tx.title,
        subtitle: tx.target,
        dossier: tx.target,
        dossierFilterKey: "Tous les dossiers",
        canal: tx.channel,
        canalFilterKey: tx.channel.includes("MTN") ? "MTN MoMo (Cameroun)" : tx.channel.includes("Orange") ? "Orange Money (Cameroun)" : "Solde Kotis",
        reference: tx.reference,
        receiptId: tx.reference,
        partnerRef: tx.reference,
        amount: `${tx.amount >= 0 ? "+" : ""}${new Intl.NumberFormat("fr-FR").format(tx.amount)} FCFA`,
        amountSub: "Frais: 0 FCFA",
        amountColor: tx.amount >= 0 ? "text-primary" : "text-on-surface",
        status: tx.status === "confirmed" ? "Confirmé" : tx.status === "pending" ? "En attente" : "Rejeté",
        statusBadgeClass:
          tx.status === "confirmed"
            ? "bg-secondary-fixed text-on-secondary-fixed-variant"
            : tx.status === "pending"
            ? "bg-amber-100 text-amber-800"
            : "bg-error-container text-on-error-container",
        statusDotClass: tx.status === "confirmed" ? "bg-primary" : "bg-error",
        statusFilterKey: tx.status === "confirmed" ? "Validé / Réussi" : tx.status === "pending" ? "En attente USSD" : "Échoué",
        icon: tx.amount >= 0 ? "arrow_downward" : "arrow_upward",
        iconBgClass: tx.amount >= 0 ? "bg-secondary-fixed/40 text-primary" : "bg-surface-container text-on-surface",
        actionIcon: "verified",
        actionTitle: tx.title,
        donneur: storeUser?.fullName || "Membre Kotis",
        donneurSub: storeUser?.phone || "",
        etablissement: "Kotis Épargne CEMAC",
        etablissementSub: storeUser?.cobacNumber || "Agrément COBAC",
        affectationSub: tx.target,
        fraisText: "0 FCFA (Offert)",
        passerelleBadge: tx.channel,
        sha256: "SHA-256 vérifié côté serveur",
      }));
    }

    const mappedStore: TransactionRow[] = storeTransactions.map((tx) => ({
      id: tx.id,
      dateLabel: "Aujourd'hui",
      time: "À l'instant",
      fullDate: tx.date,
      type: tx.type,
      title: tx.title,
      subtitle: tx.target,
      dossier: tx.target,
      dossierFilterKey: "Tous les dossiers",
      canal: tx.channel,
      canalFilterKey: tx.channel.includes("MTN") ? "MTN MoMo (Cameroun)" : "Orange Money (Cameroun)",
      reference: tx.reference,
      receiptId: tx.reference,
      partnerRef: "OP-CMR-LIVE",
      amount: `${tx.amount >= 0 ? "+" : ""}${new Intl.NumberFormat("fr-FR").format(tx.amount)} FCFA`,
      amountSub: "Net validé",
      amountColor: tx.amount >= 0 ? "text-primary" : "text-on-surface",
      status: "Confirmé",
      statusBadgeClass: "bg-secondary-fixed text-on-secondary-fixed-variant",
      statusDotClass: "bg-primary",
      statusFilterKey: "Confirmé",
      icon: tx.amount >= 0 ? "arrow_downward" : "arrow_upward",
      iconBgClass: tx.amount >= 0 ? "bg-secondary-fixed/40 text-primary" : "bg-surface-container text-on-surface",
      actionIcon: "verified",
      actionTitle: tx.title,
      donneur: storeUser?.fullName || "M. Talla Christian",
      donneurSub: storeUser?.phone || "+237 670 89 21 04",
      etablissement: "Kotis Épargne CEMAC",
      etablissementSub: "Agrément COBAC N°BK-YAO-019",
      affectationSub: tx.target,
      fraisText: "0 FCFA (Offert)",
      passerelleBadge: tx.channel,
      sha256: "e3b0c44298fc1c149afbf4c8996fb924",
    }));
    return [...mappedStore, ...TRANSACTIONS];
  }, [isLiveMode, liveTransactions, storeTransactions, storeUser]);

  const handleExportCsv = () => {
    const header = ["Date", "Référence", "Titre", "Canal", "Montant", "Statut"];
    const rows = filteredTransactions.map((t) => [t.fullDate, t.reference, t.title, t.canal, t.amount, t.status]);
    const csv = [header, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kotis-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Export CSV téléchargé avec succès.");
  };

  const filteredTransactions = allTransactions.filter((tx) => {
    if (categoryFilter !== "all" && tx.type !== categoryFilter) return false;
    if (canalFilter !== "Tous les canaux" && tx.canalFilterKey !== canalFilter) return false;
    if (dossierFilter !== "Tous les dossiers" && tx.dossierFilterKey !== dossierFilter) return false;
    if (statutFilter !== "Tous les statuts" && tx.statusFilterKey !== statutFilter) return false;
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      const match =
        tx.title.toLowerCase().includes(q) ||
        tx.subtitle.toLowerCase().includes(q) ||
        tx.reference.toLowerCase().includes(q) ||
        tx.dossier.toLowerCase().includes(q) ||
        tx.canal.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const selectedTx =
    allTransactions.find((tx) => tx.id === selectedTxId) ?? allTransactions[0] ?? (isLiveMode ? null : TRANSACTIONS[0]);

  return (
    <AppShell>
      <div className="w-full bg-surface min-h-screen">
        <div className="flex flex-col w-full">
          {/* Top Viewport: Section Title & Utility Controls */}
          <div className="p-space-lg lg:p-space-xl flex flex-col gap-space-lg">
            {/* Breadcrumb & Header Bar */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col xl:flex-row xl:items-center justify-between gap-space-md"
            >
              <div className="flex flex-col gap-space-xs">
                <div className="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm">
                  <Link href="/tableau-de-bord" className="hover:text-on-surface transition-colors">
                    Accueil
                  </Link>
                  <span className="material-symbols-outlined text-xs leading-none">chevron_right</span>
                  <span className="text-primary font-semibold">Historique des transactions</span>
                </div>
                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                  Historique des Transactions &amp; Reçus
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">
                  Consultez l&apos;ensemble de vos flux financiers, téléchargez vos reçus d&apos;opération horodatés et suivez vos rendements Kotis Yield générés en zone CEMAC.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-space-sm">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleExportCsv}
                  className="px-space-md py-space-sm rounded-xl bg-surface-container-lowest text-on-surface hover:bg-surface-container-high transition-all flex items-center gap-space-xs font-label-md text-label-md shadow-sm cursor-pointer"
                  type="button"
                >
                  <span className="material-symbols-outlined text-lg leading-none text-on-surface-variant">
                    file_download
                  </span>
                  <span>Exporter les écritures</span>
                  <span className="material-symbols-outlined text-sm leading-none text-on-surface-variant">
                    expand_more
                  </span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => showToast("Téléchargement du Relevé Mensuel Certifié (Nov 2026) en cours...")}
                  className="px-space-md py-space-sm rounded-xl bg-primary text-on-primary hover:bg-primary-container transition-all flex items-center gap-space-xs font-label-md text-label-md shadow-sm"
                  type="button"
                >
                  <span className="material-symbols-outlined text-lg leading-none text-secondary-fixed">
                    verified
                  </span>
                  <span>Relevé Mensuel Certifié (Nov 2026)</span>
                </motion.button>
              </div>
            </motion.div>

            {/* Toast Notification */}
            <AnimatePresence>
              {toastMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98 }}
                  className="fixed top-6 right-6 z-50 px-space-md py-space-sm rounded-xl bg-primary text-on-primary shadow-lg flex items-center gap-space-xs font-label-md text-label-md"
                >
                  <span className="material-symbols-outlined text-secondary-fixed text-lg leading-none">
                    check_circle
                  </span>
                  <span>{toastMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 4 Analytical KPI Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
              {/* KPI 1 */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.05 }}
                whileHover={{ y: -2 }}
                className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-space-md"
              >
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">
                    Total Entrées
                  </span>
                  <span className="w-9 h-9 rounded-xl bg-primary-fixed/30 text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl leading-none">arrow_downward</span>
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="font-currency-display text-currency-display text-on-surface">
                    273 750 <span className="font-label-md text-label-md text-on-surface-variant">FCFA</span>
                  </div>
                  <div className="flex items-center gap-space-xs">
                    <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-xs leading-none">trending_up</span> +18.4%
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">ce mois civil</span>
                  </div>
                </div>
              </motion.div>

              {/* KPI 2 */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.1 }}
                whileHover={{ y: -2 }}
                className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-space-md"
              >
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">
                    Total Sorties
                  </span>
                  <span className="w-9 h-9 rounded-xl bg-surface-container-high text-on-surface-variant flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl leading-none">arrow_upward</span>
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="font-currency-display text-currency-display text-on-surface">
                    28 750 <span className="font-label-md text-label-md text-on-surface-variant">FCFA</span>
                  </div>
                  <div className="flex items-center gap-space-xs">
                    <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm font-medium">
                      1 retrait
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      sécurisé vers MTN MoMo
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* KPI 3 */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.15 }}
                whileHover={{ y: -2 }}
                className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-space-md"
              >
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">
                    Intérêts &amp; Primes Yield
                  </span>
                  <span className="w-9 h-9 rounded-xl bg-tertiary-fixed/30 text-tertiary flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl leading-none">savings</span>
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="font-currency-display text-currency-display text-primary">
                    +6 250 <span className="font-label-md text-label-md text-on-surface-variant">FCFA</span>
                  </div>
                  <div className="flex items-center gap-space-xs">
                    <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-sm text-label-sm font-bold">
                      +5.1% TAEG
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">taux moyen bonifié</span>
                  </div>
                </div>
              </motion.div>

              {/* KPI 4 */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.2 }}
                whileHover={{ y: -2 }}
                className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-space-md"
              >
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">
                    Volume Traité
                  </span>
                  <span className="w-9 h-9 rounded-xl bg-primary-fixed/20 text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl leading-none">account_tree</span>
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="font-currency-display text-currency-display text-on-surface">
                    302 500 <span className="font-label-md text-label-md text-on-surface-variant">FCFA</span>
                  </div>
                  <div className="flex items-center gap-space-xs">
                    <span className="w-2 h-2 rounded-full bg-secondary-fixed"></span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant font-medium">
                      {allTransactions.length} transaction{allTransactions.length > 1 ? "s" : ""} vérifiée{allTransactions.length > 1 ? "s" : ""} COBAC
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Filters, Tabs & Search Toolbar */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.22 }}
              className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-md"
            >
              {/* Quick Status Filter Pills */}
              <div className="flex items-center gap-space-xs overflow-x-auto pb-1">
                {QUICK_FILTERS.map((tab) => {
                  const isActive = categoryFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      onClick={() => setCategoryFilter(tab.key)}
                      className={`relative px-space-md py-1.5 rounded-full font-label-md text-label-md shrink-0 flex items-center gap-1 transition-colors ${
                        isActive
                          ? "bg-primary text-on-primary shadow-sm"
                          : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                      }`}
                      type="button"
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`px-1.5 py-0.2 rounded-full text-label-sm ${
                          isActive
                            ? "bg-surface-container-lowest text-primary font-bold"
                            : "bg-surface-container-lowest text-on-surface-variant font-semibold"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Advanced Filter Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-space-sm items-center">
                {/* Search Field */}
                <div className="xl:col-span-4 relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-base leading-none">
                    search
                  </span>
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-surface-container-low text-on-surface placeholder:text-on-surface-variant font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Rechercher par référence, tirelire, bénéficiaire..."
                    type="text"
                  />
                </div>

                {/* Filter Canal */}
                <div className="xl:col-span-2 relative">
                  <select
                    value={canalFilter}
                    onChange={(e) => setCanalFilter(e.target.value)}
                    className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option>Tous les canaux</option>
                    <option>MTN MoMo (Cameroun)</option>
                    <option>Orange Money (Cameroun)</option>
                    <option>Solde Kotis</option>
                    <option>Intérêts Kotis Yield</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm leading-none pointer-events-none">
                    unfold_more
                  </span>
                </div>

                {/* Filter Dossier / Projet */}
                <div className="xl:col-span-2 relative">
                  <select
                    value={dossierFilter}
                    onChange={(e) => setDossierFilter(e.target.value)}
                    className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option>Tous les dossiers</option>
                    <option>Projet Maison</option>
                    <option>Business &amp; Commerce</option>
                    <option>Fonds d&apos;urgence</option>
                    <option>Famille &amp; Enfants</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm leading-none pointer-events-none">
                    unfold_more
                  </span>
                </div>

                {/* Filter Période */}
                <div className="xl:col-span-2 relative">
                  <select
                    value={periodeFilter}
                    onChange={(e) => setPeriodeFilter(e.target.value)}
                    className="w-full appearance-none pl-3 pr-8 py-2 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option>30 derniers jours (Nov 2026)</option>
                    <option>Trimestre en cours (T4 2026)</option>
                    <option>Année 2026 complète</option>
                    <option>Période personnalisée...</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm leading-none pointer-events-none">
                    calendar_today
                  </span>
                </div>

                {/* Filter Statut & Reset */}
                <div className="xl:col-span-2 flex items-center gap-space-xs">
                  <div className="relative w-full">
                    <select
                      value={statutFilter}
                      onChange={(e) => setStatutFilter(e.target.value)}
                      className="w-full appearance-none pl-3 pr-7 py-2 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option>Tous les statuts</option>
                      <option>Validé / Réussi</option>
                      <option>Capitalisé</option>
                      <option>En attente USSD</option>
                      <option>Échoué</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm leading-none pointer-events-none">
                      filter_alt
                    </span>
                  </div>
                  <motion.button
                    whileTap={{ rotate: -180 }}
                    transition={{ duration: 0.3 }}
                    onClick={resetFilters}
                    className="p-2 rounded-xl bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors"
                    title="Réinitialiser les filtres"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-lg leading-none">refresh</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>

            {/* Main Workspace: Asymmetric 2-Column Split (Table + Receipt Drawer Preview) */}
            <div className="grid grid-cols-1 2xl:grid-cols-12 gap-space-lg items-start">
              {/* Transactions Data Table (Span 8) */}
              <div className="2xl:col-span-8 flex flex-col gap-space-md">
                <div className="rounded-2xl bg-surface-container-lowest shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                        <tr>
                          <th className="py-space-md px-space-md font-semibold">Date &amp; Heure</th>
                          <th className="py-space-md px-space-md font-semibold">Opération &amp; Cible</th>
                          <th className="py-space-md px-space-md font-semibold">Dossier</th>
                          <th className="py-space-md px-space-md font-semibold">Canal / Réf</th>
                          <th className="py-space-md px-space-md font-semibold text-right">Montant</th>
                          <th className="py-space-md px-space-md font-semibold text-center">Statut</th>
                          <th className="py-space-md px-space-md font-semibold text-center">Reçu</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-container-high/40 font-body-sm text-body-sm text-on-surface">
                        {filteredTransactions.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-space-xl text-center text-on-surface-variant">
                              Aucune transaction ne correspond aux critères sélectionnés.
                            </td>
                          </tr>
                        ) : (
                          filteredTransactions.map((tx, idx) => {
                            const isSelected = tx.id === selectedTx.id;
                            return (
                              <motion.tr
                                key={tx.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.25, delay: idx * 0.03 }}
                                onClick={() => setSelectedTxId(tx.id)}
                                className={`cursor-pointer transition-colors ${
                                  isSelected
                                    ? "bg-primary/5 hover:bg-primary/10"
                                    : "hover:bg-surface-container-high/40"
                                }`}
                              >
                                <td className="py-space-md px-space-md whitespace-nowrap">
                                  <div
                                    className={`font-title-md text-title-md ${
                                      isSelected ? "font-bold" : "font-semibold"
                                    } text-on-surface leading-tight`}
                                  >
                                    {tx.dateLabel}
                                  </div>
                                  <span className="text-on-surface-variant font-body-sm text-body-sm">
                                    {tx.time}
                                  </span>
                                </td>
                                <td className="py-space-md px-space-md min-w-[210px]">
                                  <div className="flex items-center gap-space-xs">
                                    <span
                                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                        isSelected && tx.id === "tx-1"
                                          ? "bg-primary text-on-primary"
                                          : tx.iconBgClass
                                      }`}
                                    >
                                      <span className="material-symbols-outlined text-sm leading-none">
                                        {tx.icon}
                                      </span>
                                    </span>
                                    <div className="flex flex-col min-w-0">
                                      <span className="font-label-md text-label-md font-bold text-on-surface truncate">
                                        {tx.title}
                                      </span>
                                      <span
                                        className={`font-medium text-body-sm truncate ${
                                          tx.type === "yield"
                                            ? "text-tertiary font-semibold"
                                            : tx.type === "withdrawal" || tx.type === "transfer"
                                            ? "text-on-surface-variant"
                                            : "text-primary"
                                        }`}
                                      >
                                        {tx.subtitle}
                                      </span>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-space-md px-space-md whitespace-nowrap">
                                  <span className="px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm font-medium">
                                    {tx.dossier}
                                  </span>
                                </td>
                                <td className="py-space-md px-space-md whitespace-nowrap">
                                  <div className="flex flex-col">
                                    <span
                                      className={`font-label-sm text-label-sm font-semibold ${
                                        tx.type === "yield" ? "text-tertiary" : "text-on-surface"
                                      }`}
                                    >
                                      {tx.canal}
                                    </span>
                                    <span className="font-body-sm text-body-sm text-on-surface-variant font-mono">
                                      {tx.reference}
                                    </span>
                                  </div>
                                </td>
                                <td className="py-space-md px-space-md text-right whitespace-nowrap">
                                  <div className={`font-currency-md text-currency-md font-bold ${tx.amountColor}`}>
                                    {tx.amount}
                                  </div>
                                  <span
                                    className={`text-[11px] ${
                                      tx.type === "yield"
                                        ? "text-tertiary-fixed-dim"
                                        : "text-on-surface-variant"
                                    }`}
                                  >
                                    {tx.amountSub}
                                  </span>
                                </td>
                                <td className="py-space-md px-space-md text-center whitespace-nowrap">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full font-label-sm text-label-sm font-bold inline-flex items-center gap-1 ${tx.statusBadgeClass}`}
                                  >
                                    <span className={`w-1.5 h-1.5 rounded-full ${tx.statusDotClass}`}></span>{" "}
                                    {tx.status}
                                  </span>
                                </td>
                                <td className="py-space-md px-space-md text-center whitespace-nowrap">
                                  {isSelected ? (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedTxId(tx.id);
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm hover:bg-primary-container transition-colors inline-flex items-center gap-1"
                                      type="button"
                                    >
                                      <span className="material-symbols-outlined text-xs leading-none">
                                        visibility
                                      </span>{" "}
                                      Actif
                                    </button>
                                  ) : (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedTxId(tx.id);
                                        showToast(`Reçu ${tx.reference} chargé dans l'inspecteur.`);
                                      }}
                                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors"
                                      title={tx.actionTitle}
                                      type="button"
                                    >
                                      <span className="material-symbols-outlined text-base leading-none">
                                        {tx.actionIcon}
                                      </span>
                                    </button>
                                  )}
                                </td>
                              </motion.tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Footer */}
                  <div className="px-space-md py-space-sm bg-surface-container-low/50 flex flex-col sm:flex-row items-center justify-between gap-space-sm">
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Affichage de <span className="font-bold text-on-surface">1</span> à{" "}
                      <span className="font-bold text-on-surface">{filteredTransactions.length}</span> sur{" "}
                      <span className="font-bold text-on-surface">{allTransactions.length}</span> transactions enregistrées
                    </span>
                    <div className="flex items-center gap-space-xs">
                      <button
                        onClick={() => setCurrentPage(1)}
                        disabled={currentPage === 1}
                        className="p-1.5 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:text-on-surface disabled:opacity-50"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-base leading-none">chevron_left</span>
                      </button>
                      <button
                        onClick={() => setCurrentPage(1)}
                        className={`w-8 h-8 rounded-lg font-label-sm text-label-sm transition-colors ${
                          currentPage === 1
                            ? "bg-primary text-on-primary font-bold shadow-sm"
                            : "bg-surface-container-lowest text-on-surface hover:bg-surface-container font-medium"
                        }`}
                        type="button"
                      >
                        1
                      </button>
                      <button
                        onClick={() => setCurrentPage(2)}
                        className={`w-8 h-8 rounded-lg font-label-sm text-label-sm transition-colors ${
                          currentPage === 2
                            ? "bg-primary text-on-primary font-bold shadow-sm"
                            : "bg-surface-container-lowest text-on-surface hover:bg-surface-container font-medium"
                        }`}
                        type="button"
                      >
                        2
                      </button>
                      <button
                        onClick={() => setCurrentPage(2)}
                        className="p-1.5 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:text-on-surface transition-colors"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-base leading-none">chevron_right</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Support / Reconciliation Alert Banner */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.28 }}
                  className="p-space-md rounded-2xl bg-surface-container-low flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md"
                >
                  <div className="flex items-center gap-space-md">
                    <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-xl leading-none">support_agent</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-md text-label-md text-on-surface font-bold">
                        Une transaction non reconnue ou un retard USSD ?
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        Notre cellule de conciliation bancaire CEMAC est disponible 24/7. Munissez-vous simplement de votre identifiant d&apos;opération KTS.
                      </span>
                    </div>
                  </div>
                  <Link
                    href="/notifications"
                    className="px-space-md py-2 rounded-xl bg-surface-container-lowest text-primary hover:bg-primary-container hover:text-on-primary-container font-label-md text-label-md transition-all shrink-0 shadow-sm"
                  >
                    Ouvrir une réclamation
                  </Link>
                </motion.div>
              </div>

              {/* Right Column: Certified Digital Receipt Preview Inspector (Span 4) */}
              <div className="2xl:col-span-4 flex flex-col gap-space-md sticky top-20">
                <AnimatePresence mode="wait">
                  {selectedTx && (
                  <motion.div
                    key={selectedTx.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="rounded-2xl bg-surface-container-lowest shadow-md overflow-hidden"
                  >
                    {/* Receipt Inspector Header */}
                    <div className="p-space-lg bg-primary text-on-primary flex flex-col gap-space-xs relative overflow-hidden">
                      <div className="absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-secondary-fixed/15 blur-2xl pointer-events-none"></div>
                      <div className="flex items-center justify-between z-10">
                        <div className="flex items-center gap-space-xs">
                          <span className="material-symbols-outlined text-secondary-fixed text-lg leading-none">
                            verified_user
                          </span>
                          <span className="font-label-sm text-label-sm tracking-wider uppercase font-bold text-on-primary/90">
                            Aperçu du Reçu Officiel
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-white/20 text-on-primary font-label-sm text-label-sm font-semibold">
                          Horodaté
                        </span>
                      </div>
                      <div className="font-mono font-headline-sm text-headline-sm text-secondary-fixed mt-1 z-10">
                        {selectedTx.receiptId}
                      </div>
                      <div className="text-[11px] text-on-primary/80 z-10 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-secondary-fixed animate-ping"></span>
                        Certifié Séquestre Réglementaire CEMAC / COBAC
                      </div>
                    </div>

                    {/* Receipt Sheet Body */}
                    <div className="p-space-lg flex flex-col gap-space-md">
                      {/* Amount Callout */}
                      <div className="p-space-md rounded-xl bg-surface-container-low text-center flex flex-col items-center">
                        <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                          Montant Net Crédité
                        </span>
                        <div className="font-currency-display text-currency-display text-primary font-extrabold my-1">
                          {selectedTx.amount.replace(" FCFA", "")}{" "}
                          <span className="font-title-md text-title-md text-on-surface-variant font-semibold">
                            FCFA
                          </span>
                        </div>
                        <div className="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold">
                          {selectedTx.passerelleBadge}
                        </div>
                      </div>

                      {/* Transaction Structured Details List */}
                      <div className="flex flex-col gap-space-xs text-body-sm">
                        <div className="flex justify-between py-1.5 border-b border-surface-container-high/60">
                          <span className="text-on-surface-variant">Date d&apos;exécution</span>
                          <span className="font-semibold text-on-surface">{selectedTx.fullDate}</span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-surface-container-high/60">
                          <span className="text-on-surface-variant">Donneur d&apos;ordre</span>
                          <div className="text-right">
                            <div className="font-semibold text-on-surface">{selectedTx.donneur}</div>
                            <div className="text-xs text-on-surface-variant">{selectedTx.donneurSub}</div>
                          </div>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-surface-container-high/60">
                          <span className="text-on-surface-variant">Établissement Séquestre</span>
                          <div className="text-right">
                            <div className="font-semibold text-on-surface">{selectedTx.etablissement}</div>
                            <div className="text-xs text-on-surface-variant">{selectedTx.etablissementSub}</div>
                          </div>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-surface-container-high/60">
                          <span className="text-on-surface-variant">Affectation Cible</span>
                          <div className="text-right">
                            <div className="font-semibold text-primary">{selectedTx.subtitle}</div>
                            <div className="text-xs text-on-surface-variant">{selectedTx.affectationSub}</div>
                          </div>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-surface-container-high/60">
                          <span className="text-on-surface-variant">Frais prélevés</span>
                          <span className="font-bold text-secondary-fixed-dim">{selectedTx.fraisText}</span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-surface-container-high/60">
                          <span className="text-on-surface-variant">Référence Partenaire</span>
                          <span className="font-mono text-xs font-semibold text-on-surface">
                            {selectedTx.partnerRef}
                          </span>
                        </div>
                      </div>

                      {/* Cryptographic Verification Seal & QR Simulation */}
                      <div className="p-space-md rounded-xl bg-surface-container-low/60 flex items-center gap-space-md">
                        <div className="w-16 h-16 bg-surface-container-lowest p-1 rounded-lg shrink-0 shadow-sm flex items-center justify-center">
                          <svg className="w-full h-full text-on-surface" fill="none" viewBox="0 0 48 48">
                            <rect
                              fill="currentColor"
                              fillOpacity="0.1"
                              height="16"
                              rx="2"
                              stroke="currentColor"
                              strokeWidth="2"
                              width="16"
                              x="4"
                              y="4"
                            />
                            <rect fill="currentColor" height="8" rx="1" width="8" x="8" y="8" />
                            <rect
                              fill="currentColor"
                              fillOpacity="0.1"
                              height="16"
                              rx="2"
                              stroke="currentColor"
                              strokeWidth="2"
                              width="16"
                              x="28"
                              y="4"
                            />
                            <rect fill="currentColor" height="8" rx="1" width="8" x="32" y="8" />
                            <rect
                              fill="currentColor"
                              fillOpacity="0.1"
                              height="16"
                              rx="2"
                              stroke="currentColor"
                              strokeWidth="2"
                              width="16"
                              x="4"
                              y="28"
                            />
                            <rect fill="currentColor" height="8" rx="1" width="8" x="8" y="32" />
                            <rect fill="currentColor" height="6" width="6" x="28" y="28" />
                            <rect fill="currentColor" height="6" width="6" x="38" y="28" />
                            <rect fill="currentColor" height="6" width="6" x="28" y="38" />
                            <rect fill="currentColor" height="6" width="6" x="38" y="38" />
                          </svg>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-label-sm text-label-sm font-bold text-on-surface flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm leading-none text-primary">
                              lock
                            </span>{" "}
                            Empreinte SHA-256
                          </span>
                          <span
                            className="font-mono text-[10px] text-on-surface-variant truncate block"
                            title={selectedTx.sha256}
                          >
                            {selectedTx.sha256.slice(0, 29)}...
                          </span>
                          <span className="text-[11px] text-on-surface-variant mt-0.5">
                            Scannez pour vérifier l&apos;authenticité sur le registre public Kotis.
                          </span>
                        </div>
                      </div>

                      {/* Receipt Actions */}
                      <div className="flex flex-col gap-space-xs mt-1">
                        <motion.button
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() =>
                            showToast(`Téléchargement du reçu PDF certifié ${selectedTx.reference}...`)
                          }
                          className="w-full py-2.5 px-space-md rounded-xl bg-primary text-on-primary hover:bg-primary-container transition-all font-label-md text-label-md flex items-center justify-center gap-space-xs shadow-sm"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-base leading-none">download</span>
                          <span>Télécharger le PDF sécurisé (Certifié)</span>
                        </motion.button>
                        <div className="grid grid-cols-2 gap-space-xs">
                          <motion.button
                            whileTap={{ scale: 0.97 }}
                            onClick={() => window.print()}
                            className="py-2 px-space-sm rounded-xl bg-surface-container-high text-on-surface hover:bg-surface-container transition-colors font-label-md text-label-md flex items-center justify-center gap-1"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-sm leading-none">print</span>{" "}
                            Imprimer
                          </motion.button>
                          <motion.button
                            whileTap={{ scale: 0.97 }}
                            onClick={() =>
                              showToast(`Lien sécurisé pour ${selectedTx.receiptId} copié !`)
                            }
                            className="py-2 px-space-sm rounded-xl bg-surface-container-high text-on-surface hover:bg-surface-container transition-colors font-label-md text-label-md flex items-center justify-center gap-1"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-sm leading-none">share</span>{" "}
                            Partager le lien
                          </motion.button>
                        </div>
                      </div>

                      {/* Legal Disclaimers */}
                      <div className="p-space-xs bg-surface-container-low/40 rounded-lg text-[10px] text-on-surface-variant leading-relaxed text-center">
                        Document officiel à force probante, établi conformément à l&apos;article 12 du Règlement CEMAC n°02/18/CEMAC/UMAC/CM et certifié COBAC.
                      </div>
                    </div>
                  </motion.div>
                  )}
                </AnimatePresence>

                {/* Helpful Side Note */}
                <div className="p-space-md rounded-2xl bg-surface-container-low shadow-sm flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-primary text-xl leading-none">
                    history_edu
                  </span>
                  <div className="flex flex-col text-body-sm">
                    <span className="font-bold text-on-surface">Archivage légal 10 ans</span>
                    <span className="text-on-surface-variant text-xs">
                      Tous vos relevés et quittances restent téléchargeables gratuitement sans limite de temps.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
