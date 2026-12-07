import nodemailer from "nodemailer";
import { buildInternalLeadEmail } from "../server/email/templates.js";

async function main() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const targetTo = process.env.MAIL_TO || "info@sieme.in";

  if (!host || !user || !pass) {
    console.error("Missing required SMTP env vars: SMTP_HOST, SMTP_USER, SMTP_PASS");
    process.exit(1);
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  await transporter.verify();
  console.log("SMTP connection verified.");

  const sampleLead = {
    id: "smtp-test-001",
    lead_type: "demo",
    name: "SMTP Test Visitor",
    email: "visitor@example.com",
    company: "SIEME Test",
    phone: "+91 98765 43210",
    message: "Automated SMTP verification test.",
    topic: "LVORA",
    source_route: "/contact",
    utm_source: "test-script",
    consent_given: true,
    created_at: new Date().toISOString(),
  };

  const { subject, html, text } = buildInternalLeadEmail(sampleLead);
  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.MAIL_FROM || user,
    to: targetTo,
    subject,
    html,
    text,
  });

  console.log("SMTP test sent:", info.messageId);
}

main().catch((err) => {
  console.error("SMTP test failed:", err?.message || err);
  process.exit(1);
});
