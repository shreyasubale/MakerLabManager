export type EquipmentStatusValue = 'available' | 'in_use' | 'maintenance' | 'broken';
export type MaintenanceTypeValue = 'maintenance' | 'repair' | 'calibration';

export interface CreateEquipmentDto {
  name: string;
  description?: string | null;
  status?: EquipmentStatusValue;
  locationId?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  purchaseDate?: string | null;
  notes?: string | null;
}

export interface UpdateEquipmentDto {
  name?: string;
  description?: string | null;
  status?: EquipmentStatusValue;
  locationId?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  purchaseDate?: string | null;
  notes?: string | null;
}

export interface CreateMaintenanceLogDto {
  type: MaintenanceTypeValue;
  notes: string;
  date?: string;
}

export interface EquipmentResponseDto {
  id: string;
  name: string;
  description: string | null;
  status: EquipmentStatusValue;
  locationId: string | null;
  manufacturer: string | null;
  model: string | null;
  purchaseDate: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceLogResponseDto {
  id: string;
  equipmentId: string;
  date: string;
  type: MaintenanceTypeValue;
  notes: string;
  createdAt: string;
}
