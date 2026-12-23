/**
 * Early lead capture: the client's name and WhatsApp, taken as soon as they have a price, so a visitor who
 * leaves halfway can still be followed up.
 *
 * Where the lead goes:
 * - NEXT_PUBLIC_LEAD_WEBHOOK_URL set (for example a Google Apps Script, Make or Zapier webhook): it is posted
 *   there and the client carries on once it answers {"ok":true}.
 * - Not set, or it fails: the client's WhatsApp opens with a ready message to NEXT_PUBLIC_DESIGNER_WHATSAPP; they tap send.
 *
 * The confirmed order is posted to the same webhook (kind "order") the moment the client presses Send on the
 * Confirm step, so it is on record even if they never press send in WhatsApp or their email app.
 */
export const LEAD_WEBHOOK_URL = process.env.NEXT_PUBLIC_LEAD_WEBHOOK_URL ?? "";

export type Lead = {
  /** "lead": name and WhatsApp taken early. "order": the client confirmed on the last step. */
  kind?: "lead" | "order";
  name: string;
  phone: string;
  packageLabel: string;
  total: number;
  pages: string[];
  sections: number;
  link?: string;
  at: string;
  /** Orders only. */
  email?: string;
  company?: string;
  /** Orders only: the Google sign-in token, which the webhook checks with Google. */
  googleToken?: string;
  /** Orders only: the whole order as the client sends it on WhatsApp or by email. */
  order?: string;
};

/**
 * Posts the lead and waits for the answer. "ok" only when the webhook replies {"ok":true}, as the Google Sheet script
 * does. "login" when it wants a fresh Google sign-in. Anything else (offline, timeout, an error page) is "failed", so the client is
 * never told we have something we might not have.
 */
export async function postLead(lead: Lead): Promise<"ok" | "login" | "failed"> {
  if (!LEAD_WEBHOOK_URL) return "failed";
  try {
    // text/plain keeps it a "simple" request, so Apps Script accepts it without CORS setup and we can read its reply.
    // keepalive lets it finish if the page is left, but browsers refuse it above 64 KB, which a long order can reach.
    const body = JSON.stringify(lead);
    const res = await fetch(LEAD_WEBHOOK_URL, {
      method: "POST",
      keepalive: new Blob([body]).size < 60000,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
      signal: AbortSignal.timeout(15000),
    });
    const reply = (await res.json()) as { ok?: unknown; error?: unknown } | null;
    if (res.ok && reply?.ok === true) return "ok";
    return reply?.error === "login" ? "login" : "failed";
  } catch {
    return "failed";
  }
}

/** Malaysian numbers: at least 9 digits once spaces, dashes and + are taken out. */
export const phoneLooksOk = (v: string) => v.replace(/\D/g, "").length >= 9;
