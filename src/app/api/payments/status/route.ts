import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import { campayGetTransactionStatus } from "@/lib/payments/campay";

export async function GET(req: NextRequest) {
  try {
    const reference = req.nextUrl.searchParams.get("reference");
    const campayReference = req.nextUrl.searchParams.get("campayReference");

    if (!reference) {
      return NextResponse.json({ error: "Référence manquante" }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    const admin = createAdminSupabaseClient();
    const { data: tx } = await admin
      .from("transactions")
      .select("id, user_id, amount, status, type, operator_ref")
      .eq("reference", reference)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!tx) {
      return NextResponse.json({ error: "Transaction introuvable" }, { status: 404 });
    }

    if (tx.status === "confirmed") {
      return NextResponse.json({ status: "SUCCESSFUL", confirmed: true });
    }
    if (tx.status === "failed") {
      return NextResponse.json({ status: "FAILED", confirmed: false });
    }

    const remoteRef = campayReference || tx.operator_ref;
    if (!remoteRef) {
      return NextResponse.json({ status: "PENDING", confirmed: false });
    }

    const remote = (await campayGetTransactionStatus(remoteRef)) as {
      status?: string;
      operator_reference?: string;
      amount?: string | number;
      currency?: string;
    };

    const remoteStatus = (remote.status || "PENDING").toUpperCase();

    if (remoteStatus === "SUCCESSFUL" && tx.type === "deposit") {
      const paidAmount = remote.amount ? Number(remote.amount) : tx.amount;
      const currency = (remote.currency || "XAF").toUpperCase();
      if (currency === "XAF" && !Number.isNaN(paidAmount) && paidAmount >= tx.amount) {
        await admin.rpc("rpc_confirm_campay_deposit", {
          p_reference: reference,
          p_operator_ref: remote.operator_reference || remoteRef,
          p_paid_amount: Math.round(paidAmount),
          p_currency: currency,
        });
      }
      return NextResponse.json({ status: "SUCCESSFUL", confirmed: true });
    }

    if (remoteStatus === "FAILED") {
      await admin
        .from("transactions")
        .update({ status: "failed", operator_ref: remote.operator_reference || remoteRef })
        .eq("id", tx.id);
      return NextResponse.json({ status: "FAILED", confirmed: false });
    }

    return NextResponse.json({ status: remoteStatus, confirmed: false });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur vérification statut" },
      { status: 500 }
    );
  }
}
