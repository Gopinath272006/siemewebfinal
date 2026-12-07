import nodemailer from "nodemailer";

let customTransport = null;

export function setMailTransportForTest(transport) {
  customTransport = transport;
}

export async function createSmtpTransport() {
  if (customTransport) return { transport: customTransport, isMock: true };

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return {
      transport: null,
      error: "SMTP is not configured (missing SMTP_HOST, SMTP_USER, or SMTP_PASS).",
    };
  }

  const transport = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  try {
    await transport.verify();
  } catch (err) {
    return {
      transport: null,
      error: `SMTP connection/auth verification failed: ${err?.message || "Unknown SMTP error"}`,
    };
  }

  return { transport, isMock: false };
}

export async function sendSmtpMailWithRetry({
  to,
  replyTo,
  subject,
  html,
  text,
  attachments = undefined,
}) {
  const { transport, error } = await createSmtpTransport();
  if (!transport) {
    return { ok: false, error };
  }

  const from =
    process.env.SMTP_FROM ||
    process.env.MAIL_FROM ||
    (process.env.SMTP_USER ? `"SIEME" <${process.env.SMTP_USER}>` : "SIEME <info@sieme.in>");
  let lastError = null;

  // Attempt 1 + 1 retry on transient delivery failure
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const info = await transport.sendMail({
        from,
        to,
        replyTo,
        subject,
        html,
        text,
        ...(attachments ? { attachments } : {}),
      });
      return { ok: true, messageId: info?.messageId || "sent" };
    } catch (err) {
      lastError = err?.message || "SMTP send error";
    }
  }

  return { ok: false, error: lastError };
}
