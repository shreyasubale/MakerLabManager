import { Test } from '@nestjs/testing';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';

describe('CategoriesController', () => {
  let controller: CategoriesController;
  let service: CategoriesService;

  const mockCategory = {
    id: 'test-id',
    name: 'Resistors',
    parentId: null,
    type: 'component' as const,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  const mockService = {
    findAll: vi.fn().mockResolvedValue([mockCategory]),
    findTree: vi.fn().mockResolvedValue([{ ...mockCategory, children: [] }]),
    findOne: vi.fn().mockResolvedValue(mockCategory),
    create: vi.fn().mockResolvedValue(mockCategory),
    update: vi.fn().mockResolvedValue(mockCategory),
    remove: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [{ provide: CategoriesService, useValue: mockService }],
    }).compile();
    controller = module.get(CategoriesController);
    service = module.get(CategoriesService);
  });

  it('should return all categories', async () => {
    const result = await controller.findAll();
    expect(result).toEqual([mockCategory]);
  });

  it('should return category tree', async () => {
    const result = await controller.findTree();
    expect(result[0].children).toBeDefined();
  });

  it('should create a category', async () => {
    const dto = { name: 'Resistors', type: 'component' as const };
    const result = await controller.create(dto);
    expect(result.name).toBe('Resistors');
  });

  it('should update a category', async () => {
    const result = await controller.update('test-id', { name: 'Updated' });
    expect(service.update).toHaveBeenCalledWith('test-id', { name: 'Updated' });
  });

  it('should delete a category', async () => {
    await controller.remove('test-id');
    expect(service.remove).toHaveBeenCalledWith('test-id');
  });
});
