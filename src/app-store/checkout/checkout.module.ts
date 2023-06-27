import { Module } from '@nestjs/common';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { PaymentsModule } from 'src/app-backoffice/payments/payments.module';
import { ShipperModule } from 'src/vendor/shipper/shipper.module';
import { CartModule } from '../cart/cart.module';
import { OrdersModule } from 'src/app-backoffice/orders/orders.module';

@Module({
  imports: [PaymentsModule, ShipperModule, CartModule, OrdersModule],
  controllers: [CheckoutController],
  providers: [CheckoutService],
  exports: [CheckoutService],
})
export class CheckoutModule {}
