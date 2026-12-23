# Aestra Jets

**Connecting Aviation's Finest.**  
*Redefining Aviation Workforce. Verified pilots. Verified crew. Global standards.*

Aestra Jets is a full-stack private aviation workforce marketplace, verification platform, backend API ecosystem, and executive control panel deployed on **Vercel** + **Supabase (PostgreSQL, Auth & Private Storage)**.

- **Production Website:** https://www.aestrajets.com
- **GitHub Repository:** https://github.com/abhidhatarwal/Aestra-Jets
- **Tech Stack:** Next.js 15.2.8 (App Router), TypeScript, Tailwind CSS, Recharts, Lucide Icons, Zod, `jose` (HTTP-only HMAC-SHA256 JWT), `bcryptjs`, Supabase (`@supabase/supabase-js` & `@supabase/ssr`), local SQLite fallback (`node:sqlite`)

> **Platform Positioning:** Aestra Jets does not operate aircraft, hold an Air Operator Certificate, issue aviation licences, or sell flights. Final regulatory compliance and operational suitability always rest with authorised operator personnel.

---

## 5-Level Organisation Structure

```mermaid
flowchart TD
  L1["Level 1 — CEO (ceo@aestrajets.com)\nFull ownership & unrestricted control"]
  L2["Level 2 — COO (coo@aestrajets.com)\nStrictly 1 active account · All ops, people, CMS & audit"]
  L3["Level 3 — VP Ops (vpops@aestrajets.com)\nDaily marketplace & department operations"]
  L3C["Level 3 — VP Compliance (vpcompliance@aestrajets.com)\nIndependent safety, licence & AOC verification → COO"]
  LADV["Advisory Board (Read-Only)\nDotted line → CEO"]
  L4A["Level 4 — AVP Aviation (avpaviation@aestrajets.com)\nPilots, cabin crew & specialists → VP Ops"]
  L4O["Level 4 — AVP Ops (avpops@aestrajets.com)\nOperator onboarding & ops → VP Ops"]
  L4F["Level 4 — AVP Finance (avpfinance@aestrajets.com)\nInvoices, payments & payouts → VP Ops"]
  L5["Level 5 — Public Marketplace Sign-Ups (/register)\nAviation Operators & Aviation Professionals"]

  L1 --> L2
  L2 --> L3
  L1 -.->|"Advisory"| LADV
  L2 --> L3C
  L3 --> L4A
  L3 --> L4O
  L3 --> L4F
  L4A --> L5
  L4O --> L5
  L3C -.->|"Independent audit"| L5
```

### Executive Accounts (Production)

| Level | Title | Department | Reports To | Email |
|---|---|---|---|---|
| **L1** | **CEO** | Executive Board | Executive Owner | `ceo@aestrajets.com` |
| **L2** | **COO** *(max 1 active)* | Executive Operations | `ceo@aestrajets.com` | `coo@aestrajets.com` |
| **L3** | **VP Ops** | Operations | `coo@aestrajets.com` | `vpops@aestrajets.com` |
| **L3** | **VP Compliance** | Compliance & Safety | `coo@aestrajets.com` | `vpcompliance@aestrajets.com` |
| **L4** | **AVP Aviation** | Aviation Talent & Crew | `vpops@aestrajets.com` | `avpaviation@aestrajets.com` |
| **L4** | **AVP Ops** | General Operations | `vpops@aestrajets.com` | `avpops@aestrajets.com` |
| **L4** | **AVP Finance** | Finance & Billing | `vpops@aestrajets.com` | `avpfinance@aestrajets.com` |

> **First-Time Executive Onboarding:** Executive accounts are provisioned with a preset email and one-time temporary password (never stored in source control). On first login at **https://www.aestrajets.com/login**, admins are automatically routed to `/admin/onboarding`, where they must create their own permanent password and complete their profile before accessing the portal. The CEO can assign new seats or issue a fresh temporary password anytime from `/admin/team`. Zero demo public signup accounts exist in production.

---

## Pages & Access Matrix (Levels 1–4)

Access is enforced both in the sidebar (`src/lib/auth/admin-access.ts`), server-side route guards (`src/middleware.ts` + `src/app/admin/layout.tsx`), and individual API endpoints.

| Page | Route | L1 CEO | L2 COO | L3 VP Ops | L3 VP Compliance | L4 AVP Aviation | L4 AVP Ops | L4 AVP Finance | Advisory Board |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Overview** *(role-tailored + Operations Dashboard)* | `/admin` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Profile** *(personal info, team, reporting & permissions)* | `/admin/profile` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Org Chart & Team** *(interactive expandable chart)* | `/admin/team` | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Verification Queue** | `/admin/verifications` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ *(org)* | ❌ |
| **User Management** | `/admin/users` | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Financial Oversight** | `/admin/finance` | ✅ | ✅ *(view)* | ✅ *(view)* | ❌ | ❌ | ❌ | ✅ *(manage)* |
| **Website** *(full homepage, footer & FAQ CMS)* | `/admin/cms` | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **System Settings** *(matching weights, fee model)* | `/admin/settings` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Audit Logs** *(immutable, read-only)* | `/admin/settings` | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Notifications** | `/admin/notifications` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

> **CMS (`cms.manage`) & Audit Log (`audit.view`) Policy:** Strictly limited to **Level 1 (CEO)** and **Level 2 (COO)** only.

### Permission Flags Reference

| Permission | Scope | Held By |
|---|---|---|
| `users.manage` | View, suspend, and reactivate user accounts | CEO, COO |
| `roles.manage` | Manage executive roles & permissions | CEO |
| `verifications.review` | Inspect private documents & approve/reject crew profiles | CEO, COO, VP Ops, VP Compliance, AVP Aviation |
| `operators.verify` | Approve, request info, or suspend operator organisations | CEO, COO, VP Ops, VP Compliance, AVP Ops |
| `marketplace.moderate` | Moderate crew requirements, applications, bookings & disputes | CEO, COO, VP Ops, AVP Aviation, AVP Ops |
| `finance.view` | View transactions, invoices, payment orders & payouts | CEO, COO, VP Ops, AVP Finance |
| `finance.manage` | Approve refunds, reconcile payments & manage payouts | CEO, AVP Finance |
| `cms.manage` | Edit & publish all homepage text, footer & FAQs | **CEO, COO only** |
| `settings.manage` | Configure matching engine weights, commission % & tax | **CEO only** |
| `audit.view` | Read immutable audit logs | **CEO, COO only** |

### Level 5 External Marketplace Roles (Public Sign-Up on `/register`)

- **Aviation Operator (`/operator`):** Own organisation onboarding, verification submission, crew search (no PII/licence numbers exposed), shortlists, requirements (draft/publish gated by verification), applications, bookings, invoices/payments, messaging, notifications.
- **Aviation Professional (`/professional`):** Personal profile & category-aware onboarding, private document uploads (never auto-verified), availability calendar with conflict checks, open opportunities, applications, invitations, pending payouts, messaging, notifications.

---

## Key Features & Modules

- **Public Corporate Website:** Responsive desktop & mobile layout, brochure-inspired Deep Forest Green (`#07140D`) + Metallic Gold (`#C49A45`/`#D5AE5B`) theme, **Aestra Jets** favicon/Apple Touch Icon/PWA manifest, **Connecting Aviation's Finest** tagline, full CMS control under **Website** (`/admin/cms`).
- **Session Persistence:** Logged-in users stay visibly signed in across the public site (gold initials avatar linking directly to their portal) and `/login` auto-redirects authenticated sessions.
- **Security & Compliance:**
  - Private Supabase Storage bucket (`aestra-private-documents`, `public: false`) with 60-second signed URLs.
  - Zero auto-verification of uploaded credentials; zero fake revenue figures.
  - Dual payment gateway architecture (Stripe + Razorpay + clearly marked Development Sandbox) with HMAC-SHA256 webhook-only confirmation (`POST /api/payments/webhook`).
  - Self-registration strictly restricted to `operator` and `professional`.
  - No hardcoded secrets; `SUPABASE_SECRET_KEY` and `SESSION_SECRET` remain server-only.

---

## Supabase Migrations

All SQL migrations live under `supabase/migrations/`:

1. `20261222000001_initial_schema.sql` — 35+ relational tables, UUID PKs, FKs, indexes, `SECURITY INVOKER` marketplace view, `private` schema helpers, RLS enabled on every `public` table, and Storage bucket policies.
2. `20261222000002_seed_defaults.sql` — Idempotent default roles, permissions, system settings, homepage CMS sections, and FAQs.
3. `20261222000003_grants.sql` — Explicit Postgres Data API grants for `service_role`, `authenticated`, and `anon`.
4. `20261222000004_five_level_hierarchy.sql` — Optional schema expansion for role slugs, hierarchy columns, and unique partial index enforcing **max 1 active Level 2 COO**.

Combined setup script: `supabase/full_setup.sql`.

---

## Local Development

```bash
npm install
cp .env.example .env.local   # Add Supabase keys or set DATA_MODE=local
npm run dev                  # http://localhost:3000
npm run test                 # Vitest unit & security tests
npm run typecheck            # TypeScript strict check
npm run build                # Production Next.js build
```

---

## Core API Endpoints

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/forgot-password`
- **Public:** `POST /api/contact`, `GET /api/cms`
- **Admin / Executive:** `GET /api/admin/overview`, `GET|PATCH /api/admin/profile`, `GET /api/admin/team`, `GET|POST /api/admin/verifications`, `GET|PATCH /api/admin/users`, `GET|PATCH /api/admin/settings`, `GET /api/admin/audit`, `PATCH /api/cms`
- **Professional:** `GET|PATCH /api/professional/profile`, `GET|POST|DELETE /api/professional/availability`
- **Operator & Marketplace:** `GET|PATCH /api/operator/organisation`, `GET /api/marketplace/professionals`, `GET|POST|DELETE /api/marketplace/saved`
- **Workflow & Commerce:** `GET|POST /api/requirements`, `GET|PATCH|DELETE /api/requirements/[id]`, `GET|POST /api/applications`, `PATCH /api/applications/[id]`, `GET|POST|PATCH /api/invitations`, `GET|POST /api/bookings`, `PATCH /api/bookings/[id]`, `GET|POST /api/payments`, `POST /api/payments/webhook`, `POST /api/reviews`
- **Files & Messaging:** `GET|POST /api/documents`, `GET /api/documents/[id]/download`, `GET|POST /api/messages`, `GET|PATCH /api/notifications`
