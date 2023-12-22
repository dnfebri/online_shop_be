import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';
import { CoinRewardsService } from './coin-rewards.service';
import { customPagination } from 'src/shared/utils/pagination';
import { NullableType } from 'src/shared/types/nullable.type';
import { CoinRewards } from 'src/entities/coin-rewards.entity';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Coin Rewards')
@Controller({
  path: 'coin-rewards',
  version: '1',
})
export class CoinRewardsController {
  constructor(private coinRewardService: CoinRewardsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'category_id', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findEachCategory(
    @Query('category_id') category_id: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;
    const [data, count] = await this.coinRewardService.findEachCategory(
      { page, limit },
      category_id,
    );
    return customPagination(data, count, { page, limit });
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number): Promise<NullableType<CoinRewards>> {
    return await this.coinRewardService.findOne({ id: id });
  }
}
