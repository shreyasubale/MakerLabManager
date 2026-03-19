import { Injectable } from '@nestjs/common';
import { RobuAdapter } from './adapters/robu.adapter';
import { ElectronicscompAdapter } from './adapters/electronicscomp.adapter';
import type { SupplierAdapter, SupplierProduct } from './adapters/supplier.interface';

@Injectable()
export class SuppliersService {
  private readonly adapters = new Map<string, SupplierAdapter>();

  constructor(
    robuAdapter: RobuAdapter,
    electronicscompAdapter: ElectronicscompAdapter,
  ) {
    this.adapters.set(robuAdapter.name, robuAdapter);
    this.adapters.set(electronicscompAdapter.name, electronicscompAdapter);
  }

  listSuppliers(): Array<{ name: string; searchUrl?: string }> {
    return Array.from(this.adapters.values()).map((a) => ({ name: a.name }));
  }

  getSearchUrls(query: string): Array<{ supplier: string; url: string }> {
    return Array.from(this.adapters.values()).map((a) => ({
      supplier: a.name,
      url: a.getSearchUrl(query),
    }));
  }

  async search(query: string, supplier?: string): Promise<SupplierProduct[]> {
    if (supplier) {
      const adapter = this.adapters.get(supplier);
      if (!adapter) return [];
      return adapter.search(query);
    }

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
