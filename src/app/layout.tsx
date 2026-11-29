import type { Metadata, Viewport } from "next";
import "material-symbols/outlined.css";
import "./globals.css";
import PWARegister from "@/components/pwa/PWARegister";
import InstallPrompt from "@/components/pwa/InstallPrompt";
import PushPermissionBanner from "@/components/pwa/PushPermissionBanner";
import NotificationToastManager from "@/components/notifications/NotificationToastManager";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://kotis.vercel.app"),
  title: {
    default: "Kotis Épargne — Votre coffre d'épargne et tontine sécurisée au Cameroun",
    template: "%s | Kotis Épargne",
  },
  description:
    "Épargnez par objectifs, gérez vos tirelires intelligentes, effectuez des dépôts Mobile Money (MTN MoMo & Orange Money *848#) et sécurisez vos tontines et projets collectifs en zone CEMAC.",
  keywords: [
    "Kotis",
    "épargne Cameroun",
    "tontine digitale",
    "Mobile Money",
    "MTN MoMo",
    "Orange Money",
    "tirelire épargne",
    "fintech CEMAC",
    "épargne sécurisée",
  ],
  authors: [{ name: "Kotis Épargne" }],
  openGraph: {
    type: "website",
    locale: "fr_CM",
    siteName: "Kotis Épargne",
    title: "Kotis Épargne — Épargne intelligente & Tontine sécurisée",
    description:
      "Organisez votre épargne par projets, automatisez vos dépôts Mobile Money et sécurisez vos tontines collectives.",
    images: [{ url: "/icons/icon-512.png", width: 512, height: 512, alt: "Kotis Épargne" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kotis Épargne — Épargne & Tontine sécurisée",
    description: "Votre coffre d'épargne par objectifs et tontine digitale au Cameroun.",
    images: ["/icons/icon-512.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Kotis",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#006446",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className="antialiased">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#006446" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Kotis" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png" />
        <meta name="color-scheme" content="light only" />
        <meta name="supported-color-schemes" content="light" />
      </head>
      <body className="bg-surface font-body-md text-body-md text-on-surface antialiased min-h-screen">
        <PWARegister />
        <PushPermissionBanner />
        <NotificationToastManager />
        {children}
        <InstallPrompt />
      </body>
    </html>
  );
}
