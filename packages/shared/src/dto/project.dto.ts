export type ProjectStatusValue = 'idea' | 'active' | 'paused' | 'completed' | 'archived';
export type ItemTypeValue = 'component' | 'consumable' | 'equipment';

export interface CreateProjectDto {
  name: string;
  description?: string | null;
  status?: ProjectStatusValue;
  startDate?: string | null;
  notes?: string | null;
}

export interface UpdateProjectDto {
  name?: string;
  description?: string | null;
  status?: ProjectStatusValue;
  startDate?: string | null;
  notes?: string | null;
}

export interface LinkProjectItemDto {
  itemId: string;
  itemType: ItemTypeValue;
  quantityUsed?: number | null;
}

export interface ProjectResponseDto {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatusValue;
  startDate: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectDetailDto extends ProjectResponseDto {
  items: Array<{
    id: string;
    itemId: string;
    itemType: ItemTypeValue;
    quantityUsed: number | null;
    createdAt: string;
  }>;
}
