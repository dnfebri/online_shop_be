import { Module } from '@nestjs/common';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';
import { PaymentsModule } from 'src/app-backoffice/payments/payments.module';
import { CartModule } from '../cart/cart.module';
import { UsersModule } from '../user/user.module';
import { BalanceModule } from '../balance/balance.module';
import { AddressModule } from '../address/address.module';
import { PaymentModule } from '../payment/payment.module';
import { ReferralModule } from '../referral/referral.module';
import { SocketModule } from 'src/socket/socket.module';
import { CoinModule } from 'src/app-backoffice/coin/coin.module';
import { BrandModule } from 'src/app-backoffice/brand/brand.module';

@Module({
  imports: [
    PaymentsModule,
    CartModule,
    UsersModule,
    BalanceModule,
    AddressModule,
    PaymentModule,
    ReferralModule,
    SocketModule,
    CoinModule,
    BrandModule,
  ],
  controllers: [CheckoutController],
  providers: [CheckoutService],
  exports: [CheckoutService],
})
export class CheckoutModule {}
