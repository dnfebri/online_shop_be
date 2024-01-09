import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';
import { CoinRewardCategoryService } from './coin-reward-category.service';
import { NullableType } from 'src/shared/types/nullable.type';
import { CoinRewardCategory } from 'src/entities/coin-reward-category.entity';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Coin Rewards Category')
@Controller({
  path: 'coin-reward-category',
  version: '1',
})
export class CoinRewardCategoryController {
  constructor(private coinRewardCategoryService: CoinRewardCategoryService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(): Promise<NullableType<CoinRewardCategory[]>> {
    return await this.coinRewardCategoryService.findAll();
  }
}
