export type CategoryTypeValue = 'component' | 'consumable' | 'equipment' | 'tool';

export interface CreateCategoryDto {
  name: string;
  parentId?: string | null;
  type: CategoryTypeValue;
}

export interface UpdateCategoryDto {
  name?: string;
  parentId?: string | null;
}

export interface CategoryResponseDto {
  id: string;
  name: string;
  parentId: string | null;
  type: CategoryTypeValue;
  children?: CategoryResponseDto[];
  createdAt: string;
  updatedAt: string;
}
