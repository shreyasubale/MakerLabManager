import { Controller, Get, Post, Body, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ImportExportService } from './import-export.service';

@Controller('api/v1')
export class ImportExportController {
  constructor(private readonly service: ImportExportService) {}

  @Post('import/csv')
  async csvImport(@Body() body: { csv: string; type: string; preview?: boolean }) {
    const type = body.type as 'component' | 'consumable' | 'equipment' | 'location';

    if (body.preview) {
      return this.service.parseAndValidateCsv(body.csv, type);
    }

    return this.service.importCsv(body.csv, type);
  }

  @Get('import/templates/:type')
  getTemplate(@Param('type') type: string, @Res() res: Response) {
    const csv = this.service.getTemplate(type as 'component' | 'consumable' | 'equipment' | 'location');
    res.setHeader('Content-Type', 'text/csv');
    res.send(csv);
  }

  @Get('export')
  exportAll() {
    return this.service.exportAll();
  }

  @Post('import/json')
  importJson(@Body() data: any) {
    return this.service.importJson(data);
  }
}
