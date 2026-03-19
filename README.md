# MakerLabManager

A self-hostable web application for solo makers to organize their lab — track electronic components, consumables, equipment, projects, and storage locations with QR scanning support.

## Features

- **Component Inventory** — Track electronic parts with values, packages, datasheets, and supplier part numbers. Low stock alerts when quantities drop below thresholds.
- **Consumables Tracking** — Manage filament, solder, chemicals with unit-aware quantities (grams, meters, ml).
- **Equipment Management** — Track lab equipment status (available, in use, maintenance, broken) with maintenance logs.
- **Project Management** — Organize active builds with a bill of materials linking components, consumables, and equipment.
- **Flexible Locations** — Hierarchical storage system (Room → Shelf → Bin) with unlimited nesting. Define your own structure.
- **QR Code Scanning** — Print QR labels for storage locations. Scan from your phone to instantly see contents and adjust stock.
- **Stock Transactions** — Every quantity change is logged with an audit trail.
- **CSV Import/Export** — Bulk import components from CSV files. Full JSON backup and restore.
- **Supplier Search** — Quick links to search Indian suppliers (Robu.in, Electronicscomp). Chrome extension to add products directly from any supplier page.
- **Dashboard** — At-a-glance stats, low stock alerts, and active project overview.
- **Mobile Friendly** — Responsive design with bottom navigation and touch-friendly controls on mobile. Installable as a PWA.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | NestJS 11, Node.js 22 |
| Database | SQLite via Drizzle ORM (swappable to PostgreSQL/MySQL) |
| Frontend | React 19, Vite 6, Tailwind CSS v4 |
| Data Fetching | TanStack Query v5 |
| QR Scanning | html5-qrcode |
| QR Generation | qrcode |
| Monorepo | Turborepo, pnpm |
| Testing | Vitest |
| Deployment | Docker |

## Quick Start

### Prerequisites

- Node.js 22+
- pnpm 9+

### Development

```bash
# Install dependencies
pnpm install

# Generate and apply database migrations
pnpm db:generate
pnpm db:migrate

# Seed default categories (resistors, capacitors, ICs, etc.)
cd apps/api && pnpm db:seed && cd ../..

# Start development servers (API on :3000, Web on :5173)
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Docker

```bash
docker compose up --build
```

Opens on [http://localhost:3000](http://localhost:3000). SQLite data persists in a Docker volume.

## Project Structure

```
MakerLabManager/
├── apps/
│   ├── api/              # NestJS 11 REST API
│   ├── web/              # React + Vite SPA
│   └── extension/        # Chrome extension for supplier pages
├── packages/
│   └── shared/           # Shared TypeScript types and DTOs
├── docs/
│   ├── specs/            # Design specification
│   └── plans/            # Implementation plan
├── docker-compose.yml
├── Dockerfile
└── turbo.json
```

### API Modules

| Module | Endpoints | Purpose |
|--------|-----------|---------|
| Categories | `/api/v1/categories` | Hierarchical category tree (components, consumables, equipment, tools) |
| Locations | `/api/v1/locations` | Storage location hierarchy with QR codes and contents |
| Components | `/api/v1/components` | Electronic parts CRUD, stock adjustment, search |
| Consumables | `/api/v1/consumables` | Consumable materials with unit-aware quantities |
| Equipment | `/api/v1/equipment` | Equipment lifecycle and maintenance logs |
| Projects | `/api/v1/projects` | Project management with item linking (BOM) |
| Dashboard | `/api/v1/dashboard` | Aggregated stats and low stock alerts |
| Search | `/api/v1/search` | Global search across all item types |
| Import/Export | `/api/v1/import`, `/api/v1/export` | CSV import and JSON backup/restore |
| Suppliers | `/api/v1/suppliers` | Indian supplier search links |

## Chrome Extension

A browser extension that extracts product data from supplier websites and adds items to your inventory in one click.

**Supported sites:** Robu.in, Electronicscomp, Amazon.in, and any site with JSON-LD product structured data.

### Install

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `apps/extension/` directory

### Usage

1. Browse a product page on any supported supplier site
2. Click the MakerLabManager extension icon
3. Review the auto-extracted product data
4. Click **Add to Inventory**

The extension connects to your MakerLabManager API (defaults to `http://localhost:3000`, configurable in the popup).

## Mobile QR Workflow

The primary mobile workflow for quick inventory management:

1. Print QR labels for your storage bins/shelves from the Locations page
2. Open MakerLabManager on your phone and tap **Scan**
3. Point camera at a bin's QR label
4. See everything in that location with quantities
5. Tap any item to quickly add or remove stock

## Commands

```bash
pnpm dev              # Run API + Web with hot reload
pnpm build            # Build everything for production
pnpm test             # Run all tests

# Database
pnpm db:generate      # Generate Drizzle migration after schema changes
pnpm db:migrate       # Apply pending migrations
cd apps/api && pnpm db:seed   # Seed default categories

# Individual apps
cd apps/api && pnpm test              # Run API tests
cd apps/api && pnpm test -- --run src/categories/categories.controller.spec.ts  # Single test file
cd apps/web && pnpm build             # Build frontend only
```

## License

MIT
