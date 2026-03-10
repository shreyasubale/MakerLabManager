import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ComponentsService } from './components.service';
import type { CreateComponentDto, UpdateComponentDto, AdjustStockDto } from '@makerlabmanager/shared';

@Controller('api/v1/components')
export class ComponentsController {
  constructor(private readonly service: ComponentsService) {}

  @Get()
  findAll(
    @Query('categoryId') categoryId?: string,
    @Query('locationId') locationId?: string,
    @Query('lowStock') lowStock?: string,
  ) {
    if (lowStock !== undefined) {
      return this.service.findLowStock();
    }
    return this.service.findAll({ categoryId, locationId });
  }

  @Get('search')
  search(@Query('q') q: string) {
    return this.service.search(q ?? '');
  }

  @Get('low-stock')
  findLowStock() {
    return this.service.findLowStock();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateComponentDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateComponentDto) {
    return this.service.update(id, dto);
  }

  @Post(':id/adjust')
  adjustStock(@Param('id') id: string, @Body() dto: AdjustStockDto) {
    return this.service.adjustStock(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
