import { Test } from '@nestjs/testing';
import { ImportExportController } from './import-export.controller';
import { ImportExportService } from './import-export.service';
import type { Response } from 'express';

describe('ImportExportController', () => {
  let controller: ImportExportController;
  let service: ImportExportService;

  const mockPreviewResult = {
    valid: [{ name: 'Resistor 10k', categoryId: '' }],
    errors: [],
  };

  const mockImportResult = {
    imported: 1,
    errors: [],
  };

  const mockExportData = {
    locations: [{ id: 'loc-1', name: 'Shelf A', type: 'shelf' }],
    categories: [],
    components: [{ id: 'comp-1', name: 'Resistor 10k' }],
    consumables: [],
    equipment: [],
    projects: [],
    projectItems: [],
    maintenanceLogs: [],
    stockTransactions: [],
  };

  const mockService = {
    parseAndValidateCsv: vi.fn().mockReturnValue(mockPreviewResult),
    importCsv: vi.fn().mockResolvedValue(mockImportResult),
    exportAll: vi.fn().mockResolvedValue(mockExportData),
    importJson: vi.fn().mockResolvedValue({ success: true }),
    getTemplate: vi.fn().mockReturnValue('name,unit\n'),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [ImportExportController],
      providers: [{ provide: ImportExportService, useValue: mockService }],
    }).compile();

    controller = module.get(ImportExportController);
    service = module.get(ImportExportService);
  });

  it('should return preview when preview=true', async () => {
    const result = await controller.csvImport({
      csv: 'name\nResistor 10k',
      type: 'component',
      preview: true,
    });

    expect(result).toEqual(mockPreviewResult);
    expect(service.parseAndValidateCsv).toHaveBeenCalledWith('name\nResistor 10k', 'component');
  });

  it('should import CSV when preview=false', async () => {
    const result = await controller.csvImport({
      csv: 'name\nResistor 10k',
      type: 'component',
      preview: false,
    });

    expect(result).toEqual(mockImportResult);
    expect(service.importCsv).toHaveBeenCalledWith('name\nResistor 10k', 'component');
  });

  it('should return CSV template with text/csv content type', () => {
    const mockRes = {
      setHeader: vi.fn(),
      send: vi.fn(),
    } as unknown as Response;

    controller.getTemplate('consumable', mockRes);

    expect(service.getTemplate).toHaveBeenCalledWith('consumable');
    expect(mockRes.setHeader).toHaveBeenCalledWith('Content-Type', 'text/csv');
    expect(mockRes.send).toHaveBeenCalledWith('name,unit\n');
  });

  it('should export all data', async () => {
    const result = await controller.exportAll();

    expect(result).toEqual(mockExportData);
    expect(service.exportAll).toHaveBeenCalled();
  });

  it('should import JSON data', async () => {
    const result = await controller.importJson(mockExportData);

    expect(result).toEqual({ success: true });
    expect(service.importJson).toHaveBeenCalledWith(mockExportData);
  });
});
