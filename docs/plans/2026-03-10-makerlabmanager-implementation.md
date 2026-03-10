# MakerLabManager Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a self-hostable maker lab inventory management system with QR scanning, mobile-friendly UI, and Indian supplier integration.

**Architecture:** Turborepo monorepo with NestJS 11 REST API (apps/api), React + Vite SPA (apps/web), and shared types (packages/shared). SQLite via Drizzle ORM with repository pattern for database portability. Single Docker container deployment.

**Tech Stack:** NestJS 11, Drizzle ORM, SQLite (better-sqlite3), React 19, Vite, Tailwind CSS v4, TanStack Query, TanStack Router, html5-qrcode, pnpm, Turborepo, Vitest, Docker.

**Spec:** `docs/specs/2026-03-10-makerlabmanager-design.md`

---

## Chunk 1: Monorepo Scaffolding & Database Schema

### Task 1: Initialize Turborepo Monorepo

**Files:**
- Create: `package.json` (root workspace)
- Create: `pnpm-workspace.yaml`
- Create: `turbo.json`
- Create: `.gitignore`
- Create: `.nvmrc`

- [ ] **Step 1: Initialize pnpm workspace**

```bash
pnpm init
```

Update the generated `package.json`:

```json
{
  "name": "makerlabmanager",
  "private": true,
  "scripts": {
    "dev": "turbo dev",
    "build": "turbo build",
    "test": "turbo test",
    "lint": "turbo lint",
    "db:generate": "turbo db:generate --filter=api",
    "db:migrate": "turbo db:migrate --filter=api"
  },
  "devDependencies": {
    "turbo": "^2"
  },
  "packageManager": "pnpm@9.15.0"
}
```

- [ ] **Step 2: Create pnpm-workspace.yaml**

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

- [ ] **Step 3: Create turbo.json**

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["^build"]
    },
    "lint": {
      "dependsOn": ["^build"]
    },
    "db:generate": {
      "cache": false
    },
    "db:migrate": {
      "cache": false
    }
  }
}
```

- [ ] **Step 4: Create .gitignore**

```
node_modules/
dist/
.turbo/
*.db
*.db-journal
.env
.env.local
.superpowers/
```

- [ ] **Step 5: Create .nvmrc**

```
22
```

- [ ] **Step 6: Install turbo and verify**

```bash
pnpm install
pnpm turbo --version
```

Expected: Turbo version printed, no errors.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "chore: initialize turborepo monorepo with pnpm workspace"
```

---

### Task 2: Scaffold NestJS 11 API App

**Files:**
- Create: `apps/api/package.json`
- Create: `apps/api/tsconfig.json`
- Create: `apps/api/tsconfig.build.json`
- Create: `apps/api/nest-cli.json`
- Create: `apps/api/src/main.ts`
- Create: `apps/api/src/app.module.ts`
- Create: `apps/api/src/app.controller.ts`
- Create: `apps/api/src/app.controller.spec.ts`
- Create: `apps/api/vitest.config.ts`

- [ ] **Step 1: Create apps/api directory and package.json**

```bash
mkdir -p apps/api/src
```

`apps/api/package.json`:

```json
{
  "name": "api",
  "version": "0.0.1",
  "private": true,
  "scripts": {
    "dev": "nest start --watch",
    "build": "nest build",
    "start": "nest start",
    "start:prod": "node dist/main",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "eslint \"src/**/*.ts\"",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate"
  },
  "dependencies": {
    "@nestjs/common": "^11",
    "@nestjs/core": "^11",
    "@nestjs/platform-express": "^11",
    "@nestjs/config": "^4",
    "@nestjs/serve-static": "^5",
    "reflect-metadata": "^0.2",
    "rxjs": "^7",
    "drizzle-orm": "^0.39",
    "better-sqlite3": "^11",
    "uuid": "^11"
  },
  "devDependencies": {
    "@nestjs/cli": "^11",
    "@nestjs/testing": "^11",
    "@swc/cli": "^0.6",
    "@swc/core": "^1",
    "@types/better-sqlite3": "^7",
    "@types/node": "^22",
    "@types/uuid": "^10",
    "drizzle-kit": "^0.30",
    "typescript": "^5.7",
    "vitest": "^3",
    "unplugin-swc": "^1"
  }
}
```

- [ ] **Step 2: Create tsconfig.json**

`apps/api/tsconfig.json`:

```json
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2022",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "skipLibCheck": true,
    "strictNullChecks": true,
    "noImplicitAny": true,
    "strictBindCallApply": true,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@shared/*": ["../../packages/shared/src/*"]
    }
  }
}
```

`apps/api/tsconfig.build.json`:

```json
{
  "extends": "./tsconfig.json",
  "exclude": ["node_modules", "dist", "**/*.spec.ts"]
}
```

- [ ] **Step 3: Create nest-cli.json**

`apps/api/nest-cli.json`:

```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "builder": "swc",
    "typeCheck": true
  }
}
```

- [ ] **Step 4: Create app module and controller**

`apps/api/src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';

@Module({
  controllers: [AppController],
})
export class AppModule {}
```

`apps/api/src/app.controller.ts`:

```typescript
import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('api/v1/health')
  health() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}
```

- [ ] **Step 5: Create main.ts**

`apps/api/src/main.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

- [ ] **Step 6: Create vitest config**

`apps/api/vitest.config.ts`:

```typescript
import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    root: './',
    include: ['**/*.spec.ts'],
  },
  plugins: [swc.vite({ module: { type: 'es6' } })],
});
```

- [ ] **Step 7: Write health endpoint test**

`apps/api/src/app.controller.spec.ts`:

```typescript
import { Test } from '@nestjs/testing';
import { AppController } from './app.controller';

describe('AppController', () => {
  let controller: AppController;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();
    controller = module.get(AppController);
  });

  it('should return health status', () => {
    const result = controller.health();
    expect(result.status).toBe('ok');
    expect(result.timestamp).toBeDefined();
  });
});
```

- [ ] **Step 8: Install dependencies and run test**

```bash
cd apps/api && pnpm install
pnpm test
```

Expected: 1 test passes.

- [ ] **Step 9: Verify dev server starts**

```bash
pnpm dev
# In another terminal: curl http://localhost:3000/api/v1/health
```

Expected: `{"status":"ok","timestamp":"..."}`.

- [ ] **Step 10: Commit**

```bash
git add apps/api
git commit -m "feat: scaffold NestJS 11 API app with health endpoint and Vitest"
```

---

### Task 3: Scaffold Shared Types Package

**Files:**
- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/shared/src/index.ts`
- Create: `packages/shared/src/enums.ts`
- Create: `packages/shared/src/dto/index.ts`

- [ ] **Step 1: Create shared package structure**

```bash
mkdir -p packages/shared/src/dto
```

`packages/shared/package.json`:

```json
{
  "name": "@makerlabmanager/shared",
  "version": "0.0.1",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "build": "tsc",
    "lint": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.7"
  }
}
```

`packages/shared/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "declaration": true,
    "strict": true,
    "skipLibCheck": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src"]
}
```

- [ ] **Step 2: Create shared enums**

`packages/shared/src/enums.ts`:

```typescript
export enum LocationType {
  ROOM = 'room',
  SHELF = 'shelf',
  BIN = 'bin',
  DRAWER = 'drawer',
  CUSTOM = 'custom',
}

export enum CategoryType {
  COMPONENT = 'component',
  CONSUMABLE = 'consumable',
  EQUIPMENT = 'equipment',
  TOOL = 'tool',
}

export enum EquipmentStatus {
  AVAILABLE = 'available',
  IN_USE = 'in_use',
  MAINTENANCE = 'maintenance',
  BROKEN = 'broken',
}

export enum ProjectStatus {
  IDEA = 'idea',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  ARCHIVED = 'archived',
}

export enum MaintenanceType {
  MAINTENANCE = 'maintenance',
  REPAIR = 'repair',
  CALIBRATION = 'calibration',
}

export enum ItemType {
  COMPONENT = 'component',
  CONSUMABLE = 'consumable',
  EQUIPMENT = 'equipment',
}
```

- [ ] **Step 3: Create barrel export**

`packages/shared/src/index.ts`:

```typescript
export * from './enums';
export * from './dto/index';
```

`packages/shared/src/dto/index.ts`:

```typescript
// DTOs will be added as modules are implemented
```

- [ ] **Step 4: Install and verify**

```bash
pnpm install
cd packages/shared && pnpm lint
```

Expected: No errors.

- [ ] **Step 5: Commit**

```bash
git add packages/shared
git commit -m "feat: add shared types package with enums"
```

---

### Task 4: Set Up Drizzle ORM with SQLite

**Files:**
- Create: `apps/api/src/database/database.module.ts`
- Create: `apps/api/src/database/database.provider.ts`
- Create: `apps/api/src/database/schema/index.ts`
- Create: `apps/api/src/database/schema/locations.ts`
- Create: `apps/api/src/database/schema/categories.ts`
- Create: `apps/api/src/database/schema/components.ts`
- Create: `apps/api/src/database/schema/consumables.ts`
- Create: `apps/api/src/database/schema/equipment.ts`
- Create: `apps/api/src/database/schema/maintenance-logs.ts`
- Create: `apps/api/src/database/schema/projects.ts`
- Create: `apps/api/src/database/schema/project-items.ts`
- Create: `apps/api/src/database/schema/stock-transactions.ts`
- Create: `apps/api/drizzle.config.ts`

- [ ] **Step 1: Create Drizzle config**

`apps/api/drizzle.config.ts`:

```typescript
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/database/schema/index.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? './data/makerlabmanager.db',
  },
});
```

- [ ] **Step 2: Create locations schema**

`apps/api/src/database/schema/locations.ts`:

```typescript
import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const locations = sqliteTable('locations', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  description: text('description'),
  parentId: text('parent_id').references((): any => locations.id, { onDelete: 'set null' }),
  type: text('type', { enum: ['room', 'shelf', 'bin', 'drawer', 'custom'] }).notNull().default('custom'),
  qrCode: text('qr_code'),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`),
});
```

- [ ] **Step 3: Create categories schema**

`apps/api/src/database/schema/categories.ts`:

```typescript
import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const categories = sqliteTable('categories', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  parentId: text('parent_id').references((): any => categories.id, { onDelete: 'set null' }),
  type: text('type', { enum: ['component', 'consumable', 'equipment', 'tool'] }).notNull(),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`),
});
```

- [ ] **Step 4: Create components schema**

`apps/api/src/database/schema/components.ts`:

```typescript
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { categories } from './categories';
import { locations } from './locations';

export const components = sqliteTable('components', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  categoryId: text('category_id').references(() => categories.id, { onDelete: 'set null' }),
  quantity: integer('quantity').notNull().default(0),
  minQuantity: integer('min_quantity'),
  locationId: text('location_id').references(() => locations.id, { onDelete: 'set null' }),
  value: text('value'),
  package: text('package'),
  datasheetUrl: text('datasheet_url'),
  supplierPartNo: text('supplier_part_no'),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`),
});
```

- [ ] **Step 5: Create consumables schema**

`apps/api/src/database/schema/consumables.ts`:

```typescript
import { sqliteTable, text, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { categories } from './categories';
import { locations } from './locations';

export const consumables = sqliteTable('consumables', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  categoryId: text('category_id').references(() => categories.id, { onDelete: 'set null' }),
  quantity: real('quantity').notNull().default(0),
  unit: text('unit').notNull().default('pcs'),
  minQuantity: real('min_quantity'),
  locationId: text('location_id').references(() => locations.id, { onDelete: 'set null' }),
  notes: text('notes'),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`),
});
```

- [ ] **Step 6: Create equipment and maintenance-logs schema**

`apps/api/src/database/schema/equipment.ts`:

```typescript
import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { locations } from './locations';

export const equipment = sqliteTable('equipment', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  description: text('description'),
  status: text('status', { enum: ['available', 'in_use', 'maintenance', 'broken'] }).notNull().default('available'),
  locationId: text('location_id').references(() => locations.id, { onDelete: 'set null' }),
  manufacturer: text('manufacturer'),
  model: text('model'),
  purchaseDate: text('purchase_date'),
  notes: text('notes'),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`),
});
```

`apps/api/src/database/schema/maintenance-logs.ts`:

```typescript
import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { equipment } from './equipment';

export const maintenanceLogs = sqliteTable('maintenance_logs', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  equipmentId: text('equipment_id').notNull().references(() => equipment.id, { onDelete: 'cascade' }),
  date: text('date').notNull().default(sql`(datetime('now'))`),
  type: text('type', { enum: ['maintenance', 'repair', 'calibration'] }).notNull(),
  notes: text('notes').notNull(),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});
```

- [ ] **Step 7: Create projects and project-items schema**

`apps/api/src/database/schema/projects.ts`:

```typescript
import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const projects = sqliteTable('projects', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  description: text('description'),
  status: text('status', { enum: ['idea', 'active', 'paused', 'completed', 'archived'] }).notNull().default('idea'),
  startDate: text('start_date'),
  notes: text('notes'),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`),
});
```

`apps/api/src/database/schema/project-items.ts`:

```typescript
import { sqliteTable, text, real, primaryKey } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { projects } from './projects';

export const projectItems = sqliteTable('project_items', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  itemId: text('item_id').notNull(),
  itemType: text('item_type', { enum: ['component', 'consumable', 'equipment'] }).notNull(),
  quantityUsed: real('quantity_used'),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});
```

- [ ] **Step 8: Create stock-transactions schema**

`apps/api/src/database/schema/stock-transactions.ts`:

```typescript
import { sqliteTable, text, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const stockTransactions = sqliteTable('stock_transactions', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  itemId: text('item_id').notNull(),
  itemType: text('item_type', { enum: ['component', 'consumable'] }).notNull(),
  quantityChange: real('quantity_change').notNull(),
  reason: text('reason'),
  timestamp: text('timestamp').notNull().default(sql`(datetime('now'))`),
});
```

- [ ] **Step 9: Create schema barrel export**

`apps/api/src/database/schema/index.ts`:

```typescript
export * from './locations';
export * from './categories';
export * from './components';
export * from './consumables';
export * from './equipment';
export * from './maintenance-logs';
export * from './projects';
export * from './project-items';
export * from './stock-transactions';
```

- [ ] **Step 10: Create database provider and module**

`apps/api/src/database/database.provider.ts`:

```typescript
import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './schema';

export const DATABASE_TOKEN = 'DATABASE';

export const databaseProvider = {
  provide: DATABASE_TOKEN,
  useFactory: () => {
    const dbPath = process.env.DATABASE_URL ?? './data/makerlabmanager.db';
    const sqlite = new Database(dbPath);
    sqlite.pragma('journal_mode = WAL');
    sqlite.pragma('foreign_keys = ON');
    return drizzle(sqlite, { schema });
  },
};

export type DatabaseType = ReturnType<typeof drizzle<typeof schema>>;
```

`apps/api/src/database/database.module.ts`:

```typescript
import { Global, Module } from '@nestjs/common';
import { databaseProvider } from './database.provider';

@Global()
@Module({
  providers: [databaseProvider],
  exports: [databaseProvider],
})
export class DatabaseModule {}
```

- [ ] **Step 11: Register DatabaseModule in AppModule**

Update `apps/api/src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [AppController],
})
export class AppModule {}
```

- [ ] **Step 12: Generate and run migration**

```bash
mkdir -p apps/api/data
cd apps/api && pnpm db:generate
cd apps/api && pnpm db:migrate
```

Expected: Migration files created in `apps/api/drizzle/`, database file created at `apps/api/data/makerlabmanager.db`.

- [ ] **Step 13: Verify API still starts with database**

```bash
cd apps/api && pnpm dev
# curl http://localhost:3000/api/v1/health
```

Expected: Health endpoint still responds.

- [ ] **Step 14: Commit**

```bash
git add apps/api/src/database apps/api/drizzle.config.ts apps/api/drizzle
git commit -m "feat: add Drizzle ORM with SQLite and complete database schema"
```

---

## Chunk 2: Backend Core Modules (Categories & Locations)

### Task 5: Categories Module (CRUD + Tree)

**Files:**
- Create: `apps/api/src/categories/categories.module.ts`
- Create: `apps/api/src/categories/categories.controller.ts`
- Create: `apps/api/src/categories/categories.service.ts`
- Create: `apps/api/src/categories/categories.repository.ts`
- Create: `apps/api/src/categories/categories.controller.spec.ts`
- Create: `packages/shared/src/dto/category.dto.ts`

- [ ] **Step 1: Create shared DTOs for categories**

`packages/shared/src/dto/category.dto.ts`:

```typescript
import { CategoryType } from '../enums';

export interface CreateCategoryDto {
  name: string;
  parentId?: string | null;
  type: CategoryType;
}

export interface UpdateCategoryDto {
  name?: string;
  parentId?: string | null;
}

export interface CategoryResponseDto {
  id: string;
  name: string;
  parentId: string | null;
  type: CategoryType;
  children?: CategoryResponseDto[];
  createdAt: string;
  updatedAt: string;
}
```

Update `packages/shared/src/dto/index.ts`:

```typescript
export * from './category.dto';
```

- [ ] **Step 2: Write failing test for categories controller**

`apps/api/src/categories/categories.controller.spec.ts`:

```typescript
import { Test } from '@nestjs/testing';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';

describe('CategoriesController', () => {
  let controller: CategoriesController;
  let service: CategoriesService;

  const mockCategory = {
    id: 'test-id',
    name: 'Resistors',
    parentId: null,
    type: 'component' as const,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  const mockService = {
    findAll: vi.fn().mockResolvedValue([mockCategory]),
    findTree: vi.fn().mockResolvedValue([{ ...mockCategory, children: [] }]),
    findOne: vi.fn().mockResolvedValue(mockCategory),
    create: vi.fn().mockResolvedValue(mockCategory),
    update: vi.fn().mockResolvedValue(mockCategory),
    remove: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [{ provide: CategoriesService, useValue: mockService }],
    }).compile();
    controller = module.get(CategoriesController);
    service = module.get(CategoriesService);
  });

  it('should return all categories', async () => {
    const result = await controller.findAll();
    expect(result).toEqual([mockCategory]);
  });

  it('should return category tree', async () => {
    const result = await controller.findTree();
    expect(result[0].children).toBeDefined();
  });

  it('should create a category', async () => {
    const dto = { name: 'Resistors', type: 'component' as const };
    const result = await controller.create(dto);
    expect(result.name).toBe('Resistors');
  });

  it('should update a category', async () => {
    const result = await controller.update('test-id', { name: 'Updated' });
    expect(service.update).toHaveBeenCalledWith('test-id', { name: 'Updated' });
  });

  it('should delete a category', async () => {
    await controller.remove('test-id');
    expect(service.remove).toHaveBeenCalledWith('test-id');
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

```bash
cd apps/api && pnpm test -- --run src/categories/categories.controller.spec.ts
```

Expected: FAIL — modules not found.

- [ ] **Step 4: Create categories repository**

`apps/api/src/categories/categories.repository.ts`:

```typescript
import { Inject, Injectable } from '@nestjs/common';
import { eq, isNull } from 'drizzle-orm';
import { DATABASE_TOKEN, DatabaseType } from '../database/database.provider';
import { categories } from '../database/schema';
import type { CreateCategoryDto, UpdateCategoryDto } from '@makerlabmanager/shared';

@Injectable()
export class CategoriesRepository {
  constructor(@Inject(DATABASE_TOKEN) private db: DatabaseType) {}

  async findAll() {
    return this.db.select().from(categories);
  }

  async findById(id: string) {
    const result = await this.db.select().from(categories).where(eq(categories.id, id));
    return result[0] ?? null;
  }

  async findByType(type: string) {
    return this.db.select().from(categories).where(eq(categories.type, type));
  }

  async create(dto: CreateCategoryDto) {
    const result = await this.db.insert(categories).values(dto).returning();
    return result[0];
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const result = await this.db
      .update(categories)
      .set({ ...dto, updatedAt: new Date().toISOString() })
      .where(eq(categories.id, id))
      .returning();
    return result[0];
  }

  async remove(id: string) {
    await this.db.delete(categories).where(eq(categories.id, id));
  }
}
```

- [ ] **Step 5: Create categories service**

`apps/api/src/categories/categories.service.ts`:

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { CategoriesRepository } from './categories.repository';
import type { CreateCategoryDto, UpdateCategoryDto, CategoryResponseDto } from '@makerlabmanager/shared';

@Injectable()
export class CategoriesService {
  constructor(private readonly repository: CategoriesRepository) {}

  async findAll() {
    return this.repository.findAll();
  }

  async findTree(): Promise<CategoryResponseDto[]> {
    const all = await this.repository.findAll();
    const map = new Map<string, CategoryResponseDto>();
    const roots: CategoryResponseDto[] = [];

    for (const cat of all) {
      map.set(cat.id, { ...cat, children: [] });
    }

    for (const cat of map.values()) {
      if (cat.parentId && map.has(cat.parentId)) {
        map.get(cat.parentId)!.children!.push(cat);
      } else {
        roots.push(cat);
      }
    }

    return roots;
  }

  async findOne(id: string) {
    const category = await this.repository.findById(id);
    if (!category) throw new NotFoundException(`Category ${id} not found`);
    return category;
  }

  async create(dto: CreateCategoryDto) {
    return this.repository.create(dto);
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.findOne(id);
    return this.repository.update(id, dto);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.repository.remove(id);
  }
}
```

- [ ] **Step 6: Create categories controller**

`apps/api/src/categories/categories.controller.ts`:

```typescript
import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import type { CreateCategoryDto, UpdateCategoryDto } from '@makerlabmanager/shared';

@Controller('api/v1/categories')
export class CategoriesController {
  constructor(private readonly service: CategoriesService) {}

  @Get()
  findAll(@Query('type') type?: string) {
    return this.service.findAll();
  }

  @Get('tree')
  findTree() {
    return this.service.findTree();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateCategoryDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
```

- [ ] **Step 7: Create categories module**

`apps/api/src/categories/categories.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { CategoriesRepository } from './categories.repository';

@Module({
  controllers: [CategoriesController],
  providers: [CategoriesService, CategoriesRepository],
  exports: [CategoriesService],
})
export class CategoriesModule {}
```

- [ ] **Step 8: Register in AppModule**

Add `CategoriesModule` to imports in `apps/api/src/app.module.ts`.

- [ ] **Step 9: Run tests**

```bash
cd apps/api && pnpm test
```

Expected: All category tests pass.

- [ ] **Step 10: Commit**

```bash
git add apps/api/src/categories packages/shared/src/dto
git commit -m "feat: add categories module with CRUD and tree operations"
```

---

### Task 6: Locations Module (CRUD + Tree + QR Generation)

**Files:**
- Create: `apps/api/src/locations/locations.module.ts`
- Create: `apps/api/src/locations/locations.controller.ts`
- Create: `apps/api/src/locations/locations.service.ts`
- Create: `apps/api/src/locations/locations.repository.ts`
- Create: `apps/api/src/locations/locations.controller.spec.ts`
- Create: `packages/shared/src/dto/location.dto.ts`

Follow the same pattern as Task 5 (repository → service → controller → module), with these additions:

- [ ] **Step 1: Add `qrcode` dependency**

```bash
cd apps/api && pnpm add qrcode && pnpm add -D @types/qrcode
```

- [ ] **Step 2: Create shared DTOs for locations**

`packages/shared/src/dto/location.dto.ts`:

```typescript
import { LocationType } from '../enums';

export interface CreateLocationDto {
  name: string;
  description?: string | null;
  parentId?: string | null;
  type: LocationType;
}

export interface UpdateLocationDto {
  name?: string;
  description?: string | null;
  parentId?: string | null;
  type?: LocationType;
}

export interface LocationResponseDto {
  id: string;
  name: string;
  description: string | null;
  parentId: string | null;
  type: LocationType;
  qrCode: string | null;
  children?: LocationResponseDto[];
  createdAt: string;
  updatedAt: string;
}

export interface LocationContentsDto {
  location: LocationResponseDto;
  components: Array<{ id: string; name: string; quantity: number; value: string | null }>;
  consumables: Array<{ id: string; name: string; quantity: number; unit: string }>;
  equipment: Array<{ id: string; name: string; status: string }>;
}
```

Update `packages/shared/src/dto/index.ts` to export location DTOs.

- [ ] **Steps 3-8: Implement repository, service, controller, module**

Same CRUD + tree pattern as categories. The service additionally:
- Generates a QR code (as data URL) on create, storing it in the `qrCode` field
- Has a `getContents(id)` method that queries components, consumables, and equipment by `locationId`
- Has a `getTree()` method building nested location hierarchy

QR generation in service:

```typescript
import * as QRCode from 'qrcode';

private async generateQrCode(locationId: string): Promise<string> {
  const url = `/locations/${locationId}`;
  return QRCode.toDataURL(url, { width: 200 });
}
```

- [ ] **Step 9: Add endpoint `GET /api/v1/locations/:id/contents`**

Returns `LocationContentsDto` — the location info plus all items at that location.

- [ ] **Step 10: Add endpoint `GET /api/v1/locations/:id/qr`**

Returns the QR code as an SVG for printing:

```typescript
@Get(':id/qr')
@Header('Content-Type', 'image/svg+xml')
async getQrSvg(@Param('id') id: string) {
  return this.service.getQrSvg(id);
}
```

- [ ] **Step 11: Run all tests**

```bash
cd apps/api && pnpm test
```

Expected: All tests pass.

- [ ] **Step 12: Commit**

```bash
git add apps/api/src/locations packages/shared/src/dto
git commit -m "feat: add locations module with CRUD, tree, QR generation, and contents endpoint"
```

---

## Chunk 3: Backend Item Modules (Components, Consumables, Equipment)

### Task 7: Components Module (CRUD + Stock Adjust + Search)

**Files:**
- Create: `apps/api/src/components/components.module.ts`
- Create: `apps/api/src/components/components.controller.ts`
- Create: `apps/api/src/components/components.service.ts`
- Create: `apps/api/src/components/components.repository.ts`
- Create: `apps/api/src/components/components.controller.spec.ts`
- Create: `packages/shared/src/dto/component.dto.ts`

- [ ] **Step 1: Create shared DTOs**

`packages/shared/src/dto/component.dto.ts`:

```typescript
export interface CreateComponentDto {
  name: string;
  categoryId?: string | null;
  quantity?: number;
  minQuantity?: number | null;
  locationId?: string | null;
  value?: string | null;
  package?: string | null;
  datasheetUrl?: string | null;
  supplierPartNo?: string | null;
}

export interface UpdateComponentDto extends Partial<CreateComponentDto> {}

export interface AdjustStockDto {
  quantity: number; // positive = add, negative = remove
  reason?: string;
}

export interface ComponentResponseDto {
  id: string;
  name: string;
  categoryId: string | null;
  quantity: number;
  minQuantity: number | null;
  locationId: string | null;
  value: string | null;
  package: string | null;
  datasheetUrl: string | null;
  supplierPartNo: string | null;
  isLowStock: boolean;
  createdAt: string;
  updatedAt: string;
}
```

- [ ] **Steps 2-6: Write failing test, implement repository, service, controller, module**

Same CRUD pattern. Key differences:

**Repository** includes:
- `search(query: string)` — uses `LIKE` on name, value, and supplierPartNo
- `findByLocation(locationId: string)`
- `findLowStock()` — where `quantity <= minQuantity AND minQuantity IS NOT NULL`

**Service** includes:
- `adjustStock(id, dto: AdjustStockDto)` — updates component quantity AND creates a `StockTransaction` record. Uses a transaction to ensure atomicity.
- `search(query: string)` — delegates to repository

**Controller endpoints:**
- `GET /api/v1/components` — list all (with optional `?categoryId=`, `?locationId=`, `?lowStock=true` filters)
- `GET /api/v1/components/search?q=` — search
- `GET /api/v1/components/:id` — detail
- `POST /api/v1/components` — create
- `PUT /api/v1/components/:id` — update
- `POST /api/v1/components/:id/adjust` — stock adjustment
- `DELETE /api/v1/components/:id` — delete

- [ ] **Step 7: Write test for stock adjustment**

```typescript
it('should adjust stock and create transaction', async () => {
  const result = await controller.adjustStock('test-id', { quantity: 5, reason: 'purchased' });
  expect(service.adjustStock).toHaveBeenCalledWith('test-id', { quantity: 5, reason: 'purchased' });
});
```

- [ ] **Step 8: Run tests**

```bash
cd apps/api && pnpm test
```

- [ ] **Step 9: Commit**

```bash
git add apps/api/src/components packages/shared/src/dto
git commit -m "feat: add components module with CRUD, stock adjustment, and search"
```

---

### Task 8: Consumables Module (CRUD + Stock Adjust)

**Files:**
- Create: `apps/api/src/consumables/` (same structure as components)
- Create: `packages/shared/src/dto/consumable.dto.ts`

Same pattern as components with these differences:
- `quantity` is `real` (float) instead of integer
- Has a `unit` field (meters, grams, ml, pcs)
- No `value`, `package`, `datasheetUrl`, or `supplierPartNo` fields
- Has a `notes` field instead

- [ ] **Steps 1-6: DTOs, test, repository, service, controller, module**

**Controller endpoints:**
- `GET /api/v1/consumables` — list (with `?categoryId=`, `?locationId=`, `?lowStock=true`)
- `GET /api/v1/consumables/:id` — detail
- `POST /api/v1/consumables` — create
- `PUT /api/v1/consumables/:id` — update
- `POST /api/v1/consumables/:id/adjust` — stock adjust (same transactional pattern)
- `DELETE /api/v1/consumables/:id` — delete

- [ ] **Step 7: Run tests and commit**

```bash
cd apps/api && pnpm test
git add apps/api/src/consumables packages/shared/src/dto
git commit -m "feat: add consumables module with CRUD and stock adjustment"
```

---

### Task 9: Equipment Module (CRUD + Status + Maintenance Logs)

**Files:**
- Create: `apps/api/src/equipment/` (same structure)
- Create: `packages/shared/src/dto/equipment.dto.ts`

- [ ] **Steps 1-6: DTOs, test, repository, service, controller, module**

Key differences:
- No stock adjustment — has status changes instead
- Includes `MaintenanceLog` sub-resource

**Controller endpoints:**
- `GET /api/v1/equipment` — list (with `?status=`, `?locationId=`)
- `GET /api/v1/equipment/:id` — detail (includes recent maintenance logs)
- `POST /api/v1/equipment` — create
- `PUT /api/v1/equipment/:id` — update (including status changes)
- `DELETE /api/v1/equipment/:id` — delete
- `GET /api/v1/equipment/:id/maintenance` — list maintenance logs
- `POST /api/v1/equipment/:id/maintenance` — add maintenance log

- [ ] **Step 7: Run tests and commit**

```bash
cd apps/api && pnpm test
git add apps/api/src/equipment packages/shared/src/dto
git commit -m "feat: add equipment module with CRUD, status tracking, and maintenance logs"
```

---

## Chunk 4: Backend Projects, Dashboard, Search & Import/Export

### Task 10: Projects Module (CRUD + Link Items)

**Files:**
- Create: `apps/api/src/projects/` (same structure)
- Create: `packages/shared/src/dto/project.dto.ts`

**Controller endpoints:**
- `GET /api/v1/projects` — list (with `?status=`)
- `GET /api/v1/projects/:id` — detail with linked items (BOM view)
- `POST /api/v1/projects` — create
- `PUT /api/v1/projects/:id` — update
- `DELETE /api/v1/projects/:id` — delete
- `POST /api/v1/projects/:id/items` — link item `{ itemId, itemType, quantityUsed? }`
- `DELETE /api/v1/projects/:id/items/:itemId` — unlink item

- [ ] **Steps 1-7: DTOs, test, implement, commit**

```bash
git commit -m "feat: add projects module with CRUD and item linking"
```

---

### Task 11: Dashboard & Global Search

**Files:**
- Create: `apps/api/src/dashboard/dashboard.module.ts`
- Create: `apps/api/src/dashboard/dashboard.controller.ts`
- Create: `apps/api/src/dashboard/dashboard.service.ts`
- Create: `apps/api/src/dashboard/dashboard.controller.spec.ts`
- Create: `apps/api/src/search/search.module.ts`
- Create: `apps/api/src/search/search.controller.ts`
- Create: `apps/api/src/search/search.service.ts`

**Dashboard endpoints:**
- `GET /api/v1/dashboard` — returns aggregated stats:

```typescript
interface DashboardDto {
  counts: { components: number; consumables: number; equipment: number; projects: number; locations: number };
  lowStock: Array<{ id: string; name: string; type: 'component' | 'consumable'; quantity: number; minQuantity: number }>;
  activeProjects: Array<{ id: string; name: string; status: string }>;
  recentTransactions: Array<{ id: string; itemId: string; itemType: string; quantityChange: number; reason: string | null; timestamp: string }>;
}
```

**Search endpoint:**
- `GET /api/v1/search?q=` — searches across components (name, value, supplierPartNo), consumables (name), equipment (name, model), and projects (name). Returns typed results.

- [ ] **Steps 1-6: Implement both modules, test, commit**

```bash
git commit -m "feat: add dashboard stats and global search endpoints"
```

---

### Task 12: Import/Export Module

**Files:**
- Create: `apps/api/src/import-export/import-export.module.ts`
- Create: `apps/api/src/import-export/import-export.controller.ts`
- Create: `apps/api/src/import-export/import-export.service.ts`
- Create: `apps/api/src/import-export/csv-parser.service.ts`
- Create: `apps/api/src/import-export/import-export.controller.spec.ts`

- [ ] **Step 1: Add csv-parse dependency**

```bash
cd apps/api && pnpm add csv-parse
```

- [ ] **Steps 2-5: Implement CSV parser, service, controller, module**

**Controller endpoints:**
- `POST /api/v1/import/csv` — multipart upload, accepts `type` param (component/consumable/equipment/location)
- `GET /api/v1/import/templates/:type` — download CSV template
- `GET /api/v1/export` — full JSON dump of all data
- `POST /api/v1/import/json` — restore from JSON dump

**CSV parser service:**
- Parses CSV to rows
- Validates required fields per type
- Returns `{ valid: Row[], errors: Array<{ row: number, field: string, message: string }> }`

**Import service:**
- Preview mode: parse + validate, return results without committing
- Commit mode: insert valid rows, return summary

- [ ] **Step 6: Run tests and commit**

```bash
cd apps/api && pnpm test
git commit -m "feat: add import/export module with CSV parsing and JSON backup"
```

---

## Chunk 5: React Frontend Setup & Core Layout

### Task 13: Scaffold React App with Vite

**Files:**
- Create: `apps/web/package.json`
- Create: `apps/web/index.html`
- Create: `apps/web/vite.config.ts`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/tailwind.config.ts`
- Create: `apps/web/src/main.tsx`
- Create: `apps/web/src/App.tsx`
- Create: `apps/web/src/index.css`
- Create: `apps/web/public/manifest.json`

- [ ] **Step 1: Create apps/web with Vite + React + Tailwind**

`apps/web/package.json`:

```json
{
  "name": "web",
  "version": "0.0.1",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "react": "^19",
    "react-dom": "^19",
    "react-router": "^7",
    "@tanstack/react-query": "^5",
    "html5-qrcode": "^2",
    "qrcode": "^1"
  },
  "devDependencies": {
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "@types/qrcode": "^1",
    "@vitejs/plugin-react-swc": "^4",
    "tailwindcss": "^4",
    "@tailwindcss/vite": "^4",
    "typescript": "^5.7",
    "vite": "^6",
    "vitest": "^3"
  }
}
```

- [ ] **Step 2: Create Vite config with API proxy**

`apps/web/vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
```

- [ ] **Step 3: Create index.html, main.tsx, App.tsx, index.css**

`apps/web/index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#0f172a" />
    <link rel="manifest" href="/manifest.json" />
    <title>MakerLabManager</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`apps/web/src/index.css`:

```css
@import "tailwindcss";
```

`apps/web/src/main.tsx`:

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router';
import App from './App';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000 } },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
```

`apps/web/src/App.tsx`:

```tsx
import { Routes, Route } from 'react-router';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<div>MakerLabManager</div>} />
    </Routes>
  );
}
```

- [ ] **Step 4: Create PWA manifest**

`apps/web/public/manifest.json`:

```json
{
  "name": "MakerLabManager",
  "short_name": "MakerLab",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0f172a",
  "theme_color": "#0f172a",
  "icons": []
}
```

- [ ] **Step 5: Install, verify dev server**

```bash
cd apps/web && pnpm install
pnpm dev
```

Expected: Vite dev server at localhost:5173 shows "MakerLabManager".

- [ ] **Step 6: Verify turbo dev runs both apps**

```bash
# from root
pnpm dev
```

Expected: Both API (3000) and Web (5173) running.

- [ ] **Step 7: Commit**

```bash
git add apps/web
git commit -m "feat: scaffold React frontend with Vite, Tailwind, TanStack Query, and PWA manifest"
```

---

### Task 14: API Client & Core Layout

**Files:**
- Create: `apps/web/src/lib/api.ts`
- Create: `apps/web/src/hooks/use-api.ts`
- Create: `apps/web/src/components/layout/AppLayout.tsx`
- Create: `apps/web/src/components/layout/Sidebar.tsx`
- Create: `apps/web/src/components/layout/MobileNav.tsx`

- [ ] **Step 1: Create API client**

`apps/web/src/lib/api.ts`:

```tsx
const BASE = '/api/v1';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message ?? 'Request failed');
  }
  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
```

- [ ] **Step 2: Create AppLayout with responsive sidebar/bottom nav**

`apps/web/src/components/layout/Sidebar.tsx` — desktop sidebar with nav links:
- Dashboard, Components, Consumables, Equipment, Projects, Locations, Import, Settings

`apps/web/src/components/layout/MobileNav.tsx` — bottom nav bar for mobile (visible < 768px):
- Dashboard, Scan, Components, Projects, More

`apps/web/src/components/layout/AppLayout.tsx` — wraps Routes with sidebar (desktop) and bottom nav (mobile), main content area.

- [ ] **Step 3: Update App.tsx with layout and route stubs**

```tsx
import { Routes, Route } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';

export default function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<div>Dashboard</div>} />
        <Route path="/components" element={<div>Components</div>} />
        <Route path="/consumables" element={<div>Consumables</div>} />
        <Route path="/equipment" element={<div>Equipment</div>} />
        <Route path="/projects" element={<div>Projects</div>} />
        <Route path="/locations" element={<div>Locations</div>} />
        <Route path="/locations/:id" element={<div>Location Detail</div>} />
        <Route path="/scan" element={<div>QR Scanner</div>} />
        <Route path="/import" element={<div>Import</div>} />
      </Routes>
    </AppLayout>
  );
}
```

- [ ] **Step 4: Verify layout renders on desktop and mobile widths**

```bash
pnpm dev
```

Check localhost:5173 — sidebar on desktop, bottom nav on mobile viewport.

- [ ] **Step 5: Commit**

```bash
git add apps/web/src
git commit -m "feat: add API client, responsive app layout with sidebar and mobile nav"
```

---

## Chunk 6: Frontend Feature Pages

### Task 15: Dashboard Page

**Files:**
- Create: `apps/web/src/pages/DashboardPage.tsx`
- Create: `apps/web/src/hooks/use-dashboard.ts`

- [ ] **Steps 1-3: Create dashboard hook, page component with stats cards, low stock alerts, active projects**

Uses `useQuery` to fetch `/api/v1/dashboard`. Displays:
- Stat cards row: Components, Consumables, Equipment, Low Stock count
- Low stock alerts list (red/yellow highlighting)
- Active projects list

- [ ] **Step 4: Wire into routes, verify, commit**

```bash
git commit -m "feat: add dashboard page with stats, low stock alerts, and active projects"
```

---

### Task 16: Components List & Detail Pages

**Files:**
- Create: `apps/web/src/pages/ComponentsPage.tsx`
- Create: `apps/web/src/pages/ComponentDetailPage.tsx`
- Create: `apps/web/src/components/StockAdjuster.tsx`
- Create: `apps/web/src/components/ItemForm.tsx`
- Create: `apps/web/src/hooks/use-components.ts`

- [ ] **Steps 1-4: Create hooks, list page (table on desktop / cards on mobile), filter by category/location/low stock, search bar**

- [ ] **Step 5: Create detail page with edit form, stock history, linked projects**

- [ ] **Step 6: Create StockAdjuster component**

Touch-friendly +/- buttons with quantity display. Used on detail page and in the QR scan workflow.

```tsx
interface StockAdjusterProps {
  currentQuantity: number;
  onAdjust: (amount: number, reason?: string) => void;
}
```

- [ ] **Step 7: Wire into routes, verify, commit**

```bash
git commit -m "feat: add components list, detail, and stock adjuster UI"
```

---

### Task 17: Consumables & Equipment Pages

**Files:**
- Create: `apps/web/src/pages/ConsumablesPage.tsx`
- Create: `apps/web/src/pages/ConsumableDetailPage.tsx`
- Create: `apps/web/src/pages/EquipmentPage.tsx`
- Create: `apps/web/src/pages/EquipmentDetailPage.tsx`
- Create: `apps/web/src/hooks/use-consumables.ts`
- Create: `apps/web/src/hooks/use-equipment.ts`

Same pattern as components. Equipment detail additionally shows maintenance log timeline and "Add Maintenance" form.

- [ ] **Steps 1-4: Implement both page sets, verify, commit**

```bash
git commit -m "feat: add consumables and equipment pages with detail views"
```

---

### Task 18: Locations Browser & QR Label Printing

**Files:**
- Create: `apps/web/src/pages/LocationsPage.tsx`
- Create: `apps/web/src/pages/LocationDetailPage.tsx`
- Create: `apps/web/src/components/LocationTree.tsx`
- Create: `apps/web/src/components/QrLabelPrint.tsx`
- Create: `apps/web/src/hooks/use-locations.ts`

- [ ] **Step 1: Create LocationTree component**

Recursive tree view — expandable nodes showing location hierarchy. Click a location to navigate to its detail page.

- [ ] **Step 2: Create LocationDetailPage**

Shows location info, breadcrumb path (Lab > Shelf A > Bin 3), contents list (components, consumables, equipment at this location), child locations.

- [ ] **Step 3: Create QrLabelPrint component**

Select multiple locations → generate a print-ready grid of labels. Each label: QR code + location name. Uses `@media print` CSS for clean output. Target size: 50mm × 30mm per label.

- [ ] **Step 4: Wire into routes, verify, commit**

```bash
git commit -m "feat: add locations browser with tree view and QR label printing"
```

---

### Task 19: QR Scanner Page

**Files:**
- Create: `apps/web/src/pages/ScannerPage.tsx`
- Create: `apps/web/src/components/QrScanner.tsx`

- [ ] **Step 1: Create QrScanner wrapper around html5-qrcode**

```tsx
interface QrScannerProps {
  onScan: (decodedText: string) => void;
}
```

Initializes `Html5QrcodeScanner`, renders camera view, calls `onScan` with decoded text.

- [ ] **Step 2: Create ScannerPage**

States: `scanning` → `viewing` → `adjusting`

1. **Scanning**: Shows camera. On scan, extracts location ID from URL pattern `/locations/:id`.
2. **Viewing**: Fetches location contents via `GET /api/v1/locations/:id/contents`. Shows list of items.
3. **Adjusting**: Tap an item → shows `StockAdjuster` inline. After adjustment, refreshes contents.

Back button returns to scanning state.

- [ ] **Step 3: Verify on mobile viewport, commit**

```bash
git commit -m "feat: add QR scanner page with scan → view → adjust workflow"
```

---

### Task 20: Projects Page

**Files:**
- Create: `apps/web/src/pages/ProjectsPage.tsx`
- Create: `apps/web/src/pages/ProjectDetailPage.tsx`
- Create: `apps/web/src/hooks/use-projects.ts`

- [ ] **Steps 1-3: List page with status filter, detail page with BOM (linked items), add/remove item UI**

- [ ] **Step 4: Commit**

```bash
git commit -m "feat: add projects pages with BOM view and item linking"
```

---

### Task 21: Import Page

**Files:**
- Create: `apps/web/src/pages/ImportPage.tsx`
- Create: `apps/web/src/components/CsvImport.tsx`

- [ ] **Step 1: Create CsvImport component**

1. Select item type (component/consumable/equipment/location)
2. Upload CSV file
3. Preview table showing parsed data with column mapping
4. Validation errors highlighted per row
5. "Import" button to commit

- [ ] **Step 2: Add template download links**

Each item type has a "Download Template" link hitting `GET /api/v1/import/templates/:type`.

- [ ] **Step 3: Commit**

```bash
git commit -m "feat: add CSV import page with preview, validation, and template downloads"
```

---

## Chunk 7: Supplier Integration & Docker Deployment

### Task 22: Supplier Module (Robu.in)

**Files:**
- Create: `apps/api/src/suppliers/suppliers.module.ts`
- Create: `apps/api/src/suppliers/suppliers.controller.ts`
- Create: `apps/api/src/suppliers/suppliers.service.ts`
- Create: `apps/api/src/suppliers/adapters/supplier.interface.ts`
- Create: `apps/api/src/suppliers/adapters/robu.adapter.ts`
- Create: `apps/web/src/pages/SupplierSearchPage.tsx`

- [ ] **Step 1: Define supplier adapter interface**

`apps/api/src/suppliers/adapters/supplier.interface.ts`:

```typescript
export interface SupplierProduct {
  name: string;
  description: string;
  price: number;
  currency: string;
  availability: boolean;
  url: string;
  imageUrl?: string;
  partNumber?: string;
}

export interface SupplierAdapter {
  readonly name: string;
  search(query: string): Promise<SupplierProduct[]>;
  getProduct(url: string): Promise<SupplierProduct | null>;
}
```

- [ ] **Step 2: Implement Robu.in adapter**

Scrapes Robu.in search results page. Uses `fetch` (built into Node 22) — no extra HTTP client dependency. Parses HTML with a lightweight regex/string approach or add `cheerio` if needed:

```bash
cd apps/api && pnpm add cheerio
```

- [ ] **Step 3: Create supplier service and controller**

**Endpoints:**
- `GET /api/v1/suppliers/search?q=&supplier=robu` — search products
- `GET /api/v1/suppliers/product?url=` — get product details

- [ ] **Step 4: Create frontend supplier search page**

Search bar → results list with product cards (name, price, availability, image). "Add to Inventory" button opens a pre-filled component creation form.

- [ ] **Step 5: Test and commit**

```bash
git commit -m "feat: add supplier integration with Robu.in adapter and search UI"
```

---

### Task 23: NestJS Serves Static Frontend in Production

**Files:**
- Modify: `apps/api/src/app.module.ts`
- Modify: `apps/api/package.json`

- [ ] **Step 1: Configure ServeStaticModule**

```typescript
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', '..', 'web', 'dist'),
      exclude: ['/api/(.*)'],
    }),
    // ... other modules
  ],
})
export class AppModule {}
```

- [ ] **Step 2: Build and verify**

```bash
pnpm build
cd apps/api && node dist/main.js
# Visit http://localhost:3000 — should serve React app
# Visit http://localhost:3000/api/v1/health — should return JSON
```

- [ ] **Step 3: Commit**

```bash
git commit -m "feat: configure NestJS to serve React static build in production"
```

---

### Task 24: Docker Deployment

**Files:**
- Create: `Dockerfile`
- Create: `docker-compose.yml`
- Create: `.dockerignore`

- [ ] **Step 1: Create Dockerfile**

```dockerfile
FROM node:22-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS build
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm build

FROM base AS production
WORKDIR /app
COPY --from=build /app/apps/api/dist ./dist
COPY --from=build /app/apps/api/node_modules ./node_modules
COPY --from=build /app/apps/web/dist ./web/dist
COPY --from=build /app/apps/api/package.json ./package.json

RUN mkdir -p /data
ENV DATABASE_URL=/data/makerlabmanager.db
ENV NODE_ENV=production

EXPOSE 3000
CMD ["node", "dist/main.js"]
```

- [ ] **Step 2: Create docker-compose.yml**

```yaml
services:
  makerlabmanager:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - mlm-data:/data
    restart: unless-stopped

volumes:
  mlm-data:
```

- [ ] **Step 3: Create .dockerignore**

```
node_modules
dist
.turbo
*.db
.git
.superpowers
```

- [ ] **Step 4: Build and test Docker image**

```bash
docker compose up --build -d
curl http://localhost:3000/api/v1/health
```

Expected: Health endpoint responds from Docker container.

- [ ] **Step 5: Commit**

```bash
git add Dockerfile docker-compose.yml .dockerignore
git commit -m "feat: add Docker deployment with single-container setup"
```

---

### Task 25: Seed Data & Category Pre-seeding

**Files:**
- Create: `apps/api/src/database/seed.ts`

- [ ] **Step 1: Create seed script**

Pre-seeds common categories:

```typescript
// Component categories
const componentCategories = [
  { name: 'Resistors', type: 'component' },
  { name: 'Capacitors', type: 'component' },
  { name: 'Inductors', type: 'component' },
  { name: 'Diodes', type: 'component' },
  { name: 'Transistors', type: 'component' },
  { name: 'ICs', type: 'component' },
  { name: 'Connectors', type: 'component' },
  { name: 'LEDs', type: 'component' },
  { name: 'Switches', type: 'component' },
  { name: 'Sensors', type: 'component' },
  { name: 'Microcontrollers', type: 'component', parentName: 'ICs' },
  { name: 'Voltage Regulators', type: 'component', parentName: 'ICs' },
  { name: 'Op-Amps', type: 'component', parentName: 'ICs' },
];

// Consumable categories
const consumableCategories = [
  { name: '3D Printing', type: 'consumable' },
  { name: 'Soldering', type: 'consumable' },
  { name: 'Adhesives', type: 'consumable' },
  { name: 'Wires & Cables', type: 'consumable' },
  { name: 'PCB', type: 'consumable' },
];

// Equipment categories
const equipmentCategories = [
  { name: '3D Printers', type: 'equipment' },
  { name: 'Soldering Stations', type: 'equipment' },
  { name: 'Power Supplies', type: 'equipment' },
  { name: 'Measurement', type: 'equipment' },
  { name: 'CNC', type: 'equipment' },
  { name: 'Hand Tools', type: 'tool' },
  { name: 'Power Tools', type: 'tool' },
];
```

- [ ] **Step 2: Add seed script to package.json**

```json
"db:seed": "tsx src/database/seed.ts"
```

- [ ] **Step 3: Run seed, verify, commit**

```bash
cd apps/api && pnpm db:seed
git commit -m "feat: add database seed script with common maker categories"
```

---

### Task 26: CLAUDE.md

**Files:**
- Create: `CLAUDE.md`

- [ ] **Step 1: Create CLAUDE.md with project-specific guidance**

Include: build/dev/test commands, architecture overview, module pattern, key conventions.

- [ ] **Step 2: Commit**

```bash
git add CLAUDE.md
git commit -m "docs: add CLAUDE.md for Claude Code guidance"
```
