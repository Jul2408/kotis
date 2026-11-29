import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import { campayWithdraw } from "@/lib/payments/campay";
import { checkRateLimit } from "@/lib/security/rate-limit";

const withdrawSchema = z.object({
  amount: z.number().min(500, "Montant minimum 500 FCFA"),
  phone: z.string().min(9).max(20),
  tirelireId: z.string().uuid(),
  channel: z.enum(["mtn", "orange"]).default("mtn"),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = withdrawSchema.safeParse(await req.json());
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

    const rl = checkRateLimit(`withdraw:${user.id}`, 5, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Trop de demandes de retrait. Réessayez dans ${rl.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const reference = `KTS-WDR-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    // 1. Atomic debit & lock check in Postgres before any external payout
    const { data: rpcData, error: rpcErr } = await supabase.rpc(
      "rpc_withdraw_tirelire" as never,
      {
        p_tirelire_id: parsed.data.tirelireId,
        p_amount: Math.round(parsed.data.amount),
        p_channel: parsed.data.channel,
        p_reference: reference,
      } as never
    );

    if (rpcErr) {
      return NextResponse.json({ error: rpcErr.message }, { status: 400 });
    }

    const admin = createAdminSupabaseClient();

    // 2. Execute direct disbursement to user's Mobile Money via Campay (with rollback on failure)
    let payout;
    try {
      payout = await campayWithdraw({
        amount: parsed.data.amount,
        phone: parsed.data.phone,
        description: `Retrait Kotis (${reference})`,
        externalReference: reference,
      });
    } catch (payoutErr) {
      // Compensate: refund user balance & mark transaction failed so no money is lost
      await admin.rpc(
        "rpc_refund_failed_withdrawal" as never,
        {
          p_user_id: user.id,
          p_tirelire_id: parsed.data.tirelireId,
          p_amount: Math.round(parsed.data.amount),
          p_reference: reference,
        } as never
      );
      throw payoutErr;
    }

    await admin
      .from("transactions")
      .update({ operator_ref: payout.reference })
      .eq("reference", reference);

    await admin.from("notifications").insert({
      user_id: user.id,
      type: "ussd",
      title: `Retrait ${parsed.data.channel === "orange" ? "Orange Money" : "MTN MoMo"} envoyé`,
      message: `${Math.round(parsed.data.amount).toLocaleString("fr-FR")} FCFA transférés vers votre numéro. Réf: ${reference}.`,
      is_read: false,
    });

    return NextResponse.json({
      success: true,
      reference,
      campayReference: payout.reference,
      newBalance: (rpcData as { new_balance?: number } | null)?.new_balance,
      status: payout.status || "SUCCESSFUL",
      mode: payout.mode,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur lors du retrait Campay" },
      { status: 500 }
    );
  }
}
