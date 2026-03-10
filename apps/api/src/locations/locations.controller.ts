import { Controller, Get, Post, Put, Delete, Body, Param, Header } from '@nestjs/common';
import { LocationsService } from './locations.service';
import type { CreateLocationDto, UpdateLocationDto } from '@makerlabmanager/shared';

@Controller('api/v1/locations')
export class LocationsController {
  constructor(private readonly service: LocationsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get('tree')
  findTree() {
    return this.service.findTree();
  }

  @Get(':id/contents')
  getContents(@Param('id') id: string) {
    return this.service.getContents(id);
  }

  @Get(':id/qr')
  @Header('Content-Type', 'image/svg+xml')
  getQrSvg(@Param('id') id: string) {
    return this.service.getQrSvg(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateLocationDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateLocationDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
