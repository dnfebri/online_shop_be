import { Module } from '@nestjs/common';
import { FiltersComponentController } from './filters-component.controller';
import { BrandModule } from 'src/app-backoffice/brand/brand.module';
import { CategoriesModule } from 'src/app-backoffice/categories/categories.module';

@Module({
  imports: [BrandModule, CategoriesModule],
  controllers: [FiltersComponentController],
})
export class FiltersComponentModule {}
