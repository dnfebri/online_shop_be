import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductSeedService } from './product-seed.service';
import { Product } from 'src/entities/product.entity';
import { Brand } from 'src/entities/brand.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Product, Brand])],
  providers: [ProductSeedService],
  exports: [ProductSeedService],
})
export class ProductSeedModule {}
