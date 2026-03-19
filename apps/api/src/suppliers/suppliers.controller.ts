import { Controller, Get, Query } from '@nestjs/common';
import { SuppliersService } from './suppliers.service';

@Controller('api/v1/suppliers')
export class SuppliersController {
  constructor(private readonly service: SuppliersService) {}

  @Get()
  listSuppliers() {
    return { suppliers: this.service.listSuppliers() };
  }

  @Get('search')
  search(
    @Query('q') q: string,
    @Query('supplier') supplier?: string,
  ) {
    const query = q ?? '';
    return {
      searchUrls: this.service.getSearchUrls(query),
      results: this.service.search(query, supplier),
    };
  }

  @Get('product')
  getProduct(
    @Query('url') url: string,
    @Query('supplier') supplier: string = 'robu',
  ) {
    return this.service.getProduct(url, supplier);
  }
}
