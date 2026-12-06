import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const RECLAMATIONS_TARGET_EMAIL = "mbeleglaurent0@gmail.com";

const schema = z.object({
  category: z.enum(["depot", "retrait", "tontine", "kyc", "securite", "autre"]),
  subject: z.string().min(3).max(160),
  message: z.string().min(5).max(3000),
  transactionRef: z.string().max(80).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Formulaire invalide." },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
    }

    const reference = `KTS-SAV-${Date.now().toString().slice(-6)}`;

    const { error: dbErr } = await supabase.from("support_tickets").insert({
      user_id: user.id,
      reference,
      category: parsed.data.category,
      transaction_ref: parsed.data.transactionRef?.trim() || null,
      subject: parsed.data.subject.trim(),
      message: parsed.data.message.trim(),
      status: "open",
    });

    if (dbErr) {
      return NextResponse.json({ error: dbErr.message }, { status: 500 });
    }

    const senderInfo = user.email || user.phone || user.id;
    const emailSubject = `[Kotis Réclamation ${reference}] ${parsed.data.subject.trim()}`;
    const emailText = [
      `Référence : ${reference}`,
      `Catégorie : ${parsed.data.category}`,
      `Utilisateur : ${user.user_metadata?.full_name || "Membre Kotis"} (${senderInfo})`,
      parsed.data.transactionRef ? `Réf. Transaction : ${parsed.data.transactionRef}` : null,
      "",
      "Message :",
      parsed.data.message.trim(),
    ]
      .filter(Boolean)
      .join("\n");

    let emailDispatched = false;

    if (process.env.RESEND_API_KEY) {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || "Kotis Épargne <onboarding@resend.dev>",
          to: [RECLAMATIONS_TARGET_EMAIL],
          subject: emailSubject,
          text: emailText,
        }),
      }).catch(() => null);
      emailDispatched = Boolean(resendRes?.ok);
    }

    if (!emailDispatched) {
      const fsRes = await fetch(`https://formsubmit.co/ajax/${RECLAMATIONS_TARGET_EMAIL}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: emailSubject,
          reference,
          categorie: parsed.data.category,
          utilisateur: senderInfo,
          transaction_ref: parsed.data.transactionRef || "Aucune",
          message: parsed.data.message.trim(),
        }),
      }).catch(() => null);
      emailDispatched = Boolean(fsRes?.ok);
    }

    return NextResponse.json({
      success: true,
      reference,
      emailDispatched,
      targetEmail: RECLAMATIONS_TARGET_EMAIL,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur lors de l'envoi de la réclamation." },
      { status: 500 }
    );
  }
}
