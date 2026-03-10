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
