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

export const storeModule = [
  AddressModule,
  BalanceModule,
  CartModule,
  CategoryModule,
  ProductModule,
  ProductVariantModule,
  ReferralModule,
  RegionModule,
  UsersModule,
  WithdrawModule,
];
