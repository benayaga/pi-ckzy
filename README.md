# Pickzy Monorepo

Pickzy is a **pickup-first food ordering platform** for Hyderabad, India.
Customers place orders ahead of time and pick them up in person — no delivery flow.

## Surfaces

- **Backend API**: [`backend/`](backend/) (Fastify + TypeScript + Prisma + Redis)
- **Admin Panel**: [`admin/`](admin/) (Next.js App Router)
- **Customer App**: [`mobile/apps/customer/`](mobile/apps/customer/) (Expo React Native)
- **Merchant App**: [`mobile/apps/merchant/`](mobile/apps/merchant/) (Expo React Native)
- **Shared Schemas**: [`packages/schemas/`](packages/schemas/) (Zod)
- **Shared Types**: [`packages/types/`](packages/types/)

## Prerequisites

- Node.js **20 LTS**
- npm (workspace support)
- Docker + Docker Compose
- Expo CLI
- EAS CLI

## Quick Setup

1. Clone the repository
   ```bash
   git clone <repo-url>
   cd pi-ckzy
   ```
2. Run setup script
   ```bash
   ./scripts/setup.sh
   ```
   This installs all workspace dependencies, starts Postgres/Redis, runs Prisma migrations, and seeds the DB.
3. Start development services
   ```bash
   npm run dev
   ```

## Surface-specific Dev Commands

- Backend only: `npm run dev:backend`
- Admin only: `npm run dev:admin`
- Customer app only: `npm run dev:customer`
- Merchant app only: `npm run dev:merchant`

## Helpful Paths

- Backend API entry: `backend/src/server.ts`
- Admin auth/login: `admin/src/app/login/page.tsx`
- Customer app root: `mobile/apps/customer/App.tsx`
- Merchant app root: `mobile/apps/merchant/App.tsx`
