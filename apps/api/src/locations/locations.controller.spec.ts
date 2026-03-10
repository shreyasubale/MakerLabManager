import { Test } from '@nestjs/testing';
import { LocationsController } from './locations.controller';
import { LocationsService } from './locations.service';

describe('LocationsController', () => {
  let controller: LocationsController;
  let service: LocationsService;

  const mockLocation = {
    id: 'test-id',
    name: 'Main Room',
    description: null,
    parentId: null,
    type: 'room' as const,
    qrCode: 'data:image/png;base64,abc',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  const mockContents = {
    location: mockLocation,
    components: [{ id: 'comp-1', name: 'Resistor', quantity: 100, value: '10k' }],
    consumables: [{ id: 'cons-1', name: 'Solder Wire', quantity: 5, unit: 'pcs' }],
    equipment: [{ id: 'eq-1', name: 'Oscilloscope', status: 'available' }],
  };

  const mockService = {
    findAll: vi.fn().mockResolvedValue([mockLocation]),
    findTree: vi.fn().mockResolvedValue([{ ...mockLocation, children: [] }]),
    findOne: vi.fn().mockResolvedValue(mockLocation),
    create: vi.fn().mockResolvedValue(mockLocation),
    update: vi.fn().mockResolvedValue(mockLocation),
    remove: vi.fn().mockResolvedValue(undefined),
    getContents: vi.fn().mockResolvedValue(mockContents),
    getQrSvg: vi.fn().mockResolvedValue('<svg>...</svg>'),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [LocationsController],
      providers: [{ provide: LocationsService, useValue: mockService }],
    }).compile();
    controller = module.get(LocationsController);
    service = module.get(LocationsService);
  });

  it('should return all locations', async () => {
    const result = await controller.findAll();
    expect(result).toEqual([mockLocation]);
  });

  it('should return location tree with nested structure', async () => {
    const result = await controller.findTree();
    expect(result[0].children).toBeDefined();
    expect(Array.isArray(result[0].children)).toBe(true);
  });

  it('should return a single location', async () => {
    const result = await controller.findOne('test-id');
    expect(result).toEqual(mockLocation);
    expect(service.findOne).toHaveBeenCalledWith('test-id');
  });

  it('should create a location', async () => {
    const dto = { name: 'Main Room', type: 'room' as const };
    const result = await controller.create(dto);
    expect(result.name).toBe('Main Room');
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('should update a location', async () => {
    const result = await controller.update('test-id', { name: 'Updated Room' });
    expect(service.update).toHaveBeenCalledWith('test-id', { name: 'Updated Room' });
  });

  it('should delete a location', async () => {
    await controller.remove('test-id');
    expect(service.remove).toHaveBeenCalledWith('test-id');
  });

  it('should return location contents', async () => {
    const result = await controller.getContents('test-id');
    expect(result).toEqual(mockContents);
    expect(result.components).toHaveLength(1);
    expect(result.consumables).toHaveLength(1);
    expect(result.equipment).toHaveLength(1);
    expect(service.getContents).toHaveBeenCalledWith('test-id');
  });

  it('should return QR SVG for a location', async () => {
    const result = await controller.getQrSvg('test-id');
    expect(result).toBe('<svg>...</svg>');
    expect(service.getQrSvg).toHaveBeenCalledWith('test-id');
  });
});
