import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";

function parseDevice(ua: string): { label: string; type: "mobile" | "desktop" | "tablet" } {
  const browser = ua.includes("Edg/")
    ? "Edge"
    : ua.includes("Chrome/")
    ? "Chrome"
    : ua.includes("Firefox/")
    ? "Firefox"
    : ua.includes("Safari/")
    ? "Safari"
    : "Navigateur";

  if (/iPhone/i.test(ua)) return { label: `iPhone (${browser} iOS)`, type: "mobile" };
  if (/iPad/i.test(ua)) return { label: `iPad (${browser})`, type: "tablet" };
  if (/Android/i.test(ua)) return { label: `Android (${browser} Mobile)`, type: "mobile" };
  if (/Macintosh|Mac OS X/i.test(ua)) return { label: `Mac (${browser} macOS)`, type: "desktop" };
  if (/Windows/i.test(ua)) return { label: `PC Windows (${browser})`, type: "desktop" };
  if (/Linux/i.test(ua)) return { label: `Linux (${browser})`, type: "desktop" };
  return { label: `Appareil (${browser})`, type: "desktop" };
}

export async function GET(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const ua = req.headers.get("user-agent") || "Navigateur inconnu";
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";
    const city = req.headers.get("x-vercel-ip-city");
    const country = req.headers.get("x-vercel-ip-country");
    const location = city && country ? `${decodeURIComponent(city)}, ${country}` : country ? country : "Position locale / Cameroun";

    const device = parseDevice(ua);
    const sessionKey = crypto
      .createHash("sha256")
      .update(`${user.id}:${device.label}:${ip}`)
      .digest("hex")
      .slice(0, 24);

    const admin = createAdminSupabaseClient();
    await admin.from("user_sessions").upsert(
      {
        user_id: user.id,
        session_key: sessionKey,
        device_label: device.label,
        device_type: device.type,
        location,
        ip_address: ip,
        last_active_at: new Date().toISOString(),
      },
      { onConflict: "user_id,session_key" }
    );

    const { data: sessions } = await admin
      .from("user_sessions")
      .select("*")
      .eq("user_id", user.id)
      .order("last_active_at", { ascending: false });

    return NextResponse.json({
      currentSessionKey: sessionKey,
      sessions: sessions || [],
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur chargement sessions" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const id = req.nextUrl.searchParams.get("id");
    const scope = req.nextUrl.searchParams.get("scope");
    const currentKey = req.nextUrl.searchParams.get("currentKey");

    const admin = createAdminSupabaseClient();

    if (scope === "others") {
      if (currentKey) {
        await admin
          .from("user_sessions")
          .delete()
          .eq("user_id", user.id)
          .neq("session_key", currentKey);
      }
      await supabase.auth.signOut({ scope: "others" });
      return NextResponse.json({ ok: true, scope: "others" });
    }

    if (id) {
      await admin
        .from("user_sessions")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);
      return NextResponse.json({ ok: true, id });
    }

    return NextResponse.json({ error: "Paramètre id ou scope requis" }, { status: 400 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur révocation session" },
      { status: 500 }
    );
  }
}
