import crypto from "crypto";

const CAMPAY_BASE_URL = process.env.CAMPAY_BASE_URL || "https://demo.campay.net/api";

export interface CampayCollectInput {
  amount: number;
  phone: string;
  description: string;
  externalReference: string;
}

export interface CampayWithdrawInput {
  amount: number;
  phone: string;
  description: string;
  externalReference: string;
}

export function normalizeCameroonPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("237") && digits.length >= 12) return digits;
  if (digits.length === 9 && digits.startsWith("6")) return `237${digits}`;
  return digits;
}

export function isCampayConfigured(): boolean {
  return Boolean(
    process.env.CAMPAY_PERMANENT_TOKEN ||
      (process.env.CAMPAY_APP_USERNAME && process.env.CAMPAY_APP_PASSWORD)
  );
}

async function getCampayToken(): Promise<string> {
  if (process.env.CAMPAY_PERMANENT_TOKEN) {
    return process.env.CAMPAY_PERMANENT_TOKEN;
  }

  const res = await fetch(`${CAMPAY_BASE_URL}/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: process.env.CAMPAY_APP_USERNAME,
      password: process.env.CAMPAY_APP_PASSWORD,
    }),
  });

  if (!res.ok) {
    throw new Error(`Campay auth error (${res.status})`);
  }

  const data = (await res.json()) as { token?: string };
  if (!data.token) {
    throw new Error("Campay token missing in response");
  }
  return data.token;
}

export async function campayCollect(input: CampayCollectInput) {
  const phone = normalizeCameroonPhone(input.phone);

  if (!isCampayConfigured()) {
    return {
      mode: "sandbox" as const,
      reference: `CMP-SBX-${Date.now()}`,
      ussd_code: "*126#",
      operator: phone.startsWith("23769") || phone.startsWith("237655") ? "ORANGE" : "MTN",
      status: "PENDING",
    };
  }

  const token = await getCampayToken();
  const res = await fetch(`${CAMPAY_BASE_URL}/collect/`, {
    method: "POST",
    headers: {
      Authorization: `Token ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: String(Math.round(input.amount)),
      currency: "XAF",
      from: phone,
      description: input.description,
      external_reference: input.externalReference,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || `Campay collect failed (${res.status})`);
  }

  return {
    mode: "live" as const,
    ...(data as { reference: string; ussd_code?: string; operator?: string; status?: string }),
  };
}

export async function campayWithdraw(input: CampayWithdrawInput) {
  const phone = normalizeCameroonPhone(input.phone);

  if (!isCampayConfigured()) {
    return {
      mode: "sandbox" as const,
      reference: `CMP-WDR-${Date.now()}`,
      status: "SUCCESSFUL",
    };
  }

  const token = await getCampayToken();
  const res = await fetch(`${CAMPAY_BASE_URL}/withdraw/`, {
    method: "POST",
    headers: {
      Authorization: `Token ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: String(Math.round(input.amount)),
      to: phone,
      description: input.description,
      external_reference: input.externalReference,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || `Campay withdraw failed (${res.status})`);
  }

  return {
    mode: "live" as const,
    ...(data as { reference: string; status?: string }),
  };
}

export async function campayGetTransactionStatus(reference: string) {
  if (!isCampayConfigured()) {
    return { reference, status: "SUCCESSFUL", mode: "sandbox" as const };
  }

  const token = await getCampayToken();
  const res = await fetch(`${CAMPAY_BASE_URL}/transaction/${encodeURIComponent(reference)}/`, {
    headers: { Authorization: `Token ${token}` },
  });

  if (!res.ok) {
    throw new Error(`Campay status check failed (${res.status})`);
  }

  return res.json();
}

export function verifyCampayWebhookSignature(rawBody: string, headerSignature: string | null): boolean {
  const secret = process.env.CAMPAY_WEBHOOK_SECRET;
  if (!secret) {
    // En production, refuser tout webhook non signé
    return process.env.NODE_ENV !== "production";
  }
  if (!headerSignature) return false;

  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(headerSignature));
  } catch {
    return headerSignature === secret;
  }
}
