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
