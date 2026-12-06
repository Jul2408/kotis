import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/auth/admin";

const ticketSchema = z.object({
  ticketId: z.string().uuid(),
  status: z.enum(["open", "in_progress", "resolved"]),
});

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireSuperAdmin();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const parsed = ticketSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Paramètres invalides" }, { status: 400 });
    }

    const { admin } = auth;
    const { data: ticket, error } = await admin
      .from("support_tickets")
      .update({ status: parsed.data.status })
      .eq("id", parsed.data.ticketId)
      .select("user_id, reference, subject")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (ticket?.user_id) {
      await admin.from("notifications").insert({
        user_id: ticket.user_id,
        type: "reminder",
        title: `Réclamation ${ticket.reference} mise à jour`,
        message: `Statut de « ${ticket.subject} » : ${
          parsed.data.status === "resolved"
            ? "Résolue"
            : parsed.data.status === "in_progress"
            ? "En cours de traitement"
            : "Ouverte"
        }.`,
        is_read: false,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur mise à jour ticket" },
      { status: 500 }
    );
  }
}
