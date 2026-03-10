import { Module } from '@nestjs/common';
import { ComponentsController } from './components.controller';
import { ComponentsService } from './components.service';
import { ComponentsRepository } from './components.repository';

@Module({
  controllers: [ComponentsController],
  providers: [ComponentsService, ComponentsRepository],
  exports: [ComponentsService],
})
export class ComponentsModule {}
