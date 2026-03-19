import { Controller, Get, Post, Body, Param, Header } from '@nestjs/common';
import { ImportExportService } from './import-export.service';
import type { ParseResult } from './csv-parser.service';

@Controller('api/v1')
export class ImportExportController {
  constructor(private readonly service: ImportExportService) {}

  @Post('import/csv')
  async csvImport(@Body() body: { csv: string; type: string; preview?: boolean }): Promise<ParseResult | { imported: number; errors: Array<{ row: number; field: string; message: string }> }> {
    const type = body.type as 'component' | 'consumable' | 'equipment' | 'location';

    if (body.preview) {
      return this.service.parseAndValidateCsv(body.csv, type);
    }

    return this.service.importCsv(body.csv, type);
  }

  @Get('import/templates/:type')
  @Header('Content-Type', 'text/csv')
  getTemplate(@Param('type') type: string): string {
    return this.service.getTemplate(type as 'component' | 'consumable' | 'equipment' | 'location');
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
