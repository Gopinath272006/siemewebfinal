import crypto from "node:crypto";

/**
 * Database adapter for SIEME Website.
 * Supports:
 * 1. Supabase REST (when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set)
 * 2. In-memory store (local dev / automated tests when DB env vars are not yet supplied)
 *
 * See DATABASE.md for the full PostgreSQL schema (db/migrations/001_init.sql).
 */
const memoryStore = {
  leads: [],
  emailQueue: [],
  users: [],
  sessions: [],
  authTokens: [],
  auditLogs: [],
};

function hasSupabaseConfig() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function assertDbConfiguredInProd() {
  if (process.env.NODE_ENV === "production" && !hasSupabaseConfig()) {
    throw new Error("Database is not configured in production (missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY).");
  }
}

async function supabaseRequest(table, method, { query = "", body = null } = {}) {
  const url = `${process.env.SUPABASE_URL.replace(/\/$/, "")}/rest/v1/${table}${query}`;
  const res = await fetch(url, {
    method,
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase ${method} ${table} failed (${res.status}): ${errText}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : [];
}

export const db = {
  mode() {
    return hasSupabaseConfig() ? "supabase" : "memory";
  },

  async insertLead(lead) {
    assertDbConfiguredInProd();
    const record = {
      id: crypto.randomUUID(),
      lead_type: lead.leadType,
      name: lead.name || null,
      email: lead.email.toLowerCase(),
      company: lead.company || null,
      phone: lead.phone || null,
      message: lead.message || null,
      topic: lead.topic || null,
      product_interest: lead.productInterest || null,
      source_route: lead.sourceRoute || "/",
      utm_source: lead.utm?.utm_source || null,
      utm_medium: lead.utm?.utm_medium || null,
      utm_campaign: lead.utm?.utm_campaign || null,
      utm_term: lead.utm?.utm_term || null,
      utm_content: lead.utm?.utm_content || null,
      consent_given: Boolean(lead.consentGiven),
      consent_timestamp: lead.consentGiven ? new Date().toISOString() : null,
      ip_hash: lead.ipHash || null,
      user_agent: lead.userAgent || null,
      status: "new",
      created_at: new Date().toISOString(),
    };
    if (hasSupabaseConfig()) {
      const [inserted] = await supabaseRequest("leads", "POST", { body: record });
      return inserted || record;
    }
    memoryStore.leads.push(record);
    return record;
  },

  async logEmailQueue(entry) {
    assertDbConfiguredInProd();
    const record = {
      id: crypto.randomUUID(),
      lead_id: entry.leadId || null,
      template: entry.template,
      to_email: entry.toEmail,
      subject: entry.subject,
      html_body: entry.htmlBody,
      text_body: entry.textBody,
      status: entry.status || "pending",
      attempts: entry.attempts || 0,
      max_attempts: 3,
      last_error: entry.lastError || null,
      provider_message_id: entry.providerMessageId || null,
      created_at: new Date().toISOString(),
      sent_at: entry.status === "sent" ? new Date().toISOString() : null,
    };
    if (hasSupabaseConfig()) {
      const [inserted] = await supabaseRequest("email_queue", "POST", { body: record });
      return inserted || record;
    }
    memoryStore.emailQueue.push(record);
    return record;
  },

  async findUserByEmail(email) {
    assertDbConfiguredInProd();
    const normalized = email.toLowerCase();
    if (hasSupabaseConfig()) {
      const rows = await supabaseRequest("users", "GET", {
        query: `?email=eq.${encodeURIComponent(normalized)}&deleted_at=is.null&limit=1`,
      });
      return rows[0] || null;
    }
    return memoryStore.users.find((u) => u.email === normalized && !u.deleted_at) || null;
  },

  async findUserById(id) {
    assertDbConfiguredInProd();
    if (hasSupabaseConfig()) {
      const rows = await supabaseRequest("users", "GET", {
        query: `?id=eq.${encodeURIComponent(id)}&deleted_at=is.null&limit=1`,
      });
      return rows[0] || null;
    }
    return memoryStore.users.find((u) => u.id === id && !u.deleted_at) || null;
  },

  async createUser({ email, name, passwordHash }) {
    assertDbConfiguredInProd();
    const record = {
      id: crypto.randomUUID(),
      email: email.toLowerCase(),
      name,
      password_hash: passwordHash,
      email_verified: false,
      email_verified_at: null,
      failed_login_attempts: 0,
      locked_until: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deleted_at: null,
    };
    if (hasSupabaseConfig()) {
      const [inserted] = await supabaseRequest("users", "POST", { body: record });
      return inserted || record;
    }
    memoryStore.users.push(record);
    return record;
  },

  async updateUser(id, patch) {
    const updates = { ...patch, updated_at: new Date().toISOString() };
    if (hasSupabaseConfig()) {
      const [updated] = await supabaseRequest("users", "PATCH", {
        query: `?id=eq.${encodeURIComponent(id)}`,
        body: updates,
      });
      return updated || null;
    }
    const idx = memoryStore.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    memoryStore.users[idx] = { ...memoryStore.users[idx], ...updates };
    return memoryStore.users[idx];
  },

  async createSession({ userId, tokenHash, expiresAt, ipHash, userAgent }) {
    assertDbConfiguredInProd();
    const record = {
      id: crypto.randomUUID(),
      user_id: userId,
      token_hash: tokenHash,
      expires_at: expiresAt,
      ip_hash: ipHash || null,
      user_agent: userAgent || null,
      created_at: new Date().toISOString(),
      revoked_at: null,
    };
    if (hasSupabaseConfig()) {
      const [inserted] = await supabaseRequest("sessions", "POST", { body: record });
      return inserted || record;
    }
    memoryStore.sessions.push(record);
    return record;
  },

  async findSessionByTokenHash(tokenHash) {
    assertDbConfiguredInProd();
    const now = new Date().toISOString();
    if (hasSupabaseConfig()) {
      const rows = await supabaseRequest("sessions", "GET", {
        query: `?token_hash=eq.${encodeURIComponent(tokenHash)}&revoked_at=is.null&expires_at=gt.${encodeURIComponent(now)}&limit=1`,
      });
      return rows[0] || null;
    }
    return (
      memoryStore.sessions.find(
        (s) => s.token_hash === tokenHash && !s.revoked_at && s.expires_at > now
      ) || null
    );
  },

  async revokeSession(tokenHash) {
    const revokedAt = new Date().toISOString();
    if (hasSupabaseConfig()) {
      await supabaseRequest("sessions", "PATCH", {
        query: `?token_hash=eq.${encodeURIComponent(tokenHash)}`,
        body: { revoked_at: revokedAt },
      });
      return;
    }
    const s = memoryStore.sessions.find((item) => item.token_hash === tokenHash);
    if (s) s.revoked_at = revokedAt;
  },

  async createAuthToken({ userId, tokenHash, tokenType, expiresAt }) {
    assertDbConfiguredInProd();
    const record = {
      id: crypto.randomUUID(),
      user_id: userId,
      token_hash: tokenHash,
      token_type: tokenType,
      expires_at: expiresAt,
      used_at: null,
      created_at: new Date().toISOString(),
    };
    if (hasSupabaseConfig()) {
      const [inserted] = await supabaseRequest("auth_tokens", "POST", { body: record });
      return inserted || record;
    }
    memoryStore.authTokens.push(record);
    return record;
  },

  async consumeAuthToken(tokenHash, tokenType) {
    assertDbConfiguredInProd();
    const now = new Date().toISOString();
    if (hasSupabaseConfig()) {
      const rows = await supabaseRequest("auth_tokens", "GET", {
        query: `?token_hash=eq.${encodeURIComponent(tokenHash)}&token_type=eq.${encodeURIComponent(tokenType)}&used_at=is.null&expires_at=gt.${encodeURIComponent(now)}&limit=1`,
      });
      const token = rows[0];
      if (!token) return null;
      await supabaseRequest("auth_tokens", "PATCH", {
        query: `?id=eq.${encodeURIComponent(token.id)}`,
        body: { used_at: now },
      });
      return token;
    }
    const token = memoryStore.authTokens.find(
      (t) =>
        t.token_hash === tokenHash &&
        t.token_type === tokenType &&
        !t.used_at &&
        t.expires_at > now
    );
    if (!token) return null;
    token.used_at = now;
    return token;
  },

  async logAudit({ actorId = null, action, entityType = null, entityId = null, metadata = {}, ipHash = null }) {
    const record = {
      id: crypto.randomUUID(),
      actor_id: actorId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      metadata,
      ip_hash: ipHash,
      created_at: new Date().toISOString(),
    };
    if (hasSupabaseConfig()) {
      await supabaseRequest("audit_logs", "POST", { body: record }).catch(() => {});
      return;
    }
    memoryStore.auditLogs.push(record);
  },

  async incrementRateLimit(rateKey, windowMs) {
    assertDbConfiguredInProd();
    const now = Date.now();
    const expiresAt = new Date(now + windowMs).toISOString();
    const rows = await supabaseRequest("rate_limits", "GET", {
      query: `?rate_key=eq.${encodeURIComponent(rateKey)}&limit=1`,
    });
    const existing = rows[0];
    if (!existing || new Date(existing.expires_at).getTime() <= now) {
      await supabaseRequest("rate_limits", "POST", {
        body: {
          rate_key: rateKey,
          hit_count: 1,
          window_start: new Date(now).toISOString(),
          expires_at: expiresAt,
        },
      }).catch(async () => {
        await supabaseRequest("rate_limits", "PATCH", {
          query: `?rate_key=eq.${encodeURIComponent(rateKey)}`,
          body: { hit_count: 1, window_start: new Date(now).toISOString(), expires_at: expiresAt },
        });
      });
      return { count: 1, resetAt: now + windowMs };
    }
    const nextCount = existing.hit_count + 1;
    await supabaseRequest("rate_limits", "PATCH", {
      query: `?rate_key=eq.${encodeURIComponent(rateKey)}`,
      body: { hit_count: nextCount },
    });
    return { count: nextCount, resetAt: new Date(existing.expires_at).getTime() };
  },

  _getMemoryStoreForTest() {
    return memoryStore;
  },
  _resetMemoryStoreForTest() {
    memoryStore.leads = [];
    memoryStore.emailQueue = [];
    memoryStore.users = [];
    memoryStore.sessions = [];
    memoryStore.authTokens = [];
    memoryStore.auditLogs = [];
  },
};
