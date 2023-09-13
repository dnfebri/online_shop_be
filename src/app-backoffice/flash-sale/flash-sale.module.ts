import { Module } from '@nestjs/common';
import { FlashSaleController } from './flash-sale.controller';
import { FlashSaleService } from './flash-sale.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FlashSale } from 'src/entities/flash-sale.entity';
import { ProductsModule } from '../product/products.module';
import { AdminLogModule } from '../admin-log/admin-log.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([FlashSale]),
    ProductsModule,
    AdminLogModule,
    FlashSaleModule,
  ],
  controllers: [FlashSaleController],
  providers: [FlashSaleService],
  exports: [FlashSaleService],
})
export class FlashSaleModule {}
