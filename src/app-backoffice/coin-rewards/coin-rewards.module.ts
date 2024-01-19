import { Module } from '@nestjs/common';
import { CoinRewardsController } from './coin-rewards.controller';
import { CoinRewardsService } from './coin-rewards.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoinRewards } from 'src/entities/coin-rewards.entity';
import { CoinRewardCategoryModule } from '../coin-reward-category/coin-reward-category.module';

@Module({
  imports: [TypeOrmModule.forFeature([CoinRewards]), CoinRewardCategoryModule],
  controllers: [CoinRewardsController],
  providers: [CoinRewardsService],
})
export class CoinRewardsModule {}
