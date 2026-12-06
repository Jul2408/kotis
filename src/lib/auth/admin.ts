import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";

export async function requireSuperAdmin() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false as const, status: 401, error: "Non authentifié" };
  }

  const admin = createAdminSupabaseClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id, role, email")
    .eq("id", user.id)
    .maybeSingle();

  const isAllowed =
    profile?.role === "super_admin" ||
    profile?.role === "admin" ||
    user.email?.toLowerCase() === "mbeleglaurent0@gmail.com";

  if (!isAllowed) {
    return { ok: false as const, status: 403, error: "Accès réservé au Super Admin." };
  }

  return { ok: true as const, user, admin };
}
