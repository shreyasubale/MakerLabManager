export type LocationTypeValue = 'room' | 'shelf' | 'bin' | 'drawer' | 'custom';

export interface CreateLocationDto {
  name: string;
  description?: string | null;
  parentId?: string | null;
  type: LocationTypeValue;
}

export interface UpdateLocationDto {
  name?: string;
  description?: string | null;
  parentId?: string | null;
  type?: LocationTypeValue;
}

export interface LocationResponseDto {
  id: string;
  name: string;
  description: string | null;
  parentId: string | null;
  type: LocationTypeValue;
  qrCode: string | null;
  children?: LocationResponseDto[];
  createdAt: string;
  updatedAt: string;
}

export interface LocationContentsDto {
  location: LocationResponseDto;
  components: Array<{ id: string; name: string; quantity: number; value: string | null }>;
  consumables: Array<{ id: string; name: string; quantity: number; unit: string }>;
  equipment: Array<{ id: string; name: string; status: string }>;
}
