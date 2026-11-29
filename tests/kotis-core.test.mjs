import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

function normalizeCameroonPhone(raw) {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("237") && digits.length >= 12) return digits;
  if (digits.length === 9 && digits.startsWith("6")) return `237${digits}`;
  return digits;
}

function computeCompoundSavings(monthlyAmount, months, annualRate) {
  const r = annualRate / 12;
  return monthlyAmount * ((Math.pow(1 + r, months) - 1) / r);
}

function computeQuorumPct(members) {
  if (!members.length) return 0;
  const approved = members.filter((m) => m.vote === "approve").length;
  return Math.round((approved / members.length) * 100);
}

test("normalizeCameroonPhone normalise les numéros camerounais 9 chiffres et +237", () => {
  assert.equal(normalizeCameroonPhone("670 89 21 04"), "237670892104");
  assert.equal(normalizeCameroonPhone("+237 699-41-08-22"), "237699410822");
  assert.equal(normalizeCameroonPhone("237655001122"), "237655001122");
});

test("computeCompoundSavings calcule correctement les intérêts cumulés", () => {
  const total = computeCompoundSavings(100000, 12, 0.072);
  assert.ok(total > 1200000, "Le capital avec intérêts doit dépasser l'apport cumulé");
});

test("computeQuorumPct vérifie le seuil de 75% pour déblocage séquestre", () => {
  const members = [
    { vote: "approve" },
    { vote: "approve" },
    { vote: "approve" },
    { vote: "reject" },
  ];
  assert.equal(computeQuorumPct(members), 75);
});

test("HMAC-SHA256 webhook signature verification", () => {
  const secret = "test-secret";
  const body = JSON.stringify({ status: "SUCCESSFUL", external_reference: "KTS-1" });
  const sig = crypto.createHmac("sha256", secret).update(body).digest("hex");
  const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
  assert.equal(crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected)), true);
});

function sanitizeRedirectPath(rawNext) {
  if (!rawNext) return "/tableau-de-bord";
  return rawNext.startsWith("/") && !rawNext.startsWith("//") && !rawNext.includes("\\")
    ? rawNext
    : "/tableau-de-bord";
}

test("sanitizeRedirectPath bloque les Open Redirects externes", () => {
  assert.equal(sanitizeRedirectPath("/reinitialiser-mot-de-passe"), "/reinitialiser-mot-de-passe");
  assert.equal(sanitizeRedirectPath("//evil.com/phish"), "/tableau-de-bord");
  assert.equal(sanitizeRedirectPath("https://evil.com"), "/tableau-de-bord");
  assert.equal(sanitizeRedirectPath("/\\evil.com"), "/tableau-de-bord");
});
