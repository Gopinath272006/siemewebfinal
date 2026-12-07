# SIEME Website

Production-ready React 19 + Vite 8 + Tailwind CSS v4 application with serverless API endpoints (`/api/*`), lead capture & email pipeline (`info@sieme.in`), authentication, legal/consent pages, SEO prerendering, security headers, and automated tests.

---

## 1. Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

### Available Scripts
| Script | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite dev server |
| `npx vercel dev` | Run frontend + `/api/contact` serverless function locally |
| `node scripts/test-smtp.mjs` | Verify real `SMTP_*` connection and send a formatted test email to `MAIL_TO` |
| `npm run build` | Build production bundle + generate `dist/sitemap.xml` & prerendered route HTML |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run `oxlint` |
| `npm test` | Run Vitest unit & API integration tests |
| `npm run test:e2e` | Run Playwright end-to-end & accessibility tests |

---

## 2. Database Setup (Required Before Production)

A separate database guide is provided in **[`DATABASE.md`](./DATABASE.md)** detailing all required tables (`leads`, `email_queue`, `users`, `sessions`, `auth_tokens`, `rate_limits`, `audit_logs`), fields, indexes, and backup/restore steps.

- Migration SQL: [`db/migrations/001_init.sql`](./db/migrations/001_init.sql)
- Until `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (or `DATABASE_URL`) are configured, the API uses an in-memory store for local dev and tests.

---

## 3. Configuration (`src/config/site.js` & Environment Variables)

- Update owner-supplied values (phone, office address, social links, live app URLs for LVORA/SPACE/BEE, reliability metric) in [`src/config/site.js`](./src/config/site.js). Every pending item is marked `TODO_OWNER`.
- See [`.env.example`](./.env.example) for all client (`VITE_*`) and server-only environment variables. **Never commit secrets.**

---

## 4. Email & DNS Setup (`info@sieme.in`)

Inbound Contact, Book a Demo, Career, and Waitlist submissions are stored in the database and emailed in structured HTML + plain-text format to **`info@sieme.in`**, with transactional confirmations sent to the visitor.

Before enabling live SMTP/email delivery, add these DNS records for your verified sending domain (e.g. `sieme.in`) **without removing or altering your existing `MX` records** (so inbound mail to `info@sieme.in` continues working uninterrupted):
1. **Preserve Existing `MX` Records:** Do **not** delete or overwrite your existing `MX` records; only add or merge `TXT` / `CNAME` records below.
2. **SPF (`TXT` on `@`):** Merge your SMTP provider's `include:` into your existing SPF record (only one `v=spf1` TXT record is allowed per domain, e.g., `v=spf1 include:_spf.your-provider.com ~all`).
3. **DKIM (`TXT` / `CNAME`):** Add the provider-generated DKIM selector record(s) (e.g., `selector._domainkey.sieme.in`).
4. **DMARC (`TXT` on `_dmarc`):** `v=DMARC1; p=quarantine; rua=mailto:info@sieme.in; fo=1`

---

## 5. Deployment & Rollback

- **Staging & Production:** Deploy via Vercel (`vercel.json` includes CSP, HSTS, X-Frame-Options, canonical redirects, and cache headers), Netlify, or Hostinger (`public/.htaccess` configures HTTPS/canonical redirects, Gzip, immutable caching for `/assets/*` and `/videos/*`, no-cache for HTML, and security headers).
- **CDN Recommendation:** Enable Hostinger CDN or Cloudflare (Proxy ON, Auto Minify / Brotli ON, Cache Everything or standard asset caching) for static assets and `/videos/discover-sieme.mp4`.
- **GitHub Actions:** [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) runs lint, Vitest, build, Playwright, and `npm audit` on every PR/push; `production` deploys require manual approval.
- **Rollback:** In Vercel/Netlify Dashboard, select the previous healthy deployment and click **Promote to Production** (or `git revert <commit>` on `main`).
