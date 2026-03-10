import { Test } from '@nestjs/testing';
import { ConsumablesController } from './consumables.controller';
import { ConsumablesService } from './consumables.service';

describe('ConsumablesController', () => {
  let controller: ConsumablesController;
  let service: ConsumablesService;

  const mockConsumable = {
    id: 'test-id',
    name: 'PLA Filament',
    categoryId: 'cat-id',
    quantity: 500,
    unit: 'grams',
    minQuantity: 100,
    locationId: 'loc-id',
    notes: 'Black 1.75mm',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  const mockService = {
    findAll: vi.fn().mockResolvedValue([mockConsumable]),
    findOne: vi.fn().mockResolvedValue(mockConsumable),
    create: vi.fn().mockResolvedValue(mockConsumable),
    update: vi.fn().mockResolvedValue(mockConsumable),
    adjustStock: vi.fn().mockResolvedValue({ ...mockConsumable, quantity: 600 }),
    findLowStock: vi.fn().mockResolvedValue([mockConsumable]),
    remove: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [ConsumablesController],
      providers: [{ provide: ConsumablesService, useValue: mockService }],
    }).compile();
    controller = module.get(ConsumablesController);
    service = module.get(ConsumablesService);
  });

  it('should return all consumables', async () => {
    const result = await controller.findAll();
    expect(result).toEqual([mockConsumable]);
    expect(service.findAll).toHaveBeenCalled();
  });

  it('should return low stock consumables when lowStock query param is set', async () => {
    const result = await controller.findAll(undefined, undefined, '');
    expect(service.findLowStock).toHaveBeenCalled();
  });

  it('should create a consumable', async () => {
    const dto = { name: 'PLA Filament', quantity: 500, unit: 'grams' };
    const result = await controller.create(dto);
    expect(result.name).toBe('PLA Filament');
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('should adjust stock', async () => {
    const dto = { quantity: 100, reason: 'Restocked' };
    const result = await controller.adjustStock('test-id', dto);
    expect(result.quantity).toBe(600);
    expect(service.adjustStock).toHaveBeenCalledWith('test-id', dto);
  });

  it('should delete a consumable', async () => {
    await controller.remove('test-id');
    expect(service.remove).toHaveBeenCalledWith('test-id');
  });
});
