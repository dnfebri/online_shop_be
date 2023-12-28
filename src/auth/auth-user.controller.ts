import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
  Patch,
  SerializeOptions,
  Body,
  UploadedFile,
  UseInterceptors,
  Query,
} from '@nestjs/common';
import { AuthUserService } from './auth-user.service';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { AuthForgotPasswordDto } from './dto/auth-forgot-password.dto';
import { AuthResetPasswordDto } from './dto/auth-reset-password.dto';
import { AuthUpdateDto } from './dto/auth-update.dto';
import { AuthRegisterLoginDto } from './dto/auth-register-login.dto';
import { User } from '../entities/user.entity';
import { NullableType } from '../shared/types/nullable.type';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { OtpDto } from './dto/otp.dto';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';
import { AuthUserLoginDto } from './dto/auth-user-login.dto';
import { HashDTO } from './dto/hash.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthReconfirmDto } from './dto/auth-reconfirm.dto';

@ApiTags('Auth User')
@Controller({
  path: '/auth/user',
  version: '1',
})
export class AuthUserController {
  constructor(private readonly service: AuthUserService) {}

  @SerializeOptions({
    groups: ['me'],
  })
  @Post('/register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() createUserDto: AuthRegisterLoginDto,
  ): Promise<OkResponse<string>> {
    return okTransform(
      await this.service.register(createUserDto),
      'We have already send OTP for activation',
      HttpStatus.CREATED,
    );
  }

  @Post('/register/check')
  @HttpCode(HttpStatus.CREATED)
  async registerCheckRef(
    @Query('referral') referral: string,
  ): Promise<OkResponse<boolean>> {
    console.log(referral);
    return okTransform(await this.service.registerCheckRef(referral));
  }

  @Post('/confirm/resend')
  @HttpCode(HttpStatus.OK)
  async confirmResendOTP(
    @Body() payload: HashDTO,
  ): Promise<OkResponse<string>> {
    return okTransform(
      await this.service.confirmationResendOTP(payload.hash),
      'We have already send OTP for activation',
      HttpStatus.CREATED,
    );
  }

  @Post('/confirm')
  @HttpCode(HttpStatus.OK)
  async confirmEmail(
    @Body() payload: OtpDto,
  ): Promise<OkResponse<{ token: string }>> {
    return okTransform(
      await this.service.confirmation(payload.hash, payload.otp),
    );
  }

  @Post('/confirm/reconfirm')
  @HttpCode(HttpStatus.OK)
  async reconfirm(
    @Body() authReconfirmDto: AuthReconfirmDto,
  ): Promise<OkResponse<string>> {
    return okTransform(
      await this.service.reconfirmation(authReconfirmDto.phone),
      'We have already send OTP Code',
    );
  }

  @SerializeOptions({
    groups: ['me'],
  })
  @Post('/login')
  @HttpCode(HttpStatus.OK)
  async userLogin(
    @Body() loginDto: AuthUserLoginDto,
  ): Promise<OkResponse<Readonly<{ token: string; user: User }>>> {
    return okTransform(await this.service.validateLogin(loginDto));
  }

  @Post('/forgot/password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(
    @Body() forgotPasswordDto: AuthForgotPasswordDto,
  ): Promise<OkResponse<string>> {
    return okTransform(
      await this.service.forgotPassword(forgotPasswordDto.phone),
      'We have already send OTP Code',
    );
  }

  @Post('/forgot/password/resend')
  @HttpCode(HttpStatus.OK)
  async forgotPasswordResendOTP(
    @Body() payload: HashDTO,
  ): Promise<OkResponse<string>> {
    return okTransform(
      await this.service.confirmationResendOTP(payload.hash),
      'We have already send OTP',
      HttpStatus.CREATED,
    );
  }

  @Post('/reset/verify')
  @HttpCode(HttpStatus.NO_CONTENT)
  async resetPasswordVerify(
    @Body() payload: OtpDto,
  ): Promise<OkResponse<void>> {
    return okTransform(
      await this.service.resetPasswordVerify(payload.hash, payload.otp),
    );
  }

  @Post('/reset/password')
  @HttpCode(HttpStatus.NO_CONTENT)
  async resetPassword(
    @Body() resetPasswordDto: AuthResetPasswordDto,
  ): Promise<OkResponse<void>> {
    return okTransform(
      await this.service.resetPassword(
        resetPasswordDto.hash,
        resetPasswordDto.otp,
        resetPasswordDto.password,
      ),
    );
  }

  @ApiBearerAuth()
  @SerializeOptions({
    groups: ['me'],
  })
  @Get('/me')
  @UseGuards(AuthUserGuard)
  @HttpCode(HttpStatus.OK)
  async me(@SessionUser() user: User): Promise<OkResponse<NullableType<User>>> {
    return okTransform(await this.service.me(user));
  }

  @ApiBearerAuth()
  @SerializeOptions({
    groups: ['me'],
  })
  @Patch('/me')
  @UseGuards(AuthUserGuard)
  @HttpCode(HttpStatus.OK)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async update(
    @SessionUser() user: User,
    @UploadedFile() file: Express.Multer.File,
    @Body() userDto: AuthUpdateDto,
  ): Promise<OkResponse<NullableType<User>>> {
    userDto.file = file;
    return okTransform(await this.service.update(user, userDto));
  }

  @ApiBearerAuth()
  @Post('/logout')
  @UseGuards(AuthUserGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@SessionUser() user: User): Promise<OkResponse<void>> {
    return okTransform(await this.service.logout(user.id));
  }
}
