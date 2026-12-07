import { z } from "zod";

export function stripHtml(value) {
  if (typeof value !== "string") return "";
  return value.replace(/<[^>]*>/g, "");
}

export function stripHeaderInjection(value) {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n\u0000-\u001F\u007F]/g, " ").trim();
}

export function sanitizeText(value, maxLength = 2000) {
  if (typeof value !== "string") return "";
  return stripHtml(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function escapeHtml(str) {
  if (typeof str !== "string") return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function validateAttachmentBuffer(buffer, filename) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    return { ok: false, error: "Resume file is empty." };
  }
  if (buffer.length > 5 * 1024 * 1024) {
    return { ok: false, error: "Resume must be smaller than 5 MB." };
  }
  const lower = String(filename || "").toLowerCase();
  if (lower.endsWith(".pdf")) {
    const isPdf = buffer.subarray(0, 5).toString("ascii") === "%PDF-";
    return isPdf ? { ok: true } : { ok: false, error: "Invalid PDF file content." };
  }
  if (lower.endsWith(".docx")) {
    const isZip = buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
    return isZip ? { ok: true } : { ok: false, error: "Invalid DOCX file content." };
  }
  if (lower.endsWith(".doc")) {
    const isOle = buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0;
    return isOle ? { ok: true } : { ok: false, error: "Invalid DOC file content." };
  }
  return { ok: false, error: "Upload PDF or Word documents only." };
}

const utmSchema = z
  .object({
    utm_source: z.string().max(120).optional().default(""),
    utm_medium: z.string().max(120).optional().default(""),
    utm_campaign: z.string().max(120).optional().default(""),
    utm_term: z.string().max(120).optional().default(""),
    utm_content: z.string().max(120).optional().default(""),
  })
  .optional()
  .default({});

export const contactSchema = z
  .object({
    type: z.enum(["demo", "contact", "career", "waitlist"]).optional().default("contact"),
    name: z.string().trim().max(120).optional().default(""),
    email: z.string().trim().email("Valid email is required").max(254),
    company: z.string().trim().max(160).optional().default(""),
    phone: z.string().trim().max(40).optional().default(""),
    message: z.string().trim().max(4000).optional().default(""),
    topic: z.string().trim().max(160).optional().default(""),
    productInterest: z.string().trim().max(120).optional().default(""),
    teamSize: z.string().trim().max(60).optional().default(""),
    experience: z.string().trim().max(60).optional().default(""),
    sourceRoute: z.string().trim().max(120).optional().default("/contact"),
    consentGiven: z.boolean().optional().default(true),
    turnstileToken: z.string().max(2048).optional().default(""),
    honeypot: z.string().max(200).optional().default(""),
    utm: utmSchema,
    attachment: z
      .object({
        filename: z
          .string()
          .trim()
          .min(1)
          .max(180)
          .refine((f) => /\.(pdf|doc|docx)$/i.test(f), "Resume must be PDF, DOC, or DOCX"),
        contentType: z.string().trim().max(120),
        contentBase64: z.string().min(1).max(7_000_000, "Resume file must be smaller than 5 MB"),
      })
      .optional(),
  })
  .superRefine((val, ctx) => {
    if (val.type !== "waitlist" && val.type !== "demo") {
      if (!val.name || val.name.length < 1) {
        ctx.addIssue({ code: "custom", path: ["name"], message: "Name is required" });
      }
      if (!val.message || val.message.length < 1) {
        ctx.addIssue({ code: "custom", path: ["message"], message: "Message is required" });
      }
    }
  });

export const waitlistSchema = z.object({
  email: z.string().trim().email("Valid email is required").max(254),
  name: z.string().trim().max(120).optional().default(""),
  productInterest: z.string().trim().min(1).max(120).optional().default("RETAIL PRODUCT"),
  sourceRoute: z.string().trim().max(120).optional().default("/products"),
  consentGiven: z.boolean().optional().default(true),
  turnstileToken: z.string().max(2048).optional().default(""),
  honeypot: z.string().max(200).optional().default(""),
  utm: utmSchema,
});

export const signupSchema = z.object({
  name: z.string().trim().min(1, "Full name is required").max(120),
  email: z.string().trim().email("Valid email is required").max(254),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long"),
  turnstileToken: z.string().max(2048).optional().default(""),
  honeypot: z.string().max(200).optional().default(""),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required").max(254),
  password: z.string().min(1, "Password is required").max(128),
  turnstileToken: z.string().max(2048).optional().default(""),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Valid email is required").max(254),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, "Invalid reset token").max(256),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});
