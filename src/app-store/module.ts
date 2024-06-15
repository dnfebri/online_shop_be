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
import { MembershipModule } from './membership/membership.module';
import { PaymentModule } from './payment/payment.module';
import { FlashSaleModule } from './flash-sale/flash-sale.module';
import { SliderBannersModule } from './slider-banners/slider-banners.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { UpdateFeaturesModule } from './update-features/update-features.module';
import { CoinReedemModule } from './coin-reedem/coin-reedem.module';
import { CoinRewardsModule } from './coin-rewards/coin-rewards.module';
import { CoinModule } from './coin/coin.module';
import { CoinRewardCategoryModule } from './coin-reward-category/coin-reward-category.module';
import { FiltersComponentModule } from './filters-component/filters-component.module';

export const StoreModules = [
  RegionModule,
  AddressModule,
  ProductModule,
  FiltersComponentModule,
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
  PaymentModule,
  FlashSaleModule,

  SliderBannersModule,

  DashboardModule,
  UpdateFeaturesModule,

  CoinRewardCategoryModule,
  CoinReedemModule,
  CoinRewardsModule,
  CoinModule,
];
