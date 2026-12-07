import { db } from "../lib/db.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Send email via Resend API with exponential backoff retry & DB queue logging.
 * Falls back to sandbox/dry-run logging when RESEND_API_KEY is not set in non-production.
 */
export async function sendEmailWithRetry({
  leadId = null,
  template,
  to,
  replyTo = undefined,
  subject,
  html,
  text,
  maxAttempts = 3,
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM || process.env.EMAIL_FROM || "SIEME <noreply@sieme.in>";

  if (!apiKey) {
    // Sandbox / local mode: record in email_queue without failing local dev/tests
    const logged = await db.logEmailQueue({
      leadId,
      template,
      toEmail: to,
      subject,
      htmlBody: html,
      textBody: text,
      status: process.env.NODE_ENV === "production" ? "failed" : "sent",
      attempts: 1,
      lastError: process.env.NODE_ENV === "production" ? "RESEND_API_KEY missing" : null,
      providerMessageId: process.env.NODE_ENV === "production" ? null : `sandbox-${Date.now()}`,
    });
    return { ok: process.env.NODE_ENV !== "production", sandbox: true, id: logged.id };
  }

  let lastError = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: replyTo,
          subject,
          html,
          text,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        await db.logEmailQueue({
          leadId,
          template,
          toEmail: to,
          subject,
          htmlBody: html,
          textBody: text,
          status: "sent",
          attempts: attempt,
          providerMessageId: data.id || null,
        });
        return { ok: true, id: data.id };
      }

      lastError = data?.message || `HTTP ${res.status}`;
    } catch (err) {
      lastError = err.message;
    }

    if (attempt < maxAttempts) {
      await sleep(250 * 2 ** (attempt - 1));
    }
  }

  await db.logEmailQueue({
    leadId,
    template,
    toEmail: to,
    subject,
    htmlBody: html,
    textBody: text,
    status: "dead",
    attempts: maxAttempts,
    lastError,
  });

  console.error(`[email] Failed after ${maxAttempts} attempts (${template} -> ${to}): ${lastError}`);
  return { ok: false, error: lastError };
}
