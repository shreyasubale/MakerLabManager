import { Injectable } from '@nestjs/common';
import type { SupplierAdapter, SupplierProduct } from './supplier.interface';

@Injectable()
export class RobuAdapter implements SupplierAdapter {
  readonly name = 'robu';
  readonly baseUrl = 'https://robu.in';

  getSearchUrl(query: string): string {
    return `${this.baseUrl}/?s=${encodeURIComponent(query)}&post_type=product`;
  }

  async search(query: string): Promise<SupplierProduct[]> {
    // Robu.in uses Cloudflare protection which blocks server-side requests.
    // Return a single result with the search URL so the frontend can
    // redirect the user to browse in their own browser.
    return [
      {
        name: `Search Robu.in for "${query}"`,
        description: 'Click to open search results on Robu.in in your browser',
        price: 0,
        currency: 'INR',
        availability: true,
        url: this.getSearchUrl(query),
      },
    ];
  }

  async getProduct(_url: string): Promise<SupplierProduct | null> {
    // Cannot scrape individual product pages due to Cloudflare protection
    return null;
  }
}
