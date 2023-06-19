import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductVariants } from './entities/product-variant.entity';
import { ProductVariantsService } from './product-variants.service';
import { ProductVariantsController } from './product-variants.contoller';

@Module({
  imports: [TypeOrmModule.forFeature([ProductVariants])],
  controllers: [ProductVariantsController],
  providers: [ProductVariantsService],
})
export class ProductVariantsModule {}
