import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { verifyCampayWebhookSignature } from "@/lib/payments/campay";

async function processWebhook(payload: Record<string, string | undefined>) {
  const status = (payload.status || "").toUpperCase();
  const externalRef = payload.external_reference;
  const campayRef = payload.reference;
  const operatorRef = payload.operator_reference || campayRef;

  if (!externalRef) {
    return NextResponse.json({ received: true, ignored: "missing_external_reference" });
  }

  const admin = createAdminSupabaseClient();

  const { data: tx } = await admin
    .from("transactions")
    .select("id, user_id, tirelire_id, dossier_id, amount, status, type")
    .eq("reference", externalRef)
    .maybeSingle();

  if (!tx) {
    return NextResponse.json({ received: true, ignored: "transaction_not_found" });
  }

  // Idempotency: skip if already confirmed
  if (tx.status === "confirmed") {
    return NextResponse.json({ received: true, alreadyConfirmed: true });
  }

  if (status === "SUCCESSFUL" && tx.type === "deposit") {
    const paidAmount = payload.amount ? Number(payload.amount) : tx.amount;
    const currency = (payload.currency || "XAF").toUpperCase();
    if (currency !== "XAF" || Number.isNaN(paidAmount) || paidAmount < tx.amount) {
      return NextResponse.json({ received: true, ignored: "amount_or_currency_mismatch" }, { status: 400 });
    }

    const { data: rpcRes, error: rpcErr } = await admin.rpc("rpc_confirm_campay_deposit", {
      p_reference: externalRef,
      p_operator_ref: operatorRef || "",
      p_paid_amount: Math.round(paidAmount),
      p_currency: currency,
    });

    if (rpcErr) {
      return NextResponse.json({ error: "Erreur confirmation atomique" }, { status: 500 });
    }

    return NextResponse.json({ received: true, status, result: rpcRes });
  } else if (status === "FAILED") {
    await admin
      .from("transactions")
      .update({ status: "failed", operator_ref: operatorRef || null })
      .eq("id", tx.id);
  }

  return NextResponse.json({ received: true, status });
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-campay-signature") || req.headers.get("signature");
    if (!verifyCampayWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Signature invalide" }, { status: 401 });
    }

    const json = JSON.parse(rawBody) as Record<string, string | undefined>;
    return await processWebhook(json);
  } catch {
    return NextResponse.json({ error: "Webhook invalide" }, { status: 400 });
  }
}

export async function GET(req: NextRequest) {
  const params = Object.fromEntries(req.nextUrl.searchParams.entries());
  const signature = params.signature || req.headers.get("x-campay-signature");
  if (!verifyCampayWebhookSignature(req.nextUrl.search, signature)) {
    return NextResponse.json({ error: "Signature invalide" }, { status: 401 });
  }
  return await processWebhook(params);
}
