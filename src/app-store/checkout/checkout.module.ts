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
import { AddressModule } from '../address/address.module';
import { PaymentModule } from '../payment/payment.module';
import { OrderItemModule } from '../order-item/order-item.module';

@Module({
  imports: [
    PaymentsModule,
    CartModule,
    UsersModule,
    OrderModule,
    OrderItemModule,
    OrderPaymentModule,
    OrderShippingModule,
    BalanceModule,
    AddressModule,
    PaymentModule,
  ],
  controllers: [CheckoutController],
  providers: [CheckoutService],
  exports: [CheckoutService],
})
export class CheckoutModule {}
