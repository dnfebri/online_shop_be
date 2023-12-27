import { Module } from '@nestjs/common';
import { CoinRewardsController } from './coin-rewards.controller';
import { CoinRewardsService } from './coin-rewards.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoinRewards } from 'src/entities/coin-rewards.entity';
import { CoinRewardCategoryModule } from '../coin-reward-category/coin-reward-category.module';
import { CoinSettingsModule } from '../coin-settings/coin-settings.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CoinRewards]),
    CoinRewardCategoryModule,
    CoinSettingsModule,
  ],
  controllers: [CoinRewardsController],
  providers: [CoinRewardsService],
})
export class CoinRewardsModule {}
