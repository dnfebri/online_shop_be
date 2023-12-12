import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { User } from 'src/entities/user.entity';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('User')
@Controller({
  path: 'user',
  version: '1',
})
export class UserController {
  constructor(private readonly usersService: UsersService) {}

  // @Get('ip')
  // getClientIp2(@Req() request: Request) {
  //   const ipAddress = request.headers['x-forwarded-for'];
  //   return { ipAddress };
  // }

  @Post('ip')
  @ApiBody({
    schema: {
      properties: {
        ip_address: {
          type: 'string',
          example: '192.168.1.121',
        },
        id: {
          type: 'string',
          example: 'user_id-192kj89',
        },
      },
    },
  })
  async postIpAddress(
    @Body('ip_address') ip_address: string,
    @Body('id') id: string,
  ) {
    await this.usersService.createIpAddres(ip_address, id);
  }

  @Post('referral/check')
  @ApiBody({
    schema: {
      properties: {
        referral_code: {
          type: 'string',
          example: 'REFFERAL02',
        },
      },
    },
  })
  async checkReferral(
    @SessionUser() user: User,
    @Body('referral_code') referral_code: string,
  ): Promise<OkResponse<boolean>> {
    //6-12 characters & no special characters & uppercase only
    const pattern = /^[A-Z0-9]{6,12}$/;

    if (!pattern.test(referral_code))
      throw new BadRequestException('Invalid format referral_code');

    return okTransform(
      (await this.usersService.findOne({ referral_code })) ? false : true,
    );
  }

  @Patch('referral')
  @ApiBody({
    schema: {
      properties: {
        referral_code: {
          type: 'string',
          example: 'REFFERAL02',
        },
      },
    },
  })
  async updateReferral(
    @SessionUser() user: User,
    @Body('referral_code') referral_code: string,
  ): Promise<OkResponse<User>> {
    //6-12 characters & no special characters
    const pattern = /^[A-Z0-9]{6,12}$/;

    if (!pattern.test(referral_code))
      throw new BadRequestException('Invalid format referral_code');

    return okTransform(
      await this.usersService.update(user.id, {
        referral_code,
        referral_edit: true,
      }),
    );
  }

  @Get('count-cart')
  async countCartUser(@SessionUser() user: User): Promise<OkResponse<number>> {
    return okTransform(await this.usersService.countCard(user.id));
  }
}
