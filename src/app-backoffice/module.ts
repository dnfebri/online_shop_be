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

export const BackofficeModules = [
  AuthAdminModule,
  AdminModule,
  RoleModule,
  CategoriesModule,
  OrdersModule,
  PaymentsModule,
  ProductsModule,
  ProductVariantsModule,
  RoleModule,
  FilesModule,
  SettingModule,
  NotificationTemplateModule,
  UserBackofficeModule,
];
