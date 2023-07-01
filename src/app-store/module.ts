import { AddressModule } from './address/address.module';
import { BalanceModule } from './balance/balance.module';
import { CartModule } from './cart/cart.module';
import { CategoryModule } from './category/category.module';
import { ProductModule } from './product/product.module';
import { ProductVariantModule } from './product-variant/product-variant.module';
import { ReferralModule } from './referral/referral.module';
import { RegionModule } from './region/region.module';
import { UsersModule } from './user/user.module';
import { WithdrawModule } from './withdraw/withdraw.module';
import { CheckoutModule } from './checkout/checkout.module';
import { OrderModule } from './order/order.module';
import { OrderItemModule } from './order-item/order-item.module';
import { OrderPaymentModule } from './order-payment/order-payment.module';
import { OrderShippingModule } from './order-shipping/order-shipping.module';
import { MembershipModule } from './membership/membership.module';
import { PaymentModule } from './payment/payment.module';

export const StoreModules = [
  RegionModule,
  AddressModule,
  ProductModule,
  CartModule,
  CheckoutModule,
  OrderModule,
  MembershipModule,
  BalanceModule,
  WithdrawModule,

  CategoryModule,
  ProductVariantModule,
  ReferralModule,
  UsersModule,
  OrderItemModule,
  OrderPaymentModule,
  OrderShippingModule,
  PaymentModule,
];
