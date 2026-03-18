import { Module } from '@nestjs/common';
import { SuppliersController } from './suppliers.controller';
import { SuppliersService } from './suppliers.service';
import { RobuAdapter } from './adapters/robu.adapter';

@Module({
  controllers: [SuppliersController],
  providers: [SuppliersService, RobuAdapter],
  exports: [SuppliersService],
})
export class SuppliersModule {}
