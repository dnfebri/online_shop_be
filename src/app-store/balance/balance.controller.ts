import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { BalanceService } from './balance.service';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { User } from 'src/entities/user.entity';
import { BalanceMutation } from 'src/entities/balance-mutation.entity';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { customPagination } from 'src/shared/utils/pagination';
import { BalanceType } from 'src/enums';
import { okTransform } from 'src/shared/utils/ok-response';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Balance')
@Controller({
  path: 'balance',
  version: '1',
})
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  // @Get('test')
  // async test(@SessionUser() user: User): Promise<void> {
  //   await this.balanceService.test(user);
  // }

  @Get()
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'type', required: false })
  @ApiQuery({ name: 'reference', required: false })
  async findAll(
    @SessionUser() user: User,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('type') type?: BalanceType,
    @Query('reference') reference?: string,
  ): Promise<PaginationResultType<BalanceMutation>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    const [data, total] = await this.balanceService.findAll(
      { page, limit, type, reference },
      user,
    );

    return customPagination(data, total, { page, limit });
  }

  @Get('commission')
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'type', required: false })
  @ApiQuery({ name: 'reference', required: false })
  async findAllCommission(
    @SessionUser() user: User,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('type') type?: BalanceType,
    @Query('reference') reference?: string,
  ): Promise<PaginationResultType<BalanceMutation>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    const [data, total] = await this.balanceService.findCommission(
      { page, limit, type, reference },
      user,
    );

    return customPagination(data, total, { page, limit });
  }

  @Get('commission/summary')
  async commissionSummary(@SessionUser() user: User) {
    return okTransform(await this.balanceService.commissionSummary(user));
  }
}
