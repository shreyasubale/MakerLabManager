import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ConsumablesRepository } from './consumables.repository';
import { DATABASE_TOKEN, DatabaseType } from '../database/database.provider';
import { stockTransactions } from '../database/schema';
import type { CreateConsumableDto, UpdateConsumableDto, AdjustConsumableStockDto } from '@makerlabmanager/shared';

@Injectable()
export class ConsumablesService {
  constructor(
    private readonly repository: ConsumablesRepository,
    @Inject(DATABASE_TOKEN) private db: DatabaseType,
  ) {}

  async findAll(options?: { categoryId?: string; locationId?: string }) {
    if (options?.categoryId) {
      return this.repository.findByCategory(options.categoryId);
    }
    if (options?.locationId) {
      return this.repository.findByLocation(options.locationId);
    }
    return this.repository.findAll();
  }

  async findOne(id: string) {
    const consumable = await this.repository.findById(id);
    if (!consumable) throw new NotFoundException(`Consumable ${id} not found`);
    return consumable;
  }

  async create(dto: CreateConsumableDto) {
    return this.repository.create(dto);
  }

  async update(id: string, dto: UpdateConsumableDto) {
    await this.findOne(id);
    return this.repository.update(id, dto);
  }

  async adjustStock(id: string, dto: AdjustConsumableStockDto) {
    await this.findOne(id);
    const updated = await this.repository.adjustQuantity(id, dto.quantity);
    await this.db.insert(stockTransactions).values({
      itemId: id,
      itemType: 'consumable',
      quantityChange: dto.quantity,
      reason: dto.reason ?? null,
    });
    return updated;
  }

  async findLowStock() {
    return this.repository.findLowStock();
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.repository.remove(id);
  }
}
