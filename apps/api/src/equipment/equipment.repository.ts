import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DATABASE_TOKEN, DatabaseType } from '../database/database.provider';
import { equipment, maintenanceLogs } from '../database/schema';
import type { CreateEquipmentDto, UpdateEquipmentDto, CreateMaintenanceLogDto } from '@makerlabmanager/shared';

@Injectable()
export class EquipmentRepository {
  constructor(@Inject(DATABASE_TOKEN) private db: DatabaseType) {}

  async findAll() {
    return this.db.select().from(equipment);
  }

  async findById(id: string) {
    const result = await this.db.select().from(equipment).where(eq(equipment.id, id));
    return result[0] ?? null;
  }

  async findByStatus(status: string) {
    return this.db.select().from(equipment).where(eq(equipment.status, status as 'available' | 'in_use' | 'maintenance' | 'broken'));
  }

  async findByLocation(locationId: string) {
    return this.db.select().from(equipment).where(eq(equipment.locationId, locationId));
  }

  async create(dto: CreateEquipmentDto) {
    const result = await this.db.insert(equipment).values(dto).returning();
    return result[0];
  }

  async update(id: string, dto: UpdateEquipmentDto) {
    const result = await this.db
      .update(equipment)
      .set({ ...dto, updatedAt: new Date().toISOString() })
      .where(eq(equipment.id, id))
      .returning();
    return result[0];
  }

  async remove(id: string) {
    await this.db.delete(equipment).where(eq(equipment.id, id));
  }

  async findMaintenanceLogs(equipmentId: string) {
    return this.db.select().from(maintenanceLogs).where(eq(maintenanceLogs.equipmentId, equipmentId));
  }

  async createMaintenanceLog(equipmentId: string, dto: CreateMaintenanceLogDto) {
    const result = await this.db
      .insert(maintenanceLogs)
      .values({ equipmentId, ...dto })
      .returning();
    return result[0];
  }
}
