import { Module } from '@nestjs/common';
import { ProductBundlingController } from './product-bundling.controller';
import { ProductBundlingService } from './product-bundling.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from 'src/entities/product.entity';
import { CategoriesModule } from '../categories/categories.module';
import { SubCategoryModule } from '../sub-category/sub-category.module';
import { SubSubCategoryModule } from '../sub-sub-category/sub-sub-category.module';
import { ProductsModule } from '../product/products.module';
import { BrandModule } from '../brand/brand.module';
import { AdminLogModule } from '../admin-log/admin-log.module';

@Module({
  imports: [
    CategoriesModule,
    SubCategoryModule,
    ProductsModule,
    SubSubCategoryModule,
    BrandModule,
    AdminLogModule,
    TypeOrmModule.forFeature([Product]),
  ],
  controllers: [ProductBundlingController],
  providers: [ProductBundlingService],
  exports: [ProductBundlingService],
})
export class ProductBundlingModule {}
