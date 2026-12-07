import { db } from "../server/lib/db.js";
import { sendEmailWithRetry } from "../server/email/mailer.js";
import {
  buildInternalLeadEmail,
  buildWaitlistConfirmationEmail,
} from "../server/email/templates.js";
import { parseJsonBody, sendJson } from "../server/lib/http.js";
import { reportServerError } from "../server/lib/sentry.js";
import {
  checkRateLimit,
  getClientIp,
  hashIp,
  verifyCsrfOrigin,
  verifyTurnstileToken,
} from "../server/lib/security.js";
import { sanitizeText, waitlistSchema } from "../server/lib/validation.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }
  if (!verifyCsrfOrigin(req)) {
    return sendJson(res, 403, { error: "Invalid request origin" });
  }

  const ip = getClientIp(req);
  const ipHash = hashIp(ip);
  const rl = await checkRateLimit(`waitlist:${ipHash}`, { maxHits: 10, windowMs: 60_000 });
  if (!rl.allowed) {
    return sendJson(
      res,
      429,
      { error: "Too many requests. Please try again shortly." },
      { "Retry-After": String(rl.retryAfterSec) }
    );
  }

  try {
    const rawBody = await parseJsonBody(req);
    const parsed = waitlistSchema.safeParse(rawBody);
    if (!parsed.success) {
      return sendJson(res, 400, {
        error: "Please enter a valid email address.",
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const data = parsed.data;
    if (data.honeypot && data.honeypot.trim().length > 0) {
      return sendJson(res, 200, { ok: true, id: "accepted" });
    }

    const turnstile = await verifyTurnstileToken(data.turnstileToken, ip);
    if (!turnstile.ok) {
      return sendJson(res, 400, {
        error: "Bot verification failed. Please refresh and try again.",
      });
    }

    const savedLead = await db.insertLead({
      leadType: "waitlist",
      name: sanitizeText(data.name, 120),
      email: sanitizeText(data.email, 254),
      productInterest: sanitizeText(data.productInterest, 120),
      topic: `Waitlist: ${sanitizeText(data.productInterest, 120)}`,
      sourceRoute: sanitizeText(data.sourceRoute, 120),
      consentGiven: data.consentGiven,
      utm: data.utm,
      ipHash,
      userAgent: sanitizeText(req.headers?.["user-agent"] || "", 256),
    });

    const teamInbox = process.env.TEAM_INBOX_EMAIL || "info@sieme.in";
    const siteUrl = process.env.VITE_SITE_URL || "https://sieme.in";

    await Promise.all([
      sendEmailWithRetry({
        leadId: savedLead.id,
        template: "internal_waitlist_notification",
        to: teamInbox,
        replyTo: savedLead.email,
        ...buildInternalLeadEmail(savedLead),
      }),
      sendEmailWithRetry({
        leadId: savedLead.id,
        template: "waitlist_confirmation",
        to: savedLead.email,
        replyTo: teamInbox,
        ...buildWaitlistConfirmationEmail(savedLead, siteUrl),
      }),
    ]);

    return sendJson(res, 201, {
      ok: true,
      id: savedLead.id,
      message: `You're on the ${savedLead.product_interest} waitlist! Confirmation sent to ${savedLead.email}.`,
    });
  } catch (err) {
    reportServerError(err, { route: "/api/waitlist" });
    return sendJson(res, 500, {
      error: "Unable to join waitlist right now. Please try again later.",
    });
  }
}
