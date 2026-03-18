import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

// Types matching the backend response
export interface Component {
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
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export function useComponents(params?: { categoryId?: string; locationId?: string; lowStock?: boolean }) {
  const searchParams = new URLSearchParams();
  if (params?.categoryId) searchParams.set('categoryId', params.categoryId);
  if (params?.locationId) searchParams.set('locationId', params.locationId);
  if (params?.lowStock) searchParams.set('lowStock', 'true');
  const query = searchParams.toString();

  return useQuery({
    queryKey: ['components', params],
    queryFn: () => api.get<Component[]>(`/components${query ? `?${query}` : ''}`),
  });
}

export function useComponent(id: string) {
  return useQuery({
    queryKey: ['components', id],
    queryFn: () => api.get<Component>(`/components/${id}`),
    enabled: !!id,
  });
}

export function useSearchComponents(query: string) {
  return useQuery({
    queryKey: ['components', 'search', query],
    queryFn: () => api.get<Component[]>(`/components/search?q=${encodeURIComponent(query)}`),
    enabled: query.length > 0,
  });
}

export function useCreateComponent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Component>) => api.post<Component>('/components', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['components'] }),
  });
}

export function useUpdateComponent(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Component>) => api.put<Component>(`/components/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['components'] }),
  });
}

export function useAdjustStock(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { quantity: number; reason?: string }) => api.post(`/components/${id}/adjust`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['components'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDeleteComponent(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete(`/components/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['components'] }),
  });
}
