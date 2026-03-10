import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { DatabaseModule } from './database/database.module';
import { CategoriesModule } from './categories/categories.module';

@Module({
  imports: [DatabaseModule, CategoriesModule],
  controllers: [AppController],
})
export class AppModule {}
