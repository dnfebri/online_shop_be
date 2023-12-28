import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoinSettings } from 'src/entities/coin-settings.entity';
import { CoinSettingsController } from './coin-settings.controller';
import { CoinSettingsService } from './coin-settings.service';
import { CoinRewardCategoryModule } from '../coin-reward-category/coin-reward-category.module';

@Module({
  imports: [TypeOrmModule.forFeature([CoinSettings]), CoinRewardCategoryModule],
  controllers: [CoinSettingsController],
  providers: [CoinSettingsService],
  exports: [CoinSettingsService],
})
export class CoinSettingsModule {}
