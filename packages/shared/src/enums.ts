export enum LocationType {
  ROOM = 'room',
  SHELF = 'shelf',
  BIN = 'bin',
  DRAWER = 'drawer',
  CUSTOM = 'custom',
}

export enum CategoryType {
  COMPONENT = 'component',
  CONSUMABLE = 'consumable',
  EQUIPMENT = 'equipment',
  TOOL = 'tool',
}

export enum EquipmentStatus {
  AVAILABLE = 'available',
  IN_USE = 'in_use',
  MAINTENANCE = 'maintenance',
  BROKEN = 'broken',
}

export enum ProjectStatus {
  IDEA = 'idea',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  ARCHIVED = 'archived',
}

export enum MaintenanceType {
  MAINTENANCE = 'maintenance',
  REPAIR = 'repair',
  CALIBRATION = 'calibration',
}

export enum ItemType {
  COMPONENT = 'component',
  CONSUMABLE = 'consumable',
  EQUIPMENT = 'equipment',
}
