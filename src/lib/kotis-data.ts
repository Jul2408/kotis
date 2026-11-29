export interface Tirelire {
  id: string;
  slug: string;
  name: string;
  dossierSlug: string;
  currentAmount: number;
  targetAmount: number;
  monthlyAuto: number;
  dueDate: string;
  status: "active" | "completed" | "locked";
  lastDeposit: string;
}

export interface Dossier {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  currentAmount: number;
  targetAmount: number;
  tireliresCount: number;
  dueDate: string;
  badge: string;
}

export interface TransactionItem {
  id: string;
  reference: string;
  type: "deposit" | "withdrawal" | "escrow" | "tontine";
  title: string;
  target: string;
  channel: "MTN MoMo *848#" | "Orange Money *848#" | "Wave" | "Séquestre Notarié";
  amount: number;
  date: string;
  status: "confirmed" | "pending" | "rejected";
}

export interface SalonMember {
  id: string;
  name: string;
  phone: string;
  role: "Administrateur" | "Membre" | "Notaire / Séquestre";
  contribution: number;
  status: "scellé" | "en_attente";
  vote?: "approve" | "reject" | "pending";
  joinedAt: string;
}

export interface KotisNotification {
  id: string;
  type: "ussd" | "quorum" | "sms" | "security";
  title: string;
  message: string;
  time: string;
  unread: boolean;
  code?: string;
}

export const INITIAL_DOSSIERS: Dossier[] = [
  {
    id: "dos-1",
    slug: "projet-maison",
    title: "Projet Maison",
    category: "Immobilier",
    description: "Construction résidence principale — terrain & gros-œuvre sécurisés.",
    currentAmount: 8450000,
    targetAmount: 15000000,
    tireliresCount: 3,
    dueDate: "Décembre 2027",
    badge: "Prioritaire",
  },
  {
    id: "dos-2",
    slug: "fonds-urgence",
    title: "Fonds d'Urgence Famille",
    category: "Sécurité",
    description: "Matelas de sécurité liquide équivalent à 6 mois de charges.",
    currentAmount: 2150000,
    targetAmount: 3000000,
    tireliresCount: 2,
    dueDate: "Juin 2027",
    badge: "Actif",
  },
  {
    id: "dos-3",
    slug: "education-enfants",
    title: "Éducation & Études Supérieures",
    category: "Éducation",
    description: "Scolarité internationale et bourse d'études.",
    currentAmount: 1420000,
    targetAmount: 4500000,
    tireliresCount: 2,
    dueDate: "Septembre 2028",
    badge: "Épargne Auto",
  },
];

export const INITIAL_TIRELIRES: Tirelire[] = [
  {
    id: "tir-1",
    slug: "fondations",
    name: "Fondations & Gros-œuvre",
    dossierSlug: "projet-maison",
    currentAmount: 4850000,
    targetAmount: 6500000,
    monthlyAuto: 250000,
    dueDate: "Mars 2027",
    status: "active",
    lastDeposit: "24 Nov 2026 · +150 000 FCFA",
  },
  {
    id: "tir-2",
    slug: "toiture-charpente",
    name: "Toiture & Charpente",
    dossierSlug: "projet-maison",
    currentAmount: 2400000,
    targetAmount: 4500000,
    monthlyAuto: 150000,
    dueDate: "Août 2027",
    status: "active",
    lastDeposit: "18 Nov 2026 · +100 000 FCFA",
  },
  {
    id: "tir-3",
    slug: "finitions-equipements",
    name: "Finitions & Équipements",
    dossierSlug: "projet-maison",
    currentAmount: 1200000,
    targetAmount: 4000000,
    monthlyAuto: 100000,
    dueDate: "Décembre 2027",
    status: "locked",
    lastDeposit: "05 Nov 2026 · +100 000 FCFA",
  },
];

export const INITIAL_TRANSACTIONS: TransactionItem[] = [
  {
    id: "tx-1",
    reference: "KTS-USSD-94821",
    type: "deposit",
    title: "Dépôt Push USSD *848#",
    target: "Fondations & Gros-œuvre",
    channel: "MTN MoMo *848#",
    amount: 150000,
    date: "24 Nov 2026, 14:32",
    status: "confirmed",
  },
  {
    id: "tx-2",
    reference: "KTS-TNT-78210",
    type: "tontine",
    title: "Cotisation Salon Bâtisseurs",
    target: "Tontine Immo Douala",
    channel: "Orange Money *848#",
    amount: 200000,
    date: "21 Nov 2026, 09:15",
    status: "confirmed",
  },
  {
    id: "tx-3",
    reference: "KTS-SEQ-66104",
    type: "escrow",
    title: "Provision Séquestre Notarié",
    target: "Terrain Bonapriso Lot 14",
    channel: "Séquestre Notarié",
    amount: 1250000,
    date: "15 Nov 2026, 16:40",
    status: "pending",
  },
  {
    id: "tx-4",
    reference: "KTS-WDR-55192",
    type: "withdrawal",
    title: "Retrait Urgence Santé",
    target: "Fonds d'Urgence Famille",
    channel: "Wave",
    amount: -75000,
    date: "10 Nov 2026, 11:08",
    status: "confirmed",
  },
  {
    id: "tx-5",
    reference: "KTS-USSD-49301",
    type: "deposit",
    title: "Versement Automatique",
    target: "Toiture & Charpente",
    channel: "MTN MoMo *848#",
    amount: 100000,
    date: "01 Nov 2026, 08:00",
    status: "confirmed",
  },
];

export const INITIAL_SALON_MEMBERS: SalonMember[] = [
  {
    id: "m-1",
    name: "M. Talla Christian",
    phone: "+237 670 89 21 04",
    role: "Administrateur",
    contribution: 1500000,
    status: "scellé",
    vote: "approve",
    joinedAt: "12 Sep 2026",
  },
  {
    id: "m-2",
    name: "Jeanne Wandji",
    phone: "+237 699 41 08 22",
    role: "Membre",
    contribution: 1200000,
    status: "scellé",
    vote: "approve",
    joinedAt: "25 Nov 2026",
  },
  {
    id: "m-3",
    name: "Dr. Samuel Nkoulou",
    phone: "+237 675 19 33 05",
    role: "Membre",
    contribution: 1500000,
    status: "scellé",
    vote: "pending",
    joinedAt: "14 Sep 2026",
  },
  {
    id: "m-4",
    name: "Maître Claire Fotso",
    phone: "+237 691 55 70 11",
    role: "Notaire / Séquestre",
    contribution: 800000,
    status: "scellé",
    vote: "approve",
    joinedAt: "15 Sep 2026",
  },
];

export const INITIAL_NOTIFICATIONS: KotisNotification[] = [
  {
    id: "n-1",
    type: "ussd",
    title: "Dépôt Push USSD *848# Confirmé",
    message: "Votre dépôt de 150 000 FCFA vers « Fondations & Gros-œuvre » a été validé.",
    time: "Il y a 12 min",
    unread: true,
    code: "KTS-USSD-94821",
  },
  {
    id: "n-2",
    type: "quorum",
    title: "Vote Collégial Séquestre en cours",
    message: "3/4 signatures recueillies pour le déblocage notarié (5 000 000 FCFA). Quorum requis : 75%.",
    time: "Il y a 1 h",
    unread: true,
  },
  {
    id: "n-3",
    type: "sms",
    title: "Reçu SMS — Adhésion Jeanne Wandji",
    message: "Jeanne Wandji a rejoint le Salon #KTS-848-IMMO et scellé sa part au quorum.",
    time: "Aujourd'hui, 06:15",
    unread: false,
  },
  {
    id: "n-4",
    type: "security",
    title: "Plafond mensuel à 62%",
    message: "Vous avez utilisé 1 550 000 FCFA sur votre plafond mensuel de 2 500 000 FCFA.",
    time: "Hier",
    unread: false,
  },
];
