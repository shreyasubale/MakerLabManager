import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DATABASE_TOKEN, DatabaseType } from '../database/database.provider';
import { locations } from '../database/schema';
import type { CreateLocationDto, UpdateLocationDto } from '@makerlabmanager/shared';

@Injectable()
export class LocationsRepository {
  constructor(@Inject(DATABASE_TOKEN) private db: DatabaseType) {}

  async findAll() {
    return this.db.select().from(locations);
  }

  async findById(id: string) {
    const result = await this.db.select().from(locations).where(eq(locations.id, id));
    return result[0] ?? null;
  }

  async create(dto: CreateLocationDto) {
    const result = await this.db.insert(locations).values(dto).returning();
    return result[0];
  }

  async update(id: string, dto: UpdateLocationDto) {
    const result = await this.db
      .update(locations)
      .set({ ...dto, updatedAt: new Date().toISOString() })
      .where(eq(locations.id, id))
      .returning();
    return result[0];
  }

  async updateQrCode(id: string, qrCode: string) {
    const result = await this.db
      .update(locations)
      .set({ qrCode, updatedAt: new Date().toISOString() })
      .where(eq(locations.id, id))
      .returning();
    return result[0];
  }

  async remove(id: string) {
    await this.db.delete(locations).where(eq(locations.id, id));
  }
}
