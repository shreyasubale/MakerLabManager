import { Inject, Injectable } from '@nestjs/common';
import { eq, like, lte, isNotNull, sql, or } from 'drizzle-orm';
import { DATABASE_TOKEN, DatabaseType } from '../database/database.provider';
import { components } from '../database/schema';
import type { CreateComponentDto, UpdateComponentDto } from '@makerlabmanager/shared';

@Injectable()
export class ComponentsRepository {
  constructor(@Inject(DATABASE_TOKEN) private db: DatabaseType) {}

  async findAll() {
    return this.db.select().from(components);
  }

  async findById(id: string) {
    const result = await this.db.select().from(components).where(eq(components.id, id));
    return result[0] ?? null;
  }

  async findByCategory(categoryId: string) {
    return this.db.select().from(components).where(eq(components.categoryId, categoryId));
  }

  async findByLocation(locationId: string) {
    return this.db.select().from(components).where(eq(components.locationId, locationId));
  }

  async findLowStock() {
    return this.db
      .select()
      .from(components)
      .where(
        sql`${components.minQuantity} IS NOT NULL AND ${components.quantity} <= ${components.minQuantity}`,
      );
  }

  async search(query: string) {
    const pattern = `%${query}%`;
    return this.db
      .select()
      .from(components)
      .where(
        or(
          like(components.name, pattern),
          like(components.value, pattern),
          like(components.supplierPartNo, pattern),
        ),
      );
  }

  async create(dto: CreateComponentDto) {
    const result = await this.db.insert(components).values(dto).returning();
    return result[0];
  }

  async update(id: string, dto: UpdateComponentDto) {
    const result = await this.db
      .update(components)
      .set({ ...dto, updatedAt: new Date().toISOString() })
      .where(eq(components.id, id))
      .returning();
    return result[0];
  }

  async adjustQuantity(id: string, delta: number) {
    const result = await this.db
      .update(components)
      .set({
        quantity: sql`${components.quantity} + ${delta}`,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(components.id, id))
      .returning();
    return result[0];
  }

  async remove(id: string) {
    await this.db.delete(components).where(eq(components.id, id));
  }
}
