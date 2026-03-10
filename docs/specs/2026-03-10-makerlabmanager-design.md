# MakerLabManager — Design Specification

A self-hostable web application for solo makers to organize their lab: equipment, electronic components, consumables, tools, storage locations, and projects.

## Architecture

**Monorepo** (Turborepo) with three packages:

- `apps/api` — NestJS 11 REST API
- `apps/web` — React (Vite) SPA, mobile-friendly PWA
- `packages/shared` — TypeScript types and DTOs shared across apps

**Database:** SQLite via Drizzle ORM. The data access layer uses a repository pattern so the database driver (SQLite, PostgreSQL, MySQL) can be swapped without changing business logic. Drizzle's schema definitions are driver-portable by design.

**Deployment:** Single Docker container. NestJS serves the React build as static files in production. SQLite file mounted as a Docker volume for persistence. One `docker-compose.yml` to run everything.

**Development:** `turbo dev` runs API (port 3000) and Web (port 5173) concurrently with hot reload.

## Data Model

### Location
Self-referencing tree with unlimited nesting. Each location has a type (room, shelf, bin, drawer, or custom) and a generated QR code. No forced hierarchy — the user defines their own structure.

Fields: id (UUID), name, description?, parentId (FK → Location?), type (enum), qrCode (generated string).

### Category
Self-referencing tree for organizing items. Scoped by type (component, consumable, equipment, tool). Pre-seeded with common categories (Resistors, Capacitors, ICs, etc.) but fully user-customizable.

Fields: id (UUID), name, parentId (FK → Category?), type (enum).

### Component
Electronic parts with quantity tracking.

Fields: id (UUID), name, categoryId (FK → Category), quantity (integer), minQuantity? (low stock threshold), locationId? (FK → Location), value? (e.g., "10kΩ"), package? (e.g., "SMD0805", "DIP-8"), datasheetUrl?, supplierPartNo?.

### Consumable
Materials consumed during use — filament, solder, chemicals — with unit-aware quantities.

Fields: id (UUID), name, categoryId (FK → Category), quantity (float), unit (string: meters, grams, ml, pcs), minQuantity? (reorder threshold), locationId? (FK → Location), notes?.

### Equipment
Lab machines and tools with lifecycle tracking.

Fields: id (UUID), name, description?, status (enum: available, in_use, maintenance, broken), locationId? (FK → Location), manufacturer?, model?, purchaseDate?, notes?.

### MaintenanceLog
History of equipment maintenance, repair, and calibration.

Fields: id (UUID), equipmentId (FK → Equipment), date (datetime), type (enum: maintenance, repair, calibration), notes (text).

### Project
Active builds and their linked items.

Fields: id (UUID), name, description?, status (enum: idea, active, paused, completed, archived), startDate?, notes?.

### ProjectItem (junction table)
Links projects to components, consumables, or equipment.

Fields: projectId (FK → Project), itemId (UUID), itemType (enum: component, consumable, equipment), quantityUsed? (float).

### StockTransaction
Audit trail for every quantity change on components and consumables.

Fields: id (UUID), itemId (UUID), itemType (enum: component, consumable), quantityChange (float, +/-), reason?, timestamp (datetime).

## Backend Modules & API

All endpoints under `/api/v1/` prefix.

| Module | Key Endpoints | Responsibility |
|--------|--------------|----------------|
| LocationsModule | CRUD, tree view, QR generation | Location hierarchy and QR code generation (SVG/PNG) |
| ComponentsModule | CRUD, search, stock adjust | Electronic parts inventory with filtering by category/location/value |
| ConsumablesModule | CRUD, stock adjust | Consumable tracking with unit-aware quantities |
| EquipmentModule | CRUD, status update, maintenance logs | Equipment lifecycle and maintenance history |
| ProjectsModule | CRUD, link/unlink items | Project management with BOM (bill of materials) view |
| CategoriesModule | CRUD, tree view | Hierarchical category management |
| ImportModule | CSV upload, validation, column mapping | Bulk import with preview and error reporting |
| SupplierModule | Search, part lookup | Indian supplier integration (Robu.in first) |
| DashboardModule | Aggregated stats | Low stock alerts, recent activity, project summary |

**Stock adjustments** are always transactional: `POST /api/v1/components/:id/adjust` with `{ quantity: +5, reason: "purchased" }`. Quantities are never overwritten directly.

**Global search:** `GET /api/v1/search?q=10k+resistor` searches across all item types.

**Repository pattern:** Each module has a repository layer that abstracts database access, enabling future database driver swaps.

## Frontend

**Stack:** React, Tailwind CSS, TanStack Query (data fetching/caching), React Router.

**PWA:** Installable on phone home screen. Service worker caches data for offline viewing. Camera access for QR scanning via the browser API.

**Responsive design:** Sidebar navigation on desktop collapses to bottom nav on mobile. Data tables become card layouts on small screens. Touch-friendly controls for stock adjustment.

**QR scanning libraries:** `html5-qrcode` for camera-based scanning (lightweight, no native dependencies). `qrcode` package for generating printable labels.

### Key Screens

- **Dashboard** — stats overview (total counts per type), low stock alerts, active projects
- **Components/Consumables/Equipment list** — filterable, searchable table/card views
- **Item detail** — full info, stock history, linked projects, edit form
- **Location browser** — tree view of locations, click to see contents
- **QR Scanner** — camera view, scan → location contents → quick stock adjust
- **Project detail** — linked items (BOM), status, notes
- **Import** — CSV upload with column mapping preview and validation errors
- **Supplier search** — search parts, view details, add to inventory
- **QR Label Print** — select locations, generate printable label sheets (50mm × 30mm grid)

### Mobile QR Workflow
1. Open app → tap Scan → point phone at bin's QR label
2. See location contents with quantities (low stock highlighted)
3. Tap item → +/- adjuster to update stock immediately

## Import & Supplier Integration

**CSV Import:**
- Upload → preview with column mapping UI
- Validation pass shows row-level errors before committing
- Supports all item types and locations
- Downloadable template CSVs for each type

**Supplier Integration (India-focused):**
- Plugin architecture: each supplier is an adapter implementing a common interface
- Start with Robu.in (scrape if no public API)
- Search by part name/number → pull description, price, availability
- "Add to inventory" from search results
- Extensible to Electronicscomp, Rhydolabz, DigiKey, Mouser

## Backup & Data Portability

- SQLite file = entire database. Backup by copying one file.
- `GET /api/v1/export` → full JSON dump of all data
- `POST /api/v1/import/json` → restore from JSON dump

## Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Backend | NestJS 11, Node.js |
| ORM | Drizzle ORM |
| Database | SQLite (swappable to PostgreSQL/MySQL) |
| Frontend | React, Vite, Tailwind CSS |
| Data fetching | TanStack Query |
| QR scanning | html5-qrcode |
| QR generation | qrcode |
| Monorepo | Turborepo |
| Deployment | Docker, docker-compose |
