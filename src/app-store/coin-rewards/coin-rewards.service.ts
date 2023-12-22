import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CoinRewards } from 'src/entities/coin-rewards.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Repository } from 'typeorm';

@Injectable()
export class CoinRewardsService {
  constructor(
    @InjectRepository(CoinRewards)
    private coinRewardRepository: Repository<CoinRewards>,
  ) {}

  async findEachCategory(
    paginationOptions: IPaginationOptions,
    category_id?: number,
  ): Promise<[CoinRewards[], number]> {
    console.log(category_id);
    let whereClause = {};

    if (category_id) {
      whereClause = { coin_reward_category: { id: category_id } };
    }

    const [data, count] = await this.coinRewardRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      where: whereClause,
    });

    return [data, count];
  }

  async findOne(
    condition: EntityCondition<CoinRewards>,
  ): Promise<NullableType<CoinRewards>> {
    return await this.coinRewardRepository.findOne({ where: condition });
  }
}
