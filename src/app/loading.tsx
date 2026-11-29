"use client";
import { motion } from "framer-motion";

export default function Loading() {
  return (
    <div className="min-h-screen bg-surface flex">
      {/* Sidebar skeleton (desktop) */}
      <aside className="hidden lg:flex flex-col w-64 bg-surface-container-lowest border-r border-outline-variant p-6 gap-4">
        <div className="h-10 w-36 rounded-xl bg-surface-container animate-pulse" />
        <div className="space-y-2.5 mt-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-10 rounded-xl bg-surface-container animate-pulse" />
          ))}
        </div>
      </aside>

      {/* Main skeleton */}
      <motion.div
        animate={{ opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 1.4, repeat: Infinity }}
        className="flex-1 p-6 lg:p-10 max-w-[1440px] mx-auto space-y-6"
      >
        <div className="h-10 w-64 rounded-xl bg-surface-container animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-surface-container animate-pulse" />
          ))}
        </div>
        <div className="h-72 rounded-2xl bg-surface-container animate-pulse" />
      </motion.div>
    </div>
  );
}
