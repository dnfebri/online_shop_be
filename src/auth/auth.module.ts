import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './strategies/jwt.strategy';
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
  ],
  controllers: [AuthAdminController, AuthUserController],
  providers: [
    IsExist,
    IsNotExist,
    AuthService,
    JwtStrategy,
    AnonymousStrategy,
    ...AuthListener,
  ],
  exports: [AuthService],
})
export class AuthModule {}
