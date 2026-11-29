"use server";
import { createAdminSupabaseClient, createServerSupabaseClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const voteSchema = z.object({
  salonId: z.string().min(1),
  memberId: z.string().min(1),
  vote: z.enum(["approve", "reject"]),
});

const joinSchema = z.object({
  code: z.string().min(3).max(40),
  name: z.string().min(2).max(120).optional(),
  phone: z.string().min(6).max(30).optional(),
});

const inviteSchema = z.object({
  salonId: z.string().min(1),
  name: z.string().min(2).max(120),
  phone: z.string().min(6).max(30),
});

const createSalonSchema = z.object({
  name: z.string().min(3).max(120),
  targetAmount: z.number().min(5000),
  initialContribution: z.number().min(0).optional(),
});

function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return Boolean(url && !url.includes("VOTRE_PROJECT_REF") && !url.includes("placeholder"));
}

export async function castVote(salonId: string, memberId: string, vote: "approve" | "reject") {
  const parsed = voteSchema.safeParse({ salonId, memberId, vote });
  if (!parsed.success) {
    return { success: false, error: "Paramètres de vote invalides." };
  }
  if (!isSupabaseConfigured()) {
    return { success: true, demo: true };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: "Vous devez être connecté pour voter." };
    }

    const admin = createAdminSupabaseClient();
    const { data: member } = await admin
      .from("salon_members")
      .select("id, user_id, salon_id")
      .eq("id", memberId)
      .eq("salon_id", salonId)
      .maybeSingle();

    if (!member || member.user_id !== user.id) {
      return { success: false, error: "Vous ne pouvez voter que pour votre propre siège." };
    }

    const { error: voteErr } = await supabase.from("salon_votes").upsert(
      {
        salon_id: salonId,
        member_id: memberId,
        vote,
        voted_at: new Date().toISOString(),
      },
      { onConflict: "salon_id,member_id" }
    );
    if (voteErr) {
      return { success: false, error: voteErr.message };
    }

    const { data: votes } = await admin
      .from("salon_votes")
      .select("vote")
      .eq("salon_id", salonId);
    const { data: members } = await admin
      .from("salon_members")
      .select("id, user_id")
      .eq("salon_id", salonId);

    if (votes && members && members.length > 0) {
      const approved = votes.filter((v) => v.vote === "approve").length;
      const rejected = votes.filter((v) => v.vote === "reject").length;
      const pct = (approved / members.length) * 100;

      if (pct >= 75) {
        await admin.from("salons").update({ status: "executed" }).eq("id", salonId);
        const notifs = members
          .filter((m) => m.user_id)
          .map((m) => ({
            user_id: m.user_id!,
            type: "quorum" as const,
            title: "✅ Quorum atteint — Séquestre débloqué",
            message: "Le vote collégial de 75% a été atteint. Les fonds sont en cours de transfert.",
            is_read: false,
          }));
        if (notifs.length > 0) {
          await admin.from("notifications").insert(notifs);
        }
      } else if (rejected / members.length > 0.25) {
        await admin.from("salons").update({ status: "rejected" }).eq("id", salonId);
      }
    }

    revalidatePath("/epargne-groupe");
    return { success: true, demo: false };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Erreur lors du vote." };
  }
}

export async function joinSalon(code: string, name?: string, phone?: string) {
  const parsed = joinSchema.safeParse({ code, name, phone });
  if (!parsed.success) {
    return { success: false, error: "Code salon invalide." };
  }
  if (!isSupabaseConfigured()) {
    return { success: true, demo: true, code: parsed.data.code };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: "Vous devez être connecté pour rejoindre un salon." };
    }

    const admin = createAdminSupabaseClient();
    const { data: salon } = await admin
      .from("salons")
      .select("id, name, code")
      .eq("code", parsed.data.code.trim().toUpperCase())
      .maybeSingle();

    if (!salon) {
      return { success: false, error: `Aucun salon trouvé avec le code #${parsed.data.code}.` };
    }

    const { data: existingMember } = await admin
      .from("salon_members")
      .select("id")
      .eq("salon_id", salon.id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingMember) {
      return { success: true, demo: false, alreadyMember: true, salonId: salon.id, code: salon.code };
    }

    const { error: insertErr } = await admin.from("salon_members").insert({
      salon_id: salon.id,
      user_id: user.id,
      name: parsed.data.name || user.user_metadata?.full_name || "Membre Kotis",
      phone: parsed.data.phone || user.phone || "",
      role: "membre",
      contribution: 0,
      status: "scelle",
    });

    if (insertErr) {
      return { success: false, error: insertErr.message };
    }

    await admin.from("notifications").insert({
      user_id: user.id,
      type: "quorum",
      title: `Adhésion confirmée — ${salon.name}`,
      message: `Votre part dans le salon #${salon.code} a été scellée au quorum.`,
      is_read: false,
    });

    revalidatePath("/epargne-groupe");
    return { success: true, demo: false, salonId: salon.id, code: salon.code };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Impossible de rejoindre le salon." };
  }
}

export async function inviteMember(salonId: string, name: string, phone: string) {
  const parsed = inviteSchema.safeParse({ salonId, name, phone });
  if (!parsed.success) {
    return { success: false, error: "Nom ou numéro invalide." };
  }
  if (!isSupabaseConfigured()) {
    return { success: true, demo: true };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: "Authentification requise." };
    }

    const { data: salon } = await supabase
      .from("salons")
      .select("id, admin_id")
      .eq("id", parsed.data.salonId)
      .maybeSingle();

    if (!salon || salon.admin_id !== user.id) {
      return { success: false, error: "Seul l'administrateur du salon peut inviter un membre." };
    }

    const { error: invErr } = await supabase.from("salon_members").insert({
      salon_id: parsed.data.salonId,
      name: parsed.data.name,
      phone: parsed.data.phone,
      role: "membre",
      contribution: 0,
      status: "en_attente",
    });
    if (invErr) {
      return { success: false, error: invErr.message };
    }

    await supabase.from("notifications").insert({
      user_id: user.id,
      type: "ussd",
      title: `Invitation enregistrée pour ${parsed.data.name}`,
      message: `Partagez le code du salon avec ${parsed.data.name} (${parsed.data.phone}) pour qu'il/elle rejoigne le groupe.`,
      is_read: false,
    });

    revalidatePath("/epargne-groupe");
    return { success: true, demo: false };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Erreur lors de l'invitation." };
  }
}

export async function createSalon(input: {
  name: string;
  targetAmount: number;
  initialContribution?: number;
}) {
  const parsed = createSalonSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Informations du groupe invalides." };
  }

  const code = `KTS-${Math.floor(100 + Math.random() * 900)}-GRP`;
  if (!isSupabaseConfigured()) {
    return { success: true, demo: true, code, name: parsed.data.name };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: "Vous devez être connecté pour créer un groupe." };
    }

    const { data: salon, error } = await supabase
      .from("salons")
      .insert({
        code,
        name: parsed.data.name,
        admin_id: user.id,
        target_amount: parsed.data.targetAmount,
        current_amount: 0,
        status: "active",
      })
      .select("id, code, name")
      .single();

    if (error || !salon) {
      return { success: false, error: error?.message || "Impossible de créer le salon." };
    }

    await supabase.from("salon_members").insert({
      salon_id: salon.id,
      user_id: user.id,
      name: user.user_metadata?.full_name || "Administrateur",
      phone: user.phone || "",
      role: "admin",
      contribution: 0,
      status: "scelle",
    });

    await supabase.from("notifications").insert({
      user_id: user.id,
      type: "quorum",
      title: `Groupe créé — ${salon.name}`,
      message: `Votre salon #${salon.code} est actif. Partagez le QR Code pour inviter les membres.`,
      is_read: false,
    });

    revalidatePath("/epargne-groupe");
    return { success: true, demo: false, salonId: salon.id, code: salon.code, name: salon.name };
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : "Erreur lors de la création." };
  }
}
