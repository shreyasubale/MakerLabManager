import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export interface Project {
  id: string;
  name: string;
  description: string | null;
  status: 'idea' | 'active' | 'paused' | 'completed' | 'archived';
  startDate: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectItem {
  id: string;
  itemId: string;
  itemType: 'component' | 'consumable' | 'equipment';
  quantityUsed: number | null;
  createdAt: string;
}

export interface ProjectDetail extends Project {
  items: ProjectItem[];
}

export function useProjects(params?: { status?: string }) {
  const searchParams = new URLSearchParams();
  if (params?.status) searchParams.set('status', params.status);
  const query = searchParams.toString();

  return useQuery({
    queryKey: ['projects', params],
    queryFn: () => api.get<Project[]>(`/projects${query ? `?${query}` : ''}`),
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: ['projects', id],
    queryFn: () => api.get<ProjectDetail>(`/projects/${id}`),
    enabled: !!id,
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Project>) => api.post<Project>('/projects', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });
}

export function useUpdateProject(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Project>) => api.put<Project>(`/projects/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });
}

export function useDeleteProject(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete(`/projects/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });
}

export function useLinkItem(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { itemType: string; itemId: string; quantityUsed?: number | null }) =>
      api.post<ProjectItem>(`/projects/${projectId}/items`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects', projectId] }),
  });
}

export function useUnlinkItem(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (linkId: string) => api.delete(`/projects/${projectId}/items/${linkId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects', projectId] }),
  });
}
