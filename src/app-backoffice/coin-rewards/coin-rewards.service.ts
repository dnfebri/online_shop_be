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
import { CoinSettingsService } from '../coin-settings/coin-settings.service';
import { ErrorException } from 'src/shared/exceptions/error.exception';
import { FileService } from 'src/core/file/file.service';
import { UpdateCoinRewardsDTO } from './dto/update-coin-rewards.dto';

@Injectable()
export class CoinRewardsService {
  constructor(
    @InjectRepository(CoinRewards)
    private coinRewardRepository: Repository<CoinRewards>,
    private coinRewardCategoryService: CoinRewardCategoryService,
    private coinSettingService: CoinSettingsService,
    private readonly fileService: FileService,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<[CoinRewards[], number]> {
    return await this.coinRewardRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  async findOne(
    condition: EntityCondition<CoinRewards>,
  ): Promise<NullableType<CoinRewards>> {
    return await this.coinRewardRepository.findOne({ where: condition });
  }

  async create(payload: CreateCoinRewardsDTO): Promise<CoinRewards> {
    const coin_reward_category = await this.coinRewardCategoryService.findOne({
      id: payload.coin_reward_category_id,
    });

    if (!coin_reward_category) throw new BadRequestException();

    const coin_setting = await this.coinSettingService.findOne({
      id: payload.coin_setting_id,
    });

    if (!coin_setting) throw new BadRequestException();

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

    const thumbnailPath = (await this.fileService.upload(payload.thumbnails))
      .key;

    const bannerPath = (await this.fileService.upload(payload.banners)).key;

    return await this.coinRewardRepository.save(
      this.coinRewardRepository.create({
        banner: bannerPath,
        thumbnail: thumbnailPath,
        name: payload.name,
        minimum_coin: Number(payload.minimum_coin),
        description: payload.descriptions,
        is_active: payload.is_active,
        coin_setting,
        coin_reward_category,
      }),
    );
  }

  async update(id: number, payload: UpdateCoinRewardsDTO) {
    const coin_reward_category = await this.coinRewardCategoryService.findOne({
      id: payload.coin_reward_category_id,
    });

    if (!coin_reward_category) throw new BadRequestException();

    const coin_setting = await this.coinSettingService.findOne({
      id: payload.coin_setting_id,
    });

    if (!coin_setting) throw new BadRequestException();

    const coinRewards = await this.findOne({ id: id });
    if (!coinRewards) throw new BadRequestException();

    coinRewards.name = payload.name;
    coinRewards.minimum_coin = Number(payload.minimum_coin);
    coinRewards.description = payload.descriptions;
    coinRewards.expired_at = payload.expired_at;
    coinRewards.is_active = payload.is_active;
    coinRewards.coin_setting = coin_setting;
    coinRewards.coin_reward_category = coin_reward_category;
    if (payload.banners)
      coinRewards.banner = (await this.fileService.upload(payload.banners)).key;
    if (payload.thumbnails)
      coinRewards.thumbnail = (
        await this.fileService.upload(payload.thumbnails)
      ).key;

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
