import { Module } from '@nestjs/common';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { PaymentsModule } from 'src/app-backoffice/payments/payments.module';
import { CartModule } from '../cart/cart.module';
import { OrderPaymentModule } from '../order-payment/order-payment.module';
import { OrderShippingModule } from '../order-shipping/order-shipping.module';
import { UsersModule } from '../user/user.module';
import { OrderModule } from '../order/order.module';
import { BalanceModule } from '../balance/balance.module';

@Module({
  imports: [
    PaymentsModule,
    CartModule,
    UsersModule,
    OrderModule,
    OrderPaymentModule,
    OrderShippingModule,
    BalanceModule,
  ],
  controllers: [CheckoutController],
  providers: [CheckoutService],
  exports: [CheckoutService],
})
export class CheckoutModule {}
