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
import { UpdateUserDto } from './update-user.dto';
import { Order } from 'src/entities/order.entity';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';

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
  @ApiQuery({
    name: 'orderBy',
    required: true,
    example: 'balance | audit_trail.created_at | name',
  })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User> & { total_user: number }> {
    // if (limit > 50) {
    //   limit = 50;
    // }

    const [data, total] = await this.userService.findManyWithPagination(
      {
        page,
        limit,
      },
      { sort, orderBy },
    );

    const result = customPagination(data, total, { page, limit });

    const modifyResult: PaginationResultType<User> & {
      total_user: number;
    } = {
      ...result,
      total_user: total,
    };

    return modifyResult;
  }

  @Get('one-month-without-orders')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({
    name: 'orderBy',
    required: true,
    example: 'balance | audit_trail.created_at | name',
  })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async findUserOneMonthWithoutOrders(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User>> {
    // if (limit > 50) {
    //   limit = 50;
    // }

    const [data, count] =
      await this.userService.findOneMonthUserWithoutOrdersWithPagination(
        {
          page,
          limit,
        },
        { sort, orderBy },
      );

    return customPagination(data, count, { page, limit });
  }

  @Get('order/:id')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findUserOrder(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Param('id') id: string,
  ): Promise<PaginationResultType<Order>> {
    if (limit > 50) {
      limit = 50;
    }

    const [data, count] = await this.userService.findOrderUserWithPagination(
      {
        page,
        limit,
      },
      id,
    );
    return customPagination(data, count, { page, limit });
  }

  @Get('/membership')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({
    name: 'orderBy',
    required: true,
    example: 'balance | audit_trail.created_at | name',
  })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async findMembership(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User> & { total_membership: number }> {
    // if (limit > 50) {
    //   limit = 50;
    // }

    const [data, count] = await this.userService.findMembershipWithPagination(
      {
        page,
        limit,
      },
      { sort, orderBy },
    );

    const total_membership: number =
      await this.userService.getTotalMembership();
    const result = customPagination(data, count, { page, limit });

    const modifyResult: PaginationResultType<User> & {
      total_membership: number;
    } = {
      ...result,
      total_membership: total_membership,
    };

    return modifyResult;
  }

  @Get('/new-registers')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({
    name: 'orderBy',
    required: true,
    example: 'balance | audit_trail.created_at | name',
  })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async findNewRegisters(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User>> {
    // if (limit > 50) {
    //   limit = 50;
    // }

    const [data, count] = await this.userService.findNewRegisterWithPagination(
      {
        page,
        limit,
      },
      { sort, orderBy },
    );
    return customPagination(data, count, { page, limit });
  }

  @Get('/without-orders')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({
    name: 'orderBy',
    required: true,
    example: 'balance | audit_trail.created_at | name',
  })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async findUserWithoutOrders(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User>> {
    // if (limit > 50) {
    //   limit = 50;
    // }

    const [data, count] =
      await this.userService.findUserWithoutOrderWithPagination(
        {
          page,
          limit,
        },
        { sort, orderBy },
      );
    return customPagination(data, count, { page, limit });
  }

  @Get('/new-customers')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({
    name: 'orderBy',
    required: true,
    example: 'balance | audit_trail.created_at | name',
  })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async findCustomers(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User>> {
    // if (limit > 50) {
    //   limit = 50;
    // }

    const [data, count] = await this.userService.findCustomerWithPagination(
      {
        page,
        limit,
      },
      { sort, orderBy },
    );
    return customPagination(data, count, { page, limit });
  }

  @Get('/active-customers')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({
    name: 'orderBy',
    required: true,
    example: 'balance | audit_trail.created_at | name',
  })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async findActiveCustomers(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User>> {
    // if (limit > 50) {
    //   limit = 50;
    // }

    const [data, count] =
      await this.userService.findActiveCustomerWithPagination(
        {
          page,
          limit,
        },
        { sort, orderBy },
      );
    return customPagination(data, count, { page, limit });
  }

  @Get('/new-membership')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({
    name: 'orderBy',
    required: true,
    example: 'balance | audit_trail.created_at | name',
  })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async findNewMembership(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User>> {
    if (limit > 50) {
      limit = 50;
    }

    const [data, count] =
      await this.userService.findNewMembershipWithPagination(
        {
          page,
          limit,
        },
        { sort, orderBy },
      );
    return customPagination(data, count, { page, limit });
  }

  @Get('/active-membership')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({
    name: 'orderBy',
    required: true,
    example: 'balance | audit_trail.created_at | name',
  })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async findActiveMembership(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User>> {
    if (limit > 50) {
      limit = 50;
    }

    const [data, count] =
      await this.userService.findActiveMembershipWithPagination(
        {
          page,
          limit,
        },
        { sort, orderBy },
      );
    return customPagination(data, count, { page, limit });
  }

  @Get('/leaders')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({
    name: 'orderBy',
    required: true,
    example: 'balance | audit_trail.created_at | name',
  })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async findLeaders(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User>> {
    if (limit > 50) {
      limit = 50;
    }

    const [data, count] = await this.userService.findLeaders(
      {
        page,
        limit,
      },
      { sort, orderBy },
    );
    return customPagination(data, count, { page, limit });
  }

  @Get('/membership-review')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findMembershipReview(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<User>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.userService.findMembershipReviewWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @SerializeOptions({
    groups: ['admin', 'user'],
  })
  @HttpCode(HttpStatus.OK)
  @Get('/search-name/:name')
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({ name: 'orderBy', required: true, example: 'balance' })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async fillterByName(
    @Param('name') name: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User>> {
    if (limit > 50) {
      limit = 50;
    }
    const [data, count] = await this.userService.fillterUserByName(
      { page, limit },
      name,
      { sort, orderBy },
    );
    return customPagination(data, count, { limit, page });
  }

  @SerializeOptions({
    groups: ['admin', 'user'],
  })
  @HttpCode(HttpStatus.OK)
  @Get('/search-referral/:referral')
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({ name: 'orderBy', required: true, example: 'balance' })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async fillterByReferral(
    @Param('referral') referral: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User>> {
    if (limit > 50) {
      limit = 50;
    }
    const [data, count] = await this.userService.filterMembershipByReferral(
      { page, limit },
      referral,
      { sort, orderBy },
    );
    return customPagination(data, count, { limit, page });
  }

  @SerializeOptions({
    groups: ['admin', 'user'],
  })
  @HttpCode(HttpStatus.OK)
  @Get('/search-phone/:phone')
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({ name: 'orderBy', required: true, example: 'balance' })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async fillterByPhone(
    @Param('phone') phone: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User>> {
    if (limit > 50) {
      limit = 50;
    }
    const [data, count] = await this.userService.fillterUserByPhone(
      { page, limit },
      phone,
      { sort, orderBy },
    );
    return customPagination(data, count, { page, limit });
  }

  @SerializeOptions({
    groups: ['admin', 'user'],
  })
  @HttpCode(HttpStatus.OK)
  @Get('/search/membership-name/:name')
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({ name: 'orderBy', required: true, example: 'balance' })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async fillterMembershipByName(
    @Param('name') name: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User>> {
    const [data, count] = await this.userService.fillterMembershipByName(
      { page, limit },
      name,
      { sort, orderBy },
    );
    return customPagination(data, count, { page, limit });
  }

  @SerializeOptions({
    groups: ['admin', 'user'],
  })
  @HttpCode(HttpStatus.OK)
  @Get('/search/membership-phone/:phone')
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({ name: 'orderBy', required: true, example: 'balance' })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async fillterMembershipByPhone(
    @Param('phone') phone: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User>> {
    const [data, count] = await this.userService.fillterMembershipByPhone(
      { page, limit },
      phone,
      { sort, orderBy },
    );
    return customPagination(data, count, { page, limit });
  }

  @SerializeOptions({
    groups: ['admin', 'user'],
  })
  @HttpCode(HttpStatus.OK)
  @Get('/search-membership-referral/:referral')
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({ name: 'orderBy', required: true, example: 'balance' })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async fillterMembershipByReferral(
    @Param('referral') referral: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<User>> {
    if (limit > 50) {
      limit = 50;
    }
    const [data, count] = await this.userService.filterMembershipByReferral(
      { page, limit },
      referral,
      { sort, orderBy },
    );
    return customPagination(data, count, { limit, page });
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findBy(@Param('id') id: string): Promise<NullableType<User>> {
    return await this.userService.findOne({ id: id });
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Put('dev/:id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Body() updateCategoryDto: UpdateUserDto,
    @Param('id') id: string,
    @SessionAdmin() admin: Admin,
  ): Promise<User> {
    return await this.userService.updateUserDev(updateCategoryDto, id, admin);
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
    @SessionAdmin() admin: Admin,
  ): Promise<User> {
    return await this.userService.updateStatus(status, id, admin);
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
    @SessionAdmin() admin: Admin,
  ): Promise<UserMembership> {
    return await this.userService.updateMembership(status, note, id, admin);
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

    const [data, total] = await this.userService.referrals({ page, limit }, id);
    return customPagination(data, total, { page, limit });
  }

  @Get(':id/omset')
  async omset(
    @Param('id') id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<PaginationResultType<any>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;
    const [data, total] = await this.userService.omset({ page, limit }, id);
    return customPagination(data, total, { page, limit });
  }

  @Put('is-leader/:id')
  @ApiQuery({ name: 'isLeader', required: true })
  async bookmarkLeader(
    @Param('id') id: string,
    @Query('isLeader') isLeader: boolean,
    @SessionAdmin() admin: Admin,
  ): Promise<User> {
    return await this.userService.bookmarkLeader(id, isLeader, admin);
  }

  @Put('update/:phone')
  @ApiBody({
    schema: {
      properties: {
        newPhone: {
          type: 'string',
        },
      },
    },
  })
  async delete(
    @Param('phone') phone: string,
    @Body('newPhone') newPhone: string,
  ): Promise<OkResponse<object>> {
    return okTransform(await this.userService.updateUserPhone(phone, newPhone));
  }
}
