import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

// Types matching the backend response
export interface Location {
  id: string;
  name: string;
  description: string | null;
  parentId: string | null;
  type: 'room' | 'shelf' | 'bin' | 'drawer' | 'custom';
  qrCode: string | null;
  children?: Location[];
  createdAt: string;
  updatedAt: string;
}

export interface LocationContents {
  location: Location;
  components: Array<{ id: string; name: string; quantity: number; value: string | null }>;
  consumables: Array<{ id: string; name: string; quantity: number; unit: string }>;
  equipment: Array<{ id: string; name: string; status: string }>;
}

export function useLocations() {
  return useQuery({
    queryKey: ['locations'],
    queryFn: () => api.get<Location[]>('/locations'),
  });
}

export function useLocationTree() {
  return useQuery({
    queryKey: ['locations', 'tree'],
    queryFn: () => api.get<Location[]>('/locations/tree'),
  });
}

export function useLocation(id: string) {
  return useQuery({
    queryKey: ['locations', id],
    queryFn: () => api.get<Location>(`/locations/${id}`),
    enabled: !!id,
  });
}

export function useLocationContents(id: string) {
  return useQuery({
    queryKey: ['locations', id, 'contents'],
    queryFn: () => api.get<LocationContents>(`/locations/${id}/contents`),
    enabled: !!id,
  });
}

export function useCreateLocation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Location>) => api.post<Location>('/locations', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['locations'] });
    },
  });
}

export function useUpdateLocation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Location>) => api.put<Location>(`/locations/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['locations'] });
    },
  });
}

export function useDeleteLocation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete(`/locations/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['locations'] });
    },
  });
}
