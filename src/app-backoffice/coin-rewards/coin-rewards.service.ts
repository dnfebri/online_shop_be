import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CoinRewards } from 'src/entities/coin-rewards.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Repository } from 'typeorm';
import { CreateCoinRewardsDTO } from './dto/create-coin-rewards.dto';
import { CoinRewardCategoryService } from '../coin-reward-category/coin-reward-category.service';
import { ErrorException } from 'src/shared/exceptions/error.exception';
import { FileService } from 'src/core/file/file.service';
import { UpdateCoinRewardsDTO } from './dto/update-coin-rewards.dto';

@Injectable()
export class CoinRewardsService {
  constructor(
    @InjectRepository(CoinRewards)
    private coinRewardRepository: Repository<CoinRewards>,
    private coinRewardCategoryService: CoinRewardCategoryService,
    private readonly fileService: FileService,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
    category_id?: number,
  ): Promise<[CoinRewards[], number]> {
    let whereClause = {};

    if (category_id) {
      whereClause = { coin_reward_category: { id: category_id } };
    }
    return await this.coinRewardRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      where: whereClause,
    });
  }

  async findOne(
    condition: EntityCondition<CoinRewards>,
  ): Promise<NullableType<CoinRewards>> {
    return await this.coinRewardRepository.findOne({
      where: condition,
      relations: { coin_reward_category: true },
    });
  }

  async create(payload: CreateCoinRewardsDTO): Promise<CoinRewards> {
    const coin_reward_category = await this.coinRewardCategoryService.findOne({
      id: payload.coin_reward_category_id,
    });

    if (!coin_reward_category) throw new BadRequestException();

    if (!payload.thumbnails) {
      throw new ErrorException({
        thumbnail: 'Need minimum 1 thumbnail',
      });
    }

    if (!payload.banners) {
      throw new ErrorException({
        banner: 'Need minimum 1 banner',
      });
    }

    const thumbnailPath = (
      await this.fileService.upload(
        payload.thumbnails,
        'events/coin/rewards/thumbnail',
        {
          width: 200,
          height: 100,
        },
      )
    ).key;

    const bannerPath = (
      await this.fileService.upload(
        payload.banners,
        'events/coin/rewards/banner',
        { width: 1000, height: 500 },
      )
    ).key;

    return await this.coinRewardRepository.save(
      this.coinRewardRepository.create({
        banner: bannerPath,
        thumbnail: thumbnailPath,
        name: payload.name,
        minimum_coin: Number(payload.minimum_coin),
        item_remaining: Number(payload.item_remaining),
        description: payload.descriptions,
        term_and_condition: payload.term_and_condition,
        is_active: payload.is_active,
        coin_reward_category,
      }),
    );
  }

  async update(id: number, payload: UpdateCoinRewardsDTO) {
    const coin_reward_category = await this.coinRewardCategoryService.findOne({
      id: payload.coin_reward_category_id,
    });

    if (!coin_reward_category) throw new BadRequestException();

    const coinRewards = await this.findOne({ id: id });
    if (!coinRewards) throw new BadRequestException();

    coinRewards.name = payload.name;
    coinRewards.minimum_coin = Number(payload.minimum_coin);
    coinRewards.description = payload.descriptions;
    if (payload.term_and_condition) {
      coinRewards.term_and_condition = payload.term_and_condition;
    }
    coinRewards.expired_at = payload.expired_at;
    coinRewards.is_active = payload.is_active;
    coinRewards.coin_reward_category = coin_reward_category;
    if (payload.banners) {
      if (coinRewards.banner != null) {
        await this.fileService.deleteImage(coinRewards.banner);
      }
      coinRewards.banner = (
        await this.fileService.upload(
          payload.banners,
          'events/coin/rewards/banner',
          { width: 1000, height: 500 },
        )
      ).key;
    }
    if (payload.thumbnails) {
      if (coinRewards.thumbnail != null) {
        await this.fileService.deleteImage(coinRewards.thumbnail);
      }
      coinRewards.thumbnail = (
        await this.fileService.upload(
          payload.thumbnails,
          'events/coin/rewards/thumbnail',
          {
            width: 200,
            height: 100,
          },
        )
      ).key;
    }

    try {
      return await coinRewards.save();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async delete(id: number): Promise<void> {
    await this.coinRewardRepository.delete(id);
  }
}
