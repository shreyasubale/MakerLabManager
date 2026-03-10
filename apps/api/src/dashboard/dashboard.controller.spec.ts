import { Test } from '@nestjs/testing';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import type { DashboardDto } from '@makerlabmanager/shared';

describe('DashboardController', () => {
  let controller: DashboardController;
  let service: DashboardService;

  const mockStats: DashboardDto = {
    counts: {
      components: 10,
      consumables: 5,
      equipment: 3,
      projects: 2,
      locations: 4,
    },
    lowStock: [
      {
        id: 'comp-1',
        name: '10k Resistor',
        type: 'component',
        quantity: 2,
        minQuantity: 5,
      },
    ],
    activeProjects: [
      {
        id: 'proj-1',
        name: 'Test Project',
        status: 'active',
      },
    ],
    recentTransactions: [
      {
        id: 'tx-1',
        itemId: 'comp-1',
        itemType: 'component',
        quantityChange: -3,
        reason: 'Used in project',
        timestamp: '2026-01-01T00:00:00.000Z',
      },
    ],
  };

  const mockService = {
    getStats: vi.fn().mockResolvedValue(mockStats),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [DashboardController],
      providers: [{ provide: DashboardService, useValue: mockService }],
    }).compile();
    controller = module.get(DashboardController);
    service = module.get(DashboardService);
  });

  it('should return dashboard stats', async () => {
    const result = await controller.getStats();
    expect(result).toEqual(mockStats);
    expect(service.getStats).toHaveBeenCalled();
  });

  it('should return counts for all entity types', async () => {
    const result = await controller.getStats();
    expect(result.counts.components).toBe(10);
    expect(result.counts.consumables).toBe(5);
    expect(result.counts.equipment).toBe(3);
    expect(result.counts.projects).toBe(2);
    expect(result.counts.locations).toBe(4);
  });

  it('should return low stock items', async () => {
    const result = await controller.getStats();
    expect(result.lowStock).toHaveLength(1);
    expect(result.lowStock[0].type).toBe('component');
  });

  it('should return active projects', async () => {
    const result = await controller.getStats();
    expect(result.activeProjects).toHaveLength(1);
    expect(result.activeProjects[0].status).toBe('active');
  });

  it('should return recent transactions', async () => {
    const result = await controller.getStats();
    expect(result.recentTransactions).toHaveLength(1);
  });
});
