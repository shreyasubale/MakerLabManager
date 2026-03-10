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
