import { Injectable } from '@nestjs/common';
import { RobuAdapter } from './adapters/robu.adapter';
import type { SupplierAdapter, SupplierProduct } from './adapters/supplier.interface';

@Injectable()
export class SuppliersService {
  private readonly adapters = new Map<string, SupplierAdapter>();

  constructor(private readonly robuAdapter: RobuAdapter) {
    this.adapters.set(robuAdapter.name, robuAdapter);
  }

  listSuppliers(): string[] {
    return Array.from(this.adapters.keys());
  }

  async search(query: string, supplier?: string): Promise<SupplierProduct[]> {
    if (supplier) {
      const adapter = this.adapters.get(supplier);
      if (!adapter) return [];
      return adapter.search(query);
    }

    // Search all adapters
    const results = await Promise.all(
      Array.from(this.adapters.values()).map((a) => a.search(query)),
    );
    return results.flat();
  }

  async getProduct(url: string, supplier: string): Promise<SupplierProduct | null> {
    const adapter = this.adapters.get(supplier);
    if (!adapter) return null;
    return adapter.getProduct(url);
  }
}
