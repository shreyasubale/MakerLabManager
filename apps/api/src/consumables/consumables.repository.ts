import { Inject, Injectable } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import { DATABASE_TOKEN, DatabaseType } from '../database/database.provider';
import { consumables } from '../database/schema';
import type { CreateConsumableDto, UpdateConsumableDto } from '@makerlabmanager/shared';

@Injectable()
export class ConsumablesRepository {
  constructor(@Inject(DATABASE_TOKEN) private db: DatabaseType) {}

  async findAll() {
    return this.db.select().from(consumables);
  }

  async findById(id: string) {
    const result = await this.db.select().from(consumables).where(eq(consumables.id, id));
    return result[0] ?? null;
  }

  async findByCategory(categoryId: string) {
    return this.db.select().from(consumables).where(eq(consumables.categoryId, categoryId));
  }

  async findByLocation(locationId: string) {
    return this.db.select().from(consumables).where(eq(consumables.locationId, locationId));
  }

  async findLowStock() {
    return this.db
      .select()
      .from(consumables)
      .where(
        sql`${consumables.minQuantity} IS NOT NULL AND ${consumables.quantity} <= ${consumables.minQuantity}`,
      );
  }

  async create(dto: CreateConsumableDto) {
    const result = await this.db.insert(consumables).values(dto).returning();
    return result[0];
  }

  async update(id: string, dto: UpdateConsumableDto) {
    const result = await this.db
      .update(consumables)
      .set({ ...dto, updatedAt: new Date().toISOString() })
      .where(eq(consumables.id, id))
      .returning();
    return result[0];
  }

  async adjustQuantity(id: string, delta: number) {
    const result = await this.db
      .update(consumables)
      .set({
        quantity: sql`${consumables.quantity} + ${delta}`,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(consumables.id, id))
      .returning();
    return result[0];
  }

  async remove(id: string) {
    await this.db.delete(consumables).where(eq(consumables.id, id));
  }
}
