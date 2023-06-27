import { Module } from '@nestjs/common';
import { UsersModule } from '../app-store/user/user.module';
import { FilesModule } from '../core/file/file.module';
import { AuthModule } from '../auth/auth.module';
import databaseConfig from '../shared/config/database.config';
import authConfig from '../shared/config/auth.config';
import appConfig from '../shared/config/app.config';
import mailConfig from '../shared/config/mail.config';
import fileConfig from '../shared/config/file.config';
import facebookConfig from '../shared/config/facebook.config';
import googleConfig from '../shared/config/google.config';
import appleConfig from '../shared/config/apple.config';
import cacheConfig from 'src/shared/config/cache.config';
import * as path from 'path';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthAppleModule } from '../auth-socials/auth-apple/auth-apple.module';
import { AuthFacebookModule } from '../auth-socials/auth-facebook/auth-facebook.module';
import { AuthGoogleModule } from '../auth-socials/auth-google/auth-google.module';
import { I18nModule } from 'nestjs-i18n/dist/i18n.module';
import { HeaderResolver } from 'nestjs-i18n';
import { TypeOrmConfigService } from '../database/typeorm-config.service';
import { MailConfigService } from '../core/mail/mail-config.service';
import { MailModule } from '../core/mail/mail.module';
import { DataSource, DataSourceOptions } from 'typeorm';
import { AllConfigType, CacheConfig } from '../shared/config/config.type';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { VendorModule } from 'src/vendor/vendor.module';
import { CacheModule } from '@nestjs/cache-manager';
import { SettingModule } from 'src/core/setting/setting.module';
import { AppCacheModule } from 'src/core/cache/cache.module';
import type { RedisClientOptions } from 'redis';
import { AdminModule } from 'src/app-backoffice/admin/admin.module';
import { RoleModule } from 'src/app-backoffice/role/role.module';
import { UserBackofficeModule } from 'src/app-backoffice/user/user.module';
import { ProductsModule } from 'src/app-backoffice/product/products.module';
import { ProductVariantsModule } from 'src/app-backoffice/product-variants/product-variants.module';
import { CategoriesModule } from 'src/app-backoffice/categories/categories.module';
import { ShippingsModule } from 'src/app-backoffice/shippings/shippings.module';
import { PaymentsModule } from 'src/app-backoffice/payments/payments.module';
import { AddressModule } from 'src/app-store/address/address.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { RegionModule } from 'src/app-store/region/region.module';
import { CartModule } from 'src/app-store/cart/cart.module';
import { CategoryModule } from 'src/app-store/category/category.module';
import { ProductModule } from 'src/app-store/product/product.module';
import { OrdersModule } from 'src/app-backoffice/orders/orders.module';
import { NotificationTemplateModule } from 'src/app-backoffice/notification-template/notifications-template.module';
import { APP_GUARD } from '@nestjs/core';
import { RolesGuard } from 'src/shared/guards/role.guard';
import { BalanceModule } from 'src/app-store/balance/balance.module';
import { WithdrawModule } from 'src/app-store/withdraw/withdraw.module';

const BackofficeModules = [
  AdminModule,
  RoleModule,
  UserBackofficeModule,
  CategoriesModule,
  ProductsModule,
  ProductVariantsModule,
  ShippingsModule,
  PaymentsModule,
  NotificationTemplateModule,
  OrdersModule,
];

const StoreModules = [
  CategoryModule,
  ProductModule,
  CartModule,
  RegionModule,
  AddressModule,
  BalanceModule,
  WithdrawModule,
];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        databaseConfig,
        authConfig,
        appConfig,
        mailConfig,
        fileConfig,
        facebookConfig,
        googleConfig,
        appleConfig,
        cacheConfig,
      ],
      envFilePath: ['.env'],
    }),
    EventEmitterModule.forRoot({
      global: true,
      verboseMemoryLeak: true,
    }),
    CacheModule.registerAsync<RedisClientOptions>({
      isGlobal: true,
      useFactory: (configService: ConfigService<CacheConfig>) => ({
        isGlobal: true,
        store: require('cache-manager-redis-store'),
        host: configService.get('host'),
        max: configService.get('max'),
        ttl: configService.get('ttl'),
        port: configService.get('port'),
        auth_pass: configService.get('auth_pass'),
        db: configService.get('db'),
      }),
      imports: [ConfigModule],
      inject: [ConfigService],
    }),
    I18nModule.forRootAsync({
      useFactory: (configService: ConfigService<AllConfigType>) => ({
        fallbackLanguage: configService.getOrThrow('app.fallbackLanguage', {
          infer: true,
        }),
        loaderOptions: {
          path: path.join(__dirname, '../i18n/'),
          watch: true,
          includeSubfolders: true,
        },
      }),
      resolvers: [
        {
          use: HeaderResolver,
          useFactory: (configService: ConfigService) => {
            return [configService.get('app.headerLanguage')];
          },
          inject: [ConfigService],
        },
      ],
      imports: [ConfigModule],
      inject: [ConfigService],
    }),
    TypeOrmModule.forRootAsync({
      useClass: TypeOrmConfigService,
      dataSourceFactory: async (options: DataSourceOptions) => {
        return new DataSource(options).initialize();
      },
    }),
    MailerModule.forRootAsync({
      useClass: MailConfigService,
    }),
    UsersModule,
    AuthModule,
    AuthFacebookModule,
    AuthGoogleModule,
    AuthAppleModule,
    MailModule,
    ...BackofficeModules,
    ...StoreModules,
    VendorModule,
    AppCacheModule,
    FilesModule,
    SettingModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
