import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { DatabaseModule } from './database/database.module';
import { CategoriesModule } from './categories/categories.module';
import { LocationsModule } from './locations/locations.module';
import { ComponentsModule } from './components/components.module';
import { ConsumablesModule } from './consumables/consumables.module';
import { EquipmentModule } from './equipment/equipment.module';
import { ProjectsModule } from './projects/projects.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { SearchModule } from './search/search.module';
import { ImportExportModule } from './import-export/import-export.module';

@Module({
  imports: [DatabaseModule, CategoriesModule, LocationsModule, ComponentsModule, ConsumablesModule, EquipmentModule, ProjectsModule, DashboardModule, SearchModule, ImportExportModule],
  controllers: [AppController],
})
export class AppModule {}
