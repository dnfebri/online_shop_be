import { Module } from '@nestjs/common';
import { FiltersComponentController } from './filters-component.controller';
import { BrandModule } from 'src/app-backoffice/brand/brand.module';

@Module({
  imports: [BrandModule],
  controllers: [FiltersComponentController],
})
export class FiltersComponentModule {}
