export interface CreateComponentDto {
  name: string;
  categoryId?: string | null;
  quantity?: number;
  minQuantity?: number | null;
  locationId?: string | null;
  value?: string | null;
  package?: string | null;
  datasheetUrl?: string | null;
  supplierPartNo?: string | null;
}

export interface UpdateComponentDto {
  name?: string;
  categoryId?: string | null;
  quantity?: number;
  minQuantity?: number | null;
  locationId?: string | null;
  value?: string | null;
  package?: string | null;
  datasheetUrl?: string | null;
  supplierPartNo?: string | null;
}

export interface AdjustStockDto {
  quantity: number; // positive = add, negative = remove
  reason?: string;
}

export interface ComponentResponseDto {
  id: string;
  name: string;
  categoryId: string | null;
  quantity: number;
  minQuantity: number | null;
  locationId: string | null;
  value: string | null;
  package: string | null;
  datasheetUrl: string | null;
  supplierPartNo: string | null;
  createdAt: string;
  updatedAt: string;
}
