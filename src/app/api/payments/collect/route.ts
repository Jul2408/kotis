import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import { campayCollect } from "@/lib/payments/campay";
import { checkRateLimit } from "@/lib/security/rate-limit";

const collectSchema = z.object({
  amount: z.number().min(500, "Montant minimum 500 FCFA"),
  phone: z.string().min(9).max(20),
  tirelireId: z.string().uuid().optional(),
  dossierId: z.string().uuid().optional(),
  channel: z.enum(["mtn", "orange"]).default("mtn"),
  description: z.string().max(160).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = collectSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Paramètres invalides" },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const rl = checkRateLimit(`collect:${user.id}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Trop de requêtes. Réessayez dans ${rl.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const reference = `KTS-CMP-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const admin = createAdminSupabaseClient();

    let resolvedDossierId = parsed.data.dossierId || null;
    if (parsed.data.tirelireId) {
      const { data: ownTirelire } = await admin
        .from("tirelires")
        .select("id, user_id, dossier_id")
        .eq("id", parsed.data.tirelireId)
        .maybeSingle();

      if (!ownTirelire || ownTirelire.user_id !== user.id) {
        return NextResponse.json({ error: "Tirelire introuvable ou non autorisée" }, { status: 403 });
      }
      resolvedDossierId = ownTirelire.dossier_id;
    } else if (resolvedDossierId) {
      const { data: ownDossier } = await admin
        .from("dossiers")
        .select("id, user_id")
        .eq("id", resolvedDossierId)
        .maybeSingle();

      if (!ownDossier || ownDossier.user_id !== user.id) {
        return NextResponse.json({ error: "Dossier introuvable ou non autorisé" }, { status: 403 });
      }
    }

    const { error: txErr } = await admin.from("transactions").insert({
      user_id: user.id,
      tirelire_id: parsed.data.tirelireId || null,
      dossier_id: resolvedDossierId,
      type: "deposit",
      title: `Dépôt ${parsed.data.channel === "orange" ? "Orange Money" : "MTN MoMo"}`,
      amount: Math.round(parsed.data.amount),
      channel: parsed.data.channel,
      reference,
      status: "pending",
    });

    if (txErr) {
      return NextResponse.json({ error: "Impossible d'initialiser la transaction" }, { status: 500 });
    }

    const campayRes = await campayCollect({
      amount: parsed.data.amount,
      phone: parsed.data.phone,
      description: parsed.data.description || `Dépôt Kotis (${reference})`,
      externalReference: reference,
    });

    await admin
      .from("transactions")
      .update({ operator_ref: campayRes.reference })
      .eq("reference", reference);

    return NextResponse.json({
      success: true,
      reference,
      campayReference: campayRes.reference,
      ussdCode: campayRes.ussd_code,
      operator: campayRes.operator,
      status: campayRes.status || "PENDING",
      mode: campayRes.mode,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur lors du dépôt Campay" },
      { status: 500 }
    );
  }
}
