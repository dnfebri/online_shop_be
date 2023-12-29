import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CoinRewards } from 'src/entities/coin-rewards.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { FindOptionsWhere, Repository } from 'typeorm';

@Injectable()
export class CoinRewardsService {
  constructor(
    @InjectRepository(CoinRewards)
    private coinRewardRepository: Repository<CoinRewards>,
  ) {}

  async findEachCategory(
    paginationOptions: IPaginationOptions,
    slug?: string,
  ): Promise<[CoinRewards[], number]> {
    let whereClause: FindOptionsWhere<CoinRewards> = {};

    if (slug) {
      whereClause = { coin_reward_category: { slug: slug } };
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
