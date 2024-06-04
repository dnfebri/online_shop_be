import { Module } from '@nestjs/common';
import { PurchaseService } from './purchase.service';
import { PurchaseController } from './purchase.controller';
import { ProductsModule } from '../product/products.module';

@Module({
  imports: [ProductsModule],
  providers: [PurchaseService],
  controllers: [PurchaseController],
})
export class PurchaseModule {}
