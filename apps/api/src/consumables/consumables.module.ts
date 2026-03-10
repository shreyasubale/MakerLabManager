import { Module } from '@nestjs/common';
import { ConsumablesController } from './consumables.controller';
import { ConsumablesService } from './consumables.service';
import { ConsumablesRepository } from './consumables.repository';

@Module({
  controllers: [ConsumablesController],
  providers: [ConsumablesService, ConsumablesRepository],
  exports: [ConsumablesService],
})
export class ConsumablesModule {}
