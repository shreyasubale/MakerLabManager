import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import * as QRCode from 'qrcode';
import { eq } from 'drizzle-orm';
import { LocationsRepository } from './locations.repository';
import { DATABASE_TOKEN, DatabaseType } from '../database/database.provider';
import { components, consumables, equipment } from '../database/schema';
import type {
  CreateLocationDto,
  UpdateLocationDto,
  LocationResponseDto,
  LocationContentsDto,
} from '@makerlabmanager/shared';

@Injectable()
export class LocationsService {
  constructor(
    private readonly repository: LocationsRepository,
    @Inject(DATABASE_TOKEN) private db: DatabaseType,
  ) {}

  async findAll() {
    return this.repository.findAll();
  }

  async findTree(): Promise<LocationResponseDto[]> {
    const all = await this.repository.findAll();
    const map = new Map<string, LocationResponseDto>();
    const roots: LocationResponseDto[] = [];

    for (const loc of all) {
      map.set(loc.id, { ...loc, children: [] });
    }

    for (const loc of map.values()) {
      if (loc.parentId && map.has(loc.parentId)) {
        map.get(loc.parentId)!.children!.push(loc);
      } else {
        roots.push(loc);
      }
    }

    return roots;
  }

  async findOne(id: string) {
    const location = await this.repository.findById(id);
    if (!location) throw new NotFoundException(`Location ${id} not found`);
    return location;
  }

  async create(dto: CreateLocationDto) {
    const location = await this.repository.create(dto);
    const qrCode = await this.generateQrCode(location.id);
    return this.repository.updateQrCode(location.id, qrCode);
  }

  async update(id: string, dto: UpdateLocationDto) {
    await this.findOne(id);
    return this.repository.update(id, dto);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.repository.remove(id);
  }

  async getContents(id: string): Promise<LocationContentsDto> {
    const location = await this.findOne(id);

    const locationComponents = await this.db
      .select({
        id: components.id,
        name: components.name,
        quantity: components.quantity,
        value: components.value,
      })
      .from(components)
      .where(eq(components.locationId, id));

    const locationConsumables = await this.db
      .select({
        id: consumables.id,
        name: consumables.name,
        quantity: consumables.quantity,
        unit: consumables.unit,
      })
      .from(consumables)
      .where(eq(consumables.locationId, id));

    const locationEquipment = await this.db
      .select({
        id: equipment.id,
        name: equipment.name,
        status: equipment.status,
      })
      .from(equipment)
      .where(eq(equipment.locationId, id));

    return {
      location: location as LocationResponseDto,
      components: locationComponents,
      consumables: locationConsumables,
      equipment: locationEquipment,
    };
  }

  async getQrSvg(id: string): Promise<string> {
    await this.findOne(id);
    const url = `/locations/${id}`;
    return QRCode.toString(url, { type: 'svg' });
  }

  private async generateQrCode(locationId: string): Promise<string> {
    const url = `/locations/${locationId}`;
    return QRCode.toDataURL(url, { width: 200 });
  }
}
