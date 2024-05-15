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
import { AllConfigType } from '../shared/config/config.type';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { VendorModule } from 'src/vendor/vendor.module';
import { CacheModule } from '@nestjs/cache-manager';
import { SettingModule } from 'src/core/setting/setting.module';
import { AppCacheModule } from 'src/core/cache/cache.module';
import type { RedisClientOptions } from 'redis';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { APP_GUARD } from '@nestjs/core';
import { RolesGuard } from 'src/shared/guards/role.guard';
import { BackofficeModules } from 'src/app-backoffice/module';
import { StoreModules } from 'src/app-store/module';
import { WebhookModule } from 'src/webhook/webhook.module';
import { ScheduleModule } from '@nestjs/schedule';
import { TasksModule } from 'src/task/task.module';
import { SocketModule } from 'src/socket/socket.module';
import { BackLinkModules } from 'src/app-backlink/module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TasksModule,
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
      useFactory: () => ({
        isGlobal: true,
        store: require('cache-manager-redis-store'),
        host: process.env.CACHE_HOST,
        max: Number(process.env.CACHE_MAX),
        ttl: Number(process.env.CACHE_TTL),
        port: Number(process.env.CACHE_PORT),
        auth_pass: process.env.CACHE_PASS,
        db: Number(process.env.CACHE_DB),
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
    ...BackLinkModules,
    WebhookModule,
    VendorModule,
    AppCacheModule,
    FilesModule,
    SettingModule,
    SocketModule,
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
