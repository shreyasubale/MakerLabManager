import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DATABASE_TOKEN, DatabaseType } from '../database/database.provider';
import { projects, projectItems } from '../database/schema';
import type { CreateProjectDto, UpdateProjectDto, LinkProjectItemDto } from '@makerlabmanager/shared';

@Injectable()
export class ProjectsRepository {
  constructor(@Inject(DATABASE_TOKEN) private db: DatabaseType) {}

  async findAll() {
    return this.db.select().from(projects);
  }

  async findById(id: string) {
    const result = await this.db.select().from(projects).where(eq(projects.id, id));
    return result[0] ?? null;
  }

  async findByStatus(status: string) {
    return this.db.select().from(projects).where(eq(projects.status, status as 'idea' | 'active' | 'paused' | 'completed' | 'archived'));
  }

  async create(dto: CreateProjectDto) {
    const result = await this.db.insert(projects).values(dto).returning();
    return result[0];
  }

  async update(id: string, dto: UpdateProjectDto) {
    const result = await this.db
      .update(projects)
      .set({ ...dto, updatedAt: new Date().toISOString() })
      .where(eq(projects.id, id))
      .returning();
    return result[0];
  }

  async remove(id: string) {
    await this.db.delete(projects).where(eq(projects.id, id));
  }

  async findItems(projectId: string) {
    return this.db.select().from(projectItems).where(eq(projectItems.projectId, projectId));
  }

  async linkItem(projectId: string, dto: LinkProjectItemDto) {
    const result = await this.db
      .insert(projectItems)
      .values({ projectId, ...dto })
      .returning();
    return result[0];
  }

  async unlinkItem(projectItemId: string) {
    await this.db.delete(projectItems).where(eq(projectItems.id, projectItemId));
  }
}
