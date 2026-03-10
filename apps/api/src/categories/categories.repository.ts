import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DATABASE_TOKEN, DatabaseType } from '../database/database.provider';
import { categories } from '../database/schema';
import type { CreateCategoryDto, UpdateCategoryDto } from '@makerlabmanager/shared';

@Injectable()
export class CategoriesRepository {
  constructor(@Inject(DATABASE_TOKEN) private db: DatabaseType) {}

  async findAll() {
    return this.db.select().from(categories);
  }

  async findById(id: string) {
    const result = await this.db.select().from(categories).where(eq(categories.id, id));
    return result[0] ?? null;
  }

  async findByType(type: 'component' | 'consumable' | 'equipment' | 'tool') {
    return this.db.select().from(categories).where(eq(categories.type, type));
  }

  async create(dto: CreateCategoryDto) {
    const result = await this.db.insert(categories).values(dto).returning();
    return result[0];
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const result = await this.db
      .update(categories)
      .set({ ...dto, updatedAt: new Date().toISOString() })
      .where(eq(categories.id, id))
      .returning();
    return result[0];
  }

  async remove(id: string) {
    await this.db.delete(categories).where(eq(categories.id, id));
  }
}
