import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CoinRewardCategory } from 'src/entities/coin-reward-category.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { Repository } from 'typeorm';

@Injectable()
export class CoinRewardCategoryService {
  constructor(
    @InjectRepository(CoinRewardCategory)
    private coinRewardCategoryRepository: Repository<CoinRewardCategory>,
  ) {}

  async findAll(
    condition?: EntityCondition<CoinRewardCategory>,
  ): Promise<CoinRewardCategory[]> {
    return await this.coinRewardCategoryRepository.find({
      select: { id: true, name: true, icon: true, slug: true },
      where: condition,
    });
  }
}
