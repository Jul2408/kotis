"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import LogoutButton from "@/components/auth/LogoutButton";
import NotificationBell from "@/components/notifications/NotificationBell";
import { useKotisStore } from "@/lib/store/kotis-store";

const navItems = [
  { href: "/tableau-de-bord", icon: "dashboard", label: "Tableau de Bord" },
  { href: "/dossiers", icon: "folder_open", label: "Mes Dossiers" },
  { href: "/depots-retraits", icon: "swap_horiz", label: "Dépôts & Retraits" },
  { href: "/epargne-groupe", icon: "diversity_3", label: "Épargne Groupe" },
  { href: "/transactions", icon: "receipt_long", label: "Transactions" },
  { href: "/notifications", icon: "notifications", label: "Notifications" },
  { href: "/reclamations", icon: "support_agent", label: "Réclamations" },
  { href: "/parametres", icon: "settings", label: "Paramètres" },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const unreadCount = useKotisStore((s) => s.unreadNotificationsCount);
  const user = useKotisStore((s) => s.user);

  const isAdmin = user?.role === "super_admin" || user?.role === "admin";
  const allNavItems = isAdmin
    ? [...navItems, { href: "/admin", icon: "admin_panel_settings", label: "Super Admin" }]
    : navItems;

  const initials = (user?.fullName || "Kotis")
    .replace(/^M\.\s+/, "")
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "KT";

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-surface-container-lowest border-r border-outline-variant fixed inset-y-0 left-0 z-40">
        {/* Logo */}
        <div className="flex items-center justify-between gap-2 px-5 py-5 border-b border-outline-variant">
          <Link href="/tableau-de-bord" className="flex items-center gap-2.5 min-w-0">
            <img
              src="/image/logo.png"
              alt="Kotis Épargne"
              className="h-9 w-auto object-contain shrink-0"
            />
          </Link>
          <NotificationBell />
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
          {allNavItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            const showBadge = item.href === "/notifications" && unreadCount > 0;
            return (
              <Link key={item.href} href={item.href}>
                <motion.div
                  whileHover={{ x: 2 }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-label-lg text-label-lg transition-colors ${
                    isActive
                      ? "bg-primary-container text-on-primary font-semibold"
                      : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  <span className="flex-1 truncate">{item.label}</span>
                  {showBadge && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                        isActive ? "bg-on-primary text-primary" : "bg-error text-on-error"
                      }`}
                    >
                      {unreadCount}
                    </span>
                  )}
                  {isActive && !showBadge && (
                    <motion.div
                      layoutId="sidebar-active"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-on-primary"
                    />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="px-4 py-4 border-t border-outline-variant">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container">
            <div className="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center text-on-primary font-bold text-sm shrink-0">
              {initials}
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="font-label-lg text-label-lg text-on-surface font-semibold truncate">
                {user?.fullName || "Mon compte Kotis"}
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant truncate">
                {user?.city || "Cameroun"}
              </span>
            </div>
            <LogoutButton />
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 lg:ml-64 pb-24 lg:pb-8 min-h-screen">
        {children}
      </main>

      {/* Mobile Drawer "Plus" (Notifications, Paramètres, Déconnexion) */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMoreOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-on-surface/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: 120, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 120, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden fixed bottom-16 left-3 right-3 z-50 rounded-2xl bg-surface-container-lowest border border-outline-variant shadow-xl p-4 space-y-2"
            >
              <div className="flex items-center justify-between pb-2 border-b border-outline-variant/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-xs">
                    {initials}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md font-bold text-on-surface">
                      {user?.fullName || "Mon compte Kotis"}
                    </span>
                    <span className="font-label-sm text-[10px] text-on-surface-variant">
                      {user?.city || "Cameroun"}
                    </span>
                  </div>
                </div>
                <LogoutButton />
              </div>

              {allNavItems.slice(5).map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-label-lg text-label-lg ${
                      isActive
                        ? "bg-primary-container text-on-primary font-semibold"
                        : "text-on-surface hover:bg-surface-container"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    <span className="flex-1">{item.label}</span>
                    {item.href === "/notifications" && unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-error text-on-error text-xs font-bold">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom nav - Mobile (5 items principaux + Plus) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface-container-lowest/95 backdrop-blur-md border-t border-outline-variant flex items-stretch">
        {navItems.slice(0, 5).map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMoreOpen(false)}
              className="flex-1 flex flex-col items-center justify-center py-2 px-1 gap-0.5 min-w-0"
            >
              <span
                className={`material-symbols-outlined text-[21px] ${
                  isActive ? "text-primary-container" : "text-on-surface-variant"
                }`}
              >
                {item.icon}
              </span>
              <span
                className={`font-label-sm text-[10px] truncate max-w-full ${
                  isActive ? "text-primary font-bold" : "text-on-surface-variant"
                }`}
              >
                {item.label.split(" ")[0]}
              </span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          className="relative flex-1 flex flex-col items-center justify-center py-2 px-1 gap-0.5 min-w-0 cursor-pointer"
        >
          <span
            className={`material-symbols-outlined text-[21px] ${
              moreOpen || pathname.startsWith("/notifications") || pathname.startsWith("/parametres")
                ? "text-primary-container"
                : "text-on-surface-variant"
            }`}
          >
            more_horiz
          </span>
          <span className="font-label-sm text-[10px] text-on-surface-variant">Plus</span>
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-3 w-2 h-2 rounded-full bg-error" />
          )}
        </button>
      </nav>
    </div>
  );
}
