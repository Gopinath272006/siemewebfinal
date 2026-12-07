import crypto from "node:crypto";
import path from "node:path";
import { sendSmtpMailWithRetry } from "../server/email/smtp.js";
import {
  buildInternalLeadEmail,
  buildVisitorConfirmationEmail,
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
import {
  contactSchema,
  sanitizeText,
  stripHeaderInjection,
  validateAttachmentBuffer,
} from "../server/lib/validation.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }
  if (!verifyCsrfOrigin(req)) {
    return sendJson(res, 403, { error: "Invalid request origin" });
  }

  const ip = getClientIp(req);
  const ipHash = hashIp(ip);
  const rl = await checkRateLimit(`contact:${ipHash}`, { maxHits: 10, windowMs: 60_000 });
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
    const parsed = contactSchema.safeParse(rawBody);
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
      lead_type: data.type,
      name: sanitizeText(data.name, 120),
      email: stripHeaderInjection(sanitizeText(data.email, 254)),
      company: sanitizeText(data.company, 160),
      phone: sanitizeText(data.phone, 40),
      message: sanitizeText(data.message, 4000),
      topic: stripHeaderInjection(sanitizeText(data.topic, 160)),
      product_interest: stripHeaderInjection(sanitizeText(data.productInterest, 120)),
      team_size: stripHeaderInjection(sanitizeText(data.teamSize, 60)),
      experience: stripHeaderInjection(sanitizeText(data.experience, 60)),
      has_attachment: Boolean(data.attachment),
      source_route: sanitizeText(data.sourceRoute, 120),
      utm_source: sanitizeText(data.utm?.utm_source || "", 120),
      utm_medium: sanitizeText(data.utm?.utm_medium || "", 120),
      utm_campaign: sanitizeText(data.utm?.utm_campaign || "", 120),
      consent_given: Boolean(data.consentGiven),
      created_at: new Date().toISOString(),
    };

    const mailTo = process.env.MAIL_TO || process.env.TEAM_INBOX_EMAIL || "info@sieme.in";
    const siteUrl = process.env.VITE_SITE_URL || "https://sieme.in";

    const internalEmail = buildInternalLeadEmail(lead);
    const visitorEmail =
      lead.lead_type === "waitlist"
        ? buildWaitlistConfirmationEmail(lead, siteUrl)
        : buildVisitorConfirmationEmail(lead, siteUrl);

    let attachments;
    if (data.attachment) {
      const safeName = stripHeaderInjection(path.basename(data.attachment.filename)).replace(/[^a-zA-Z0-9._-]/g, "_");
      const fileBuffer = Buffer.from(data.attachment.contentBase64, "base64");
      const check = validateAttachmentBuffer(fileBuffer, safeName);
      if (!check.ok) {
        return sendJson(res, 400, { error: check.error });
      }
      attachments = [
        {
          filename: safeName,
          content: fileBuffer,
          contentType: data.attachment.contentType || "application/octet-stream",
        },
      ];
    }

    const internalResult = await sendSmtpMailWithRetry({
      to: mailTo,
      replyTo: lead.email,
      subject: stripHeaderInjection(internalEmail.subject),
      html: internalEmail.html,
      text: internalEmail.text,
      attachments,
    });

    if (!internalResult.ok) {
      reportServerError(new Error(internalResult.error), {
        route: "/api/contact",
        email: lead.email,
        type: lead.lead_type,
      });
      return sendJson(res, 502, {
        error: `Unable to send your request right now. Please email ${mailTo} directly.`,
      });
    }

    const visitorResult = await sendSmtpMailWithRetry({
      to: lead.email,
      replyTo: mailTo,
      subject: stripHeaderInjection(visitorEmail.subject),
      html: visitorEmail.html,
      text: visitorEmail.text,
    });

    if (!visitorResult.ok) {
      reportServerError(new Error(visitorResult.error), {
        route: "/api/contact",
        stage: "visitor_confirmation",
        email: lead.email,
      });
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
    reportServerError(err, { route: "/api/contact" });
    const mailTo = process.env.MAIL_TO || "info@sieme.in";
    return sendJson(res, 500, {
      error: `Unable to send your request right now. Please email ${mailTo} directly.`,
    });
  }
}
