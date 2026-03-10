import { Test } from '@nestjs/testing';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';

describe('ProjectsController', () => {
  let controller: ProjectsController;
  let service: ProjectsService;

  const mockProject = {
    id: 'proj-id',
    name: 'Test Project',
    description: 'A test project',
    status: 'active' as const,
    startDate: '2026-01-01',
    notes: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  const mockProjectDetail = {
    ...mockProject,
    items: [
      {
        id: 'item-link-id',
        itemId: 'comp-id',
        itemType: 'component' as const,
        quantityUsed: 5,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ],
  };

  const mockLinkedItem = {
    id: 'item-link-id',
    projectId: 'proj-id',
    itemId: 'comp-id',
    itemType: 'component' as const,
    quantityUsed: 5,
    createdAt: '2026-01-01T00:00:00.000Z',
  };

  const mockService = {
    findAll: vi.fn().mockResolvedValue([mockProject]),
    findOne: vi.fn().mockResolvedValue(mockProject),
    findOneWithItems: vi.fn().mockResolvedValue(mockProjectDetail),
    create: vi.fn().mockResolvedValue(mockProject),
    update: vi.fn().mockResolvedValue({ ...mockProject, status: 'paused' }),
    remove: vi.fn().mockResolvedValue(undefined),
    linkItem: vi.fn().mockResolvedValue(mockLinkedItem),
    unlinkItem: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [{ provide: ProjectsService, useValue: mockService }],
    }).compile();
    controller = module.get(ProjectsController);
    service = module.get(ProjectsService);
  });

  it('should return all projects', async () => {
    const result = await controller.findAll();
    expect(result).toEqual([mockProject]);
    expect(service.findAll).toHaveBeenCalled();
  });

  it('should create a project', async () => {
    const dto = { name: 'Test Project' };
    const result = await controller.create(dto);
    expect(result.name).toBe('Test Project');
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('should return project detail with items', async () => {
    const result = await controller.findOne('proj-id');
    expect(result).toEqual(mockProjectDetail);
    expect(result.items).toHaveLength(1);
    expect(service.findOneWithItems).toHaveBeenCalledWith('proj-id');
  });

  it('should link an item to a project', async () => {
    const dto = { itemId: 'comp-id', itemType: 'component' as const, quantityUsed: 5 };
    const result = await controller.linkItem('proj-id', dto);
    expect(result.itemId).toBe('comp-id');
    expect(service.linkItem).toHaveBeenCalledWith('proj-id', dto);
  });

  it('should unlink an item from a project', async () => {
    await controller.unlinkItem('proj-id', 'item-link-id');
    expect(service.unlinkItem).toHaveBeenCalledWith('proj-id', 'item-link-id');
  });

  it('should delete a project', async () => {
    await controller.remove('proj-id');
    expect(service.remove).toHaveBeenCalledWith('proj-id');
  });
});
