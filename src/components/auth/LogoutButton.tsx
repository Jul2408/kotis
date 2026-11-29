"use client";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useKotisStore } from "@/lib/store/kotis-store";

export default function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();
  const setUser = useKotisStore((s) => s.setUser);
  const setTotalBalance = useKotisStore((s) => s.setTotalBalance);
  const setUnreadCount = useKotisStore((s) => s.setUnreadCount);
  const setPendingOperation = useKotisStore((s) => s.setPendingOperation);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore en mode démo
    }
    setUser(null);
    setTotalBalance(0);
    setUnreadCount(0);
    setPendingOperation(null);
    router.push("/connexion");
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      aria-label="Se déconnecter"
      title="Se déconnecter"
      className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/40 transition-colors cursor-pointer"
    >
      <span className="material-symbols-outlined text-[18px]">logout</span>
    </button>
  );
}
