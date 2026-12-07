import { escapeHtml } from "../lib/validation.js";

function baseLayout(title, bodyHtml) {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:24px;background:#f4f4f5;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#09090b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e4e4e7;border-radius:16px;overflow:hidden;">
    <tr>
      <td style="background:#0f172a;padding:20px 28px;color:#ffffff;">
        <span style="font-size:18px;font-weight:700;letter-spacing:0.2em;">SIEME</span>
        <span style="float:right;font-size:12px;color:#2dd4bf;text-transform:uppercase;letter-spacing:0.12em;">${escapeHtml(title)}</span>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">${bodyHtml}</td>
    </tr>
    <tr>
      <td style="padding:16px 28px;background:#f8fafc;border-top:1px solid #e4e4e7;font-size:12px;color:#71717a;">
        SIEME &bull; Intelligence Democratized &bull; <a href="mailto:info@sieme.in" style="color:#0d9488;">info@sieme.in</a>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildInternalLeadEmail(lead) {
  const timestamp = lead.created_at || new Date().toISOString();
  const typeLabel = (lead.lead_type || "contact").toUpperCase();
  const productLabel = lead.product_interest || lead.topic || "General";
  const subject =
    lead.lead_type === "demo"
      ? `[Demo] ${lead.name || lead.email} · ${lead.company || "—"} · ${productLabel}`
      : lead.lead_type === "career"
      ? `New Job Application Received – ${lead.product_interest || lead.topic?.replace(/^Career:\s*/i, "") || lead.name || lead.email}`
      : `[SIEME ${typeLabel}] ${lead.topic ? `${lead.topic} — ` : ""}${lead.name || lead.email}`;

  const rows = [
    ["Lead ID", lead.id],
    ["Lead Type", typeLabel],
    ["Submitted At (UTC)", timestamp],
    ["Name", lead.name || "—"],
    ["Email", lead.email],
    ["Company", lead.company || "—"],
    ["Phone", lead.phone || "—"],
    ["Topic / Role", lead.topic || "—"],
    ["Product Interest", lead.product_interest || "—"],
    ["Team Size", lead.team_size || "—"],
    ...(lead.lead_type === "career"
      ? [
          ["Position", lead.product_interest || lead.topic || "—"],
          ["Experience", lead.experience || "—"],
          ["Resume", lead.has_attachment ? "Attached" : "Not attached"],
        ]
      : []),
    ["Source Route", lead.source_route || "/"],
    ["UTM Source / Medium / Campaign", [lead.utm_source, lead.utm_medium, lead.utm_campaign].filter(Boolean).join(" / ") || "—"],
    ["Consent Given", lead.consent_given ? "Yes" : "No"],
  ];

  const htmlRows = rows
    .map(
      ([k, v]) => `<tr>
        <td style="padding:8px 12px;border-bottom:1px solid #e4e4e7;font-size:12px;font-weight:600;color:#52525b;width:190px;">${escapeHtml(k)}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e4e4e7;font-size:14px;color:#09090b;">${escapeHtml(String(v))}</td>
      </tr>`
    )
    .join("");

  const html = baseLayout(
    `New ${typeLabel} Lead`,
    `<h2 style="margin:0 0 12px;font-size:20px;color:#09090b;">New Inbound ${escapeHtml(typeLabel)} Submission</h2>
     <p style="margin:0 0 16px;font-size:14px;color:#52525b;">A visitor submitted a form on the SIEME website. Reply directly to <a href="mailto:${escapeHtml(lead.email)}" style="color:#0d9488;font-weight:600;">${escapeHtml(lead.email)}</a>.</p>
     <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e4e4e7;border-radius:8px;border-collapse:collapse;">${htmlRows}</table>
     ${
       lead.message
         ? `<div style="margin-top:20px;padding:16px;background:#f4f4f5;border-radius:10px;">
              <div style="font-size:12px;font-weight:600;text-transform:uppercase;color:#52525b;margin-bottom:6px;">Message</div>
              <div style="font-size:14px;line-height:1.6;color:#09090b;white-space:pre-wrap;">${escapeHtml(lead.message)}</div>
            </div>`
         : ""
     }`
  );

  const text = [
    `NEW SIEME ${typeLabel} SUBMISSION`,
    "========================================",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    "Message:",
    lead.message || "(none)",
  ].join("\n");

  return { subject, html, text };
}

export function buildVisitorConfirmationEmail(lead, siteUrl = "https://sieme.in") {
  const isDemo = lead.lead_type === "demo";
  const isQuickEmailDemo = isDemo && !lead.name;
  const firstName = lead.name ? lead.name.trim().split(/\s+/)[0] : "";
  const subject = isDemo
    ? "We received your demo request"
    : "We received your request — SIEME";

  if (isQuickEmailDemo) {
    const html = baseLayout(
      "Demo Request Received",
      `<p style="font-size:14px;line-height:1.6;color:#3f3f46;">Hello,</p>
       <p style="font-size:14px;line-height:1.6;color:#3f3f46;">Thank you for your interest in Sieme and for asking about a demo.</p>
       <p style="font-size:14px;line-height:1.6;color:#3f3f46;">We have received your email address, and a member of our team will contact you within one business day to understand what you need and arrange a time that suits you.</p>
       <p style="font-size:14px;line-height:1.6;color:#3f3f46;">To help us prepare, you can reply to this email and tell us:</p>
       <ul style="font-size:14px;line-height:1.7;color:#3f3f46;padding-left:20px;">
         <li>Which product you are interested in (Bee, Lvora, Space or our devices)</li>
         <li>Your company name</li>
         <li>A time and phone number that work for you</li>
       </ul>
       <p style="font-size:14px;line-height:1.6;color:#3f3f46;">If your request is urgent, write to us at <a href="mailto:info@sieme.in" style="color:#0d9488;">info@sieme.in</a>.</p>
       <p style="margin-top:20px;font-size:14px;line-height:1.6;color:#3f3f46;">Warm regards,<br/>The Sieme Team<br/><a href="${escapeHtml(siteUrl)}" style="color:#0d9488;">sieme.in</a></p>`
    );

    const text = [
      "Hello,",
      "",
      "Thank you for your interest in Sieme and for asking about a demo.",
      "",
      "We have received your email address, and a member of our team will contact you within one business day to understand what you need and arrange a time that suits you.",
      "",
      "To help us prepare, you can reply to this email and tell us:",
      "- Which product you are interested in (Bee, Lvora, Space or our devices)",
      "- Your company name",
      "- A time and phone number that work for you",
      "",
      "If your request is urgent, write to us at info@sieme.in.",
      "",
      "Warm regards,",
      "The Sieme Team",
      "sieme.in",
    ].join("\n");

    return { subject, html, text };
  }

  if (isDemo) {
    const product = lead.product_interest || lead.topic || "Not specified";
    const company = lead.company || "Not specified";
    const message = lead.message || "—";

    const html = baseLayout(
      "Demo Request Received",
      `<p style="font-size:14px;line-height:1.6;color:#3f3f46;">Hello ${escapeHtml(firstName || "there")},</p>
       <p style="font-size:14px;line-height:1.6;color:#3f3f46;">Thank you for contacting Sieme. We have received your demo request.</p>
       <p style="font-size:14px;line-height:1.6;color:#3f3f46;">Here is what you sent us:</p>
       <ul style="font-size:14px;line-height:1.7;color:#3f3f46;padding-left:20px;">
         <li><strong>Name:</strong> ${escapeHtml(lead.name)}</li>
         <li><strong>Company:</strong> ${escapeHtml(company)}</li>
         <li><strong>Product of interest:</strong> ${escapeHtml(product)}</li>
         <li><strong>Message:</strong> ${escapeHtml(message)}</li>
       </ul>
       <p style="font-size:14px;line-height:1.6;color:#3f3f46;">Our team will reply within one business day to confirm the next steps. If you want to add anything, simply reply to this email.</p>
       <p style="margin-top:20px;font-size:14px;line-height:1.6;color:#3f3f46;">Warm regards,<br/>The Sieme Team<br/><a href="mailto:info@sieme.in" style="color:#0d9488;">info@sieme.in</a> | <a href="${escapeHtml(siteUrl)}" style="color:#0d9488;">sieme.in</a></p>`
    );

    const text = [
      `Hello ${firstName || "there"},`,
      "",
      "Thank you for contacting Sieme. We have received your demo request.",
      "",
      "Here is what you sent us:",
      `- Name: ${lead.name}`,
      `- Company: ${company}`,
      `- Product of interest: ${product}`,
      `- Message: ${message}`,
      "",
      "Our team will reply within one business day to confirm the next steps. If you want to add anything, simply reply to this email.",
      "",
      "Warm regards,",
      "The Sieme Team",
      "info@sieme.in | sieme.in",
    ].join("\n");

    return { subject, html, text };
  }

  if (lead.lead_type === "career") {
    const candidateName = lead.name || "Candidate";
    const appliedPosition = lead.product_interest || lead.topic?.replace(/^Career:\s*/i, "") || "open";
    const companyName = "SIEME";
    const careerSubject = `Your Application Has Been Received – ${companyName}`;

    const html = baseLayout(
      "Application Received",
      `<p style="font-size:14px;line-height:1.6;color:#3f3f46;">Dear ${escapeHtml(candidateName)},</p>
       <p style="font-size:14px;line-height:1.6;color:#3f3f46;">Thank you for your interest in joining ${companyName}.</p>
       <p style="font-size:14px;line-height:1.6;color:#3f3f46;">We have successfully received your application for the <strong>${escapeHtml(appliedPosition)}</strong> position.</p>
       <p style="font-size:14px;line-height:1.6;color:#3f3f46;">Our recruitment team will carefully review your application and qualifications. If your profile matches our requirements, our HR team will contact you regarding the next steps.</p>
       <p style="font-size:14px;line-height:1.6;color:#3f3f46;">We appreciate your time and interest in becoming part of ${companyName}.</p>
       <p style="margin-top:20px;font-size:14px;line-height:1.6;color:#3f3f46;">Best regards,<br/><strong>Human Resources Team</strong><br/>${companyName}<br/><a href="https://sieme.in" style="color:#0d9488;">https://sieme.in</a></p>`
    );

    const text = [
      `Dear ${candidateName},`,
      "",
      `Thank you for your interest in joining ${companyName}.`,
      "",
      `We have successfully received your application for the ${appliedPosition} position.`,
      "",
      "Our recruitment team will carefully review your application and qualifications. If your profile matches our requirements, our HR team will contact you regarding the next steps.",
      "",
      `We appreciate your time and interest in becoming part of ${companyName}.`,
      "",
      "Best regards,",
      "Human Resources Team",
      companyName,
      "https://sieme.in",
    ].join("\n");

    return { subject: careerSubject, html, text };
  }

  const greeting = lead.name ? `Hi ${lead.name},` : "Hello,";
  const html = baseLayout(
    "Request Received",
    `<h2 style="margin:0 0 12px;font-size:20px;color:#09090b;">Thank you for contacting SIEME</h2>
     <p style="font-size:14px;line-height:1.6;color:#3f3f46;">${escapeHtml(greeting)}</p>
     <p style="font-size:14px;line-height:1.6;color:#3f3f46;">We have received your ${escapeHtml(lead.lead_type || "contact")} request${lead.product_interest || lead.topic ? ` regarding <strong>${escapeHtml(lead.product_interest || lead.topic)}</strong>` : ""}. Our team will reply within one business day.</p>
     <p style="font-size:14px;line-height:1.6;color:#3f3f46;">If you have additional details to share, simply reply to this email or write to <a href="mailto:info@sieme.in" style="color:#0d9488;">info@sieme.in</a>.</p>`
  );

  const text = [
    greeting,
    "",
    `Thank you for contacting SIEME. We have received your ${lead.lead_type || "contact"} request${lead.product_interest || lead.topic ? ` regarding ${lead.product_interest || lead.topic}` : ""}.`,
    "Our team will reply within one business day.",
    "",
    "Warm regards,",
    "The Sieme Team",
    "info@sieme.in | sieme.in",
  ].join("\n");

  return { subject, html, text };
}

export function buildWaitlistConfirmationEmail(lead, siteUrl = "https://sieme.in") {
  const product = lead.product_interest || "SIEME";
  const subject = `You're on the ${product} waitlist — SIEME`;
  const unsubUrl = `${siteUrl.replace(/\/$/, "")}/contact?topic=${encodeURIComponent("Unsubscribe Waitlist")}`;

  const html = baseLayout(
    "Waitlist Confirmed",
    `<h2 style="margin:0 0 12px;font-size:20px;color:#09090b;">You are on the ${escapeHtml(product)} waitlist</h2>
     <p style="font-size:14px;line-height:1.6;color:#3f3f46;">Thank you for registering your interest in <strong>${escapeHtml(product)}</strong>. We will notify you as soon as early access or launch availability opens.</p>
     <p style="margin-top:20px;font-size:12px;color:#71717a;">You are receiving this email because you opted in to ${escapeHtml(product)} launch updates at ${escapeHtml(siteUrl)}. To unsubscribe at any time, <a href="${escapeHtml(unsubUrl)}" style="color:#0d9488;">contact us</a> or email <a href="mailto:info@sieme.in?subject=Unsubscribe" style="color:#0d9488;">info@sieme.in</a>.</p>`
  );

  const text = [
    `You are on the ${product} waitlist.`,
    "",
    "We will notify you when early access or launch availability opens.",
    `To unsubscribe, email info@sieme.in or visit ${unsubUrl}.`,
  ].join("\n");

  return { subject, html, text };
}

export function buildVerificationEmail({ name, verifyUrl }) {
  const subject = "Verify your SIEME account";
  const html = baseLayout(
    "Verify Email",
    `<h2 style="margin:0 0 12px;font-size:20px;color:#09090b;">Verify your email address</h2>
     <p style="font-size:14px;line-height:1.6;color:#3f3f46;">Hi ${escapeHtml(name || "there")}, please verify your email address to activate your SIEME account. This link expires in 24 hours.</p>
     <p style="margin:24px 0;"><a href="${escapeHtml(verifyUrl)}" style="display:inline-block;padding:12px 24px;background:#0f172a;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:600;font-size:14px;">Verify Email</a></p>
     <p style="font-size:12px;color:#71717a;">If you did not create a SIEME account, you can safely ignore this email.</p>`
  );
  const text = `Hi ${name || "there"},\n\nVerify your SIEME account (expires in 24 hours): ${verifyUrl}\n`;
  return { subject, html, text };
}

export function buildPasswordResetEmail({ name, resetUrl }) {
  const subject = "Reset your SIEME password";
  const html = baseLayout(
    "Password Reset",
    `<h2 style="margin:0 0 12px;font-size:20px;color:#09090b;">Reset your password</h2>
     <p style="font-size:14px;line-height:1.6;color:#3f3f46;">Hi ${escapeHtml(name || "there")}, we received a request to reset your SIEME password. This single-use link expires in 1 hour.</p>
     <p style="margin:24px 0;"><a href="${escapeHtml(resetUrl)}" style="display:inline-block;padding:12px 24px;background:#0f172a;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:600;font-size:14px;">Reset Password</a></p>
     <p style="font-size:12px;color:#71717a;">If you did not request a password reset, no action is needed.</p>`
  );
  const text = `Hi ${name || "there"},\n\nReset your SIEME password (single-use, expires in 1 hour): ${resetUrl}\n`;
  return { subject, html, text };
}
