import { sqliteTable, text, real } from 'drizzle-orm/sqlite-core';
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
