export interface CreateConsumableDto {
  name: string;
  categoryId?: string | null;
  quantity?: number;
  unit?: string;
  minQuantity?: number | null;
  locationId?: string | null;
  notes?: string | null;
}

export interface UpdateConsumableDto {
  name?: string;
  categoryId?: string | null;
  minQuantity?: number | null;
  locationId?: string | null;
  unit?: string;
  notes?: string | null;
}

export interface AdjustConsumableStockDto {
  quantity: number;
  reason?: string;
}

export interface ConsumableResponseDto {
  id: string;
  name: string;
  categoryId: string | null;
  quantity: number;
  unit: string;
  minQuantity: number | null;
  locationId: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}
