"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { useSupabaseUser } from "@/lib/hooks/useSupabase";
import { useNotifications } from "@/lib/hooks/useNotifications";
import { useSmartReminders } from "@/lib/hooks/useSmartReminders";

export default function NotificationBell() {
  const { user } = useSupabaseUser();
  const { unreadCount } = useNotifications(user?.id ?? null);
  useSmartReminders(user?.id ?? null);

  return (
    <Link
      href="/notifications"
      aria-label="Notifications"
      className="relative inline-flex items-center justify-center p-2 rounded-xl text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
    >
      <span className="material-symbols-outlined text-[20px]">notifications</span>
      {unreadCount > 0 && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-error text-on-error text-[10px] font-bold flex items-center justify-center shadow-sm"
        >
          {unreadCount > 9 ? "9+" : unreadCount}
        </motion.span>
      )}
    </Link>
  );
}
