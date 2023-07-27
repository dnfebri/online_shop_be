import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Query,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiQuery, ApiTags } from '@nestjs/swagger';
import { UserService } from './user.service';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { User } from 'src/entities/user.entity';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { NullableType } from 'src/shared/types/nullable.type';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { MembershipStatus, UserStatus } from 'src/enums';
import { UserMembership } from 'src/entities/user-membership.entity';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { customPagination } from 'src/shared/utils/pagination';

@ApiBearerAuth()
@ApiTags('User')
@UseGuards(AuthAdminGuard)
@Controller({
  path: '/backoffice/user',
  version: '1',
})
@SerializeOptions({
  groups: ['admin'],
})
export class UserController {
  constructor(private userService: UserService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<User>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.userService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findBy(@Param('id') id: string): Promise<NullableType<User>> {
    return await this.userService.findOne({ id: id });
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBody({
    schema: {
      properties: {
        status: {
          type: 'string',
          example: UserStatus.INACTIVE,
        },
      },
    },
  })
  async updateStatus(
    @Body('status') status: UserStatus,
    @Param('id') id: string,
  ): Promise<User> {
    return await this.userService.updateStatus(status, id);
  }

  @Put(':id/membership')
  @HttpCode(HttpStatus.OK)
  @ApiBody({
    schema: {
      properties: {
        status: {
          type: 'string',
          example: MembershipStatus.ACTIVE,
        },
        note: {
          type: 'string',
          example: 'NIK tidak sesuai KTP',
        },
      },
    },
  })
  async updateStatusMembership(
    @Body('status') status: MembershipStatus,
    @Body('note') note: string,
    @Param('id') id: string,
  ): Promise<UserMembership> {
    return await this.userService.updateMembership(status, note, id);
  }


  @Get(':id/referrals')
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async referrals(
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<PaginationResultType<any>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    const [data, total] = await this.userService.referrals(
      { page, limit },
      id,
    );

    return customPagination(data, total, { page, limit });
  }
}
