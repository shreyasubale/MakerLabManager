import { Injectable, NotFoundException } from '@nestjs/common';
import { CategoriesRepository } from './categories.repository';
import type { CreateCategoryDto, UpdateCategoryDto, CategoryResponseDto } from '@makerlabmanager/shared';

@Injectable()
export class CategoriesService {
  constructor(private readonly repository: CategoriesRepository) {}

  async findAll() {
    return this.repository.findAll();
  }

  async findTree(): Promise<CategoryResponseDto[]> {
    const all = await this.repository.findAll();
    const map = new Map<string, CategoryResponseDto>();
    const roots: CategoryResponseDto[] = [];

    for (const cat of all) {
      map.set(cat.id, { ...cat, children: [] });
    }

    for (const cat of map.values()) {
      if (cat.parentId && map.has(cat.parentId)) {
        map.get(cat.parentId)!.children!.push(cat);
      } else {
        roots.push(cat);
      }
    }

    return roots;
  }

  async findOne(id: string) {
    const category = await this.repository.findById(id);
    if (!category) throw new NotFoundException(`Category ${id} not found`);
    return category;
  }

  async create(dto: CreateCategoryDto) {
    return this.repository.create(dto);
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.findOne(id);
    return this.repository.update(id, dto);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.repository.remove(id);
  }
}
