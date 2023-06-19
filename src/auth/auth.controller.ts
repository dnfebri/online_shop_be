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
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthEmailLoginDto } from './dto/auth-email-login.dto';
import { AuthForgotPasswordDto } from './dto/auth-forgot-password.dto';
import { AuthConfirmEmailDto } from './dto/auth-confirm-email.dto';
import { AuthResetPasswordDto } from './dto/auth-reset-password.dto';
import { AuthUpdateDto } from './dto/auth-update.dto';
import { AuthGuard } from '@nestjs/passport';
import { AuthRegisterLoginDto } from './dto/auth-register-login.dto';
import { User } from '../entities/user.entity';
import { NullableType } from '../shared/types/nullable.type';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { Admin } from 'src/entities/admin.entity';

@ApiTags('Auth')
@Controller({
  path: 'auth',
  version: '1',
})
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @SerializeOptions({
    groups: ['me'],
  })
  @Post('/admin/login')
  @HttpCode(HttpStatus.OK)
  async adminLogin(
    @Body() loginDto: AuthEmailLoginDto,
  ): Promise<OkResponse<Readonly<{ token: string; user: Admin }>>> {
    return okTransform(await this.service.validateAdminLogin(loginDto));
  }

  @SerializeOptions({
    groups: ['me'],
  })
  @Post('/user/register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() createUserDto: AuthRegisterLoginDto,
  ): Promise<OkResponse<void>> {
    return okTransform(
      await this.service.register(createUserDto),
      'We have already send verification link',
      HttpStatus.CREATED,
    );
  }

  @Post('/user/confirm')
  @HttpCode(HttpStatus.NO_CONTENT)
  async confirmEmail(
    @Body() confirmEmailDto: AuthConfirmEmailDto,
  ): Promise<OkResponse<void>> {
    return okTransform(await this.service.confirmEmail(confirmEmailDto.token));
  }

  @SerializeOptions({
    groups: ['me'],
  })
  @Post('/user/email/login')
  @HttpCode(HttpStatus.OK)
  async userLogin(
    @Body() loginDto: AuthEmailLoginDto,
  ): Promise<OkResponse<Readonly<{ token: string; user: User }>>> {
    return okTransform(await this.service.validateUserLogin(loginDto));
  }

  @Post('/user/forgot/password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(
    @Body() forgotPasswordDto: AuthForgotPasswordDto,
  ): Promise<OkResponse<void>> {
    return okTransform(
      await this.service.forgotPassword(forgotPasswordDto.email),
      'We have already send verification link',
    );
  }

  @Post('/user/reset/password')
  @HttpCode(HttpStatus.NO_CONTENT)
  async resetPassword(
    @Body() resetPasswordDto: AuthResetPasswordDto,
  ): Promise<OkResponse<void>> {
    return okTransform(
      await this.service.resetPassword(
        resetPasswordDto.token,
        resetPasswordDto.password,
      ),
    );
  }

  @ApiBearerAuth()
  @SerializeOptions({
    groups: ['me'],
  })
  @Get('/user/me')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async me(@SessionUser() user: User): Promise<OkResponse<NullableType<User>>> {
    return okTransform(await this.service.me(user));
  }

  @ApiBearerAuth()
  @SerializeOptions({
    groups: ['me'],
  })
  @Get('/admin/me')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async admin(
    @SessionUser() user: User,
  ): Promise<OkResponse<NullableType<Admin>>> {
    return okTransform(await this.service.adminDetail(user.id));
  }

  @ApiBearerAuth()
  @SerializeOptions({
    groups: ['me'],
  })
  @Patch('/user/me')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async update(
    @SessionUser() user: User,
    @Body() userDto: AuthUpdateDto,
  ): Promise<OkResponse<NullableType<User>>> {
    return okTransform(await this.service.update(user, userDto));
  }

  @ApiBearerAuth()
  @Post('/user/logout')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@SessionUser() user: User): Promise<OkResponse<void>> {
    return okTransform(await this.service.logout(user.id));
  }
}
