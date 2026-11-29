import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface KotisUser {
  id: string;
  fullName: string;
  phone: string;
  city: string;
  cobacNumber: string;
  kycLevel: number;
  avatarUrl?: string;
}

export interface CustomDossier {
  id: string;
  slug: string;
  title: string;
  category: string;
  color: string;
  description: string;
  currentAmount: number;
  targetAmount: number;
  dueDate: string;
  tirelireName: string;
  savingMode: "flexible" | "objectif" | "bloquee";
  recurrentAmount: number;
  frequency: "mensuel" | "hebdo" | "libre";
  momoChannel: "mtn" | "orange";
  createdAt: string;
}

export interface PendingOperation {
  type: "depot" | "retrait" | "virement";
  amount: number;
  channel: "mtn" | "orange";
  targetName: string;
  targetSlug?: string;
  reference: string;
}

export interface StoreTransaction {
  id: string;
  reference: string;
  type: "deposit" | "withdrawal" | "transfer";
  title: string;
  target: string;
  channel: string;
  amount: number;
  date: string;
  status: "confirmed" | "pending" | "rejected";
}

export interface PopupNotification {
  id: string;
  title: string;
  message: string;
  type?: "ussd" | "quorum" | "sms" | "security" | "reminder" | "yield";
  url?: string;
  createdAt: string;
}

interface KotisStore {
  user: KotisUser | null;
  totalBalance: number;
  unreadNotificationsCount: number;
  customDossiers: CustomDossier[];
  pendingOperation: PendingOperation | null;
  storeTransactions: StoreTransaction[];
  activePopup: PopupNotification | null;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  setUser: (u: KotisUser | null) => void;
  setTotalBalance: (b: number) => void;
  setUnreadCount: (n: number) => void;
  addCustomDossier: (d: CustomDossier) => void;
  updateCustomDossier: (slug: string, patch: Partial<Pick<CustomDossier, "targetAmount" | "dueDate" | "title">>) => void;
  removeCustomDossier: (slug: string) => void;
  setPendingOperation: (op: PendingOperation | null) => void;
  executeOperation: (op: PendingOperation) => void;
  triggerPopup: (notif: Omit<PopupNotification, "id" | "createdAt">, incrementBadge?: boolean) => void;
  dismissPopup: () => void;
}

export const useKotisStore = create<KotisStore>()(
  persist(
    (set) => ({
      user: {
        id: "demo-talla-christian",
        fullName: "M. Talla Christian",
        phone: "+237 670 89 21 04",
        city: "Bastos Yaoundé",
        cobacNumber: "N°BK-YAO-019",
        kycLevel: 2,
      },
      totalBalance: 245000,
      unreadNotificationsCount: 2,
      customDossiers: [],
      pendingOperation: null,
      storeTransactions: [],
      activePopup: null,
      soundEnabled: true,
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setUser: (user) => set({ user }),
      setTotalBalance: (totalBalance) => set({ totalBalance }),
      setUnreadCount: (unreadNotificationsCount) => set({ unreadNotificationsCount }),
      addCustomDossier: (d) =>
        set((state) => ({
          customDossiers: [d, ...state.customDossiers],
          unreadNotificationsCount: state.unreadNotificationsCount + 1,
          activePopup: {
            id: `pop-${Date.now()}`,
            title: "Nouveau dossier créé",
            message: `« ${d.title} » (${d.tirelireName}) est actif et sécurisé.`,
            type: "reminder",
            url: `/dossiers/${d.slug}`,
            createdAt: new Date().toISOString(),
          },
        })),
      updateCustomDossier: (slug, patch) =>
        set((state) => ({
          customDossiers: state.customDossiers.map((d) =>
            d.slug === slug ? { ...d, ...patch } : d
          ),
        })),
      removeCustomDossier: (slug) =>
        set((state) => ({
          customDossiers: state.customDossiers.filter((d) => d.slug !== slug),
        })),
      setPendingOperation: (pendingOperation) => set({ pendingOperation }),
      executeOperation: (op) =>
        set((state) => {
          const delta = op.type === "depot" ? op.amount : op.type === "retrait" ? -op.amount : 0;
          const nextBalance = Math.max(0, state.totalBalance + delta);
          const newTx: StoreTransaction = {
            id: `tx-${Date.now()}`,
            reference: op.reference,
            type: op.type === "depot" ? "deposit" : op.type === "retrait" ? "withdrawal" : "transfer",
            title:
              op.type === "depot"
                ? `Dépôt ${op.channel === "mtn" ? "MTN MoMo" : "Orange Money"}`
                : op.type === "retrait"
                ? `Retrait ${op.channel === "mtn" ? "MTN MoMo" : "Orange Money"}`
                : "Virement Inter-Tirelires",
            target: op.targetName,
            channel: op.channel === "mtn" ? "MTN MoMo *848#" : "Orange Money *848#",
            amount: op.type === "retrait" ? -op.amount : op.amount,
            date: new Date().toLocaleString("fr-FR"),
            status: "confirmed",
          };
          return {
            totalBalance: nextBalance,
            pendingOperation: null,
            storeTransactions: [newTx, ...state.storeTransactions],
            unreadNotificationsCount: state.unreadNotificationsCount + 1,
            activePopup: {
              id: `pop-${Date.now()}`,
              title: op.type === "retrait" ? "Retrait confirmé" : "Dépôt confirmé *848#",
              message: `${new Intl.NumberFormat("fr-FR").format(op.amount)} FCFA sur « ${op.targetName} ».`,
              type: "ussd",
              url: "/transactions",
              createdAt: new Date().toISOString(),
            },
            customDossiers: state.customDossiers.map((d) =>
              op.targetSlug && d.slug === op.targetSlug
                ? { ...d, currentAmount: Math.max(0, d.currentAmount + delta) }
                : d
            ),
          };
        }),
      triggerPopup: (notif, incrementBadge = true) =>
        set((state) => ({
          unreadNotificationsCount: incrementBadge
            ? state.unreadNotificationsCount + 1
            : state.unreadNotificationsCount,
          activePopup: {
            ...notif,
            id: `pop-${Date.now()}`,
            createdAt: new Date().toISOString(),
          },
        })),
      dismissPopup: () => set({ activePopup: null }),
    }),
    {
      name: "kotis-storage",
      partialize: (state) => ({
        user: state.user,
        totalBalance: state.totalBalance,
        unreadNotificationsCount: state.unreadNotificationsCount,
        customDossiers: state.customDossiers,
        pendingOperation: state.pendingOperation,
        storeTransactions: state.storeTransactions,
      }),
    }
  )
);
