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
