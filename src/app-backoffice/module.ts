import { AuthAdminModule } from 'src/auth/auth-admin.module';
import { AdminModule } from './admin/admin.module';
import { CategoriesModule } from './categories/categories.module';
import { NotificationTemplateModule } from './notification-template/notifications-template.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { ProductVariantsModule } from './product-variants/product-variants.module';
import { ProductsModule } from './product/products.module';
import { RoleModule } from './role/role.module';
import { ShippingsModule } from './shippings/shippings.module';
import { FilesModule } from 'src/core/file/file.module';
import { SettingModule } from 'src/core/setting/setting.module';

export const BackofficeModules = [
  AuthAdminModule,
  AdminModule,
  CategoriesModule,
  NotificationTemplateModule,
  OrdersModule,
  PaymentsModule,
  ProductsModule,
  ProductVariantsModule,
  RoleModule,
  ShippingsModule,
  FilesModule,
  SettingModule,
];
