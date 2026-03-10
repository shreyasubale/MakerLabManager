import { Injectable, NotFoundException } from '@nestjs/common';
import { ProjectsRepository } from './projects.repository';
import type { CreateProjectDto, UpdateProjectDto, LinkProjectItemDto, ProjectDetailDto } from '@makerlabmanager/shared';

@Injectable()
export class ProjectsService {
  constructor(private readonly repository: ProjectsRepository) {}

  async findAll(options?: { status?: string }) {
    if (options?.status) {
      return this.repository.findByStatus(options.status);
    }
    return this.repository.findAll();
  }

  async findOne(id: string) {
    const project = await this.repository.findById(id);
    if (!project) throw new NotFoundException(`Project ${id} not found`);
    return project;
  }

  async findOneWithItems(id: string): Promise<ProjectDetailDto> {
    const project = await this.findOne(id);
    const items = await this.repository.findItems(id);
    return {
      ...project,
      description: project.description ?? null,
      startDate: project.startDate ?? null,
      notes: project.notes ?? null,
      items: items.map((item) => ({
        id: item.id,
        itemId: item.itemId,
        itemType: item.itemType,
        quantityUsed: item.quantityUsed ?? null,
        createdAt: item.createdAt,
      })),
    } as ProjectDetailDto;
  }

  async create(dto: CreateProjectDto) {
    return this.repository.create(dto);
  }

  async update(id: string, dto: UpdateProjectDto) {
    await this.findOne(id);
    return this.repository.update(id, dto);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.repository.remove(id);
  }

  async linkItem(projectId: string, dto: LinkProjectItemDto) {
    await this.findOne(projectId);
    return this.repository.linkItem(projectId, dto);
  }

  async unlinkItem(projectId: string, projectItemId: string) {
    await this.findOne(projectId);
    return this.repository.unlinkItem(projectItemId);
  }
}
