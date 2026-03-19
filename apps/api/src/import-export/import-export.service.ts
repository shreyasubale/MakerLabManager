import { Inject, Injectable } from '@nestjs/common';
import { DATABASE_TOKEN, DatabaseType } from '../database/database.provider';
import { CsvParserService, type ParseResult } from './csv-parser.service';
import {
  locations,
  categories,
  components,
  consumables,
  equipment,
  projects,
  projectItems,
  maintenanceLogs,
  stockTransactions,
} from '../database/schema';

type ItemType = 'component' | 'consumable' | 'equipment' | 'location';

const CSV_TEMPLATES: Record<ItemType, string> = {
  component: 'name,categoryId,locationId,quantity,minQuantity,value,package,datasheetUrl,supplierPartNo\n',
  consumable: 'name,unit,categoryId,locationId,quantity,minQuantity,notes\n',
  equipment: 'name,description,status,locationId,manufacturer,model,purchaseDate,notes\n',
  location: 'name,type,description,parentId,qrCode\n',
};

@Injectable()
export class ImportExportService {
  constructor(
    @Inject(DATABASE_TOKEN) private db: DatabaseType,
    private readonly csvParser: CsvParserService,
  ) {}

  parseAndValidateCsv(csvString: string, type: ItemType): ParseResult {
    return this.csvParser.parse(csvString, type);
  }

  async importCsv(csvString: string, type: ItemType) {
    const { valid, errors } = this.csvParser.parse(csvString, type);

    if (valid.length === 0) {
      return { imported: 0, errors };
    }

    switch (type) {
      case 'component':
        await this.db.insert(components).values(
          valid.map((row) => ({
            name: row.name,
            categoryId: row.categoryId || null,
            locationId: row.locationId || null,
            quantity: row.quantity ? Number(row.quantity) : 0,
            minQuantity: row.minQuantity ? Number(row.minQuantity) : null,
            value: row.value || null,
            package: row.package || null,
            datasheetUrl: row.datasheetUrl || null,
            supplierPartNo: row.supplierPartNo || null,
          })),
        );
        break;

      case 'consumable':
        await this.db.insert(consumables).values(
          valid.map((row) => ({
            name: row.name,
            unit: row.unit,
            categoryId: row.categoryId || null,
            locationId: row.locationId || null,
            quantity: row.quantity ? Number(row.quantity) : 0,
            minQuantity: row.minQuantity ? Number(row.minQuantity) : null,
            notes: row.notes || null,
          })),
        );
        break;

      case 'equipment':
        await this.db.insert(equipment).values(
          valid.map((row) => ({
            name: row.name,
            description: row.description || null,
            status: (row.status as any) || 'available',
            locationId: row.locationId || null,
            manufacturer: row.manufacturer || null,
            model: row.model || null,
            purchaseDate: row.purchaseDate || null,
            notes: row.notes || null,
          })),
        );
        break;

      case 'location':
        await this.db.insert(locations).values(
          valid.map((row) => ({
            name: row.name,
            type: (row.type as any) || 'custom',
            description: row.description || null,
            parentId: row.parentId || null,
            qrCode: row.qrCode || null,
          })),
        );
        break;
    }

    return { imported: valid.length, errors };
  }

  async exportAll() {
    const [
      locationsData,
      categoriesData,
      componentsData,
      consumablesData,
      equipmentData,
      projectsData,
      projectItemsData,
      maintenanceLogsData,
      stockTransactionsData,
    ] = await Promise.all([
      this.db.select().from(locations),
      this.db.select().from(categories),
      this.db.select().from(components),
      this.db.select().from(consumables),
      this.db.select().from(equipment),
      this.db.select().from(projects),
      this.db.select().from(projectItems),
      this.db.select().from(maintenanceLogs),
      this.db.select().from(stockTransactions),
    ]);

    return {
      locations: locationsData,
      categories: categoriesData,
      components: componentsData,
      consumables: consumablesData,
      equipment: equipmentData,
      projects: projectsData,
      projectItems: projectItemsData,
      maintenanceLogs: maintenanceLogsData,
      stockTransactions: stockTransactionsData,
    };
  }

  async importJson(data: Awaited<ReturnType<ImportExportService['exportAll']>>) {
    // Clear in reverse FK dependency order
    await this.db.delete(stockTransactions);
    await this.db.delete(maintenanceLogs);
    await this.db.delete(projectItems);
    await this.db.delete(projects);
    await this.db.delete(components);
    await this.db.delete(consumables);
    await this.db.delete(equipment);
    await this.db.delete(categories);
    await this.db.delete(locations);

    // Insert in FK dependency order
    if (data.locations?.length) {
      await this.db.insert(locations).values(data.locations);
    }
    if (data.categories?.length) {
      await this.db.insert(categories).values(data.categories);
    }
    if (data.components?.length) {
      await this.db.insert(components).values(data.components);
    }
    if (data.consumables?.length) {
      await this.db.insert(consumables).values(data.consumables);
    }
    if (data.equipment?.length) {
      await this.db.insert(equipment).values(data.equipment);
    }
    if (data.projects?.length) {
      await this.db.insert(projects).values(data.projects);
    }
    if (data.projectItems?.length) {
      await this.db.insert(projectItems).values(data.projectItems);
    }
    if (data.maintenanceLogs?.length) {
      await this.db.insert(maintenanceLogs).values(data.maintenanceLogs);
    }
    if (data.stockTransactions?.length) {
      await this.db.insert(stockTransactions).values(data.stockTransactions);
    }

    return { success: true };
  }

  getTemplate(type: ItemType): string {
    return CSV_TEMPLATES[type];
  }
}
