import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { ProductService } from './products.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from 'src/entities/product.entity';
import { CategoriesModule } from '../categories/categories.module';
import { AdminLogModule } from '../admin-log/admin-log.module';
import { SubCategoryModule } from '../sub-category/sub-category.module';
import { SubSubCategoryModule } from '../sub-sub-category/sub-sub-category.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product]),
    CategoriesModule,
    SubCategoryModule,
    SubSubCategoryModule,
    AdminLogModule,
  ],
  controllers: [ProductsController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductsModule {}
