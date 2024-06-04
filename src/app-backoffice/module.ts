import { AuthAdminModule } from 'src/auth/auth-admin.module';
import { AdminModule } from './admin/admin.module';
import { CategoriesModule } from './categories/categories.module';
import { NotificationTemplateModule } from './notification-template/notifications-template.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { ProductVariantsModule } from './product-variants/product-variants.module';
import { ProductsModule } from './product/products.module';
import { RoleModule } from './role/role.module';
import { FilesModule } from 'src/core/file/file.module';
import { SettingModule } from 'src/core/setting/setting.module';
import { UserBackofficeModule } from './user/user.module';
import { BalanceModule } from './balance/balance.module';
import { RewardModule } from './reward/reward.module';
import { WithdrawModule } from './withdraw/withdraw.module';
import { AdminLogModule } from './admin-log/admin-log.module';
import { SubCategoryModule } from './sub-category/sub-category.module';
import { SubSubCategoryModule } from './sub-sub-category/sub-sub-category.module';
import { PusherModule } from './pusher/pusher.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { DashboardNotificationModule } from './dashboard-notification/dashboard-notification.module';
import { FlashSaleModule } from './flash-sale/flash-sale.module';
import { WidgetTopAffiliateModule } from './widget-top-affiliate/widget-top-affiliate.module';
import { SliderBannerModule } from './slider-banner/slider-banner.module';
import { UpdateFeaturesModule } from './update-features/update-features.module';
import { BrandModule } from './brand/brand.module';
import { ProductBundlingModule } from './product-bundling/product-bundling.module';
import { BroadcastModule } from './broadcast/broadcast.module';
import { CoinSettingsModule } from './coin-settings/coin-settings.module';
import { CoinRewardCategoryModule } from './coin-reward-category/coin-reward-category.module';
import { CoinModule } from './coin/coin.module';
import { CoinReedemsModule } from './coin-reedems/coin-reedems.module';
import { CoinRewardsModule } from './coin-rewards/coin-rewards.module';
import { CoinEventModule } from './coin-event/coin-event.module';
import { MembershipUserModule } from './membership-user/membership-user.module';
import { PurchaseModule } from './purchase/purchase.module';

export const BackofficeModules = [
  AuthAdminModule,
  AdminModule,
  RoleModule,
  PaymentsModule,
  CategoriesModule,
  ProductsModule,
  ProductBundlingModule,
  ProductVariantsModule,
  OrdersModule,
  RoleModule,
  FilesModule,
  SettingModule,
  NotificationTemplateModule,
  UserBackofficeModule,
  MembershipUserModule,
  BalanceModule,
  RewardModule,
  WithdrawModule,
  AdminLogModule,
  SubCategoryModule,
  SubSubCategoryModule,
  PusherModule,
  DashboardModule,
  DashboardNotificationModule,
  FlashSaleModule,
  WidgetTopAffiliateModule,
  SliderBannerModule,
  UpdateFeaturesModule,
  BrandModule,
  BroadcastModule,
  CoinSettingsModule,
  CoinRewardCategoryModule,
  CoinModule,
  CoinReedemsModule,
  CoinRewardsModule,
  CoinEventModule,
  PurchaseModule,
];
