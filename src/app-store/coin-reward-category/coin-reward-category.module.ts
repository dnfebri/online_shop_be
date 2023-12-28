import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoinRewardCategory } from 'src/entities/coin-reward-category.entity';
import { CoinRewardCategoryService } from './coin-reward-category.service';
import { CoinRewardCategoryController } from './coin-reward-category.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CoinRewardCategory])],
  providers: [CoinRewardCategoryService],
  exports: [CoinRewardCategoryService],
  controllers: [CoinRewardCategoryController],
})
export class CoinRewardCategoryModule {}
