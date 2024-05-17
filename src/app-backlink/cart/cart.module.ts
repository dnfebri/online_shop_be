import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cart } from 'src/entities/cart.entity';
import { ProductModule } from 'src/app-store/product/product.module';
import { ProductVariantModule } from 'src/app-store/product-variant/product-variant.module';
import { FlashSaleModule } from 'src/app-store/flash-sale/flash-sale.module';
import { OrderModule } from 'src/app-store/order/order.module';
@Module({
  imports: [
    TypeOrmModule.forFeature([Cart]),
    ProductModule,
    ProductVariantModule,
    FlashSaleModule,
    OrderModule,
  ],
  providers: [CartService],
  controllers: [CartController],
  exports: [CartService],
})
export class CartModule {}
