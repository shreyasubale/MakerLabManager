import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { EquipmentService } from './equipment.service';
import type { CreateEquipmentDto, UpdateEquipmentDto, CreateMaintenanceLogDto } from '@makerlabmanager/shared';

@Controller('api/v1/equipment')
export class EquipmentController {
  constructor(private readonly service: EquipmentService) {}

  @Get()
  findAll(
    @Query('status') status?: string,
    @Query('locationId') locationId?: string,
  ) {
    return this.service.findAll({ status, locationId });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateEquipmentDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateEquipmentDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  @Get(':id/maintenance')
  getMaintenance(@Param('id') id: string) {
    return this.service.getMaintenanceLogs(id);
  }

  @Post(':id/maintenance')
  addMaintenance(@Param('id') id: string, @Body() dto: CreateMaintenanceLogDto) {
    return this.service.addMaintenanceLog(id, dto);
  }
}
