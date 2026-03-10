import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { DatabaseModule } from './database/database.module';
import { CategoriesModule } from './categories/categories.module';
import { LocationsModule } from './locations/locations.module';
import { ComponentsModule } from './components/components.module';

@Module({
  imports: [DatabaseModule, CategoriesModule, LocationsModule, ComponentsModule],
  controllers: [AppController],
})
export class AppModule {}
