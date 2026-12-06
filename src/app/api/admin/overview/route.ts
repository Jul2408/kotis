import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/admin";

export async function GET() {
  try {
    const auth = await requireSuperAdmin();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { admin } = auth;

    const [profRes, tirRes, txRes, ticketRes, salonRes] = await Promise.all([
      admin.from("profiles").select("*").order("created_at", { ascending: false }).limit(100),
      admin.from("tirelires").select("current_amount"),
      admin.from("transactions").select("*").order("created_at", { ascending: false }).limit(50),
      admin.from("support_tickets").select("*").order("created_at", { ascending: false }).limit(50),
      admin.from("salons").select("*").order("created_at", { ascending: false }).limit(50),
    ]);

    const profiles = profRes.data || [];
    const totalAum = (tirRes.data || []).reduce((sum, t) => sum + (t.current_amount || 0), 0);
    const transactions = txRes.data || [];
    const tickets = ticketRes.data || [];
    const salons = salonRes.data || [];

    return NextResponse.json({
      stats: {
        totalUsers: profiles.length,
        totalAum,
        totalTransactions: transactions.length,
        openTickets: tickets.filter((t) => t.status !== "resolved").length,
        activeSalons: salons.filter((s) => s.status === "active").length,
      },
      profiles,
      transactions,
      tickets,
      salons,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur serveur admin" },
      { status: 500 }
    );
  }
}
