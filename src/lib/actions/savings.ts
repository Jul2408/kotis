"use server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

const operationSchema = z.object({
  tirelireId: z.string().uuid(),
  amount: z.number().int().min(500, "Montant minimum : 500 FCFA").max(50000000, "Montant maximum dépassé"),
  channel: z.enum(["mtn", "orange", "wave", "sequestre"]),
});

export async function depositToTirelire(
  tirelireId: string,
  amount: number,
  channel: "mtn" | "orange" | "wave" | "sequestre"
) {
  const parsed = operationSchema.parse({ tirelireId, amount, channel });
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Non authentifié");

  const reference = "KTS-" + Date.now();
  const { data, error } = await (supabase.rpc as unknown as (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: Error | null }>)(
    "rpc_deposit_tirelire",
    {
      p_tirelire_id: parsed.tirelireId,
      p_amount: parsed.amount,
      p_channel: parsed.channel,
      p_reference: reference,
    }
  );
  if (error) throw error;

  revalidatePath("/tableau-de-bord");
  revalidatePath("/transactions");
  revalidatePath("/dossiers");
  return { success: true, data };
}

export async function withdrawFromTirelire(
  tirelireId: string,
  amount: number,
  channel: "mtn" | "orange" | "wave" | "sequestre"
) {
  const parsed = operationSchema.parse({ tirelireId, amount, channel });
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Non authentifié");

  const reference = "KTS-WDR-" + Date.now();
  const { data, error } = await (supabase.rpc as unknown as (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: Error | null }>)(
    "rpc_withdraw_tirelire",
    {
      p_tirelire_id: parsed.tirelireId,
      p_amount: parsed.amount,
      p_channel: parsed.channel,
      p_reference: reference,
    }
  );
  if (error) throw error;

  revalidatePath("/tableau-de-bord");
  revalidatePath("/transactions");
  revalidatePath("/dossiers");
  return { success: true, data };
}
