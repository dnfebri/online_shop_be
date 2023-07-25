import {
  Controller,
  Get,
  Query,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { WithdrawStatus } from 'src/enums';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { Withdraw } from 'src/entities/withdraw.entity';
import { WithdrawService } from './withdraw.service';

@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@ApiTags('Withdraw')
@Controller({
  path: 'backoffice/withdraw',
  version: '1',
})
export class WithdrawController {
  constructor(private readonly withdrawService: WithdrawService) {}

  @SerializeOptions({ groups: ['admin'] })
  @Get()
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'user_id', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'reference', required: false })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('user_id') user_id?: string,
    @Query('status') status?: WithdrawStatus,
    @Query('reference') reference?: string,
  ): Promise<InfinityPaginationResultType<Withdraw>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.withdrawService.findAll({
        page,
        limit,
        user_id,
        status,
        reference,
      }),
      { page, limit },
    );
  }
}
