import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

// Types matching the backend response
export interface Consumable {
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

export function useConsumables(params?: { categoryId?: string; locationId?: string; lowStock?: boolean }) {
  const searchParams = new URLSearchParams();
  if (params?.categoryId) searchParams.set('categoryId', params.categoryId);
  if (params?.locationId) searchParams.set('locationId', params.locationId);
  if (params?.lowStock) searchParams.set('lowStock', 'true');
  const query = searchParams.toString();

  return useQuery({
    queryKey: ['consumables', params],
    queryFn: () => api.get<Consumable[]>(`/consumables${query ? `?${query}` : ''}`),
  });
}

export function useConsumable(id: string) {
  return useQuery({
    queryKey: ['consumables', id],
    queryFn: () => api.get<Consumable>(`/consumables/${id}`),
    enabled: !!id,
  });
}

export function useCreateConsumable() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Consumable>) => api.post<Consumable>('/consumables', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['consumables'] }),
  });
}

export function useUpdateConsumable(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Consumable>) => api.put<Consumable>(`/consumables/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['consumables'] }),
  });
}

export function useAdjustConsumableStock(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { quantity: number; reason?: string }) => api.post(`/consumables/${id}/adjust`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['consumables'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDeleteConsumable(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete(`/consumables/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['consumables'] }),
  });
}
