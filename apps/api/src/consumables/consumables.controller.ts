import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ConsumablesService } from './consumables.service';
import type { CreateConsumableDto, UpdateConsumableDto, AdjustConsumableStockDto } from '@makerlabmanager/shared';

@Controller('api/v1/consumables')
export class ConsumablesController {
  constructor(private readonly service: ConsumablesService) {}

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

  @Get('low-stock')
  findLowStock() {
    return this.service.findLowStock();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateConsumableDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateConsumableDto) {
    return this.service.update(id, dto);
  }

  @Post(':id/adjust')
  adjustStock(@Param('id') id: string, @Body() dto: AdjustConsumableStockDto) {
    return this.service.adjustStock(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
