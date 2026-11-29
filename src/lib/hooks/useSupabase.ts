"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient, isSupabaseClientConfigured } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

export function useSupabaseUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => isSupabaseClientConfigured());
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    if (!isSupabaseClientConfigured()) {
      return;
    }

    supabase.auth
      .getUser()
      .then(({ data }) => {
        setUser(data.user);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  return { user, loading };
}
