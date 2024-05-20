import {
  ConflictException,
  ForbiddenException,
  HttpStatus,
  Inject,
  Injectable,
  UnauthorizedException,
  NotAcceptableException,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '../entities/user.entity';
import { AuthUpdateDto } from './dto/auth-update.dto';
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
import { ErrorException } from 'src/shared/exceptions/error.exception';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AUTH_EVENT } from 'src/shared/constants/events/auth';
import {
  UserRegisteredEvent,
  UserResetPasswordEvent,
  UserVerifiedEvent,
} from './events';
import { UserStatus } from 'src/enums';
import { Hotp, ValidTotpConfig, generateSecret } from 'time2fa';
import { generateHash } from 'src/shared/utils/random-string';
import { EasywaService } from 'src/vendor/easywa/easywa.service';
import { AuthUserLoginDto } from './dto/auth-user-login.dto';
import { compare } from 'src/shared/utils/hash';
import { FileService } from 'src/core/file/file.service';
import { CustomStatusException } from 'src/shared/exceptions/custom.exception';
import { DataSource, LessThanOrEqual, MoreThan } from 'typeorm';
import { WidgetTopAffiliate } from 'src/entities/widget-top-affiliate.entity';
import { SUM_RANK_COMITION } from 'src/shared/constants/sum-rank-query.constant';

@Injectable()
export class AuthUserService {
  constructor(
    @Inject(authConfig.KEY)
    private config: ConfigType<typeof authConfig>,
    private jwtService: JwtService,
    private usersService: UsersService,
    private cacheService: CacheService,
    private eventEmitter: EventEmitter2,
    private whatsappService: EasywaService,
    private fileService: FileService,
    private datasource: DataSource,
  ) {}

  OTPConfig: ValidTotpConfig = {
    algo: 'sha1',
    digits: 6,
    period: this.config.otpExpires ?? 120,
    secretSize: 10,
  };

  private getOTPCacheKey(hash: string): string {
    return formatString(CACHE_KEY_AUTH.OTP, hash);
  }

  async register(dto: AuthRegisterLoginDto): Promise<string> {
    const isPhoneValid = await this.whatsappService.checkNumber(dto.phone);
    if (!isPhoneValid) {
      throw new ErrorException({
        phone: 'Phone is not registered in whatsapp',
      });
    }

    const userExistNew = await this.usersService.findOne({ phone: dto.phone });
    if (userExistNew) {
      switch (userExistNew.status) {
        case UserStatus.NEW:
          throw new CustomStatusException(`User is not active yet`, 406);
        case UserStatus.ACTIVE:
          throw new CustomStatusException(`User already exist`, 409);
      }
    }

    const user = await this.usersService.create({
      ...dto,
      email: null,
      status: UserStatus.NEW,
    });

    const secret = generateSecret();
    user.hash = generateHash();
    user.otp.otp_counter = 1;
    user.otp.otp_secret = secret;
    await user.save();
    const passcode = Hotp.generatePasscode(
      {
        counter: user.otp.otp_counter,
        secret,
      },
      this.OTPConfig,
    );

    await this.cacheService.set(
      this.getOTPCacheKey(user.hash),
      1,
      this.config.otpExpires,
    );

    // Notify user has been registered
    this.eventEmitter.emit(
      AUTH_EVENT.AUTH_REGISTERED,
      new UserRegisteredEvent(user, passcode),
    );
    return user.hash;
  }

  async registerCheckRef(ref: string): Promise<boolean> {
    const result = await this.usersService.findOne({
      referral_code: ref.toUpperCase(),
    });
    return result ? true : false;
  }

  async confirmation(
    hash: string,
    passcode: string,
  ): Promise<{ token: string }> {
    const isSessionValid = await this.cacheService.get(
      this.getOTPCacheKey(hash),
    );
    if (!isSessionValid) {
      throw new ForbiddenException(
        'The provided OTP has expired. Please resend new OTP and try again.',
      );
    }
    const user = await this.usersService.findOne({
      hash,
    });

    if (!user) {
      throw new UnauthorizedException('Data is invalid');
    }

    try {
      const isOTPValid = Hotp.validate(
        {
          counter: Number(user.otp.otp_counter),
          secret: String(user.otp.otp_secret),
          passcode,
        },
        this.OTPConfig,
      );

      if (!isOTPValid) {
        throw new ForbiddenException('OTP is invalid');
      }
    } catch (error) {
      throw new ForbiddenException('OTP is invalid');
    }

    if (user.status === UserStatus.ACTIVE) {
      throw new ConflictException('User is already active');
    }

    user.status = UserStatus.ACTIVE;
    user.hash = '';
    user.activated_at = new Date();
    await user.save();
    // Remove OTP session
    await this.cacheService.remove(this.getOTPCacheKey(hash));
    // Notify user has been activate account

    const token = this.jwtService.sign({
      id: user.id,
      access: 'user',
    });

    await this.cacheService.set(
      formatString(CACHE_KEY_AUTH.SESSION, user.id),
      true,
      parseTimeToSeconds(this.config.sessionExpires ?? '1h'),
    );

    this.eventEmitter.emit(
      AUTH_EVENT.AUTH_VERIFIED,
      new UserVerifiedEvent(user, token),
    );
    return {
      token: token,
    };
  }

  async confirmationResendOTP(hash: string) {
    const isSessionValid = await this.cacheService.get(
      this.getOTPCacheKey(hash),
    );
    if (!isSessionValid) {
      throw new ForbiddenException('The provided token has expired.');
    }
    const user = await this.usersService.findOne({
      hash,
    });
    if (!user) {
      throw new UnauthorizedException('Data is invalid');
    }

    user.hash = generateHash();
    user.otp.otp_counter = Number(user.otp.otp_counter) + 1;
    await user.save();
    const passcode = Hotp.generatePasscode(
      {
        counter: user.otp.otp_counter,
        secret: String(user.otp.otp_secret),
      },
      this.OTPConfig,
    );

    await this.cacheService.remove(this.getOTPCacheKey(hash));
    await this.cacheService.set(
      this.getOTPCacheKey(user.hash),
      1,
      this.config.otpExpires,
    );

    // Notify user has been registered
    this.eventEmitter.emit(
      AUTH_EVENT.AUTH_REGISTERED,
      new UserRegisteredEvent(user, passcode),
    );
    return user.hash;
  }

  async reconfirmation(phone: string): Promise<string> {
    const user = await this.usersService.findOne({
      phone,
    });

    if (!user) {
      throw new ErrorException(
        {
          phone: 'phoneNotExists',
        },
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }

    const secret = generateSecret();
    user.hash = generateHash();
    user.otp.otp_counter = Number(user.otp.otp_counter) + 1;
    user.otp.otp_secret = secret;
    await user.save();
    const passcode = Hotp.generatePasscode(
      {
        counter: user.otp.otp_counter,
        secret,
      },
      this.OTPConfig,
    );

    await this.cacheService.set(
      this.getOTPCacheKey(user.hash),
      1,
      this.config.otpExpires,
    );

    this.eventEmitter.emit(
      AUTH_EVENT.AUTH_REGISTERED,
      new UserResetPasswordEvent(user, passcode),
    );

    return user.hash;
  }

  async validateLogin(
    loginDto: AuthUserLoginDto,
  ): Promise<LoginResponseType<User>> {
    const user = await this.usersService.findOne({
      phone: loginDto.phone,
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

    const isValidPassword = compare(loginDto.password, user.password);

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
        throw new NotAcceptableException(`User is not active yet`);
      case UserStatus.INACTIVE:
        throw new ForbiddenException(
          `User is inactive, please contact administrator for activation`,
        );
    }

    const token = this.jwtService.sign({
      id: user.id,
      name: user.name,
      access: 'user',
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
      access: 'user',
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

  async forgotPassword(phone: string): Promise<string> {
    const user = await this.usersService.findOne({
      phone,
    });

    if (!user) {
      throw new ErrorException(
        {
          phone: 'phoneNotExists',
        },
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
    }

    const secret = generateSecret();
    user.hash = generateHash();
    user.otp.otp_counter = Number(user.otp.otp_counter) + 1;
    user.otp.otp_secret = secret;
    await user.save();
    const passcode = Hotp.generatePasscode(
      {
        counter: user.otp.otp_counter,
        secret,
      },
      this.OTPConfig,
    );

    await this.cacheService.set(
      this.getOTPCacheKey(user.hash),
      1,
      this.config.otpExpires,
    );

    this.eventEmitter.emit(
      AUTH_EVENT.AUTH_RESET_PASSWORD,
      new UserResetPasswordEvent(user, passcode),
    );

    return user.hash;
  }

  async forgotPasswordResendOtp(hash: string): Promise<string> {
    const isSessionValid = await this.cacheService.get(
      this.getOTPCacheKey(hash),
    );
    if (!isSessionValid) {
      throw new ForbiddenException('The provided token has expired.');
    }

    const user = await this.usersService.findOne({
      hash,
    });

    if (!user) {
      throw new UnauthorizedException('Data is invalid');
    }

    user.hash = generateHash();
    user.otp.otp_counter = Number(user.otp.otp_counter) + 1;
    await user.save();
    const passcode = Hotp.generatePasscode(
      {
        counter: user.otp.otp_counter,
        secret: String(user.otp.otp_secret),
      },
      this.OTPConfig,
    );

    await this.cacheService.remove(this.getOTPCacheKey(hash));
    await this.cacheService.set(
      this.getOTPCacheKey(user.hash),
      1,
      this.config.otpExpires,
    );

    this.eventEmitter.emit(
      AUTH_EVENT.AUTH_RESET_PASSWORD,
      new UserResetPasswordEvent(user, passcode),
    );

    return user.hash;
  }

  async resetPasswordVerify(hash: string, passcode: string): Promise<void> {
    const isSessionValid = await this.cacheService.get(
      this.getOTPCacheKey(hash),
    );
    if (!isSessionValid) {
      throw new ForbiddenException(
        'The provided OTP has expired. Please resend new OTP and try again.',
      );
    }

    const user = await this.usersService.findOne({
      hash,
    });

    if (!user) {
      throw new UnauthorizedException('Data is invalid');
    }

    try {
      const isOTPValid = Hotp.validate(
        {
          counter: Number(user.otp.otp_counter),
          secret: String(user.otp.otp_secret),
          passcode,
        },
        this.OTPConfig,
      );

      if (!isOTPValid) {
        throw new ForbiddenException('OTP is invalid');
      }
    } catch (error) {
      throw new ForbiddenException('OTP is invalid');
    }

    if (!user) {
      throw new UnauthorizedException('Token is expires / invalid');
    }
  }

  async resetPassword(
    hash: string,
    passcode: string,
    password: string,
  ): Promise<void> {
    const isSessionValid = await this.cacheService.get(
      this.getOTPCacheKey(hash),
    );
    if (!isSessionValid) {
      throw new ForbiddenException(
        'The provided OTP has expired. Please resend new OTP and try again.',
      );
    }
    const user = await this.usersService.findOne({
      hash,
    });

    if (!user) {
      throw new UnauthorizedException('Data is invalid');
    }

    const isMatchPassword = compare(password, user.password);
    if (isMatchPassword) {
      throw new ForbiddenException('Password ini telah digunakan sebelumnya');
    }

    try {
      const isOTPValid = Hotp.validate(
        {
          counter: Number(user.otp.otp_counter),
          secret: String(user.otp.otp_secret),
          passcode,
        },
        this.OTPConfig,
      );

      if (!isOTPValid) {
        throw new ForbiddenException('OTP is invalid');
      }
    } catch (error) {
      throw new ForbiddenException('OTP is invalid');
    }

    user.status = UserStatus.ACTIVE;
    user.hash = '';
    user.activated_at = new Date();
    user.password = password;
    await user.save();
    // TODO remove alll session
    await this.cacheService.remove(this.getOTPCacheKey(hash));
    await this.logout(user.id);
  }

  async me(user: User): Promise<NullableType<User>> {
    return this.usersService.findOne({
      id: user.id,
    });
  }

  async update(
    user: User,
    userDto: AuthUpdateDto,
  ): Promise<NullableType<User>> {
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

    if (userDto.password) {
      if (userDto.currentPassword) {
        const isValidCurrentPassword = compare(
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
        if (userDto.password == userDto.currentPassword) {
          throw new ErrorException(
            {
              password: 'password not changed',
            },
            HttpStatus.UNPROCESSABLE_ENTITY,
          );
        }
        // const strongPasswordPattern =
        //   /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*()\-_=+{}[\]|\\;:'",.<>/?]).{8,}$/;
        // if (!strongPasswordPattern.test(userDto.password)) {
        //   throw new ErrorException(
        //     {
        //       password:
        //         'Minimal 6 character, 1 Upercase, 1 lowercase, 1 special character',
        //     },
        //     HttpStatus.UNPROCESSABLE_ENTITY,
        //   );
        // }
      } else {
        throw new ErrorException(
          {
            currentPassword: 'missingCurrentPassword',
          },
          HttpStatus.UNPROCESSABLE_ENTITY,
        );
      }
    }

    if (userDto.file) {
      if (currentUser.avatar != null) {
        await this.fileService.deleteImage(currentUser.avatar);
      }
      const upload = await this.fileService.upload(
        userDto.file,
        'users/' + user.id,
        { width: 300, height: 300 },
      );
      Object.assign(userDto, { avatar: upload.key });

      const queryRunner = this.datasource.createQueryRunner();

      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
        const thisPeriode = await queryRunner.manager.findOne(
          WidgetTopAffiliate,
          {
            where: {
              start: LessThanOrEqual(new Date()),
              end: MoreThan(new Date()),
            },
          },
        );

        if (thisPeriode != null) {
          const leaderboard = await queryRunner.manager.query(
            SUM_RANK_COMITION,
          );
          thisPeriode.top_ten = leaderboard.map((data) => {
            if (data.id == user.id) {
              return {
                id: data.id,
                name: user.name,
                img: upload.key,
                omset: data.omset,
              };
            }
            return data;
          });
          await queryRunner.manager.save(thisPeriode);
        }
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw new InternalServerErrorException(error);
      } finally {
        await queryRunner.release();
      }
    }

    return this.usersService.update(user.id, userDto);
  }

  async logout(token: string): Promise<void> {
    await this.cacheService.remove(formatString(CACHE_KEY_AUTH.SESSION, token));
  }

  async getTokenByPhone(phone: string): Promise<{ token: string; user: User }> {
    const user = await this.usersService.findOne({
      phone,
    });

    if (!user) {
      throw new UnauthorizedException('Data is invalid');
    }

    const token = this.jwtService.sign({
      id: user.id,
      name: user.name,
      phone: user.phone,
      access: 'user',
    });

    await this.cacheService.set(
      formatString(CACHE_KEY_AUTH.SESSION, user.id),
      true,
      parseTimeToSeconds(this.config.sessionExpires ?? '1h'),
    );

    this.eventEmitter.emit(
      AUTH_EVENT.AUTH_VERIFIED,
      new UserVerifiedEvent(user, token),
    );
    return {
      token: token,
      user,
    };
  }
}
