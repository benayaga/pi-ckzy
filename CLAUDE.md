# Pickzy — AI Assistant Context

## What this project is
Pickup-first food ordering platform for Hyderabad, India. Customers order ahead, pick up in person. No delivery.

## Monorepo structure
- backend/     → Node.js + TypeScript + Fastify + Prisma
- mobile/apps/customer/  → React Native (Expo) customer app
- mobile/apps/merchant/  → React Native (Expo) merchant app
- admin/       → Next.js admin web panel
- packages/schemas/ → Shared Zod schemas across all surfaces

## Key rules
- Backend pattern: routes.ts (HTTP only) → service.ts (business logic) → Prisma (DB)
- No business logic in routes. No Prisma calls in routes.
- All request/response validation uses Zod schemas from packages/schemas
- BullMQ handles: order auto-cancel after 5 min, async push notifications
- JWT via jose. Tokens in expo-secure-store on mobile and localStorage on admin.
- Order numbers: PZ-YYYYMMDD-XXX format
- Currency: INR, stored as Decimal in Postgres
- All times: UTC in DB, convert to IST (+05:30) for display
- Hardcoded to Hyderabad for MVP

## Added module patterns
- Customer app: OTP auth flow, cart persistence, merchant/menu/order status screens with React Query + Zustand.
- Merchant app: live order feed polling, status workflow actions, menu management, store availability, foreground alert banner + sound.
- Admin panel: OTP login with ADMIN role gate, protected sidebar layout, dashboard summaries, merchant activation table, orders table with refund modal.
- Shared schemas package now exports auth + merchants + orders Zod schemas for backend module reuse.

## Environment
- Postgres 16 + Redis 7 via Docker Compose locally
- Setup: `./scripts/setup.sh`
- Start all services: `npm run dev`
- Scoped runs: `npm run dev:backend`, `npm run dev:admin`, `npm run dev:customer`, `npm run dev:merchant`
- Run `npx prisma migrate dev` from backend/ to apply schema changes
- Run `npx prisma studio` for DB GUI

## Payment flow
1. POST /v1/orders → creates Order + Razorpay order → returns razorpay_order_id
2. Mobile opens Razorpay SDK with razorpay_order_id
3. On success → POST /v1/payments/verify with signature
4. Backend verifies HMAC → updates order status → sends push to merchant
