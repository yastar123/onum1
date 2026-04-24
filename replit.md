# ONum (Online Number)

## Overview

Premium SaaS platform for buying virtual phone numbers to receive SMS/OTP codes. Built for the Indonesian market with IDR pricing. Integrates with the SMSBower provider API for actual number provisioning and SMS delivery.

## Architecture

pnpm monorepo with TypeScript. Three artifacts:

- **`artifacts/api-server`** (port 8080) — Express API with sessions, bcryptjs auth, Drizzle ORM. Routes: auth, wallet, services, topups, orders, dashboard, admin. Provider client: `lib/smsbower.ts`. Pricing engine: `lib/pricing.ts` (cost RUB × rubToIdrRate × (1+margin/100), rounded up to 500 IDR).
- **`artifacts/onum`** (port 20910, slug `/`) — React + Vite + Tailwind frontend with shadcn-ui. Routes: marketing landing, auth (login/register/forgot), user dashboard (`/dashboard/*`), admin dashboard (`/admin/*`).
- **`artifacts/mockup-sandbox`** — vite preview server for component prototypes (unused so far).

Shared libraries:

- `lib/db` — Drizzle schema (users, wallets, transactions, topups, orders, pricing_rules, api_logs, admin_logs, notifications, sessions). Push with `pnpm --filter @workspace/db run push`.
- `lib/api-spec` — single OpenAPI spec at `openapi.yaml`. Orval generates only react-query client (no separate types package).
- `lib/api-zod` — re-exports `./generated/api`.
- `lib/api-client-react` — orval-generated React Query hooks and `customFetch` (with `credentials: "include"`).

## Brand & UX

- Tagline (Indonesian): "Beli Nomor Virtual OTP Cepat, Murah, dan Otomatis."
- Currency: IDR, formatted `Rp 12.345` via `lib/format.ts#rupiah`.
- Theme: emerald accent, dark + light via `next-themes`.
- Typography: Inter via Google Fonts.
- Iconography: lucide-react. **No emojis in UI.**

## Test users

Seeded via `artifacts/api-server/seed.mjs`:

- Admin — `admin@onum.id` / `Admin12345!`
- Demo user — `demo@onum.id` / `Demo12345!` (Rp 50.000 balance)

## Environment

Required secrets (already configured): `SMSBOWER_API_KEY`, `SESSION_SECRET`, `DATABASE_URL`.

## Pages (all implemented)

Marketing
- `/` — landing: animated hero, status bar, stats, 6-feature grid, popular services grid (12 services with prices), 3-step "how it works", pricing teaser, FAQ accordion, gradient CTA card.
- `/contact`, `/terms`, `/privacy` — static.

Auth
- `/login`, `/register`, `/forgot-password` — split-screen layout.

User dashboard (`/dashboard/*`)
- `overview` — greeting, 4 stat cards (saldo, total/sukses/aktif), recent orders + recent transactions panel, quick action buttons.
- `topup` — method selector (QRIS/Bank/Crypto), quick-amount chips, instructions card with copy button, history table.
- `buy` — popular/all tabs with searchable service grid, country select, max-price input, sticky order summary card with live price preview, balance check, refund disclaimer.
- `orders`, `orders/:id` — listing + live polling order detail.
- `profile` — Profil/Keamanan/API Key/Referral tabs with copy buttons.

Admin (`/admin/*`)
- `overview` — stats cards + chart.
- `users` — searchable table, dropdown actions (adjust balance dialog, suspend/unsuspend, role toggle).
- `topups` — PENDING/APPROVED/REJECTED tabs, approve button + reject dialog with reason.
- `orders` — filters (status, search), revenue/profit summary cards.
- `pricing` — global margin + RUB→IDR rate cards, override tables for per-service & per-country margins.
- `profit` — today/7d/30d/all-time profit cards, area chart, top services table.
- `api-logs` — filterable table by action, detail dialog with request/response payload.

## Notes

- All pages use orval-generated React Query hooks from `@workspace/api-client-react`. Run `cd lib/api-client-react && npx tsc -p .` after schema changes to refresh `.d.ts`.
- `/api/prices` returns `{ items: [...] }` but openapi schema declares `PriceEntry` (single). buy.tsx casts the response to access `.items`.
- The admin profit endpoint returns `{ today, last7Days, last30Days, allTime, topServices }` per timeframe; admin/profit.tsx casts the response shape to match.
