import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import * as webpush from "web-push";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const pushSchema = z.object({
  title: z.string().min(1).max(120),
  body: z.string().min(1).max(500),
  url: z.string().optional(),
  tag: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const parsed = pushSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides" }, { status: 400 });
    }

    const { title, body, url, tag } = parsed.data;

    await supabase.from("notifications").insert({
      user_id: user.id,
      type: "reminder",
      title,
      message: body,
      is_read: false,
      metadata: { url: url || "/tableau-de-bord", tag: tag || "kotis-reminder" },
    });

    const { data: subs } = await supabase
      .from("push_subscriptions")
      .select("*")
      .eq("user_id", user.id);

    const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || process.env.VAPID_PUBLIC_KEY;
    const vapidPrivate = process.env.VAPID_PRIVATE_KEY;
    let delivered = 0;

    if (subs && subs.length > 0 && vapidPublic && vapidPrivate) {
      webpush.setVapidDetails("mailto:support@kotis-epargne.cm", vapidPublic, vapidPrivate);
      const payload = JSON.stringify({
        title,
        body,
        url: url || "/tableau-de-bord",
        tag: tag || "kotis-notif",
      });

      await Promise.all(
        subs.map(async (sub) => {
          try {
            await webpush.sendNotification(
              {
                endpoint: sub.endpoint,
                keys: { p256dh: sub.p256dh, auth: sub.auth },
              },
              payload
            );
            delivered += 1;
          } catch (err: unknown) {
            const status = (err as { statusCode?: number })?.statusCode;
            if (status === 404 || status === 410) {
              await supabase.from("push_subscriptions").delete().eq("id", sub.id);
            }
          }
        })
      );
    }

    return NextResponse.json({ sent: subs?.length ?? 0, delivered, title, body });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
