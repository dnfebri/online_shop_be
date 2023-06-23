import {
  ConflictException,
  ForbiddenException,
  HttpStatus,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '../entities/user.entity';
import { AuthEmailLoginDto } from './dto/auth-email-login.dto';
import { AuthUpdateDto } from './dto/auth-update.dto';
import { randomStringGenerator } from '@nestjs/common/utils/random-string-generator.util';
import { AuthProvidersEnum } from '../enums/auth-providers.enum';
import { SocialInterface } from 'src/auth-socials/interfaces/social.interface';
import { AuthRegisterLoginDto } from './dto/auth-register-login.dto';
import { UsersService } from 'src/app-store/user/users.service';
import { NullableType } from '../shared/types/nullable.type';
import { LoginResponseType } from '../shared/types/auth/login-response.type';
import { CacheService } from 'src/core/cache/cache.service';
import { CACHE_KEY_AUTH } from 'src/shared/constants';
import { formatString } from 'src/shared/utils/string';
import authConfig from 'src/shared/config/auth.config';
import { ConfigType } from '@nestjs/config';
import { parseTimeToSeconds } from 'src/shared/utils/date';
import { createHash } from 'crypto';
import { compare } from 'bcryptjs';
import { ErrorException } from 'src/shared/exceptions/error.exception';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AUTH_EVENT } from 'src/shared/constants/events/auth';
import { UserRegisteredEvent } from './events/user-registered.event';
import { UserActivatedEvent } from './events';
import { UserStatus } from 'src/enums';
import { AdminService } from 'src/app-backoffice/admin/admin.service';
import { Admin } from 'src/entities/admin.entity';

@Injectable()
export class AuthService {
  constructor(
    @Inject(authConfig.KEY)
    private config: ConfigType<typeof authConfig>,
    private jwtService: JwtService,
    private usersService: UsersService,
    private adminService: AdminService,
    private cacheService: CacheService,
    private eventEmitter: EventEmitter2,
  ) {}

  generateHash(): string {
    return createHash('sha256').update(randomStringGenerator()).digest('hex');
  }

  async register(dto: AuthRegisterLoginDto): Promise<void> {
    const user = await this.usersService.create({
      ...dto,
    });
    // TODO create OTP
    // Notify user has been registered
    this.eventEmitter.emit(
      AUTH_EVENT.AUTH_REGISTERED,
      new UserRegisteredEvent(user),
    );
  }

  async validateAdminLogin(
    loginDto: AuthEmailLoginDto,
  ): Promise<LoginResponseType<Admin>> {
    const user = await this.adminService.findOne({
      email: loginDto.email,
    });

    if (!user) {
      throw new ErrorException(
        {
          email: 'notFound',
        },
        HttpStatus.NOT_FOUND,
      );
    }

    const isValidPassword = await compare(loginDto.password, user.password);

    if (!isValidPassword) {
      throw new ErrorException(
        {
          password: 'incorrectPassword',
        },
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }

    const token = this.jwtService.sign({
      id: user.id,
    });

    await this.cacheService.set(
      formatString(CACHE_KEY_AUTH.SESSION, user.id),
      true,
      parseTimeToSeconds(this.config.sessionExpires ?? '1h'),
    );

    return { token, user };
  }

  async validateUserLogin(
    loginDto: AuthEmailLoginDto,
  ): Promise<LoginResponseType<User>> {
    const user = await this.usersService.findOne({
      email: loginDto.email,
    });

    if (!user) {
      throw new ErrorException(
        {
          email: 'notFound',
        },
        HttpStatus.NOT_FOUND,
      );
    }

    if (user.provider !== AuthProvidersEnum.local) {
      throw new ErrorException(
        {
          email: `needLoginViaProvider:${user.provider}`,
        },
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }

    const isValidPassword = await compare(loginDto.password, user.password);

    if (!isValidPassword) {
      throw new ErrorException(
        {
          password: 'incorrectPassword',
        },
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }

    switch (user.status) {
      case UserStatus.NEW:
        await user.save();

        throw new ForbiddenException(
          `User is not active yet, we've already send link verification`,
        );
      case UserStatus.INACTIVE:
        throw new ForbiddenException(
          `User is inactive, please contact administrator for activation`,
        );
    }

    const token = this.jwtService.sign({
      id: user.id,
    });

    await this.cacheService.set(
      formatString(CACHE_KEY_AUTH.SESSION, user.id),
      true,
      parseTimeToSeconds(this.config.sessionExpires ?? '1h'),
    );

    return { token, user };
  }

  async validateSocialLogin(
    authProvider: string,
    socialData: SocialInterface,
  ): Promise<LoginResponseType<User>> {
    let user: NullableType<User>;
    const socialEmail = socialData.email?.toLowerCase();

    const userByEmail = await this.usersService.findOne({
      email: socialEmail,
    });

    user = await this.usersService.findOne({
      social_id: socialData.id,
      provider: authProvider,
    });

    if (user) {
      if (socialEmail && !userByEmail) {
        user.email = socialEmail;
      }
      await this.usersService.update(user.id, user);
    } else if (userByEmail) {
      user = userByEmail;
    } else {
      user = await this.usersService.create({
        email: socialEmail ?? null,
        name:
          socialData.firstName ?? socialEmail ?? '' + socialData.lastName ?? '',
        social_id: socialData.id,
        provider: authProvider,
        phone: '',
        status: UserStatus.ACTIVE,
      });

      user = await this.usersService.findOne({
        id: user.id,
      });
    }

    if (!user) {
      throw new ErrorException(
        {
          user: 'userNotFound',
        },
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }

    const token = this.jwtService.sign({
      id: user.id,
    });

    await this.cacheService.set(
      formatString(CACHE_KEY_AUTH.SESSION, user.id),
      true,
      parseTimeToSeconds(this.config.sessionExpires ?? '1h'),
    );

    return {
      token,
      user,
    };
  }

  async confirmation(otp: string): Promise<void> {
    const user = await this.usersService.findOne({});
    console.log(otp);
    // TODO validate OTP

    if (!user) {
      throw new UnauthorizedException('Token is invalid');
    }

    if (user.status === UserStatus.ACTIVE) {
      throw new ConflictException('User is already active');
    }

    user.status = UserStatus.ACTIVE;
    user.activated_at = new Date();
    await user.save();
    // Notify user has been activate account
    this.eventEmitter.emit(
      AUTH_EVENT.AUTH_ACTIVATED,
      new UserActivatedEvent(user),
    );
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await this.usersService.findOne({
      email,
    });

    if (!user) {
      throw new ErrorException(
        {
          email: 'emailNotExists',
        },
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }

    await user.save();

    // TODO create OTP

    this.eventEmitter.emit(
      AUTH_EVENT.AUTH_ACTIVATED,
      new UserActivatedEvent(user),
    );
  }

  async resetPasswordVerify(otp: string): Promise<void> {
    const user = await this.usersService.findOne({});
    // TODO validate OTP
    console.log(otp);

    if (!user) {
      throw new UnauthorizedException('Token is expires / invalid');
    }
    await user.save();
    // TODO remove alll session
  }

  async resetPassword(otp: string, password: string): Promise<void> {
    const user = await this.usersService.findOne({});
    // TODO validate OTP
    console.log(otp);

    if (!user) {
      throw new UnauthorizedException('Token is expires / invalid');
    }
    user.password = password;
    await user.save();
    // TODO remove alll session
  }

  async me(user: User): Promise<NullableType<User>> {
    return this.usersService.findOne({
      id: user.id,
    });
  }

  async adminDetail(id: string): Promise<NullableType<Admin>> {
    return this.adminService.findOne({
      id,
    });
  }

  async update(
    user: User,
    userDto: AuthUpdateDto,
  ): Promise<NullableType<User>> {
    if (userDto.password) {
      if (userDto.currentPassword) {
        const currentUser = await this.usersService.findOne({
          id: user.id,
        });

        if (!currentUser) {
          throw new ErrorException(
            {
              user: 'userNotFound',
            },
            HttpStatus.UNPROCESSABLE_ENTITY,
          );
        }

        const isValidCurrentPassword = await compare(
          userDto.currentPassword,
          currentUser.password,
        );

        if (!isValidCurrentPassword) {
          throw new ErrorException(
            {
              currentPassword: 'incorrectCurrentPassword',
            },
            HttpStatus.UNPROCESSABLE_ENTITY,
          );
        }
      } else {
        throw new ErrorException(
          {
            currentPassword: 'missingCurrentPassword',
          },
          HttpStatus.UNPROCESSABLE_ENTITY,
        );
      }
    }

    await this.usersService.update(user.id, userDto);

    return this.usersService.findOne({
      id: user.id,
    });
  }

  async logout(token: string): Promise<void> {
    await this.cacheService.remove(formatString(CACHE_KEY_AUTH.SESSION, token));
  }
}
