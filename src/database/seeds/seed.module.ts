import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import appConfig from 'src/shared/config/app.config';
import databaseConfig from 'src/shared/config/database.config';
import { DataSource, DataSourceOptions } from 'typeorm';
import { TypeOrmConfigService } from '../typeorm-config.service';
import { UserSeedModule } from './user/user-seed.module';

import { AdminSeedModule } from './admin/admin-seed.module';
import { CategorySeedModule } from './category/category-seed.module';
import { ProductSeedModule } from './product/product-seed.module';
import { ProductVariantSeedModule } from './product-variant/product-variant-seed.module';

import { NotificationTemplateSeedModule } from './notification-template/notification-template-seed.module';

import { PaymentSeedModule } from './payment/payment-seed.module';
import { SubCategorySeedModule } from './sub-category/sub-category-seed.module';
import { SubSubCategorySeedModule } from './sub-sub-category/sub-sub-category-seed.module';
import { AddressSeedModule } from './address/address-seed.module';
import { OrderSeedModule } from './order/order-seed.module';

@Module({
  imports: [
    PaymentSeedModule,
    NotificationTemplateSeedModule,
    AdminSeedModule,
    UserSeedModule,
    CategorySeedModule,
    SubCategorySeedModule,
    SubSubCategorySeedModule,
    ProductSeedModule,
    AddressSeedModule,
    ProductVariantSeedModule,
    OrderSeedModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, appConfig],
      envFilePath: ['.env'],
    }),
    TypeOrmModule.forRootAsync({
      useClass: TypeOrmConfigService,
      dataSourceFactory: async (options: DataSourceOptions) => {
        return new DataSource(options).initialize();
      },
    }),
  ],
})
export class SeedModule {}
