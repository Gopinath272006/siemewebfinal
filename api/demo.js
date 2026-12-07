import crypto from "node:crypto";
import { sendSmtpMailWithRetry } from "../server/email/smtp.js";
import {
  buildInternalLeadEmail,
  buildVisitorConfirmationEmail,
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
import {
  contactSchema,
  sanitizeText,
  stripHeaderInjection,
} from "../server/lib/validation.js";

function isSystemOrInboundAddress(email, mailTo, mailFrom) {
  const normalized = email.toLowerCase();
  if (normalized === mailTo.toLowerCase()) return true;
  if (mailFrom && normalized === mailFrom.toLowerCase()) return true;
  return /^(no-?reply|noreply|mailer-daemon|postmaster|bounce)@/i.test(normalized);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }
  if (!verifyCsrfOrigin(req)) {
    return sendJson(res, 403, { error: "Invalid request origin" });
  }

  const ip = getClientIp(req);
  const ipHash = hashIp(ip);
  const rl = await checkRateLimit(`demo:${ipHash}`, { maxHits: 10, windowMs: 60_000 });
  if (!rl.allowed) {
    return sendJson(
      res,
      429,
      { error: "Too many requests. Please try again shortly." },
      { "Retry-After": String(rl.retryAfterSec) }
    );
  }

  const mailTo = process.env.MAIL_TO || process.env.TEAM_INBOX_EMAIL || "info@sieme.in";
  const mailFrom = process.env.MAIL_FROM || process.env.SMTP_USER || "";

  try {
    const rawBody = await parseJsonBody(req);
    const parsed = contactSchema.safeParse({ ...rawBody, type: "demo" });
    if (!parsed.success) {
      return sendJson(res, 400, {
        error: "Please check your form details and try again.",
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

    const lead = {
      id: crypto.randomUUID(),
      lead_type: "demo",
      name: sanitizeText(data.name, 120),
      email: stripHeaderInjection(sanitizeText(data.email, 254)),
      company: sanitizeText(data.company, 160),
      phone: sanitizeText(data.phone, 40),
      message: sanitizeText(data.message, 4000),
      topic: stripHeaderInjection(sanitizeText(data.topic, 160)),
      product_interest: stripHeaderInjection(sanitizeText(data.productInterest, 120)),
      team_size: stripHeaderInjection(sanitizeText(data.teamSize, 60)),
      source_route: sanitizeText(data.sourceRoute, 120),
      utm_source: sanitizeText(data.utm?.utm_source || "", 120),
      utm_medium: sanitizeText(data.utm?.utm_medium || "", 120),
      utm_campaign: sanitizeText(data.utm?.utm_campaign || "", 120),
      consent_given: Boolean(data.consentGiven),
      created_at: new Date().toISOString(),
    };

    const siteUrl = process.env.VITE_SITE_URL || "https://sieme.in";
    const internalEmail = buildInternalLeadEmail(lead);

    // 1. Send internal notification (with 1 retry); fail loudly if it fails
    const internalResult = await sendSmtpMailWithRetry({
      to: mailTo,
      replyTo: lead.email,
      subject: stripHeaderInjection(internalEmail.subject),
      html: internalEmail.html,
      text: internalEmail.text,
    });

    if (!internalResult.ok) {
      reportServerError(new Error(internalResult.error), {
        route: "/api/demo",
        email: lead.email,
      });
      return sendJson(res, 502, {
        error: `Unable to send your request right now. Please email ${mailTo} directly.`,
      });
    }

    // 2. Immediate auto-reply (never to inbound/system addresses, max 1/min per address)
    if (!isSystemOrInboundAddress(lead.email, mailTo, mailFrom)) {
      const autoReplyLimit = await checkRateLimit(
        `autoreply:${hashIp(lead.email.toLowerCase())}`,
        { maxHits: 1, windowMs: 60_000 }
      );
      if (autoReplyLimit.allowed) {
        const visitorEmail = buildVisitorConfirmationEmail(lead, siteUrl);
        const autoReplyResult = await sendSmtpMailWithRetry({
          to: lead.email,
          replyTo: mailTo,
          subject: stripHeaderInjection(visitorEmail.subject),
          html: visitorEmail.html,
          text: visitorEmail.text,
        });
        if (!autoReplyResult.ok) {
          reportServerError(new Error(autoReplyResult.error), {
            route: "/api/demo",
            stage: "auto_reply",
            email: lead.email,
          });
        }
      }
    }

    return sendJson(res, 200, {
      ok: true,
      id: lead.id,
      message:
        "Thank you! Your request has been submitted. A SIEME specialist will reach out shortly.",
    });
  } catch (err) {
    if (err.statusCode === 413) {
      return sendJson(res, 413, { error: "Submission is too large." });
    }
    reportServerError(err, { route: "/api/demo" });
    return sendJson(res, 500, {
      error: `Unable to send your request right now. Please email ${mailTo} directly.`,
    });
  }
}
