import { Module } from '@nestjs/common';
import { CoinRewardCategoryController } from './coin-reward-category.controller';
import { CoinRewardCategoryService } from './coin-reward-category.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoinRewardCategory } from 'src/entities/coin-reward-category.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CoinRewardCategory])],
  controllers: [CoinRewardCategoryController],
  providers: [CoinRewardCategoryService],
  exports: [CoinRewardCategoryService],
})
export class CoinRewardCategoryModule {}
