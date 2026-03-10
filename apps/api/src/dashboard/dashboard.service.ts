import { Inject, Injectable } from '@nestjs/common';
import { sql, eq, desc } from 'drizzle-orm';
import { DATABASE_TOKEN, DatabaseType } from '../database/database.provider';
import {
  components,
  consumables,
  equipment,
  projects,
  locations,
  stockTransactions,
} from '../database/schema';
import type { DashboardDto } from '@makerlabmanager/shared';

@Injectable()
export class DashboardService {
  constructor(@Inject(DATABASE_TOKEN) private db: DatabaseType) {}

  async getStats(): Promise<DashboardDto> {
    const [
      componentCount,
      consumableCount,
      equipmentCount,
      projectCount,
      locationCount,
    ] = await Promise.all([
      this.db.select({ count: sql<number>`count(*)` }).from(components),
      this.db.select({ count: sql<number>`count(*)` }).from(consumables),
      this.db.select({ count: sql<number>`count(*)` }).from(equipment),
      this.db.select({ count: sql<number>`count(*)` }).from(projects),
      this.db.select({ count: sql<number>`count(*)` }).from(locations),
    ]);

    const lowStockComponents = await this.db
      .select({
        id: components.id,
        name: components.name,
        quantity: components.quantity,
        minQuantity: components.minQuantity,
      })
      .from(components)
      .where(
        sql`${components.minQuantity} IS NOT NULL AND ${components.quantity} <= ${components.minQuantity}`,
      );

    const lowStockConsumables = await this.db
      .select({
        id: consumables.id,
        name: consumables.name,
        quantity: consumables.quantity,
        minQuantity: consumables.minQuantity,
      })
      .from(consumables)
      .where(
        sql`${consumables.minQuantity} IS NOT NULL AND ${consumables.quantity} <= ${consumables.minQuantity}`,
      );

    const lowStock: DashboardDto['lowStock'] = [
      ...lowStockComponents.map((c) => ({
        id: c.id,
        name: c.name,
        type: 'component' as const,
        quantity: c.quantity,
        minQuantity: c.minQuantity!,
      })),
      ...lowStockConsumables.map((c) => ({
        id: c.id,
        name: c.name,
        type: 'consumable' as const,
        quantity: c.quantity,
        minQuantity: c.minQuantity!,
      })),
    ];

    const activeProjects = await this.db
      .select({ id: projects.id, name: projects.name, status: projects.status })
      .from(projects)
      .where(eq(projects.status, 'active'));

    const recentTransactions = await this.db
      .select()
      .from(stockTransactions)
      .orderBy(desc(stockTransactions.timestamp))
      .limit(10);

    return {
      counts: {
        components: Number(componentCount[0].count),
        consumables: Number(consumableCount[0].count),
        equipment: Number(equipmentCount[0].count),
        projects: Number(projectCount[0].count),
        locations: Number(locationCount[0].count),
      },
      lowStock,
      activeProjects,
      recentTransactions: recentTransactions.map((t) => ({
        id: t.id,
        itemId: t.itemId,
        itemType: t.itemType,
        quantityChange: t.quantityChange,
        reason: t.reason ?? null,
        timestamp: t.timestamp,
      })),
    };
  }
}
