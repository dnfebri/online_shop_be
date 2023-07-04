import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { IsExist } from 'src/shared/validators/is-exists.validator';
import { IsNotExist } from 'src/shared/validators/is-not-exists.validator';
import { UsersModule } from 'src/app-store/user/user.module';
import { AuthUserController } from './auth-user.controller';
import { JWTUserStrategy } from './strategies/jwt-user.strategy';
import { AnonymousStrategy } from './strategies/anonymous.strategy';
import { AuthUserService } from './auth-user.service';
import { PassportModule } from '@nestjs/passport';

@Module({
  imports: [
    UsersModule,
    PassportModule,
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
  controllers: [AuthUserController],
  providers: [
    IsExist,
    IsNotExist,
    AuthUserService,
    JWTUserStrategy,
    AnonymousStrategy,
  ],
  exports: [AuthUserService],
})
export class AuthUserModule {}
