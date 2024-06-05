import { Module } from '@nestjs/common';
import { PurchaseService } from './purchase.service';
import { PurchaseController } from './purchase.controller';
import { ProductsModule } from '../product/products.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
  imports: [ProductsModule, PaymentsModule],
  providers: [PurchaseService],
  controllers: [PurchaseController],
})
export class PurchaseModule {}
