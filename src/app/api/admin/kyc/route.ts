import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/auth/admin";

const kycSchema = z.object({
  userId: z.string().uuid(),
  kycLevel: z.number().int().min(0).max(3).optional(),
  isFrozen: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireSuperAdmin();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const parsed = kycSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Paramètres invalides" }, { status: 400 });
    }

    const patch: { kyc_level?: number; is_frozen?: boolean } = {};
    if (typeof parsed.data.kycLevel === "number") patch.kyc_level = parsed.data.kycLevel;
    if (typeof parsed.data.isFrozen === "boolean") patch.is_frozen = parsed.data.isFrozen;

    const { admin } = auth;
    const { error } = await admin.from("profiles").update(patch).eq("id", parsed.data.userId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await admin.from("notifications").insert({
      user_id: parsed.data.userId,
      type: "security",
      title:
        typeof parsed.data.isFrozen === "boolean"
          ? parsed.data.isFrozen
            ? "Compte temporairement gelé"
            : "Compte réactivé"
          : `Niveau KYC mis à jour (Tier ${parsed.data.kycLevel})`,
      message:
        typeof parsed.data.isFrozen === "boolean"
          ? parsed.data.isFrozen
            ? "Votre compte a été suspendu par l'administration Kotis."
            : "Votre compte Kotis est de nouveau actif."
          : `Votre vérification d'identité est maintenant au niveau Tier ${parsed.data.kycLevel}.`,
      is_read: false,
    });

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur mise à jour KYC" },
      { status: 500 }
    );
  }
}
