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
import { AuthService } from './auth.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthEmailLoginDto } from './dto/auth-email-login.dto';
import { AuthGuard } from '@nestjs/passport';
import { User } from '../entities/user.entity';
import { NullableType } from '../shared/types/nullable.type';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { Admin } from 'src/entities/admin.entity';
import { Roles } from 'src/shared/decorators/role.decorator';

@ApiTags('Auth Admin')
@Controller({
  path: '/auth/admin',
  version: '1',
})
@Roles('admin')
export class AuthAdminController {
  constructor(private readonly service: AuthService) {}

  @SerializeOptions({
    groups: ['me'],
  })
  @Post('/login')
  @HttpCode(HttpStatus.OK)
  async adminLogin(
    @Body() loginDto: AuthEmailLoginDto,
  ): Promise<OkResponse<Readonly<{ token: string; user: Admin }>>> {
    return okTransform(await this.service.validateAdminLogin(loginDto));
  }

  @ApiBearerAuth()
  @SerializeOptions({
    groups: ['me'],
  })
  @Get('/me')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async admin(
    @SessionUser() user: User,
  ): Promise<OkResponse<NullableType<Admin>>> {
    return okTransform(await this.service.adminDetail(user.id));
  }
}
