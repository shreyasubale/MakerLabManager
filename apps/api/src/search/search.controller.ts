import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { SearchService } from './search.service';

@Controller('api/v1/search')
export class SearchController {
  constructor(private readonly service: SearchService) {}

  @Get()
  async search(@Query('q') q: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException('Query parameter "q" is required');
    }
    return this.service.search(q);
  }
}
