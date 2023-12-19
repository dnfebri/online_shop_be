import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CoinRewardCategory } from 'src/entities/coin-reward-category.entity';
import { Repository } from 'typeorm';
import { CreateCoinRewardCategoryDTO } from './dto/create-coin-reward-category.dto';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';

@Injectable()
export class CoinRewardCategoryService {
  constructor(
    @InjectRepository(CoinRewardCategory)
    private coinRewardCategoryRepository: Repository<CoinRewardCategory>,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<[CoinRewardCategory[], number]> {
    const [data, count] = await this.coinRewardCategoryRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
    return [data, count];
  }

  async create(
    payload: CreateCoinRewardCategoryDTO,
  ): Promise<CoinRewardCategory> {
    return await this.coinRewardCategoryRepository.save(
      this.coinRewardCategoryRepository.create(payload),
    );
  }

  async findOne(
    condition: EntityCondition<CoinRewardCategory>,
  ): Promise<NullableType<CoinRewardCategory>> {
    return await this.coinRewardCategoryRepository.findOne({
      where: condition,
    });
  }

  async update(
    id: number,
    payload: CreateCoinRewardCategoryDTO,
  ): Promise<CoinRewardCategory> {
    const coinRewardCategory = await this.findOne({ id: id });
    if (!coinRewardCategory) throw new NotFoundException();
    Object.assign(coinRewardCategory, payload);
    return await coinRewardCategory.save();
  }

  async delete(id: number): Promise<void> {
    await this.coinRewardCategoryRepository.delete(id);
  }
}
