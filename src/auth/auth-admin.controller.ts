import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
  SerializeOptions,
  Body,
} from '@nestjs/common';
import { ApiBearerAuth, ApiExcludeController, ApiTags } from '@nestjs/swagger';
import { AuthEmailLoginDto } from './dto/auth-email-login.dto';
import { User } from '../entities/user.entity';
import { NullableType } from '../shared/types/nullable.type';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { Admin } from 'src/entities/admin.entity';
import { AuthAdminService } from './auth-admin.service';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';

@ApiTags('Auth Admin')
@ApiExcludeController()
@Controller({
  path: '/auth/admin',
  version: '1',
})
export class AuthAdminController {
  constructor(private readonly service: AuthAdminService) {}

  @SerializeOptions({
    groups: ['me'],
  })
  @Post('/login')
  @HttpCode(HttpStatus.OK)
  async adminLogin(
    @Body() loginDto: AuthEmailLoginDto,
  ): Promise<OkResponse<Readonly<{ token: string; user: Admin }>>> {
    return okTransform(await this.service.validateLogin(loginDto));
  }

  @ApiBearerAuth()
  @SerializeOptions({
    groups: ['me'],
  })
  @Get('/me')
  @UseGuards(AuthAdminGuard)
  @HttpCode(HttpStatus.OK)
  async admin(
    @SessionUser() user: User,
  ): Promise<OkResponse<NullableType<Admin>>> {
    return okTransform(await this.service.me(user.id));
  }

  @ApiBearerAuth()
  @Post('/logout')
  @UseGuards(AuthAdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@SessionUser() user: User): Promise<OkResponse<void>> {
    return okTransform(await this.service.logout(user.id));
  }
}
