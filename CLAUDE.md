# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

MakerLabManager — a self-hostable maker lab inventory manager. Tracks electronic components, consumables, equipment, projects, and storage locations with QR scanning support.

## Architecture

Turborepo monorepo with three packages:
- `apps/api` — NestJS 11 REST API with Drizzle ORM + SQLite
- `apps/web` — React 19 SPA (Vite, Tailwind CSS v4, TanStack Query)
- `packages/shared` — TypeScript types and DTOs shared across apps

All API endpoints are prefixed with `/api/v1/`. In production, NestJS serves the React build as static files.

## Commands

```bash
# Development (runs both API and web with hot reload)
pnpm dev

# Build everything
pnpm build

# Run API tests
cd apps/api && pnpm test

# Run a single test file
cd apps/api && pnpm test -- --run src/categories/categories.controller.spec.ts

# Generate Drizzle migration after schema changes
pnpm db:generate

# Apply migrations
pnpm db:migrate

# Seed database with default categories
cd apps/api && pnpm db:seed

# Docker
docker compose up --build
```

## Backend Patterns

Each feature module follows: `repository.ts` → `service.ts` → `controller.ts` → `module.ts`

- **Repository**: Injects `DATABASE_TOKEN`, uses Drizzle ORM queries
- **Service**: Business logic, injects repository, throws `NotFoundException`
- **Controller**: REST endpoints under `@Controller('api/v1/<resource>')`
- **Module**: Registers controller, service, repository; exports service

Stock adjustments are transactional: update quantity + insert into `stock_transactions`.

DTOs use string literal union types (not enums) for Drizzle compatibility.

The `@makerlabmanager/shared` package is imported via tsconfig path alias.

## Frontend Patterns

- API client at `src/lib/api.ts` — typed fetch wrapper
- Hooks in `src/hooks/` using TanStack Query (`useQuery`/`useMutation`)
- Pages in `src/pages/`, reusable components in `src/components/`
- Dark theme (slate-900/950 backgrounds), responsive (sidebar desktop, bottom nav mobile)

## Database

SQLite via Drizzle ORM with better-sqlite3. Schema in `apps/api/src/database/schema/`. WAL mode and foreign keys enabled. Database file at `apps/api/data/makerlabmanager.db` (gitignored).

## Testing

Vitest with SWC transform. Tests use mocked services (`vi.fn()`). Run from `apps/api/`.
