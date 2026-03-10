import { CategoryType } from '../enums';

export interface CreateCategoryDto {
  name: string;
  parentId?: string | null;
  type: CategoryType;
}

export interface UpdateCategoryDto {
  name?: string;
  parentId?: string | null;
}

export interface CategoryResponseDto {
  id: string;
  name: string;
  parentId: string | null;
  type: CategoryType;
  children?: CategoryResponseDto[];
  createdAt: string;
  updatedAt: string;
}
