import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

// Types matching the backend response
export interface Equipment {
  id: string;
  name: string;
  description: string | null;
  status: 'available' | 'in_use' | 'maintenance' | 'broken';
  locationId: string | null;
  manufacturer: string | null;
  model: string | null;
  purchaseDate: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceLog {
  id: string;
  equipmentId: string;
  type: 'maintenance' | 'repair' | 'calibration';
  notes: string;
  date: string;
  createdAt: string;
}

export function useEquipment(params?: { locationId?: string; status?: string }) {
  const searchParams = new URLSearchParams();
  if (params?.locationId) searchParams.set('locationId', params.locationId);
  if (params?.status) searchParams.set('status', params.status);
  const query = searchParams.toString();

  return useQuery({
    queryKey: ['equipment', params],
    queryFn: () => api.get<Equipment[]>(`/equipment${query ? `?${query}` : ''}`),
  });
}

export function useEquipmentItem(id: string) {
  return useQuery({
    queryKey: ['equipment', id],
    queryFn: () => api.get<Equipment>(`/equipment/${id}`),
    enabled: !!id,
  });
}

export function useCreateEquipment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Equipment>) => api.post<Equipment>('/equipment', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['equipment'] }),
  });
}

export function useUpdateEquipment(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Equipment>) => api.put<Equipment>(`/equipment/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['equipment'] }),
  });
}

export function useDeleteEquipment(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete(`/equipment/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['equipment'] }),
  });
}

export function useMaintenanceLogs(id: string) {
  return useQuery({
    queryKey: ['equipment', id, 'maintenance'],
    queryFn: () => api.get<MaintenanceLog[]>(`/equipment/${id}/maintenance`),
    enabled: !!id,
  });
}

export function useAddMaintenanceLog(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { type: string; notes: string; date?: string }) =>
      api.post<MaintenanceLog>(`/equipment/${id}/maintenance`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['equipment', id, 'maintenance'] });
      qc.invalidateQueries({ queryKey: ['equipment', id] });
    },
  });
}
