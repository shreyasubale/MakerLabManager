import { Inject, Injectable } from '@nestjs/common';
import { like, or } from 'drizzle-orm';
import { DATABASE_TOKEN, DatabaseType } from '../database/database.provider';
import { components, consumables, equipment, projects } from '../database/schema';
import type { SearchResponseDto, SearchResultDto } from '@makerlabmanager/shared';

@Injectable()
export class SearchService {
  constructor(@Inject(DATABASE_TOKEN) private db: DatabaseType) {}

  async search(query: string): Promise<SearchResponseDto> {
    const pattern = `%${query}%`;

    const [componentResults, consumableResults, equipmentResults, projectResults] =
      await Promise.all([
        this.db
          .select({ id: components.id, name: components.name, value: components.value, supplierPartNo: components.supplierPartNo })
          .from(components)
          .where(
            or(
              like(components.name, pattern),
              like(components.value, pattern),
              like(components.supplierPartNo, pattern),
            ),
          ),
        this.db
          .select({ id: consumables.id, name: consumables.name })
          .from(consumables)
          .where(like(consumables.name, pattern)),
        this.db
          .select({ id: equipment.id, name: equipment.name, description: equipment.description, model: equipment.model })
          .from(equipment)
          .where(
            or(
              like(equipment.name, pattern),
              like(equipment.model, pattern),
            ),
          ),
        this.db
          .select({ id: projects.id, name: projects.name, description: projects.description })
          .from(projects)
          .where(
            or(
              like(projects.name, pattern),
              like(projects.description, pattern),
            ),
          ),
      ]);

    const results: SearchResultDto[] = [
      ...componentResults.map((c) => ({
        id: c.id,
        name: c.name,
        type: 'component' as const,
        extra: { value: c.value, supplierPartNo: c.supplierPartNo } as Record<string, unknown>,
      })),
      ...consumableResults.map((c) => ({
        id: c.id,
        name: c.name,
        type: 'consumable' as const,
      })),
      ...equipmentResults.map((e) => ({
        id: e.id,
        name: e.name,
        type: 'equipment' as const,
        description: e.description,
        extra: { model: e.model } as Record<string, unknown>,
      })),
      ...projectResults.map((p) => ({
        id: p.id,
        name: p.name,
        type: 'project' as const,
        description: p.description,
      })),
    ].slice(0, 50);

    return {
      query,
      results,
      total: results.length,
    };
  }
}
