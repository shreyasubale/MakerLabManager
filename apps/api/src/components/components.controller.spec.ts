import { Test } from '@nestjs/testing';
import { ComponentsController } from './components.controller';
import { ComponentsService } from './components.service';

describe('ComponentsController', () => {
  let controller: ComponentsController;
  let service: ComponentsService;

  const mockComponent = {
    id: 'test-id',
    name: '10k Resistor',
    categoryId: 'cat-id',
    quantity: 100,
    minQuantity: 10,
    locationId: 'loc-id',
    value: '10k',
    package: '0402',
    datasheetUrl: null,
    supplierPartNo: 'RES-10K',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  const mockService = {
    findAll: vi.fn().mockResolvedValue([mockComponent]),
    findOne: vi.fn().mockResolvedValue(mockComponent),
    create: vi.fn().mockResolvedValue(mockComponent),
    update: vi.fn().mockResolvedValue(mockComponent),
    adjustStock: vi.fn().mockResolvedValue({ ...mockComponent, quantity: 110 }),
    search: vi.fn().mockResolvedValue([mockComponent]),
    findLowStock: vi.fn().mockResolvedValue([mockComponent]),
    remove: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [ComponentsController],
      providers: [{ provide: ComponentsService, useValue: mockService }],
    }).compile();
    controller = module.get(ComponentsController);
    service = module.get(ComponentsService);
  });

  it('should return all components', async () => {
    const result = await controller.findAll();
    expect(result).toEqual([mockComponent]);
    expect(service.findAll).toHaveBeenCalled();
  });

  it('should return low stock components when lowStock query param is set', async () => {
    const result = await controller.findAll(undefined, undefined, '');
    expect(service.findLowStock).toHaveBeenCalled();
  });

  it('should create a component', async () => {
    const dto = { name: '10k Resistor', quantity: 100 };
    const result = await controller.create(dto);
    expect(result.name).toBe('10k Resistor');
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('should adjust stock', async () => {
    const dto = { quantity: 10, reason: 'Restocked' };
    const result = await controller.adjustStock('test-id', dto);
    expect(result.quantity).toBe(110);
    expect(service.adjustStock).toHaveBeenCalledWith('test-id', dto);
  });

  it('should search components', async () => {
    const result = await controller.search('10k');
    expect(result).toEqual([mockComponent]);
    expect(service.search).toHaveBeenCalledWith('10k');
  });

  it('should delete a component', async () => {
    await controller.remove('test-id');
    expect(service.remove).toHaveBeenCalledWith('test-id');
  });
});
