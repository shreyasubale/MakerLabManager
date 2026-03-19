import { Injectable } from '@nestjs/common';
import type { SupplierAdapter, SupplierProduct } from './supplier.interface';

@Injectable()
export class ElectronicscompAdapter implements SupplierAdapter {
  readonly name = 'electronicscomp';
  readonly baseUrl = 'https://www.electronicscomp.com';

  getSearchUrl(query: string): string {
    return `${this.baseUrl}/search?q=${encodeURIComponent(query)}`;
  }

  async search(query: string): Promise<SupplierProduct[]> {
    // Electronicscomp renders search results via JavaScript, so server-side
    // scraping returns empty pages. Provide a redirect link instead.
    return [
      {
        name: `Search Electronicscomp for "${query}"`,
        description: 'Click to open search results on Electronicscomp in your browser',
        price: 0,
        currency: 'INR',
        availability: true,
        url: this.getSearchUrl(query),
      },
    ];
  }

  async getProduct(_url: string): Promise<SupplierProduct | null> {
    return null;
  }
}
