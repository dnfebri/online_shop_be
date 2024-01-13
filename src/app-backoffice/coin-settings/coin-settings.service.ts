import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, MoreThan, Repository } from 'typeorm';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { FileService } from 'src/core/file/file.service';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { CoinSettings } from 'src/entities/coin-settings.entity';
// import { CoinRewards } from 'src/entities/coin-rewards.entity';
import { CoinRewardCategoryService } from '../coin-reward-category/coin-reward-category.service';
// import { CoinRewardCategory } from 'src/entities/coin-reward-category.entity';
import { CreateCoinSettingsDto } from './dto/create-coin-settings.dto';
import { UpdateCoinSettingsDto } from './dto/update-coin-settings.dto';
import { CoinEventType } from 'src/enums/coin.enum';
import { UpdateCalculationStatusCoinSettingDto } from './dto/update-calculation-status.dto';

@Injectable()
export class CoinSettingsService {
  constructor(
    @InjectRepository(CoinSettings)
    private coinSettingsRepository: Repository<CoinSettings>,
    private readonly coinRewardCategoryService: CoinRewardCategoryService,
    private datasource: DataSource,
    private readonly fileService: FileService,
  ) {}

  async findCurent(): Promise<NullableType<CoinSettings>> {
    const curentCoinSetting = await this.coinSettingsRepository.findOne({
      where: { expired_at: MoreThan(new Date()) },
      // relations: { coin_rewards: true, coin_event: true },
    });
    return curentCoinSetting;
  }

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<[CoinSettings[], number]> {
    const [data, count] = await this.coinSettingsRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
    return [data, count];
  }

  async updateCalculationStatus(
    coin_setting_id: number,
    payload: UpdateCalculationStatusCoinSettingDto,
  ) {
    const coinSetting = await this.findOne({ id: coin_setting_id });
    if (!coinSetting) throw new BadRequestException();
    if (payload.calculation_type === CoinEventType.BUNDLING)
      coinSetting.is_bundling_calculate = payload.status;
    if (payload.calculation_type === CoinEventType.CHECKOUT)
      coinSetting.is_checkout_calculate = payload.status;
    return coinSetting.save();
  }

  async updateStatus(id: number, status: boolean): Promise<CoinSettings> {
    const coinSetting = await this.findOne({ id: id });
    if (!coinSetting) throw new BadRequestException();
    coinSetting.is_active = status;
    return coinSetting.save();
  }

  async create(payload: CreateCoinSettingsDto): Promise<CoinSettings> {
    const queryRunner = this.datasource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const coin_setting = await queryRunner.manager.save(
        queryRunner.manager.create(CoinSettings, {
          is_bundling_calculate: payload.is_bundling_calculate,
          is_checkout_calculate: payload.is_checkout_calculate,
          is_item_calculate: payload.is_item_calculate,
          term_and_condition: payload.term_and_condition,
          expired_at: payload.expired_at,
        }),
      );

      // if (coin_setting && payload.thumbnails && payload.banners) {
      //   const thumbnailPath = await Promise.all(
      //     payload.thumbnails.map(
      //       async (file) => (await this.fileService.upload(file)).key,
      //     ),
      //   );

      //   const bannerPath = await Promise.all(
      //     payload.banners.map(
      //       async (file) => (await this.fileService.upload(file)).key,
      //     ),
      //   );
      //   if (typeof payload.reward != 'string') {
      //     await Promise.all(
      //       payload.reward.map(async (reward, key) => {
      //         const coin_reward_category = await queryRunner.manager.findOne(
      //           CoinRewardCategory,
      //           {
      //             where: { id: JSON.parse(reward).category_id },
      //           },
      //         );

      //         if (!coin_reward_category) {
      //           await queryRunner.rollbackTransaction();
      //           throw new NotFoundException();
      //         }
      //         await queryRunner.manager.insert(CoinRewards, {
      //           thumbnail: thumbnailPath[key],
      //           banner: bannerPath[key],
      //           coin_setting,
      //           coin_reward_category,
      //           item_remaining: JSON.parse(reward).item_remaining,
      //           name: JSON.parse(reward).name,
      //           minimum_coin: JSON.parse(reward).minimum_coin,
      //           description: JSON.parse(reward).description,
      //         });
      //       }),
      //     );
      //   } else
      //     await queryRunner.manager.insert(CoinRewards, {
      //       thumbnail: thumbnailPath[0],
      //       banner: bannerPath[0],
      //       coin_setting,
      //       coin_reward_category: {
      //         id: JSON.parse(payload.reward).category_id,
      //       },
      //       item_remaining: JSON.parse(payload.reward).item_remaining,
      //       name: JSON.parse(payload.reward).name,
      //       minimum_coin: JSON.parse(payload.reward).minimum_coin,
      //       description: JSON.parse(payload.reward).description,
      //     });
      // }

      await queryRunner.commitTransaction();
      await queryRunner.release();

      return coin_setting;
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    }
  }

  async findOne(
    condition: EntityCondition<CoinSettings>,
  ): Promise<NullableType<CoinSettings>> {
    return await this.coinSettingsRepository.findOne({
      where: condition,
      // relations: { coin_rewards: true },
    });
  }

  async update(
    id: number,
    payload: UpdateCoinSettingsDto,
  ): Promise<CoinSettings> {
    const pointLeaderboard = await this.findOne({ id: id });
    if (!pointLeaderboard) throw new NotFoundException();

    Object.assign(pointLeaderboard, payload);
    return pointLeaderboard.save();
  }

  // async updateReward(
  //   id: number,
  //   payload: UpdateRewardPointLeaderboardDTO,
  // ): Promise<CoinSettings> {
  //   const pointLeaderboard = await this.findOne({ id: id });
  //   if (!pointLeaderboard) throw new NotFoundException();
  //   pointLeaderboard.reward[payload.index] = {
  //     ...payload,
  //     img: !payload.file
  //       ? pointLeaderboard.reward[payload.index].img
  //       : (await this.fileService.upload(payload.file)).key,
  //   };
  //   try {
  //     return pointLeaderboard.save();
  //   } catch (error) {
  //     throw new InternalServerErrorException();
  //   }
  // }

  // async deleteReward(id: number, rewardNo: string): Promise<CoinSettings> {
  //   const pointLeaderboard = await this.findOne({ id: id });
  //   if (!pointLeaderboard) throw new NotFoundException();
  //   if (pointLeaderboard.reward.length <= 1)
  //     throw new ErrorException({ reward: 'Need minimum 1 reward' });
  //   try {
  //     const newReward = pointLeaderboard.reward.filter(
  //       (reward) => reward.no !== rewardNo,
  //     );
  //     pointLeaderboard.reward = newReward;
  //     return await pointLeaderboard.save();
  //   } catch (error) {
  //     throw new InternalServerErrorException();
  //   }
  // }

  async deleteLeaderboard(id: number): Promise<void> {
    await this.coinSettingsRepository.delete(id);
  }
}
