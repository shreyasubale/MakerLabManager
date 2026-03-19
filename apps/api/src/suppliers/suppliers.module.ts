import { Module } from '@nestjs/common';
import { SuppliersController } from './suppliers.controller';
import { SuppliersService } from './suppliers.service';
import { RobuAdapter } from './adapters/robu.adapter';
import { ElectronicscompAdapter } from './adapters/electronicscomp.adapter';

@Module({
  controllers: [SuppliersController],
  providers: [SuppliersService, RobuAdapter, ElectronicscompAdapter],
  exports: [SuppliersService],
})
export class SuppliersModule {}
