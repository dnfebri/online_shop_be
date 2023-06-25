import { Module } from '@nestjs/common';
import { AuthUserService } from './auth-user.service';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AnonymousStrategy } from './strategies/anonymous.strategy';
import { UsersModule } from 'src/app-store/user/user.module';
import { MailModule } from 'src/core/mail/mail.module';
import { IsExist } from 'src/shared/validators/is-exists.validator';
import { IsNotExist } from 'src/shared/validators/is-not-exists.validator';
import { AuthListener } from './listeners';
import { AdminModule } from 'src/app-backoffice/admin/admin.module';
import { AuthUserController } from './auth-user.controller';
import { AuthAdminController } from './auth-admin.controller';
import { AuthAdminService } from './auth-admin.service';
import { NotificationTemplateModule } from 'src/app-backoffice/notification-template/notifications-template.module';
import { JWTAdminStrategy } from './strategies/jwt-admin.strategy';
import { JWTUserStrategy } from './strategies/jwt-user.strategy';

@Module({
  imports: [
    AdminModule,
    UsersModule,
    PassportModule,
    MailModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('auth.secret'),
        signOptions: {
          expiresIn: configService.get('auth.sessionExpires'),
        },
      }),
    }),
    NotificationTemplateModule,
  ],
  controllers: [AuthAdminController, AuthUserController],
  providers: [
    IsExist,
    IsNotExist,
    AuthAdminService,
    AuthUserService,
    JWTAdminStrategy,
    JWTUserStrategy,
    AnonymousStrategy,
    ...AuthListener,
  ],
  exports: [AuthAdminService, AuthUserService],
})
export class AuthModule {}
