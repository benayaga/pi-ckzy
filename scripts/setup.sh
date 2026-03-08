#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "Installing workspace dependencies..."
npm install --workspaces --include-workspace-root

cp -n backend/.env.example backend/.env || true

echo "Starting Postgres and Redis via Docker Compose..."
docker compose up -d postgres redis

echo "Running Prisma migration and seed..."
cd backend
npx prisma migrate dev
npx prisma db seed

echo "Setup complete. Start services using:"
echo "  npm run dev"
echo "or scoped commands: npm run dev:backend | dev:admin | dev:customer | dev:merchant"
