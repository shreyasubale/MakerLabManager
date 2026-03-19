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

export interface SupplierAdapter {
  readonly name: string;
  getSearchUrl(query: string): string;
  search(query: string): Promise<SupplierProduct[]>;
  getProduct(url: string): Promise<SupplierProduct | null>;
}
