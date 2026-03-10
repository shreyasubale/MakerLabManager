import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ComponentsRepository } from './components.repository';
import { DATABASE_TOKEN, DatabaseType } from '../database/database.provider';
import { stockTransactions } from '../database/schema';
import type { CreateComponentDto, UpdateComponentDto, AdjustStockDto } from '@makerlabmanager/shared';

@Injectable()
export class ComponentsService {
  constructor(
    private readonly repository: ComponentsRepository,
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
    const component = await this.repository.findById(id);
    if (!component) throw new NotFoundException(`Component ${id} not found`);
    return component;
  }

  async create(dto: CreateComponentDto) {
    return this.repository.create(dto);
  }

  async update(id: string, dto: UpdateComponentDto) {
    await this.findOne(id);
    return this.repository.update(id, dto);
  }

  async adjustStock(id: string, dto: AdjustStockDto) {
    await this.findOne(id);
    const updated = await this.repository.adjustQuantity(id, dto.quantity);
    await this.db.insert(stockTransactions).values({
      itemId: id,
      itemType: 'component',
      quantityChange: dto.quantity,
      reason: dto.reason ?? null,
    });
    return updated;
  }

  async search(query: string) {
    return this.repository.search(query);
  }

  async findLowStock() {
    return this.repository.findLowStock();
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.repository.remove(id);
  }
}
