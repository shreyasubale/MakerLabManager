import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export interface SupplierProduct {
  name: string;
  description: string;
  price: number;
  currency: string;
  availability: boolean;
  url: string;
  imageUrl?: string;
  partNumber?: string;
}

export function useSuppliers() {
  return useQuery({
    queryKey: ['suppliers'],
    queryFn: () => api.get<{ suppliers: string[] }>('/suppliers'),
  });
}

export function useSupplierSearch(query: string, supplier: string) {
  return useQuery({
    queryKey: ['suppliers', 'search', query, supplier],
    queryFn: () =>
      api.get<SupplierProduct[]>(
        `/suppliers/search?q=${encodeURIComponent(query)}&supplier=${encodeURIComponent(supplier)}`,
      ),
    enabled: query.trim().length > 1,
  });
}
