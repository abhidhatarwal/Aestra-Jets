# Aestra Jets

**Redefining Aviation Workforce.**  
*Verified pilots. Verified crew. Global standards.*

Aestra Jets is a full-stack private aviation workforce marketplace, verification platform, backend API ecosystem, and administrator control panel built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase/PostgreSQL (production migration + RLS)**, and built-in **SQLite (`node:sqlite`)** for immediate zero-configuration local execution.

> **Platform Positioning:** Aestra Jets does not operate aircraft, hold an Air Operator Certificate, issue aviation licences, or sell flights. Final regulatory compliance and operational suitability always rest with authorised operator personnel.

---

## Architecture Overview

1. **Public Corporate Website** — `/`, `/about`, `/services`, `/operators`, `/professionals`, `/how-it-works`, `/safety`, `/careers`, `/faq`, `/contact`, `/legal/[slug]`
2. **Authentication & RBAC** — `/login`, `/register` (HTTP-only HMAC-SHA256 JWT cookies, bcrypt password hashing, server-side role & permission enforcement; self-registration strictly restricted to `operator` and `professional`)
3. **Aviation Professional Portal** — `/professional`, `/profile`, `/documents`, `/assignments`, `/calendar`, `/payments`, `/messages`, `/notifications`
4. **Operator Portal & Marketplace** — `/operator`, `/marketplace`, `/requirements`, `/applications`, `/bookings`, `/payments`, `/messages`, `/settings`, `/notifications`
5. **Admin Control Panel** — `/admin`, `/verifications`, `/users`, `/finance`, `/cms`, `/settings`, `/notifications`
6. **REST API Layer** — `src/app/api/**` (24+ server-validated route handlers)
7. **Matching Engine** — `src/lib/matching/engine.ts` (configurable weighted scoring; mandatory safety overrides never bypassed)
8. **Payment Infrastructure** — `src/lib/payments/gateway.ts` (Stripe + Razorpay + Development Sandbox; webhook-only confirmation via HMAC-SHA256 signature verification)
9. **Production Database Migration** — `supabase/migrations/20261222000001_initial_schema.sql` (35+ relational tables, UUID PKs, FKs, indexes, `security_invoker` marketplace view, strict Row Level Security, private Storage buckets)

---

## Quick Start (Local Development)

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template
cp .env.example .env.local

# 3. Seed local SQLite development database
npm run seed

# 4. Run development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

### Local Development Test Accounts (`scripts/seed.mjs` only)

| Role | Email | Password |
|---|---|---|
| Super Administrator | `admin@aestrajets.dev` | `AestraAdmin!2026` |
| Verification Staff | `verify@aestrajets.dev` | `AestraVerify!2026` |
| Operator (Approved) | `ops@meridian-aviation.dev` | `AestraOps!2026` |
| Operator (Pending) | `fleet@aurumjets.dev` | `AestraOps!2026` |
| Captain (Approved) | `capt.arjun@aestrajets.dev` | `AestraCrew!2026` |
| First Officer (Approved) | `fo.claire@aestrajets.dev` | `AestraCrew!2026` |
| Senior Cabin Crew | `scc.amira@aestrajets.dev` | `AestraCrew!2026` |
| Captain (Pending Review) | `capt.vikram@aestrajets.dev` | `AestraCrew!2026` |

> Never enable `ENABLE_DEV_SEED=true` or use dev seed accounts in production.

---

## Testing & Verification

```bash
npm run test        # Vitest unit & security tests
npm run typecheck   # TypeScript strict check
npm run build       # Production Next.js build check
```

---

## Production Deployment (Vercel + Supabase)

1. Provision a **Supabase** project and apply `supabase/migrations/20261222000001_initial_schema.sql`.
2. Verify all tables have **RLS enabled** and private bucket `aestra-private-documents` is created with `public = false`.
3. Configure environment variables in Vercel from `.env.example`:
   - `DATA_MODE=supabase`
   - `SESSION_SECRET` (64-char random hex)
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`
   - `PAYMENT_MODE=live` + `STRIPE_*` / `RAZORPAY_*` keys & webhook secrets
   - `RESEND_API_KEY` + `EMAIL_FROM`
   - `ENABLE_DEV_SEED=false`
4. Point payment provider webhooks to `POST /api/payments/webhook`.

---

## Core API Reference

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Public**: `POST /api/contact`, `GET /api/cms`
- **Professional**: `GET|PATCH /api/professional/profile`, `GET|POST|DELETE /api/professional/availability`
- **Documents**: `GET|POST /api/documents`, `GET /api/documents/[id]/download`
- **Operator & Marketplace**: `GET|PATCH /api/operator/organisation`, `GET /api/marketplace/professionals`, `GET|POST|DELETE /api/marketplace/saved`
- **Workflow**: `GET|POST /api/requirements`, `GET|PATCH|DELETE /api/requirements/[id]`, `GET|POST /api/applications`, `PATCH /api/applications/[id]`, `GET|POST|PATCH /api/invitations`
- **Bookings & Payments**: `GET|POST /api/bookings`, `PATCH /api/bookings/[id]`, `GET|POST /api/payments`, `POST /api/payments/webhook`, `POST /api/reviews`
- **Communications**: `GET|POST /api/messages`, `GET|PATCH /api/notifications`
- **Admin**: `GET /api/admin/overview`, `GET|POST /api/admin/verifications`, `GET|PATCH /api/admin/users`, `GET|PATCH /api/admin/settings`, `GET /api/admin/audit`, `PATCH /api/cms`

---

## Security & Permissions Summary

- **Zero PII Leakage**: Marketplace projections and `marketplace_professionals_public` never return licence numbers, identity files, or medical records.
- **No Auto-Verification**: Uploaded documents start strictly in `submitted` status until reviewed by staff holding `verifications.review`.
- **No Fake Payments**: Payments remain `awaiting_gateway` until confirmed by an HMAC-SHA256 signed webhook.
- **Immutable Audit Logs**: Registrations, logins, document uploads/reviews, verification changes, bookings, payments, suspensions, CMS edits, and settings updates are logged in `audit_logs`.
- **Supabase Best Practices**: RLS enabled on all `public` tables, uses `TO authenticated` / `TO anon`, `(select auth.uid())`, `USING` + `WITH CHECK` on updates, `SECURITY INVOKER` views, helper functions isolated in `private` schema, and zero reliance on `user_metadata`.
