# SIEME Website — Database Requirements & Setup (`DATABASE.md`)

This document describes the database architecture, required tables, essential fields, security controls, and backup/restore procedures for the SIEME website.

> **Current Mode:** Until `DATABASE_URL` (or `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`) is configured in your environment, the API layer falls back to an **in-memory store** for local development and automated tests. **Do not launch to production without a persistent PostgreSQL/Supabase database.**

---

## 1. Recommended Database
- **PostgreSQL 15+** (Managed **Supabase**, **Neon**, **RDS**, or **Vercel Postgres**).
- Schema migration file: [`db/migrations/001_init.sql`](./db/migrations/001_init.sql).

---

## 2. Essential Tables & What Must Be Stored

### A. `leads` (Contact, Book a Demo, Careers, Retail/Product Waitlist)
Stores every inbound visitor submission so no lead is ever lost even if email delivery is delayed.
- **Identity & Contact:** `id` (UUID), `lead_type` (`contact | demo | career | waitlist`), `name`, `email`, `company`, `phone`, `message`
- **Context & Attribution:** `topic` (e.g. `LVORA`, `Career: Senior Frontend Engineer`), `product_interest`, `source_route`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`
- **Consent & Compliance:** `consent_given` (boolean), `consent_timestamp` (TIMESTAMPTZ)
- **Abuse & Operations:** `ip_hash` (SHA-256 hashed IP — never raw IP if avoidable), `user_agent`, `status` (`new | notified | contacted | archived`), `created_at`

### B. `email_queue` (Email Delivery, Retries & Logging)
Tracks every outbound email (team notifications to `info@sieme.in`, visitor confirmations, waitlist confirmations, verification, password reset).
- **Fields:** `id`, `lead_id`, `template`, `to_email`, `subject`, `html_body`, `text_body`, `status` (`pending | sent | failed | dead`), `attempts`, `max_attempts`, `last_error`, `next_retry_at`, `provider_message_id`, `created_at`, `sent_at`

### C. `users` (Account Identity)
Stores registered SIEME portal users (or mirrors Supabase Auth if `AUTH_PROVIDER=supabase`).
- **Fields:** `id`, `email` (unique), `name`, `password_hash` (scrypt/argon2id — **never plaintext**), `email_verified`, `email_verified_at`, `failed_login_attempts`, `locked_until`, `created_at`, `updated_at`, `deleted_at` (soft-delete / GDPR erasure support)

### D. `sessions` (httpOnly Cookie Sessions)
- **Fields:** `id`, `user_id`, `token_hash` (SHA-256 of session cookie token), `expires_at`, `ip_hash`, `user_agent`, `created_at`, `revoked_at`

### E. `auth_tokens` (Single-Use Expiring Tokens)
- **Fields:** `id`, `user_id`, `token_hash`, `token_type` (`verify_email | password_reset`), `expires_at`, `used_at`, `created_at`

### F. `rate_limits` (Serverless Rate Limiting)
- **Fields:** `rate_key` (e.g. `ip:<hash>:contact`), `hit_count`, `window_start`, `expires_at`

### G. `audit_logs` (Security & Compliance Trail)
- **Fields:** `id`, `actor_id`, `action` (e.g. `user.signup`, `user.login_failed`, `user.deleted`, `lead.created`), `entity_type`, `entity_id`, `metadata` (JSONB, scrubbed of secrets/passwords), `ip_hash`, `created_at`

---

## 3. How to Connect Your Database
1. Provision a PostgreSQL database (Supabase, Neon, or RDS).
2. Run the migration:
   ```bash
   psql "$DATABASE_URL" -f db/migrations/001_init.sql
   ```
   *(Or paste `db/migrations/001_init.sql` into the Supabase SQL Editor and run it.)*
3. Set `DATABASE_URL` in Vercel/Netlify environment variables (Staging & Production separately).
4. Keep `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` **server-only** (never prefix with `VITE_`).

---

## 4. Backups & Restore Procedure
- **Automated Backups:** Enable daily automated snapshots + Point-in-Time Recovery (PITR) on your managed Postgres/Supabase plan (minimum 7-day retention for staging, 30-day retention for production).
- **Restore Test (Run Monthly / Before Launch):**
  1. Restore the latest snapshot into an isolated staging database.
  2. Verify row counts in `leads`, `users`, and `email_queue`.
  3. Run `GET /api/health` against staging and verify a test read/write.
