import { Module } from '@nestjs/common';
import { GuestService } from './guest.service';
import { GuestController } from './guest.controller';
import { UserModule } from '../user/user.module';
import { ProductModule } from 'src/app-store/product/product.module';
import { CartModule } from 'src/app-store/cart/cart.module';
import { AddressModule } from 'src/app-store/address/address.module';
import { CheckoutModule } from 'src/app-store/checkout/checkout.module';
import { OrderModule } from 'src/app-store/order/order.module';
import { AuthUserModule } from 'src/auth/auth-user.module';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    UserModule,
    ProductModule,
    CartModule,
    AddressModule,
    CheckoutModule,
    OrderModule,
    JwtModule,
    AuthUserModule,
  ],
  providers: [GuestService],
  controllers: [GuestController],
})
export class GuestModule {}
