import {
  Controller,
  Get,
  Query,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { RewardService } from './reward.service';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { RewardStatus } from 'src/enums';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { Reward } from 'src/entities/reward.entity';

@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@ApiTags('Reward')
@Controller({
  path: 'backoffice/reward',
  version: '1',
})
@SerializeOptions({ groups: ['admin'] })
export class RewardController {
  constructor(private readonly rewardService: RewardService) {}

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
    @Query('status') status?: RewardStatus,
    @Query('reference') reference?: string,
  ): Promise<InfinityPaginationResultType<Reward>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.rewardService.findAll({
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
