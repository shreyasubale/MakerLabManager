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
