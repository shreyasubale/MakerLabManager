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
