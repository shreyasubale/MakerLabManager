import { Test } from '@nestjs/testing';
import { EquipmentController } from './equipment.controller';
import { EquipmentService } from './equipment.service';

describe('EquipmentController', () => {
  let controller: EquipmentController;
  let service: EquipmentService;

  const mockEquipment = {
    id: 'equip-id',
    name: '3D Printer',
    description: 'FDM printer',
    status: 'available',
    locationId: 'loc-id',
    manufacturer: 'Prusa',
    model: 'MK4',
    purchaseDate: '2024-01-01',
    notes: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  const mockMaintenanceLog = {
    id: 'log-id',
    equipmentId: 'equip-id',
    date: '2026-01-01T00:00:00.000Z',
    type: 'maintenance',
    notes: 'Cleaned nozzle',
    createdAt: '2026-01-01T00:00:00.000Z',
  };

  const mockService = {
    findAll: vi.fn().mockResolvedValue([mockEquipment]),
    findOne: vi.fn().mockResolvedValue(mockEquipment),
    create: vi.fn().mockResolvedValue(mockEquipment),
    update: vi.fn().mockResolvedValue({ ...mockEquipment, status: 'in_use' }),
    remove: vi.fn().mockResolvedValue(undefined),
    getMaintenanceLogs: vi.fn().mockResolvedValue([mockMaintenanceLog]),
    addMaintenanceLog: vi.fn().mockResolvedValue(mockMaintenanceLog),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [EquipmentController],
      providers: [{ provide: EquipmentService, useValue: mockService }],
    }).compile();
    controller = module.get(EquipmentController);
    service = module.get(EquipmentService);
  });

  it('should return all equipment', async () => {
    const result = await controller.findAll();
    expect(result).toEqual([mockEquipment]);
    expect(service.findAll).toHaveBeenCalled();
  });

  it('should create equipment', async () => {
    const dto = { name: '3D Printer' };
    const result = await controller.create(dto);
    expect(result.name).toBe('3D Printer');
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('should update equipment status', async () => {
    const dto = { status: 'in_use' as const };
    const result = await controller.update('equip-id', dto);
    expect(result.status).toBe('in_use');
    expect(service.update).toHaveBeenCalledWith('equip-id', dto);
  });

  it('should return maintenance logs', async () => {
    const result = await controller.getMaintenance('equip-id');
    expect(result).toEqual([mockMaintenanceLog]);
    expect(service.getMaintenanceLogs).toHaveBeenCalledWith('equip-id');
  });

  it('should add a maintenance log', async () => {
    const dto = { type: 'maintenance' as const, notes: 'Cleaned nozzle' };
    const result = await controller.addMaintenance('equip-id', dto);
    expect(result.notes).toBe('Cleaned nozzle');
    expect(service.addMaintenanceLog).toHaveBeenCalledWith('equip-id', dto);
  });

  it('should delete equipment', async () => {
    await controller.remove('equip-id');
    expect(service.remove).toHaveBeenCalledWith('equip-id');
  });
});
