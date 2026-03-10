import { Injectable, NotFoundException } from '@nestjs/common';
import { EquipmentRepository } from './equipment.repository';
import type { CreateEquipmentDto, UpdateEquipmentDto, CreateMaintenanceLogDto } from '@makerlabmanager/shared';

@Injectable()
export class EquipmentService {
  constructor(private readonly repository: EquipmentRepository) {}

  async findAll(options?: { status?: string; locationId?: string }) {
    if (options?.status) {
      return this.repository.findByStatus(options.status);
    }
    if (options?.locationId) {
      return this.repository.findByLocation(options.locationId);
    }
    return this.repository.findAll();
  }

  async findOne(id: string) {
    const item = await this.repository.findById(id);
    if (!item) throw new NotFoundException(`Equipment ${id} not found`);
    return item;
  }

  async create(dto: CreateEquipmentDto) {
    return this.repository.create(dto);
  }

  async update(id: string, dto: UpdateEquipmentDto) {
    await this.findOne(id);
    return this.repository.update(id, dto);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.repository.remove(id);
  }

  async getMaintenanceLogs(equipmentId: string) {
    await this.findOne(equipmentId);
    return this.repository.findMaintenanceLogs(equipmentId);
  }

  async addMaintenanceLog(equipmentId: string, dto: CreateMaintenanceLogDto) {
    await this.findOne(equipmentId);
    return this.repository.createMaintenanceLog(equipmentId, dto);
  }
}
