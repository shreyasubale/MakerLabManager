import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import type { CreateProjectDto, UpdateProjectDto, LinkProjectItemDto } from '@makerlabmanager/shared';

@Controller('api/v1/projects')
export class ProjectsController {
  constructor(private readonly service: ProjectsService) {}

  @Get()
  findAll(@Query('status') status?: string) {
    return this.service.findAll({ status });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOneWithItems(id);
  }

  @Post()
  create(@Body() dto: CreateProjectDto) {
    return this.service.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  @Post(':id/items')
  linkItem(@Param('id') id: string, @Body() dto: LinkProjectItemDto) {
    return this.service.linkItem(id, dto);
  }

  @Delete(':id/items/:itemId')
  unlinkItem(@Param('id') id: string, @Param('itemId') itemId: string) {
    return this.service.unlinkItem(id, itemId);
  }
}
