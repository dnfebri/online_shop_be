import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductVariantSeedService } from './product-variant-seed.service';
import { ProductVariant } from 'src/entities/product-variant.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProductVariant])],
  providers: [ProductVariantSeedService],
  exports: [ProductVariantSeedService],
})
export class ProductVariantSeedModule {}
