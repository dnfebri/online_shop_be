import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { BalanceService } from './balance.service';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { BalanceMutation } from 'src/entities/balance-mutation.entity';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { customPagination } from 'src/shared/utils/pagination';
import { BalanceType } from 'src/enums';

@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@ApiTags('Balance')
@Controller({
  path: 'balance',
  version: '1',
})
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  @Get()
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'user_id', required: false })
  @ApiQuery({ name: 'type', required: false })
  @ApiQuery({ name: 'reference', required: false })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('user_id') user_id?: string,
    @Query('type') type?: BalanceType,
    @Query('reference') reference?: string,
  ): Promise<PaginationResultType<BalanceMutation>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    const [data, total] = await this.balanceService.findAll({
      page,
      limit,
      user_id,
      type,
      reference,
    });

    return customPagination(data, total, { page, limit });
  }
}
