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
